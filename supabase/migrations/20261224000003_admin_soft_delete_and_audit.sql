-- Migration: Add soft-delete support (deleted_at) to remaining Admin CRM and content tables
-- Note: Execute manually in Supabase SQL Editor; Admin APIs safely support deferred pending_delete before this migration is run.

ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE faqs ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE college_admissions ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE college_scholarships ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE college_reviews ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE cutoff_data ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_enquiries_not_deleted ON enquiries(created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_faqs_not_deleted ON faqs(display_order, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_college_admissions_not_deleted ON college_admissions(college_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_college_scholarships_not_deleted ON college_scholarships(college_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_college_reviews_not_deleted ON college_reviews(college_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_cutoff_data_not_deleted ON cutoff_data(academic_year DESC) WHERE deleted_at IS NULL;
