-- Student Authentication, Profile Sync Trigger & Counselling Enquiry Policies
-- Additive, idempotent migration (safe to run multiple times in Supabase SQL Editor)

-- 1. Allow authenticated users to insert their own profile row once
DO $$ BEGIN
  CREATE POLICY "Users insert own profile" ON public.profiles
    FOR INSERT
    WITH CHECK (id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Allow authenticated users to view their own submitted counselling enquiries
DO $$ BEGIN
  CREATE POLICY "Users read own enquiries" ON public.enquiries
    FOR SELECT
    USING (user_id = auth.uid() OR public.is_active_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3. Automatic profile sync on auth.users signup & email verification (prevents duplicate profiles)
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    phone,
    email_verified,
    status
  )
  VALUES (
    NEW.id,
    NEW.email,
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data->>'full_name', '')), ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data->>'phone', '')), ''),
    (NEW.email_confirmed_at IS NOT NULL),
    'ACTIVE'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
    phone = COALESCE(EXCLUDED.phone, public.profiles.phone),
    email_verified = (NEW.email_confirmed_at IS NOT NULL),
    updated_at = NOW();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_or_verified ON auth.users;
CREATE TRIGGER on_auth_user_created_or_verified
  AFTER INSERT OR UPDATE OF email_confirmed_at, email, raw_user_meta_data
  ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();
