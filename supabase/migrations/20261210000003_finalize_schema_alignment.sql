-- CampusGuide Schema Alignment & Finalization Migration
-- Safe, additive migration: preserves all existing tables and data.

-- ==========================================
-- 1. EXAM CATEGORIES (Entity #12)
-- ==========================================
CREATE TABLE IF NOT EXISTS exam_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE exams
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES exam_categories(id) ON DELETE SET NULL;

-- ==========================================
-- 2. COMPARISON COLLEGES (Entity #19)
-- ==========================================
CREATE TABLE IF NOT EXISTS comparison_colleges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comparison_id UUID NOT NULL REFERENCES college_comparisons(id) ON DELETE CASCADE,
  college_id UUID NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(comparison_id, college_id)
);

-- ==========================================
-- 3. USER NOTIFICATIONS (Entity #21)
-- ==========================================
CREATE TABLE IF NOT EXISTS user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT NOT NULL DEFAULT 'general'
    CHECK (notification_type IN ('general', 'admission', 'exam', 'enquiry', 'system')),
  action_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 4. PREDICTOR HISTORY (Entity #32)
-- ==========================================
CREATE TABLE IF NOT EXISTS predictor_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  exam_id UUID REFERENCES exams(id) ON DELETE SET NULL,
  predictor_category_id UUID REFERENCES predictor_categories(id) ON DELETE SET NULL,
  academic_year INTEGER NOT NULL,
  user_rank INTEGER NOT NULL CHECK (user_rank > 0),
  category_name TEXT NOT NULL,
  domicile TEXT NOT NULL DEFAULT 'All India',
  matched_college_count INTEGER NOT NULL DEFAULT 0 CHECK (matched_college_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 5. CHECK CONSTRAINTS & SEARCH INDEXES
-- ==========================================
DO $$ BEGIN
  ALTER TABLE colleges
    ADD CONSTRAINT chk_colleges_views_nonneg CHECK (views_count >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE college_placements
    ADD CONSTRAINT chk_placements_pct CHECK (placement_percentage IS NULL OR (placement_percentage >= 0 AND placement_percentage <= 100));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE cutoff_data
    ADD CONSTRAINT chk_cutoff_ranks CHECK (opening_rank >= 0 AND closing_rank >= opening_rank);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS idx_colleges_name ON colleges(name);
CREATE INDEX IF NOT EXISTS idx_courses_name ON courses(name);
CREATE INDEX IF NOT EXISTS idx_exams_name ON exams(name);
CREATE INDEX IF NOT EXISTS idx_blogs_title ON blogs(title);
CREATE INDEX IF NOT EXISTS idx_enquiries_email ON enquiries(email);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON user_notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_predictor_history_user ON predictor_history(user_id, created_at DESC);

-- ==========================================
-- 6. UPDATED_AT TRIGGERS FOR NEW TABLES
-- ==========================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['exam_categories', 'user_notifications', 'predictor_history']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- ==========================================
-- 7. ROW LEVEL SECURITY FOR NEW TABLES
-- ==========================================
ALTER TABLE exam_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE comparison_colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictor_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active exam_categories" ON exam_categories
  FOR SELECT USING (is_active = TRUE OR is_active_admin());
CREATE POLICY "Admin write exam_categories" ON exam_categories
  FOR ALL USING (has_admin_permission('exams:write'));

CREATE POLICY "Users manage own comparison_colleges" ON comparison_colleges
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM college_comparisons cc
      WHERE cc.id = comparison_id AND (cc.user_id = auth.uid() OR is_active_admin())
    )
  );

CREATE POLICY "Users read own notifications" ON user_notifications
  FOR SELECT USING (user_id = auth.uid() OR is_active_admin());
CREATE POLICY "Users update own notifications" ON user_notifications
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Admin manage user_notifications" ON user_notifications
  FOR ALL USING (is_active_admin());

CREATE POLICY "Users manage own predictor_history" ON predictor_history
  FOR ALL USING (user_id = auth.uid() OR is_active_admin());

-- ==========================================
-- 8. SEED DEFAULT EXAM CATEGORIES
-- ==========================================
INSERT INTO exam_categories (name, slug, description) VALUES
  ('Engineering Entrance', 'engineering-entrance', 'JEE Main, JEE Advanced, IPU CET, BITSAT'),
  ('Management Entrance', 'management-entrance', 'CAT, XAT, MAT, CMAT, SNAP'),
  ('Medical Entrance', 'medical-entrance', 'NEET UG, NEET PG'),
  ('Law Entrance', 'law-entrance', 'CLAT, AILET, LSAT India'),
  ('Common University Entrance', 'cuet', 'CUET UG, CUET PG')
ON CONFLICT (slug) DO NOTHING;
