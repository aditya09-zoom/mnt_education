
CREATE INDEX IF NOT EXISTS idx_colleges_category
  ON colleges(category)
  WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS college_medical_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID NOT NULL UNIQUE REFERENCES colleges(id) ON DELETE CASCADE,
  medical_course_types TEXT[] NOT NULL DEFAULT '{}',
  mbbs_intake INTEGER,
  pg_seats INTEGER,
  neet_requirement TEXT,
  counselling_authority TEXT,
  counselling_process TEXT,
  internship_details TEXT,
  attached_hospital TEXT,
  hospital_beds INTEGER,
  clinical_facilities TEXT,
  medical_departments TEXT[] NOT NULL DEFAULT '{}',
  recognized_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_college_medical_details_college
  ON college_medical_details(college_id);

DROP TRIGGER IF EXISTS trg_college_medical_details_updated_at ON college_medical_details;
DROP TRIGGER IF EXISTS update_college_medical_details_updated_at ON college_medical_details;
CREATE TRIGGER trg_college_medical_details_updated_at
  BEFORE UPDATE ON college_medical_details
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- 3. Row Level Security matching existing college sub-tables
ALTER TABLE college_medical_details ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read college_medical_details" ON college_medical_details;
CREATE POLICY "Public read college_medical_details" ON college_medical_details
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM colleges c
      WHERE c.id = college_id AND c.status = 'PUBLISHED' AND c.deleted_at IS NULL
    )
    OR is_active_admin()
  );

DROP POLICY IF EXISTS "Admin write college_medical_details" ON college_medical_details;
CREATE POLICY "Admin write college_medical_details" ON college_medical_details
  FOR ALL
  USING (has_admin_permission('colleges:write'))
  WITH CHECK (has_admin_permission('colleges:write'));
