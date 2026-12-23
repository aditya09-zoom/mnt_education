-- Safe, additive indexes and constraints for existing student Wishlist & Comparison tables
-- Note: profiles, saved_colleges, college_comparisons, and comparison_colleges already exist with RLS enabled.

CREATE INDEX IF NOT EXISTS idx_saved_colleges_user_created
  ON public.saved_colleges (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_college_comparisons_user_created
  ON public.college_comparisons (user_id, created_at DESC);

DO $$ BEGIN
  ALTER TABLE public.college_comparisons
    ADD CONSTRAINT chk_college_comparisons_max_four CHECK (cardinality(college_ids) <= 4);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
