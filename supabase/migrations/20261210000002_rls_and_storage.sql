-- Row Level Security (RLS) & Storage Buckets for CampusGuide

-- ==========================================
-- HELPER FUNCTIONS (SECURITY DEFINER)
-- ==========================================
CREATE OR REPLACE FUNCTION is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_profiles
    WHERE id = auth.uid() AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION has_admin_permission(required_perm TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM admin_profiles ap
    JOIN admin_roles ar ON ar.id = ap.role_id
    LEFT JOIN admin_role_permissions arp ON arp.role_id = ar.id
    LEFT JOIN admin_permissions perm ON perm.id = arp.permission_id
    WHERE ap.id = auth.uid()
      AND ap.is_active = TRUE
      AND (ar.slug = 'SUPER_ADMIN' OR perm.slug = required_perm)
  );
$$;

-- ==========================================
-- ENABLE RLS ON ALL TABLES
-- ==========================================
ALTER TABLE admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictor_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictor_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE cutoff_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiry_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiry_followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- ADMIN & RBAC POLICIES
-- ==========================================
CREATE POLICY "Admins can view own profile" ON admin_profiles
  FOR SELECT USING (id = auth.uid() OR is_active_admin());

CREATE POLICY "Super admins manage admin_profiles" ON admin_profiles
  FOR ALL USING (has_admin_permission('roles:manage'));

CREATE POLICY "Admins can read roles and permissions" ON admin_roles
  FOR SELECT USING (is_active_admin());
CREATE POLICY "Super admins manage roles" ON admin_roles
  FOR ALL USING (has_admin_permission('roles:manage'));

CREATE POLICY "Admins can read permissions" ON admin_permissions
  FOR SELECT USING (is_active_admin());
CREATE POLICY "Super admins manage permissions" ON admin_permissions
  FOR ALL USING (has_admin_permission('roles:manage'));

CREATE POLICY "Admins can read role_permissions" ON admin_role_permissions
  FOR SELECT USING (is_active_admin());
CREATE POLICY "Super admins manage role_permissions" ON admin_role_permissions
  FOR ALL USING (has_admin_permission('roles:manage'));

-- ==========================================
-- CONTENT TABLES: PUBLIC READ (PUBLISHED), ADMIN WRITE
-- ==========================================
CREATE POLICY "Public read published colleges" ON colleges
  FOR SELECT USING ((status = 'PUBLISHED' AND deleted_at IS NULL) OR is_active_admin());
CREATE POLICY "Admin write colleges" ON colleges
  FOR ALL USING (has_admin_permission('colleges:write'));

CREATE POLICY "Public read college_locations" ON college_locations
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin write college_locations" ON college_locations
  FOR ALL USING (has_admin_permission('colleges:write'));

CREATE POLICY "Public read published courses" ON courses
  FOR SELECT USING ((status = 'PUBLISHED' AND deleted_at IS NULL) OR is_active_admin());
CREATE POLICY "Admin write courses" ON courses
  FOR ALL USING (has_admin_permission('courses:write'));

CREATE POLICY "Public read course_categories" ON course_categories
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin write course_categories" ON course_categories
  FOR ALL USING (has_admin_permission('courses:write'));

CREATE POLICY "Public read college subtables" ON college_courses FOR SELECT USING (TRUE);
CREATE POLICY "Admin write college_courses" ON college_courses FOR ALL USING (has_admin_permission('colleges:write'));

CREATE POLICY "Public read college_fees" ON college_fees FOR SELECT USING (TRUE);
CREATE POLICY "Admin write college_fees" ON college_fees FOR ALL USING (has_admin_permission('colleges:write'));

CREATE POLICY "Public read college_admissions" ON college_admissions FOR SELECT USING (status = 'PUBLISHED' OR is_active_admin());
CREATE POLICY "Admin write college_admissions" ON college_admissions FOR ALL USING (has_admin_permission('admissions:write'));

CREATE POLICY "Public read college_placements" ON college_placements FOR SELECT USING (TRUE);
CREATE POLICY "Admin write college_placements" ON college_placements FOR ALL USING (has_admin_permission('colleges:write'));

CREATE POLICY "Public read college_rankings" ON college_rankings FOR SELECT USING (TRUE);
CREATE POLICY "Admin write college_rankings" ON college_rankings FOR ALL USING (has_admin_permission('colleges:write'));

CREATE POLICY "Public read college_facilities" ON college_facilities FOR SELECT USING (TRUE);
CREATE POLICY "Admin write college_facilities" ON college_facilities FOR ALL USING (has_admin_permission('colleges:write'));

CREATE POLICY "Public read college_gallery" ON college_gallery FOR SELECT USING (TRUE);
CREATE POLICY "Admin write college_gallery" ON college_gallery FOR ALL USING (has_admin_permission('colleges:write'));

CREATE POLICY "Public read published exams" ON exams
  FOR SELECT USING ((status = 'PUBLISHED' AND deleted_at IS NULL) OR is_active_admin());
CREATE POLICY "Admin write exams" ON exams
  FOR ALL USING (has_admin_permission('exams:write'));

CREATE POLICY "Public read exam_dates" ON exam_dates FOR SELECT USING (TRUE);
CREATE POLICY "Admin write exam_dates" ON exam_dates FOR ALL USING (has_admin_permission('exams:write'));

CREATE POLICY "Public read exam_colleges" ON exam_colleges FOR SELECT USING (TRUE);
CREATE POLICY "Admin write exam_colleges" ON exam_colleges FOR ALL USING (has_admin_permission('exams:write'));

