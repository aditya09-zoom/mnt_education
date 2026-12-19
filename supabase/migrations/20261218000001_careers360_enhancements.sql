-- CampusGuide Careers360-Style Discovery Enhancements Migration
-- Non-destructive, additive migration: preserves all existing tables, columns, and records.

-- ==========================================
-- 1. NEW ENUMS
-- ==========================================
DO $$ BEGIN
  CREATE TYPE review_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE scholarship_type AS ENUM ('MERIT', 'NEED_BASED', 'CATEGORY_BASED', 'OTHER');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE scholarship_amount_type AS ENUM ('FIXED', 'PERCENTAGE', 'VARIABLE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ==========================================
-- 2. ALTER EXISTING TABLES (ADDITIVE ONLY)
-- ==========================================

-- 2a. colleges: featured discovery & brochure support
ALTER TABLE colleges
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS featured_rank INTEGER,
  ADD COLUMN IF NOT EXISTS brochure_url TEXT;

CREATE INDEX IF NOT EXISTS idx_colleges_featured
  ON colleges(is_featured, featured_rank ASC NULLS LAST)
  WHERE status = 'PUBLISHED' AND deleted_at IS NULL AND is_featured = TRUE;

-- 2b. college_courses: seat intake & study mode
ALTER TABLE college_courses
  ADD COLUMN IF NOT EXISTS total_seats INTEGER,
  ADD COLUMN IF NOT EXISTS study_mode TEXT;

DO $$ BEGIN
  ALTER TABLE college_courses
    ADD CONSTRAINT chk_college_courses_total_seats
    CHECK (total_seats IS NULL OR total_seats >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE college_courses
    ADD CONSTRAINT chk_college_courses_study_mode
    CHECK (study_mode IS NULL OR study_mode IN ('Regular', 'Online', 'Distance', 'Hybrid'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2c. college_admissions: official application link
ALTER TABLE college_admissions
  ADD COLUMN IF NOT EXISTS application_url TEXT;

-- 2d. college_gallery: optional image title alongside caption & sort_order
ALTER TABLE college_gallery
  ADD COLUMN IF NOT EXISTS title TEXT;

-- ==========================================
-- 3. NEW TABLE: college_reviews
-- ==========================================
CREATE TABLE IF NOT EXISTS college_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating NUMERIC(2, 1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_title TEXT NOT NULL,
  review_content TEXT NOT NULL,
  course_id UUID REFERENCES courses(id) ON DELETE SET NULL,
  academic_year TEXT,
  status review_status NOT NULL DEFAULT 'PENDING',
  admin_response TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(college_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_college_reviews_college_status
  ON college_reviews(college_id, status);
CREATE INDEX IF NOT EXISTS idx_college_reviews_user
  ON college_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_college_reviews_created
  ON college_reviews(created_at DESC);

DROP TRIGGER IF EXISTS trg_college_reviews_updated_at ON college_reviews;
CREATE TRIGGER trg_college_reviews_updated_at
  BEFORE UPDATE ON college_reviews
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ==========================================
-- 4. AGGREGATE VIEW FOR COLLEGE RATING STATS
-- ==========================================
CREATE OR REPLACE VIEW college_rating_stats
WITH (security_invoker = true)
AS
SELECT
  college_id,
  ROUND(AVG(rating)::numeric, 2) AS average_rating,
  COUNT(*)::integer AS review_count
FROM college_reviews
WHERE status = 'APPROVED'
GROUP BY college_id;

-- ==========================================
-- 5. NEW TABLE: college_scholarships
-- ==========================================
CREATE TABLE IF NOT EXISTS college_scholarships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  scholarship_type scholarship_type NOT NULL DEFAULT 'MERIT',
  amount NUMERIC(12, 2) CHECK (amount IS NULL OR amount >= 0),
  amount_type scholarship_amount_type NOT NULL DEFAULT 'FIXED',
  eligibility_criteria TEXT,
  application_start_date DATE,
  application_deadline DATE,
  application_url TEXT,
  status publication_status NOT NULL DEFAULT 'DRAFT'
    CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_college_scholarships_college_status
  ON college_scholarships(college_id, status);

DROP TRIGGER IF EXISTS trg_college_scholarships_updated_at ON college_scholarships;
CREATE TRIGGER trg_college_scholarships_updated_at
  BEFORE UPDATE ON college_scholarships
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ==========================================
-- 6. SEED GRANULAR ADMIN PERMISSIONS (ADDITIVE)
-- ==========================================
INSERT INTO admin_permissions (module, action, slug, description) VALUES
  ('reviews', 'read', 'reviews:read', 'View college reviews'),
  ('reviews', 'write', 'reviews:write', 'Moderate, respond to, and delete college reviews'),
  ('scholarships', 'read', 'scholarships:read', 'View college scholarships'),
  ('scholarships', 'write', 'scholarships:write', 'Create, edit, publish, and delete scholarships')
ON CONFLICT (slug) DO NOTHING;

-- ==========================================
-- 7. ROW LEVEL SECURITY FOR NEW TABLES
-- ==========================================
ALTER TABLE college_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_scholarships ENABLE ROW LEVEL SECURITY;

-- college_reviews policies
DROP POLICY IF EXISTS "Public read approved college_reviews" ON college_reviews;
CREATE POLICY "Public read approved college_reviews" ON college_reviews
  FOR SELECT USING (
    (
      status = 'APPROVED'
      AND EXISTS (
        SELECT 1 FROM colleges c
        WHERE c.id = college_id
          AND c.status = 'PUBLISHED'
          AND c.deleted_at IS NULL
      )
    )
    OR user_id = auth.uid()
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Users insert own pending college_reviews" ON college_reviews;
CREATE POLICY "Users insert own pending college_reviews" ON college_reviews
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL
    AND user_id = auth.uid()
    AND status = 'PENDING'
    AND admin_response IS NULL
    AND EXISTS (
      SELECT 1 FROM colleges c
      WHERE c.id = college_id
        AND c.status = 'PUBLISHED'
        AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "Users update own pending college_reviews" ON college_reviews;
CREATE POLICY "Users update own pending college_reviews" ON college_reviews
  FOR UPDATE
  USING (user_id = auth.uid() AND status = 'PENDING')
  WITH CHECK (
    user_id = auth.uid()
    AND status = 'PENDING'
    AND admin_response IS NULL
  );

DROP POLICY IF EXISTS "Users delete own college_reviews" ON college_reviews;
CREATE POLICY "Users delete own college_reviews" ON college_reviews
  FOR DELETE USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins manage college_reviews" ON college_reviews;
CREATE POLICY "Admins manage college_reviews" ON college_reviews
  FOR ALL
  USING (has_admin_permission('reviews:write') OR has_admin_permission('colleges:write'))
  WITH CHECK (has_admin_permission('reviews:write') OR has_admin_permission('colleges:write'));

-- college_scholarships policies
DROP POLICY IF EXISTS "Public read published college_scholarships" ON college_scholarships;
CREATE POLICY "Public read published college_scholarships" ON college_scholarships
  FOR SELECT USING (
    (
      status = 'PUBLISHED'
      AND EXISTS (
        SELECT 1 FROM colleges c
        WHERE c.id = college_id
          AND c.status = 'PUBLISHED'
          AND c.deleted_at IS NULL
      )
    )
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Admins manage college_scholarships" ON college_scholarships;
CREATE POLICY "Admins manage college_scholarships" ON college_scholarships
  FOR ALL
  USING (has_admin_permission('scholarships:write') OR has_admin_permission('colleges:write'))
  WITH CHECK (has_admin_permission('scholarships:write') OR has_admin_permission('colleges:write'));

-- ==========================================
-- 8. TIGHTEN EXISTING COLLEGE CHILD TABLE PUBLIC SELECT POLICIES
-- Prevent draft or soft-deleted colleges' child data from leaking publicly
-- ==========================================
DROP POLICY IF EXISTS "Public read college_locations" ON college_locations;
CREATE POLICY "Public read college_locations" ON college_locations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM colleges c
      WHERE c.id = college_id AND c.status = 'PUBLISHED' AND c.deleted_at IS NULL
    )
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Public read college subtables" ON college_courses;
CREATE POLICY "Public read college subtables" ON college_courses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM colleges c
      WHERE c.id = college_id AND c.status = 'PUBLISHED' AND c.deleted_at IS NULL
    )
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Public read college_fees" ON college_fees;
CREATE POLICY "Public read college_fees" ON college_fees
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM colleges c
      WHERE c.id = college_id AND c.status = 'PUBLISHED' AND c.deleted_at IS NULL
    )
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Public read college_admissions" ON college_admissions;
CREATE POLICY "Public read college_admissions" ON college_admissions
  FOR SELECT USING (
    (
      status = 'PUBLISHED'
      AND EXISTS (
        SELECT 1 FROM colleges c
        WHERE c.id = college_id AND c.status = 'PUBLISHED' AND c.deleted_at IS NULL
      )
    )
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Public read college_placements" ON college_placements;
CREATE POLICY "Public read college_placements" ON college_placements
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM colleges c
      WHERE c.id = college_id AND c.status = 'PUBLISHED' AND c.deleted_at IS NULL
    )
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Public read college_rankings" ON college_rankings;
CREATE POLICY "Public read college_rankings" ON college_rankings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM colleges c
      WHERE c.id = college_id AND c.status = 'PUBLISHED' AND c.deleted_at IS NULL
    )
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Public read college_facilities" ON college_facilities;
CREATE POLICY "Public read college_facilities" ON college_facilities
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM colleges c
      WHERE c.id = college_id AND c.status = 'PUBLISHED' AND c.deleted_at IS NULL
    )
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Public read college_gallery" ON college_gallery;
CREATE POLICY "Public read college_gallery" ON college_gallery
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM colleges c
      WHERE c.id = college_id AND c.status = 'PUBLISHED' AND c.deleted_at IS NULL
    )
    OR is_active_admin()
  );

-- ==========================================
-- 9. STANDARD PRIVILEGE GRANTS FOR NEW OBJECTS
-- ==========================================
GRANT SELECT ON college_reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON college_reviews TO authenticated;
GRANT ALL ON college_reviews TO service_role;

GRANT SELECT ON college_rating_stats TO anon, authenticated, service_role;

GRANT SELECT ON college_scholarships TO anon, authenticated;
GRANT ALL ON college_scholarships TO authenticated, service_role;
