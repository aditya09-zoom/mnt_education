


ALTER TABLE college_courses
  ADD COLUMN IF NOT EXISTS program_group TEXT,
  ADD COLUMN IF NOT EXISTS work_experience_required TEXT,
  ADD COLUMN IF NOT EXISTS course_descriptio  n TEXT,
  ADD COLUMN IF NOT EXISTS application_url TEXT,
  ADD COLUMN IF NOT EXISTS academic_year TEXT;

DO $$ BEGIN
  ALTER TABLE college_courses
    ADD CONSTRAINT chk_college_courses_program_group
    CHECK (program_group IS NULL OR program_group IN ('MBA', 'BBA', 'Executive MBA', 'Other'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Extend college_fees with academic_year provenance
ALTER TABLE college_fees
  ADD COLUMN IF NOT EXISTS academic_year TEXT;

-- 3. Performance indexes for Pan-India Management discovery & course-group filtering
CREATE INDEX IF NOT EXISTS idx_college_courses_course_id
  ON college_courses(course_id);

CREATE INDEX IF NOT EXISTS idx_college_courses_program_group
  ON college_courses(program_group)
  WHERE program_group IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_college_courses_study_mode
  ON college_courses(study_mode)
  WHERE study_mode IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_college_locations_state
  ON college_locations(state);
