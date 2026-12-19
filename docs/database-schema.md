# CampusGuide Supabase Database Schema Documentation

## 1. Migration Files (Run in Order)
1. `supabase/migrations/20261210000001_initial_schema.sql` — Core tables, enums, indexes, and `updated_at` triggers.
2. `supabase/migrations/20261210000002_rls_and_storage.sql` — Row Level Security (RLS) helper functions, table policies, and 6 Storage buckets.
3. `supabase/migrations/20261210000003_finalize_schema_alignment.sql` — Adds `exam_categories`, `comparison_colleges`, `user_notifications`, `predictor_history`, CHECK constraints, and search indexes.
4. `supabase/seed.sql` — Default roles, permissions, categories, and initial settings.

---

## 2. Entity-to-Table Mapping & Relationships

### Colleges Domain
- **`colleges`**: Core institution record (`id`, `name`, `slug` UNIQUE, `code` UNIQUE, `college_type`, `status`, `verification_status`, `views_count`, `deleted_at`).
- **`college_locations`**: 1:1 with `colleges` (`college_id` UNIQUE FK → `colleges.id`, `country`, `state`, `city`, `full_address`, `pin_code`, `latitude`, `longitude`).
- **`courses`** & **`course_categories`**: Master course catalog (`slug` UNIQUE, `level`, `stream`, `degree`, `duration`).
- **`college_courses`**: M:N bridge between `colleges` and `courses` (`specialization`, `duration`, `eligibility`, `entrance_exam`).
- **`college_fees`**: Linked to `colleges` and `college_courses` (`annual_fee` NUMERIC(12,2), `total_fee` NUMERIC(12,2), `currency`).
- **`college_admissions`**: Admission cycles per college (`academic_year`, `application_start_date` DATE, `application_end_date` DATE, `status`).
- **`college_placements`**: Placement stats (`average_package`, `median_package`, `highest_package` NUMERIC(12,2), `placement_percentage` NUMERIC(5,2) CHECK 0–100).
- **`college_rankings`**: Agency rankings (`agency`, `rank_position`, `naac_grade`, `nirf_ranking`).
- **`college_facilities`**: Facilities per college (`name`, `is_available`).
- **`college_gallery`**: Ordered campus images (`image_url`, `storage_path`, `caption`, `sort_order`).

### Exams & Predictors Domain
- **`exam_categories`**: Exam groups (`name`, `slug` UNIQUE).
- **`exams`**: Entrance exams (`slug` UNIQUE, `category_id` FK → `exam_categories.id`, `status`, `views_count`).
- **`exam_dates`**: Key dates per exam (`event_type`, `event_date` DATE, `end_date` DATE).
- **`exam_colleges`**: M:N bridge between `exams` and `colleges`.
- **`exam_faqs`**: Exam-specific FAQs.
- **`cutoff_data`** *(Exam Cutoffs)*: Verified historical cutoffs (`college_id`, `course_id`, `exam_id`, `academic_year`, `round_number`, `opening_rank`, `closing_rank` CHECK `closing_rank >= opening_rank`, `is_verified`).
- **`predictor_categories`** & **`predictor_rules`**: Predictor configuration and domicile rules.
- **`predictor_history`**: Logged student rank predictor queries (`user_id` FK → `profiles.id`, `exam_id`, `user_rank`, `matched_college_count`).

### Students, Enquiries & Notifications Domain
- **`profiles`**: Linked 1:1 to `auth.users(id)` (`ON DELETE CASCADE`). Never stores passwords.
- **`saved_colleges`**: Student bookmarked colleges (`user_id`, `college_id` UNIQUE).
- **`college_comparisons`** & **`comparison_colleges`**: Normalized student college comparison sets.
- **`enquiries`**, **`enquiry_notes`**, **`enquiry_followups`**: Student lead CRM linked to `colleges`, `courses`, and `admin_profiles` (assigned counsellor).
- **`user_notifications`**: Per-student notifications (`user_id`, `title`, `message`, `is_read`, `read_at`).

### Admin, Content & System Domain
- **`admin_roles`**, **`admin_permissions`**, **`admin_role_permissions`**, **`admin_profiles`**: RBAC linked to `auth.users(id)`.
- **`blogs`** & **`blog_categories`** & **`blog_tags`**: Editorial content with `slug` UNIQUE and `status`.
- **`faqs`**: Global or entity-linked FAQs (`college_id`, `course_id`, `exam_id`).
- **`media`**: Uploaded asset metadata referencing Supabase Storage buckets.
- **`seo_metadata`**: Dynamic SEO metadata for pages and entities.
- **`site_settings`**: Platform configuration JSONB store.
- **`activity_logs`**: Audit trail of admin actions.

---

## 3. Admin Form-to-Database Mapping

| Admin Module / Form | Database Tables Written / Read |
| :--- | :--- |
| College Form (`/admin/colleges/create`, `[id]/edit`) | `colleges`, `college_locations`, `college_courses`, `college_fees`, `college_admissions`, `college_placements`, `college_rankings`, `college_facilities`, `college_gallery`, `seo_metadata` |
| Course Form (`/admin/courses`) | `courses`, `course_categories` |
| Exam Form (`/admin/exams`) | `exams`, `exam_categories`, `exam_dates`, `exam_colleges`, `exam_faqs` |
| Admissions Form (`/admin/admissions`) | `college_admissions` |
| Predictor Form (`/admin/predictors`) | `cutoff_data`, `predictor_categories`, `predictor_rules` |
| Blog Form (`/admin/blogs`) | `blogs`, `blog_categories`, `blog_tags` |
| FAQ Form (`/admin/faqs`) | `faqs` |
| Enquiry CRM (`/admin/enquiries`) | `enquiries`, `enquiry_notes`, `enquiry_followups` |
| User Management (`/admin/users`) | `profiles`, `saved_colleges`, `enquiries` |
| Media Library (`/admin/media`) | `media` + Supabase Storage (`college-logos`, `college-images`, `college-gallery`, `blog-images`, `exam-images`, `website-assets`) |
| SEO Management (`/admin/seo`) | `seo_metadata` |
| Roles & Permissions (`/admin/roles`) | `admin_roles`, `admin_permissions`, `admin_role_permissions`, `admin_profiles` |
| Settings (`/admin/settings`) | `site_settings`, `admin_profiles` |
