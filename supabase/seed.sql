-- CampusGuide Seed Data
-- Run after applying migrations 000001 and 000002

-- 1. Admin Roles
INSERT INTO admin_roles (name, slug, description, is_system) VALUES
  ('Super Admin', 'SUPER_ADMIN', 'Full unrestricted access to all modules and settings', true),
  ('Content Manager', 'CONTENT_MANAGER', 'Manage colleges, courses, exams, blogs, FAQs, and media', true),
  ('Counsellor', 'COUNSELLOR', 'Manage student enquiries, follow-ups, and view colleges/courses', true),
  ('Editor', 'EDITOR', 'Create and edit content drafts', true),
  ('Viewer', 'VIEWER', 'Read-only access to dashboard and content', true)
ON CONFLICT (slug) DO NOTHING;

-- 2. Admin Permissions
INSERT INTO admin_permissions (module, action, slug, description) VALUES
  ('colleges', 'read', 'colleges:read', 'View colleges'),
  ('colleges', 'write', 'colleges:write', 'Create, edit, publish, and delete colleges'),
  ('courses', 'read', 'courses:read', 'View courses'),
  ('courses', 'write', 'courses:write', 'Create, edit, publish, and delete courses'),
  ('exams', 'read', 'exams:read', 'View exams'),
  ('exams', 'write', 'exams:write', 'Create, edit, publish, and delete exams'),
  ('admissions', 'read', 'admissions:read', 'View admissions'),
  ('admissions', 'write', 'admissions:write', 'Manage admission cycles and deadlines'),
  ('predictors', 'read', 'predictors:read', 'View predictor cutoffs'),
  ('predictors', 'write', 'predictors:write', 'Manage predictor categories, rules, and cutoffs'),
  ('blogs', 'read', 'blogs:read', 'View blogs'),
  ('blogs', 'write', 'blogs:write', 'Create, edit, publish, and delete blogs'),
  ('faqs', 'read', 'faqs:read', 'View FAQs'),
  ('faqs', 'write', 'faqs:write', 'Create, edit, and delete FAQs'),
  ('enquiries', 'read', 'enquiries:read', 'View student enquiries'),
  ('enquiries', 'write', 'enquiries:write', 'Manage enquiries, notes, and follow-ups'),
  ('users', 'read', 'users:read', 'View registered students'),
  ('users', 'write', 'users:write', 'Manage student account status'),
  ('media', 'read', 'media:read', 'View media library'),
  ('media', 'write', 'media:write', 'Upload and delete media assets'),
  ('seo', 'read', 'seo:read', 'View SEO settings'),
  ('seo', 'write', 'seo:write', 'Manage SEO metadata'),
  ('reports', 'read', 'reports:read', 'View reports and analytics'),
  ('roles', 'manage', 'roles:manage', 'Manage admin roles, permissions, and admin users'),
  ('settings', 'write', 'settings:write', 'Manage platform settings')
ON CONFLICT (slug) DO NOTHING;

-- 3. Default Course Categories
INSERT INTO course_categories (name, slug, description) VALUES
  ('Engineering & Technology', 'engineering-technology', 'B.Tech, M.Tech, Diploma in Engineering'),
  ('Management & Business', 'management-business', 'MBA, BBA, PGDM programs'),
  ('Medical & Allied Health', 'medical-allied-health', 'MBBS, BDS, B.Pharm, Nursing'),
  ('Law & Legal Studies', 'law-legal-studies', 'LLB, BA LLB, LLM programs'),
  ('Commerce & Finance', 'commerce-finance', 'B.Com, M.Com, CA, CFA tracks'),
  ('Arts, Humanities & Design', 'arts-humanities-design', 'BA, MA, B.Des, Mass Communication')
ON CONFLICT (slug) DO NOTHING;

-- 4. Default Blog Categories
INSERT INTO blog_categories (name, slug, description) VALUES
  ('Admission Alerts', 'admission-alerts', 'Latest admission dates and notifications'),
  ('Exam Updates', 'exam-updates', 'Entrance exam schedules, admit cards, and results'),
  ('College Reviews', 'college-reviews', 'In-depth campus, placement, and faculty insights'),
  ('Career Guidance', 'career-guidance', 'Course selection and career roadmaps')
ON CONFLICT (slug) DO NOTHING;

-- 5. Default Site Settings
INSERT INTO site_settings (setting_key, setting_group, setting_value) VALUES
  ('branding', 'branding', '{"platformName": "CampusGuide", "tagline": "Discover, Compare & Choose Your Ideal College in Delhi NCR", "primaryColor": "#14213D", "accentColor": "#2457C5"}'),
  ('contact', 'contact', '{"email": "support@campusguide.in", "phone": "+91-11-4000-0000", "address": "Connaught Place, New Delhi, India"}'),
  ('social', 'social', '{"linkedin": "", "instagram": "", "youtube": "", "twitter": ""}')
ON CONFLICT (setting_key) DO NOTHING;

-- NOTE: After creating your first admin user in Supabase Auth (Authentication -> Users),
-- run the following SQL replacing <USER_UUID> and <ADMIN_EMAIL> to grant Super Admin access:
--
-- INSERT INTO admin_profiles (id, email, full_name, role_id, is_active)
-- SELECT '<USER_UUID>', '<ADMIN_EMAIL>', 'Super Admin', id, true
-- FROM admin_roles WHERE slug = 'SUPER_ADMIN';