CREATE POLICY "Public read exam_faqs" ON exam_faqs FOR SELECT USING (is_active = TRUE OR is_active_admin());
CREATE POLICY "Admin write exam_faqs" ON exam_faqs FOR ALL USING (has_admin_permission('exams:write'));

CREATE POLICY "Public read predictor_categories" ON predictor_categories FOR SELECT USING (is_active = TRUE OR is_active_admin());
CREATE POLICY "Admin write predictor_categories" ON predictor_categories FOR ALL USING (has_admin_permission('predictors:write'));

CREATE POLICY "Public read predictor_rules" ON predictor_rules FOR SELECT USING (TRUE);
CREATE POLICY "Admin write predictor_rules" ON predictor_rules FOR ALL USING (has_admin_permission('predictors:write'));

CREATE POLICY "Public read verified cutoff_data" ON cutoff_data FOR SELECT USING (is_verified = TRUE OR is_active_admin());
CREATE POLICY "Admin write cutoff_data" ON cutoff_data FOR ALL USING (has_admin_permission('predictors:write'));

CREATE POLICY "Public read blog_categories" ON blog_categories FOR SELECT USING (TRUE);
CREATE POLICY "Admin write blog_categories" ON blog_categories FOR ALL USING (has_admin_permission('blogs:write'));

CREATE POLICY "Public read blog_tags" ON blog_tags FOR SELECT USING (TRUE);
CREATE POLICY "Admin write blog_tags" ON blog_tags FOR ALL USING (has_admin_permission('blogs:write'));

CREATE POLICY "Public read published blogs" ON blogs
  FOR SELECT USING ((status = 'PUBLISHED' AND deleted_at IS NULL) OR is_active_admin());
CREATE POLICY "Admin write blogs" ON blogs
  FOR ALL USING (has_admin_permission('blogs:write'));

CREATE POLICY "Public read active faqs" ON faqs FOR SELECT USING (is_active = TRUE OR is_active_admin());
CREATE POLICY "Admin write faqs" ON faqs FOR ALL USING (has_admin_permission('faqs:write'));

-- ==========================================
-- STUDENTS & ENQUIRIES POLICIES
-- ==========================================
CREATE POLICY "Users read own profile or admin" ON profiles
  FOR SELECT USING (id = auth.uid() OR is_active_admin());
CREATE POLICY "Users update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Admin manage profiles" ON profiles
  FOR ALL USING (has_admin_permission('users:write'));

CREATE POLICY "Users manage own saved_colleges" ON saved_colleges
  FOR ALL USING (user_id = auth.uid() OR is_active_admin());

CREATE POLICY "Users manage own college_comparisons" ON college_comparisons
  FOR ALL USING (user_id = auth.uid() OR is_active_admin());

CREATE POLICY "Public can submit enquiries" ON enquiries
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admins read enquiries" ON enquiries
  FOR SELECT USING (has_admin_permission('enquiries:read'));
CREATE POLICY "Admins manage enquiries" ON enquiries
  FOR UPDATE USING (has_admin_permission('enquiries:write'));
CREATE POLICY "Admins delete enquiries" ON enquiries
  FOR DELETE USING (has_admin_permission('enquiries:write'));

CREATE POLICY "Admins manage enquiry_notes" ON enquiry_notes
  FOR ALL USING (has_admin_permission('enquiries:write') OR has_admin_permission('enquiries:read'));

CREATE POLICY "Admins manage enquiry_followups" ON enquiry_followups
  FOR ALL USING (has_admin_permission('enquiries:write') OR has_admin_permission('enquiries:read'));

-- ==========================================
-- SYSTEM POLICIES
-- ==========================================
CREATE POLICY "Admins read media" ON media FOR SELECT USING (is_active_admin());
CREATE POLICY "Admins manage media" ON media FOR ALL USING (has_admin_permission('media:write'));

CREATE POLICY "Public read seo_metadata" ON seo_metadata FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage seo_metadata" ON seo_metadata FOR ALL USING (has_admin_permission('seo:write'));

CREATE POLICY "Public read general site_settings" ON site_settings FOR SELECT USING (setting_group IN ('general', 'branding', 'contact', 'social') OR is_active_admin());
CREATE POLICY "Admins manage site_settings" ON site_settings FOR ALL USING (has_admin_permission('settings:write'));

CREATE POLICY "Admins read activity_logs" ON activity_logs FOR SELECT USING (is_active_admin());
CREATE POLICY "Admins insert activity_logs" ON activity_logs FOR INSERT WITH CHECK (is_active_admin());

-- ==========================================
-- STORAGE BUCKETS & POLICIES
-- ==========================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('college-logos', 'college-logos', true),
  ('college-images', 'college-images', true),
  ('college-gallery', 'college-gallery', true),
  ('blog-images', 'blog-images', true),
  ('exam-images', 'exam-images', true),
  ('website-assets', 'website-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read storage assets" ON storage.objects
  FOR SELECT USING (bucket_id IN ('college-logos', 'college-images', 'college-gallery', 'blog-images', 'exam-images', 'website-assets'));

CREATE POLICY "Active admins upload storage assets" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('college-logos', 'college-images', 'college-gallery', 'blog-images', 'exam-images', 'website-assets')
    AND is_active_admin()
  );

CREATE POLICY "Active admins update storage assets" ON storage.objects
  FOR UPDATE USING (
    bucket_id IN ('college-logos', 'college-images', 'college-gallery', 'blog-images', 'exam-images', 'website-assets')
    AND is_active_admin()
  );

CREATE POLICY "Active admins delete storage assets" ON storage.objects
  FOR DELETE USING (
    bucket_id IN ('college-logos', 'college-images', 'college-gallery', 'blog-images', 'exam-images', 'website-assets')
    AND is_active_admin()
  );
