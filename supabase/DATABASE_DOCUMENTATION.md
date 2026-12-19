# CampusGuide Supabase Database Documentation

> **Audit Scope & Verification Notice:** This document was produced through a read-only audit of the CampusGuide monorepo (`supabase/`, `packages/shared/`, `apps/admin/`, `apps/web/`, and `docs/`) plus read-only REST/Storage API probes against the live Supabase project (`https://nbtztdimzcqthqbytvjm.supabase.co`). Live PostgREST OpenAPI inspection confirmed all **40 tables** exist in the live `public` schema and all **6 public Storage buckets** exist (currently empty). However, live table row queries (`SELECT`) could **not** read records because the live database returns PostgreSQL `42501: permission denied for table colleges` for both `anon` (HTTP `401`) and `service_role` (HTTP `403`), indicating missing schema/table `GRANT` privileges on `public`. Additionally, root `.env` currently holds the Supabase Dashboard URL (`https://supabase.com/dashboard/project/nbtztdimzcqthqbytvjm`) instead of the Project API URL (`https://nbtztdimzcqthqbytvjm.supabase.co`), and `apps/admin/.env.local` has `NEXT_PUBLIC_SUPABASE_URL` empty. All detailed column schemas, constraints, RLS rules, and integration details below are verified from the repository's SQL migrations, seed files, TypeScript types, and application source code.

---

## 1. Project Database Overview

CampusGuide uses a **PostgreSQL 15** database managed via **Supabase** (`project_id = "campusguide"`) supporting a modular monolithic monorepo:

- **`supabase/`**: Declarative configuration (`config.toml`), 4 ordered SQL migrations defining **42 tables**, **1 SQL view** (`college_rating_stats`), **8 custom enums**, **23 custom indexes**, **3 PL/pgSQL / SQL functions**, **28 `updated_at` triggers**, **Row Level Security (RLS)** policies on all 42 tables, **6 public Storage buckets**, and initial seed data (`seed.sql`).
- **`apps/admin/`**: Next.js 15 App Router internal admin panel with complete Supabase SSR/client/admin integration, RBAC authentication, and CRUD API endpoints across all modules (including College Reviews moderation and Scholarships management).
- **`apps/web/`**: Next.js 15 App Router public discovery website. Currently renders static data from `apps/web/lib/data.ts` and does not yet have `@supabase/supabase-js` or `@supabase/ssr` installed or wired.
- **`packages/shared/`**: Shared TypeScript types (`types/database.ts`, `types/index.ts`), Zod schemas (`schemas/index.ts`), constants (`constants/index.ts`), and formatters (`utils/index.ts`).

### Migration Execution Order
1. `supabase/migrations/20261210000001_initial_schema.sql` — Extensions (`pgcrypto`), 5 enums, `set_updated_at()`, 36 core tables, 10 indexes, 23 `updated_at` triggers.
2. `supabase/migrations/20261210000002_rls_and_storage.sql` — Security helper functions (`is_active_admin()`, `has_admin_permission()`), RLS enablement on the initial 36 tables, all RLS policies, 6 public Storage buckets, and `storage.objects` policies.
3. `supabase/migrations/20261210000003_finalize_schema_alignment.sql` — 4 additional tables (`exam_categories`, `comparison_colleges`, `user_notifications`, `predictor_history`), `exams.category_id` FK column, 3 `CHECK` constraints, 9 indexes, 3 `updated_at` triggers, RLS policies on the 4 new tables, and 5 default `exam_categories` seed rows.
4. `supabase/migrations/20261218000001_careers360_enhancements.sql` — 3 new enums (`review_status`, `scholarship_type`, `scholarship_amount_type`), additive columns on `colleges` (`is_featured`, `featured_rank`, `brochure_url`), `college_courses` (`total_seats`, `study_mode`), and `college_admissions` (`application_url`), 2 new tables (`college_reviews`, `college_scholarships`), 1 view (`college_rating_stats`), 4 indexes, 2 `updated_at` triggers, 4 granular permissions (`reviews:read/write`, `scholarships:read/write`), RLS for new tables, and tightened public `SELECT` RLS policies on all 8 existing college child tables.
5. `supabase/seed.sql` — Default admin roles (5), admin permissions (25 + 4 added in `20261218000001` = 29 total), course categories (6), blog categories (4), and site settings (3).

---

## 2. Supabase Configuration

### `supabase/config.toml`
| Setting | Value | Notes |
| :--- | :--- | :--- |
| `project_id` | `"campusguide"` | Local CLI project identifier |
| `[api]` | `enabled = true`, `port = 54321` | Schemas exposed: `["public", "storage"]`; `max_rows = 1000` |
| `[db]` | `port = 54322`, `major_version = 15` | PostgreSQL 15 |
| `[storage]` | `enabled = true`, `file_size_limit = "10MiB"` | Matches `/api/media/upload` 10 MB limit (note: `ImageUploader.tsx` caps client upload at 5 MB) |
| `[auth]` | `enabled = true`, `enable_signup = false` | `site_url = "http://localhost:3000"`; redirects to `/admin/login`, `/admin/dashboard` |

### Environment Variables (Names Only — Values Never Exposed)
Checked in `.env.example`, `.env`, `apps/admin/.env.example`, and `apps/admin/.env.local`:

| Variable Name | Purpose | `.env` Status | `apps/admin/.env.local` Status | Used By |
| :--- | :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project REST/Auth URL | Set to Dashboard URL (`https://supabase.com/dashboard/project/nbtztdimzcqthqbytvjm` — **incorrect**, should be `https://nbtztdimzcqthqbytvjm.supabase.co`) | Empty | `apps/admin` (`client.ts`, `server.ts`, `admin.ts`, `middleware.ts`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anonymous / publishable key (RLS-enforced) | Set | Set | `apps/admin` (`client.ts`, `server.ts`, `middleware.ts`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Privileged server-only / secret key (bypasses RLS) | Set | Set | `apps/admin/src/lib/supabase/admin.ts` |
| `NEXT_PUBLIC_APP_URL` | Base application URL (`http://localhost:3000`) | Set | Set | App metadata / redirects |

> **Note:** `apps/web` currently defines no `.env*` files and reads no Supabase environment variables.

### PostgreSQL Enums (`20261210000001` & `20261218000001`)
| Enum Name | Allowed Values |
| :--- | :--- |
| `publication_status` | `'DRAFT'`, `'PUBLISHED'`, `'SCHEDULED'`, `'ARCHIVED'` |
| `verification_status` | `'PENDING'`, `'VERIFIED'`, `'NEEDS_REVIEW'`, `'REJECTED'` |
| `college_type` | `'PRIVATE'`, `'GOVERNMENT'`, `'DEEMED'`, `'AUTONOMOUS'`, `'PUBLIC_PRIVATE'` |
| `lead_status` | `'NEW'`, `'CONTACTED'`, `'INTERESTED'`, `'FOLLOW_UP_REQUIRED'`, `'CONVERTED'`, `'NOT_INTERESTED'`, `'CLOSED'` |
| `account_status` | `'ACTIVE'`, `'INACTIVE'`, `'SUSPENDED'` |
| `review_status` *(added `20261218000001`)* | `'PENDING'`, `'APPROVED'`, `'REJECTED'` |
| `scholarship_type` *(added `20261218000001`)* | `'MERIT'`, `'NEED_BASED'`, `'CATEGORY_BASED'`, `'OTHER'` |
| `scholarship_amount_type` *(added `20261218000001`)* | `'FIXED'`, `'PERCENTAGE'`, `'VARIABLE'` |

---

## 3. Complete Table Inventory

Total tables defined in migrations (`public` schema): **42 tables** (36 from `000001` + 4 from `000003` + 2 from `20261218000001`) plus **1 SQL View** (`college_rating_stats`). All 42 tables have RLS enabled. Note: the live Supabase project currently has the first 40 tables applied; `20261218000001_careers360_enhancements.sql` must be executed on the live database.

| # | Table Name | Domain | Migration | In `packages/shared/types/database.ts` | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `admin_roles` | Admin & RBAC | `000001` | Yes | Role definitions (`SUPER_ADMIN`, `CONTENT_MANAGER`, etc.) |
| 2 | `admin_permissions` | Admin & RBAC | `000001` | Yes | Granular module:action permissions |
| 3 | `admin_role_permissions` | Admin & RBAC | `000001` | Yes | M:N bridge between roles and permissions |
| 4 | `admin_profiles` | Admin & RBAC | `000001` | Yes | Admin user profiles linked 1:1 to `auth.users` |
| 5 | `course_categories` | Courses | `000001` | Yes | High-level course categories (Engineering, Management, etc.) |
| 6 | `courses` | Courses | `000001` | Yes | Master course catalog |
| 7 | `colleges` | Colleges | `000001` | Yes | Core college/institution records |
| 8 | `college_locations` | Colleges | `000001` | Yes | 1:1 address & geo-coordinates for colleges |
| 9 | `college_courses` | Colleges | `000001` | Yes | M:N bridge linking colleges to courses with specializations |
| 10 | `college_fees` | Colleges | `000001` | Yes | Fee structures per college / college course |
| 11 | `college_admissions` | Colleges | `000001` | Yes | Admission cycles, eligibility, deadlines, counselling info |
| 12 | `college_placements` | Colleges | `000001` | Yes | Placement statistics, packages, top recruiters |
| 13 | `college_rankings` | Colleges | `000001` | Yes | Agency rankings, NIRF rank, NAAC grade, accreditations |
| 14 | `college_facilities` | Colleges | `000001` | Yes | Campus facilities per college |
| 15 | `college_gallery` | Colleges | `000001` | Yes | Ordered campus gallery images |
| 16 | `exams` | Exams | `000001` | Yes | Entrance exam profiles |
| 17 | `exam_dates` | Exams | `000001` | Yes | Important exam dates and event schedules |
| 18 | `exam_colleges` | Exams | `000001` | Yes | M:N bridge linking exams and accepting colleges |
| 19 | `exam_faqs` | Exams | `000001` | Yes | Exam-specific FAQs |
| 20 | `exam_categories` | Exams | `000003` | Yes | Exam category taxonomy |
| 21 | `predictor_categories` | Predictors | `000001` | **No** | Predictor categories linked to exams |
| 22 | `predictor_rules` | Predictors | `000001` | **No** | Domicile and quota rules per predictor category |
| 23 | `cutoff_data` | Predictors | `000001` | Yes | Historical opening/closing rank cutoffs |
| 24 | `predictor_history` | Predictors | `000003` | Yes | Student predictor query history log |
| 25 | `blog_categories` | Content | `000001` | Yes | Editorial blog categories |
| 26 | `blog_tags` | Content | `000001` | **No** | Blog tag taxonomy (standalone table; `blogs.tags` uses `TEXT[]`) |
| 27 | `blogs` | Content | `000001` | Yes | Editorial articles, news, alerts |
| 28 | `faqs` | Content | `000001` | Yes | Global or college/course/exam-linked FAQs |
| 29 | `profiles` | Students | `000001` | Yes | Registered student profiles linked 1:1 to `auth.users` |
| 30 | `saved_colleges` | Students | `000001` | Yes | Student bookmarked colleges |
| 31 | `college_comparisons` | Students | `000001` | Yes | Saved student college comparison lists |
| 32 | `comparison_colleges` | Students | `000003` | Yes | Normalized M:N bridge for `college_comparisons` |
| 33 | `user_notifications` | Students | `000003` | Yes | Per-student notification inbox |
| 34 | `enquiries` | CRM | `000001` | Yes | Student counselling/admission leads |
| 35 | `enquiry_notes` | CRM | `000001` | **No** | Internal admin notes attached to enquiries |
| 36 | `enquiry_followups` | CRM | `000001` | **No** | Scheduled follow-ups for enquiries |
| 37 | `media` | System | `000001` | Yes | Uploaded image/asset metadata referencing Storage buckets |
| 38 | `seo_metadata` | System | `000001` | Yes | Entity-level and page-level SEO tags |
| 39 | `site_settings` | System | `000001` | Yes | JSONB platform configuration store |
| 40 | `activity_logs` | System | `000001` | Yes | Admin audit trail |
| 41 | `college_reviews` | Colleges | `20261218000001` | Yes | Student college reviews, 1–5 ratings, and admin moderation |
| 42 | `college_scholarships` | Colleges | `20261218000001` | Yes | Merit, need-based, and category scholarships per college |

> **Views:** `college_rating_stats` (`20261218000001`, typed in `Database['public']['Views']`) aggregates `average_rating` and `review_count` from `APPROVED` rows in `college_reviews`.
>
> **College-related tables:** 12 core/child/junction college tables (`colleges`, `college_locations`, `college_courses`, `college_fees`, `college_admissions`, `college_placements`, `college_rankings`, `college_facilities`, `college_gallery`, `college_reviews`, `college_scholarships`, `exam_colleges`), plus 6 cross-domain tables with foreign keys or array references to `colleges` (`cutoff_data`, `faqs`, `saved_colleges`, `comparison_colleges`, `enquiries`, plus `college_comparisons.college_ids` / `blogs.related_college_ids` / `seo_metadata` polymorphic `entity_id`).

---

## 4. Detailed Table Schemas

### 4.1 Admin & RBAC Domain

#### `admin_roles`
- **Purpose:** Stores internal RBAC role definitions.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `name`: `TEXT` NOT NULL
  - `slug`: `TEXT` NOT NULL UNIQUE
  - `description`: `TEXT` NULL
  - `is_system`: `BOOLEAN` NOT NULL `DEFAULT FALSE`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `admin_permissions`
- **Purpose:** Stores atomic module/action permissions.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `module`: `TEXT` NOT NULL
  - `action`: `TEXT` NOT NULL
  - `slug`: `TEXT` NOT NULL UNIQUE
  - `description`: `TEXT` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `admin_role_permissions`
- **Purpose:** M:N junction linking `admin_roles` and `admin_permissions`.
- **Constraints:** `UNIQUE(role_id, permission_id)`
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `role_id`: `UUID` NOT NULL FK → `admin_roles(id)` `ON DELETE CASCADE`
  - `permission_id`: `UUID` NOT NULL FK → `admin_permissions(id)` `ON DELETE CASCADE`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `admin_profiles`
- **Purpose:** Admin user accounts linked 1:1 to Supabase Auth (`auth.users`).
- **Columns:**
  - `id`: `UUID` PK FK → `auth.users(id)` `ON DELETE CASCADE`
  - `email`: `TEXT` NOT NULL UNIQUE
  - `full_name`: `TEXT` NOT NULL
  - `avatar_url`: `TEXT` NULL
  - `phone`: `TEXT` NULL
  - `role_id`: `UUID` NOT NULL FK → `admin_roles(id)` (default `RESTRICT`)
  - `is_active`: `BOOLEAN` NOT NULL `DEFAULT TRUE`
  - `last_login_at`: `TIMESTAMPTZ` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

---

### 4.2 Courses Domain

#### `course_categories`
- **Purpose:** Course stream/category grouping.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `name`: `TEXT` NOT NULL
  - `slug`: `TEXT` NOT NULL UNIQUE
  - `description`: `TEXT` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `courses`
- **Purpose:** Master catalog of academic courses/degrees.
- **Indexes:** `idx_courses_status ON courses(status) WHERE deleted_at IS NULL`, `idx_courses_name ON courses(name)`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `name`: `TEXT` NOT NULL
  - `slug`: `TEXT` NOT NULL UNIQUE
  - `category_id`: `UUID` NULL FK → `course_categories(id)` `ON DELETE SET NULL`
  - `level`: `TEXT` NOT NULL (e.g., UG, PG, Diploma)
  - `stream`: `TEXT` NOT NULL (e.g., Engineering, Management)
  - `degree`: `TEXT` NOT NULL (e.g., B.Tech, MBA)
  - `duration`: `TEXT` NOT NULL
  - `eligibility`: `TEXT` NULL
  - `description`: `TEXT` NULL
  - `career_opportunities`: `TEXT` NULL
  - `entrance_exams`: `TEXT[]` NULL `DEFAULT '{}'`
  - `seo_title`: `TEXT` NULL
  - `seo_description`: `TEXT` NULL
  - `status`: `publication_status` NOT NULL `DEFAULT 'DRAFT'`
  - `created_by`: `UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`
  - `deleted_at`: `TIMESTAMPTZ` NULL (soft delete)
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

---

### 4.3 Colleges Domain

#### `colleges`
- **Purpose:** Core college/university institution record.
- **Constraints:** `chk_colleges_views_nonneg CHECK (views_count >= 0)` (migration `000003`).
- **Indexes:** `idx_colleges_status ON colleges(status) WHERE deleted_at IS NULL`, `idx_colleges_slug ON colleges(slug)`, `idx_colleges_name ON colleges(name)`, `idx_colleges_featured ON colleges(is_featured, featured_rank ASC NULLS LAST) WHERE status = 'PUBLISHED' AND deleted_at IS NULL AND is_featured = TRUE` *(added in `20261218000001`)*.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `name`: `TEXT` NOT NULL
  - `slug`: `TEXT` NOT NULL UNIQUE
  - `code`: `TEXT` NULL UNIQUE
  - `logo_url`: `TEXT` NULL
  - `cover_image_url`: `TEXT` NULL
  - `college_type`: `college_type` NOT NULL `DEFAULT 'PRIVATE'`
  - `category`: `TEXT` NULL
  - `established_year`: `INTEGER` NULL
  - `official_website`: `TEXT` NULL
  - `contact_email`: `TEXT` NULL
  - `contact_phone`: `TEXT` NULL
  - `affiliated_university`: `TEXT` NULL
  - `accreditation`: `TEXT` NULL
  - `is_featured`: `BOOLEAN` NOT NULL `DEFAULT FALSE` *(added in `20261218000001`)*
  - `featured_rank`: `INTEGER` NULL *(added in `20261218000001`)*
  - `brochure_url`: `TEXT` NULL *(added in `20261218000001`)*
  - `short_description`: `TEXT` NULL
  - `full_description`: `TEXT` NULL
  - `about_college`: `TEXT` NULL
  - `key_highlights`: `TEXT` NULL
  - `mission`: `TEXT` NULL
  - `vision`: `TEXT` NULL
  - `information_source`: `TEXT` NULL
  - `source_url`: `TEXT` NULL
  - `last_verified_at`: `TIMESTAMPTZ` NULL
  - `verification_status`: `verification_status` NOT NULL `DEFAULT 'PENDING'`
  - `internal_notes`: `TEXT` NULL
  - `status`: `publication_status` NOT NULL `DEFAULT 'DRAFT'`
  - `views_count`: `INTEGER` NOT NULL `DEFAULT 0`
  - `created_by`: `UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`
  - `deleted_at`: `TIMESTAMPTZ` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_locations`
- **Purpose:** 1:1 physical address & coordinates for a college.
- **Indexes:** `idx_college_locations_city_state ON college_locations(city, state)`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL UNIQUE FK → `colleges(id)` `ON DELETE CASCADE`
  - `country`: `TEXT` NOT NULL `DEFAULT 'India'`
  - `state`: `TEXT` NOT NULL
  - `city`: `TEXT` NOT NULL
  - `full_address`: `TEXT` NULL
  - `pin_code`: `TEXT` NULL
  - `latitude`: `DOUBLE PRECISION` NULL
  - `longitude`: `DOUBLE PRECISION` NULL
  - `google_maps_url`: `TEXT` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_courses`
- **Purpose:** M:N junction between `colleges` and `courses` with campus-specific overrides.
- **Constraints:** `UNIQUE(college_id, course_id, specialization)`, `chk_college_courses_total_seats CHECK (total_seats IS NULL OR total_seats >= 0)`, `chk_college_courses_study_mode CHECK (study_mode IS NULL OR study_mode IN ('Regular', 'Online', 'Distance', 'Hybrid'))` *(added in `20261218000001`)*.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `course_id`: `UUID` NOT NULL FK → `courses(id)` `ON DELETE CASCADE`
  - `degree`: `TEXT` NULL
  - `specialization`: `TEXT` NULL
  - `duration`: `TEXT` NULL
  - `eligibility`: `TEXT` NULL
  - `entrance_exam`: `TEXT` NULL
  - `total_seats`: `INTEGER` NULL *(added in `20261218000001`)*
  - `study_mode`: `TEXT` NULL *(added in `20261218000001`)*
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_fees`
- **Purpose:** Fee records linked to a college and optionally a specific `college_courses` entry.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `college_course_id`: `UUID` NULL FK → `college_courses(id)` `ON DELETE CASCADE`
  - `annual_fee`: `NUMERIC(12, 2)` NULL
  - `total_fee`: `NUMERIC(12, 2)` NULL
  - `currency`: `TEXT` NOT NULL `DEFAULT 'INR'`
  - `fee_notes`: `TEXT` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_admissions`
- **Purpose:** Admission cycles, deadlines, eligibility, and counselling details per college.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `academic_year`: `TEXT` NULL
  - `admission_process`: `TEXT` NULL
  - `eligibility_criteria`: `TEXT` NULL
  - `entrance_exams`: `TEXT[]` NULL `DEFAULT '{}'`
  - `application_start_date`: `DATE` NULL
  - `application_end_date`: `DATE` NULL
  - `application_url`: `TEXT` NULL *(added in `20261218000001`)*
  - `counselling_details`: `TEXT` NULL
  - `required_documents`: `TEXT` NULL
  - `notification_title`: `TEXT` NULL
  - `status`: `publication_status` NOT NULL `DEFAULT 'DRAFT'`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_placements`
- **Purpose:** Annual placement figures and recruiter lists per college.
- **Constraints:** `chk_placements_pct CHECK (placement_percentage IS NULL OR (placement_percentage >= 0 AND placement_percentage <= 100))` (migration `000003`).
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `placement_year`: `INTEGER` NULL
  - `average_package`: `NUMERIC(12, 2)` NULL
  - `median_package`: `NUMERIC(12, 2)` NULL
  - `highest_package`: `NUMERIC(12, 2)` NULL
  - `placement_percentage`: `NUMERIC(5, 2)` NULL
  - `top_recruiters`: `TEXT[]` NULL `DEFAULT '{}'`
  - `placement_report_url`: `TEXT` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_rankings`
- **Purpose:** External rankings (NIRF, etc.) and accreditation grades (NAAC) per college.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `agency`: `TEXT` NOT NULL
  - `rank_position`: `TEXT` NOT NULL
  - `ranking_year`: `INTEGER` NULL
  - `accreditation`: `TEXT` NULL
  - `naac_grade`: `TEXT` NULL
  - `nirf_ranking`: `INTEGER` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_facilities`
- **Purpose:** Boolean facility checklist per college.
- **Constraints:** `UNIQUE(college_id, name)`
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `name`: `TEXT` NOT NULL
  - `is_available`: `BOOLEAN` NOT NULL `DEFAULT TRUE`
  - `description`: `TEXT` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_gallery`
- **Purpose:** Ordered campus photos per college.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `image_url`: `TEXT` NOT NULL
  - `storage_path`: `TEXT` NULL
  - `title`: `TEXT` NULL *(added in `20261218000001`)*
  - `caption`: `TEXT` NULL
  - `sort_order`: `INTEGER` NOT NULL `DEFAULT 0`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_reviews` *(added in `20261218000001`)*
- **Purpose:** Student reviews and 1–5 ratings for colleges with admin moderation.
- **Constraints:** `UNIQUE(college_id, user_id)` (prevents duplicate reviews by the same user for the same college), `CHECK (rating >= 1 AND rating <= 5)`.
- **Indexes:** `idx_college_reviews_college_status`, `idx_college_reviews_user`, `idx_college_reviews_created`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `user_id`: `UUID` NOT NULL FK → `profiles(id)` `ON DELETE CASCADE`
  - `rating`: `NUMERIC(2, 1)` NOT NULL
  - `review_title`: `TEXT` NOT NULL
  - `review_content`: `TEXT` NOT NULL
  - `course_id`: `UUID` NULL FK → `courses(id)` `ON DELETE SET NULL`
  - `academic_year`: `TEXT` NULL
  - `status`: `review_status` NOT NULL `DEFAULT 'PENDING'`
  - `admin_response`: `TEXT` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `college_scholarships` *(added in `20261218000001`)*
- **Purpose:** College-linked merit, need-based, and category scholarships.
- **Constraints:** `CHECK (amount IS NULL OR amount >= 0)`, `CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED'))`.
- **Indexes:** `idx_college_scholarships_college_status`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `name`: `TEXT` NOT NULL
  - `description`: `TEXT` NOT NULL
  - `scholarship_type`: `scholarship_type` NOT NULL `DEFAULT 'MERIT'`
  - `amount`: `NUMERIC(12, 2)` NULL
  - `amount_type`: `scholarship_amount_type` NOT NULL `DEFAULT 'FIXED'`
  - `eligibility_criteria`: `TEXT` NULL
  - `application_start_date`: `DATE` NULL
  - `application_deadline`: `DATE` NULL
  - `application_url`: `TEXT` NULL
  - `status`: `publication_status` NOT NULL `DEFAULT 'DRAFT'`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

---

### 4.4 Exams Domain

#### `exam_categories` *(added in `000003`)*
- **Purpose:** Standardized entrance exam categories.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `name`: `TEXT` NOT NULL
  - `slug`: `TEXT` NOT NULL UNIQUE
  - `description`: `TEXT` NULL
  - `is_active`: `BOOLEAN` NOT NULL `DEFAULT TRUE`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `exams`
- **Purpose:** Entrance examination profiles.
- **Indexes:** `idx_exams_status ON exams(status) WHERE deleted_at IS NULL`, `idx_exams_name ON exams(name)`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `name`: `TEXT` NOT NULL
  - `slug`: `TEXT` NOT NULL UNIQUE
  - `logo_url`: `TEXT` NULL
  - `category`: `TEXT` NOT NULL
  - `category_id`: `UUID` NULL FK → `exam_categories(id)` `ON DELETE SET NULL` *(added in `000003`)*
  - `conducting_authority`: `TEXT` NULL
  - `exam_mode`: `TEXT` NULL
  - `eligibility`: `TEXT` NULL
  - `syllabus`: `TEXT` NULL
  - `exam_pattern`: `TEXT` NULL
  - `application_process`: `TEXT` NULL
  - `official_website`: `TEXT` NULL
  - `seo_title`: `TEXT` NULL
  - `seo_description`: `TEXT` NULL
  - `status`: `publication_status` NOT NULL `DEFAULT 'DRAFT'`
  - `views_count`: `INTEGER` NOT NULL `DEFAULT 0`
  - `created_by`: `UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`
  - `deleted_at`: `TIMESTAMPTZ` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `exam_dates`
- **Purpose:** Timeline of exam milestones (registration, admit card, exam date, result).
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `exam_id`: `UUID` NOT NULL FK → `exams(id)` `ON DELETE CASCADE`
  - `title`: `TEXT` NOT NULL
  - `event_type`: `TEXT` NOT NULL
  - `event_date`: `DATE` NULL
  - `end_date`: `DATE` NULL
  - `is_tentative`: `BOOLEAN` NOT NULL `DEFAULT FALSE`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `exam_colleges`
- **Purpose:** M:N junction linking entrance exams to accepting colleges.
- **Constraints:** `UNIQUE(exam_id, college_id)`
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `exam_id`: `UUID` NOT NULL FK → `exams(id)` `ON DELETE CASCADE`
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `exam_faqs`
- **Purpose:** Exam-specific FAQ entries.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `exam_id`: `UUID` NOT NULL FK → `exams(id)` `ON DELETE CASCADE`
  - `question`: `TEXT` NOT NULL
  - `answer`: `TEXT` NOT NULL
  - `display_order`: `INTEGER` NOT NULL `DEFAULT 0`
  - `is_active`: `BOOLEAN` NOT NULL `DEFAULT TRUE`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

---

### 4.5 Predictor Domain

#### `predictor_categories`
- **Purpose:** Predictor tools grouped by exam.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `name`: `TEXT` NOT NULL
  - `slug`: `TEXT` NOT NULL UNIQUE
  - `exam_id`: `UUID` NULL FK → `exams(id)` `ON DELETE SET NULL`
  - `description`: `TEXT` NULL
  - `is_active`: `BOOLEAN` NOT NULL `DEFAULT TRUE`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `predictor_rules`
- **Purpose:** Quota/domicile configuration per predictor category and year.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `predictor_category_id`: `UUID` NOT NULL FK → `predictor_categories(id)` `ON DELETE CASCADE`
  - `academic_year`: `INTEGER` NOT NULL
  - `domicile_rule`: `TEXT` NOT NULL
  - `quota_name`: `TEXT` NOT NULL
  - `notes`: `TEXT` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `cutoff_data`
- **Purpose:** Historical rank cutoffs per college, course, exam, round, category, and domicile.
- **Constraints:** `chk_cutoff_ranks CHECK (opening_rank >= 0 AND closing_rank >= opening_rank)` (migration `000003`).
- **Indexes:** `idx_cutoff_data_lookup ON cutoff_data(exam_id, academic_year, category_name)`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `predictor_category_id`: `UUID` NULL FK → `predictor_categories(id)` `ON DELETE SET NULL`
  - `college_id`: `UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `course_id`: `UUID` NULL FK → `courses(id)` `ON DELETE SET NULL`
  - `exam_id`: `UUID` NULL FK → `exams(id)` `ON DELETE SET NULL`
  - `academic_year`: `INTEGER` NOT NULL
  - `round_number`: `INTEGER` NOT NULL `DEFAULT 1`
  - `category_name`: `TEXT` NOT NULL
  - `domicile`: `TEXT` NOT NULL `DEFAULT 'All India'`
  - `opening_rank`: `INTEGER` NOT NULL
  - `closing_rank`: `INTEGER` NOT NULL
  - `source_url`: `TEXT` NULL
  - `is_verified`: `BOOLEAN` NOT NULL `DEFAULT FALSE`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `predictor_history` *(added in `000003`)*
- **Purpose:** Logs user predictor rank queries and result counts.
- **Indexes:** `idx_predictor_history_user ON predictor_history(user_id, created_at DESC)`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `user_id`: `UUID` NULL FK → `profiles(id)` `ON DELETE SET NULL`
  - `exam_id`: `UUID` NULL FK → `exams(id)` `ON DELETE SET NULL`
  - `predictor_category_id`: `UUID` NULL FK → `predictor_categories(id)` `ON DELETE SET NULL`
  - `academic_year`: `INTEGER` NOT NULL
  - `user_rank`: `INTEGER` NOT NULL `CHECK (user_rank > 0)`
  - `category_name`: `TEXT` NOT NULL
  - `domicile`: `TEXT` NOT NULL `DEFAULT 'All India'`
  - `matched_college_count`: `INTEGER` NOT NULL `DEFAULT 0` `CHECK (matched_college_count >= 0)`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

---

### 4.6 Content Domain (Blogs & FAQs)

#### `blog_categories`
- **Columns:** `id` (`UUID` PK), `name` (`TEXT` NOT NULL), `slug` (`TEXT` NOT NULL UNIQUE), `description` (`TEXT` NULL), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

#### `blog_tags`
- **Columns:** `id` (`UUID` PK), `name` (`TEXT` NOT NULL), `slug` (`TEXT` NOT NULL UNIQUE), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

#### `blogs`
- **Indexes:** `idx_blogs_status ON blogs(status) WHERE deleted_at IS NULL`, `idx_blogs_title ON blogs(title)`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `title`: `TEXT` NOT NULL
  - `slug`: `TEXT` NOT NULL UNIQUE
  - `short_description`: `TEXT` NULL
  - `featured_image_url`: `TEXT` NULL
  - `author_id`: `UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`
  - `author_name`: `TEXT` NULL
  - `category_id`: `UUID` NULL FK → `blog_categories(id)` `ON DELETE SET NULL`
  - `tags`: `TEXT[]` NULL `DEFAULT '{}'`
  - `content`: `TEXT` NOT NULL
  - `table_of_contents`: `JSONB` NULL `DEFAULT '[]'::jsonb`
  - `related_college_ids`: `UUID[]` NULL `DEFAULT '{}'`
  - `related_exam_ids`: `UUID[]` NULL `DEFAULT '{}'`
  - `seo_title`: `TEXT` NULL
  - `seo_description`: `TEXT` NULL
  - `canonical_url`: `TEXT` NULL
  - `status`: `publication_status` NOT NULL `DEFAULT 'DRAFT'`
  - `published_at`: `TIMESTAMPTZ` NULL
  - `scheduled_at`: `TIMESTAMPTZ` NULL
  - `views_count`: `INTEGER` NOT NULL `DEFAULT 0`
  - `deleted_at`: `TIMESTAMPTZ` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `faqs`
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `question`: `TEXT` NOT NULL
  - `answer`: `TEXT` NOT NULL
  - `category`: `TEXT` NOT NULL `DEFAULT 'General'`
  - `college_id`: `UUID` NULL FK → `colleges(id)` `ON DELETE CASCADE`
  - `course_id`: `UUID` NULL FK → `courses(id)` `ON DELETE CASCADE`
  - `exam_id`: `UUID` NULL FK → `exams(id)` `ON DELETE CASCADE`
  - `display_order`: `INTEGER` NOT NULL `DEFAULT 0`
  - `is_active`: `BOOLEAN` NOT NULL `DEFAULT TRUE`
  - `created_by`: `UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

---

### 4.7 Students, Comparisons, Notifications & CRM Domain

#### `profiles`
- **Indexes:** `idx_profiles_email ON profiles(email)`.
- **Columns:**
  - `id`: `UUID` PK FK → `auth.users(id)` `ON DELETE CASCADE`
  - `email`: `TEXT` NOT NULL UNIQUE
  - `full_name`: `TEXT` NULL
  - `phone`: `TEXT` NULL
  - `city`: `TEXT` NULL
  - `state`: `TEXT` NULL
  - `email_verified`: `BOOLEAN` NOT NULL `DEFAULT FALSE`
  - `status`: `account_status` NOT NULL `DEFAULT 'ACTIVE'`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `saved_colleges`
- **Constraints:** `UNIQUE(user_id, college_id)`
- **Columns:** `id` (`UUID` PK), `user_id` (`UUID` NOT NULL FK → `profiles(id)` `ON DELETE CASCADE`), `college_id` (`UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

#### `college_comparisons`
- **Columns:** `id` (`UUID` PK), `user_id` (`UUID` NOT NULL FK → `profiles(id)` `ON DELETE CASCADE`), `college_ids` (`UUID[]` NOT NULL), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

#### `comparison_colleges` *(added in `000003`)*
- **Constraints:** `UNIQUE(comparison_id, college_id)`
- **Columns:** `id` (`UUID` PK), `comparison_id` (`UUID` NOT NULL FK → `college_comparisons(id)` `ON DELETE CASCADE`), `college_id` (`UUID` NOT NULL FK → `colleges(id)` `ON DELETE CASCADE`), `sort_order` (`INTEGER` NOT NULL `DEFAULT 0`), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

#### `user_notifications` *(added in `000003`)*
- **Indexes:** `idx_user_notifications_user ON user_notifications(user_id, is_read)`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `user_id`: `UUID` NOT NULL FK → `profiles(id)` `ON DELETE CASCADE`
  - `title`: `TEXT` NOT NULL
  - `message`: `TEXT` NOT NULL
  - `notification_type`: `TEXT` NOT NULL `DEFAULT 'general'` `CHECK (notification_type IN ('general', 'admission', 'exam', 'enquiry', 'system'))`
  - `action_url`: `TEXT` NULL
  - `is_read`: `BOOLEAN` NOT NULL `DEFAULT FALSE`
  - `read_at`: `TIMESTAMPTZ` NULL
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `enquiries`
- **Indexes:** `idx_enquiries_status ON enquiries(lead_status)`, `idx_enquiries_counsellor ON enquiries(assigned_counsellor_id)`, `idx_enquiries_email ON enquiries(email)`, `idx_enquiries_created_at ON enquiries(created_at DESC)`.
- **Columns:**
  - `id`: `UUID` PK (`DEFAULT gen_random_uuid()`)
  - `user_id`: `UUID` NULL FK → `profiles(id)` `ON DELETE SET NULL`
  - `student_name`: `TEXT` NOT NULL
  - `phone`: `TEXT` NOT NULL
  - `email`: `TEXT` NOT NULL
  - `interested_course_id`: `UUID` NULL FK → `courses(id)` `ON DELETE SET NULL`
  - `interested_course_name`: `TEXT` NULL
  - `preferred_college_id`: `UUID` NULL FK → `colleges(id)` `ON DELETE SET NULL`
  - `preferred_college_name`: `TEXT` NULL
  - `preferred_location`: `TEXT` NULL
  - `message`: `TEXT` NULL
  - `assigned_counsellor_id`: `UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`
  - `lead_status`: `lead_status` NOT NULL `DEFAULT 'NEW'`
  - `follow_up_date`: `TIMESTAMPTZ` NULL
  - `source`: `TEXT` NULL `DEFAULT 'website'`
  - `created_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`
  - `updated_at`: `TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`

#### `enquiry_notes`
- **Columns:** `id` (`UUID` PK), `enquiry_id` (`UUID` NOT NULL FK → `enquiries(id)` `ON DELETE CASCADE`), `admin_id` (`UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`), `note` (`TEXT` NOT NULL), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

#### `enquiry_followups`
- **Columns:** `id` (`UUID` PK), `enquiry_id` (`UUID` NOT NULL FK → `enquiries(id)` `ON DELETE CASCADE`), `admin_id` (`UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`), `scheduled_at` (`TIMESTAMPTZ` NOT NULL), `outcome` (`TEXT` NULL), `is_completed` (`BOOLEAN` NOT NULL `DEFAULT FALSE`), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`), `updated_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

---

### 4.8 System Domain

#### `media`
- **Columns:** `id` (`UUID` PK), `file_name` (`TEXT` NOT NULL), `bucket` (`TEXT` NOT NULL), `storage_path` (`TEXT` NOT NULL), `public_url` (`TEXT` NOT NULL), `mime_type` (`TEXT` NOT NULL), `size_bytes` (`BIGINT` NOT NULL), `width` (`INTEGER` NULL), `height` (`INTEGER` NULL), `alt_text` (`TEXT` NULL), `folder` (`TEXT` NOT NULL `DEFAULT 'general-assets'`), `uploaded_by` (`UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

#### `seo_metadata`
- **Constraints:** `UNIQUE(entity_type, entity_id)`, `UNIQUE(entity_type, page_key)`
- **Columns:** `id` (`UUID` PK), `entity_type` (`TEXT` NOT NULL), `entity_id` (`UUID` NULL), `page_key` (`TEXT` NULL), `meta_title` (`TEXT` NULL), `meta_description` (`TEXT` NULL), `focus_keyword` (`TEXT` NULL), `canonical_url` (`TEXT` NULL), `og_image_url` (`TEXT` NULL), `seo_slug` (`TEXT` NULL), `robots_index` (`BOOLEAN` NOT NULL `DEFAULT TRUE`), `robots_follow` (`BOOLEAN` NOT NULL `DEFAULT TRUE`), `include_in_sitemap` (`BOOLEAN` NOT NULL `DEFAULT TRUE`), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`), `updated_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

#### `site_settings`
- **Columns:** `id` (`UUID` PK), `setting_key` (`TEXT` NOT NULL UNIQUE), `setting_group` (`TEXT` NOT NULL `DEFAULT 'general'`), `setting_value` (`JSONB` NOT NULL `DEFAULT '{}'::jsonb`), `updated_by` (`UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`), `updated_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

#### `activity_logs`
- **Indexes:** `idx_activity_logs_created ON activity_logs(created_at DESC)`.
- **Columns:** `id` (`UUID` PK), `admin_id` (`UUID` NULL FK → `admin_profiles(id)` `ON DELETE SET NULL`), `action` (`TEXT` NOT NULL), `module` (`TEXT` NOT NULL), `entity_id` (`UUID` NULL), `entity_label` (`TEXT` NULL), `metadata` (`JSONB` NULL `DEFAULT '{}'::jsonb`), `ip_address` (`TEXT` NULL), `created_at` (`TIMESTAMPTZ` NOT NULL `DEFAULT NOW()`).

---

## 5. College Data Schema

Coverage audit across the 12 requested college discovery categories:

| Category | Status | Verified Tables & Fields |
| :--- | :--- | :--- |
| **Colleges & Universities** | **Exists** | `colleges` (`id`, `name`, `slug`, `code`, `college_type`, `category`, `established_year`, `official_website`, `contact_email`, `contact_phone`, `affiliated_university`, `is_featured`, `featured_rank`, `brochure_url`, `short_description`, `full_description`, `about_college`, `key_highlights`, `mission`, `vision`, `status`, `verification_status`, `views_count`, `deleted_at`) |
| **Locations & Addresses** | **Exists** | `college_locations` (`country`, `state`, `city`, `full_address`, `pin_code`, `latitude`, `longitude`, `google_maps_url`) |
| **Courses & Streams** | **Exists** | `courses` (`name`, `slug`, `level`, `stream`, `degree`, `duration`, `eligibility`, `entrance_exams`), `course_categories` (`name`, `slug`), `college_courses` (`course_id`, `degree`, `specialization`, `duration`, `eligibility`, `entrance_exam`, `total_seats`, `study_mode`) |
| **Admissions** | **Exists** | `college_admissions` (`academic_year`, `admission_process`, `eligibility_criteria`, `entrance_exams`, `application_start_date`, `application_end_date`, `application_url`, `counselling_details`, `required_documents`, `notification_title`, `status`) |
| **Entrance Examinations** | **Exists** | `exams`, `exam_categories`, `exam_dates`, `exam_colleges`, `exam_faqs`, plus `courses.entrance_exams[]`, `college_courses.entrance_exam`, `college_admissions.entrance_exams[]` |
| **Fees & Scholarships** | **Exists** | **Fees** in `college_fees` (`annual_fee`, `total_fee`, `currency`, `fee_notes`); **Scholarships** in `college_scholarships` (`name`, `description`, `scholarship_type`, `amount`, `amount_type`, `eligibility_criteria`, `application_start_date`, `application_deadline`, `application_url`, `status`) |
| **Placements** | **Exists** | `college_placements` (`placement_year`, `average_package`, `median_package`, `highest_package`, `placement_percentage`, `top_recruiters`, `placement_report_url`) |
| **Rankings & Ratings** | **Exists** | **Rankings** in `college_rankings` (`agency`, `rank_position`, `ranking_year`, `nirf_ranking`); **Student Ratings** in `college_reviews.rating` aggregated via `college_rating_stats` (`average_rating`, `review_count`) |
| **Accreditations** | **Exists** | `colleges.accreditation` (`TEXT`) and `college_rankings.accreditation` (`TEXT`) + `college_rankings.naac_grade` (`TEXT`) |
| **Facilities** | **Exists** | `college_facilities` (`name`, `is_available`, `description`). Admin form defaults to 8 options: Library, Hostel, Laboratory, Sports, Cafeteria, Transportation, Medical Facilities, Wi-Fi. |
| **Images & Logos** | **Exists** | `colleges.logo_url`, `colleges.cover_image_url`, `college_gallery` (`image_url`, `storage_path`, `caption`, `sort_order`), `seo_metadata.og_image_url` |
| **Reviews & Student Testimonials** | **Exists** | `college_reviews` (`college_id`, `user_id`, `rating`, `review_title`, `review_content`, `course_id`, `academic_year`, `status`, `admin_response`) |

---

## 6. College Data Sample JSON

> **Verification Note:** Live PostgREST OpenAPI inspection against `https://nbtztdimzcqthqbytvjm.supabase.co` confirmed all 40 tables exist in the live database, but row-level `SELECT` queries returned PostgreSQL `42501: permission denied for table colleges` (`401` for `anon`, `403` for `service_role`) due to missing `GRANT` privileges on `public`. Therefore, live records could not be retrieved. The JSON structure below is the **exact nested object shape** returned by `GET /api/colleges/[id]` (`apps/admin/src/app/api/colleges/[id]/route.ts`) using Supabase PostgREST relational embedding, populated with synthetic schema-typed placeholder values solely to illustrate field types and nesting.

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "name": "Example Institute of Technology",
  "slug": "example-institute-of-technology",
  "code": "EIT-DEL",
  "logo_url": "https://<project-ref>.supabase.co/storage/v1/object/public/college-logos/logos/logo.webp",
  "cover_image_url": "https://<project-ref>.supabase.co/storage/v1/object/public/college-images/covers/campus.webp",
  "college_type": "GOVERNMENT",
  "category": "Engineering",
  "established_year": 1941,
  "official_website": "https://example.edu.in",
  "contact_email": "admissions@example.edu.in",
  "contact_phone": "+91-11-00000000",
  "affiliated_university": "State Technical University",
  "accreditation": "NAAC A+",
  "short_description": "Premier engineering university in Delhi NCR.",
  "full_description": "<p>Detailed overview HTML...</p>",
  "about_college": "<p>About campus...</p>",
  "key_highlights": "<p>Key highlights...</p>",
  "mission": null,
  "vision": null,
  "information_source": "Official Prospectus",
  "source_url": "https://example.edu.in/prospectus",
  "last_verified_at": "2026-12-10T00:00:00.000Z",
  "verification_status": "VERIFIED",
  "internal_notes": null,
  "status": "PUBLISHED",
  "views_count": 0,
  "created_by": "00000000-0000-0000-0000-000000000001",
  "deleted_at": null,
  "created_at": "2026-12-10T00:00:00.000Z",
  "updated_at": "2026-12-10T00:00:00.000Z",
  "college_locations": {
    "id": "00000000-0000-0000-0000-000000000002",
    "college_id": "00000000-0000-0000-0000-000000000000",
    "country": "India",
    "state": "Delhi",
    "city": "New Delhi",
    "full_address": "Shahbad Daulatpur, Bawana Road",
    "pin_code": "110042",
    "latitude": 28.7501,
    "longitude": 77.1177,
    "google_maps_url": "https://maps.google.com/?q=28.7501,77.1177",
    "created_at": "2026-12-10T00:00:00.000Z",
    "updated_at": "2026-12-10T00:00:00.000Z"
  },
  "college_courses": [
    {
      "id": "00000000-0000-0000-0000-000000000003",
      "college_id": "00000000-0000-0000-0000-000000000000",
      "course_id": "00000000-0000-0000-0000-000000000004",
      "degree": "B.Tech",
      "specialization": "Computer Science & Engineering",
      "duration": "4 Years",
      "eligibility": "10+2 PCM with 60%",
      "entrance_exam": "JEE Main",
      "created_at": "2026-12-10T00:00:00.000Z",
      "updated_at": "2026-12-10T00:00:00.000Z",
      "college_fees": [
        {
          "id": "00000000-0000-0000-0000-000000000005",
          "college_id": "00000000-0000-0000-0000-000000000000",
          "college_course_id": "00000000-0000-0000-0000-000000000003",
          "annual_fee": 236000.00,
          "total_fee": 944000.00,
          "currency": "INR",
          "fee_notes": null,
          "created_at": "2026-12-10T00:00:00.000Z",
          "updated_at": "2026-12-10T00:00:00.000Z"
        }
      ]
    }
  ],
  "college_admissions": [
    {
      "id": "00000000-0000-0000-0000-000000000006",
      "college_id": "00000000-0000-0000-0000-000000000000",
      "academic_year": "2026-27",
      "admission_process": "JAC Delhi counselling based on JEE Main CRL.",
      "eligibility_criteria": "10+2 with Physics, Chemistry, Mathematics",
      "entrance_exams": ["JEE Main"],
      "application_start_date": "2026-05-01",
      "application_end_date": "2026-06-30",
      "counselling_details": "JAC Delhi",
      "required_documents": "10th/12th marksheet, JEE scorecard",
      "notification_title": "B.Tech Admissions 2026-27",
      "status": "PUBLISHED",
      "created_at": "2026-12-10T00:00:00.000Z",
      "updated_at": "2026-12-10T00:00:00.000Z"
    }
  ],
  "college_placements": [
    {
      "id": "00000000-0000-0000-0000-000000000007",
      "college_id": "00000000-0000-0000-0000-000000000000",
      "placement_year": 2026,
      "average_package": 1520000.00,
      "median_package": 1250000.00,
      "highest_package": 6400000.00,
      "placement_percentage": 88.50,
      "top_recruiters": ["Google", "Microsoft", "Amazon"],
      "placement_report_url": null,
      "created_at": "2026-12-10T00:00:00.000Z",
      "updated_at": "2026-12-10T00:00:00.000Z"
    }
  ],
  "college_rankings": [
    {
      "id": "00000000-0000-0000-0000-000000000008",
      "college_id": "00000000-0000-0000-0000-000000000000",
      "agency": "NIRF",
      "rank_position": "27",
      "ranking_year": 2026,
      "accreditation": "UGC",
      "naac_grade": "A+",
      "nirf_ranking": 27,
      "created_at": "2026-12-10T00:00:00.000Z",
      "updated_at": "2026-12-10T00:00:00.000Z"
    }
  ],
  "college_facilities": [
    {
      "id": "00000000-0000-0000-0000-000000000009",
      "college_id": "00000000-0000-0000-0000-000000000000",
      "name": "Library",
      "is_available": true,
      "description": null,
      "created_at": "2026-12-10T00:00:00.000Z"
    }
  ],
  "college_gallery": [
    {
      "id": "00000000-0000-0000-0000-000000000010",
      "college_id": "00000000-0000-0000-0000-000000000000",
      "image_url": "https://<project-ref>.supabase.co/storage/v1/object/public/college-gallery/gallery/photo.webp",
      "storage_path": null,
      "caption": "Main Academic Block",
      "sort_order": 0,
      "created_at": "2026-12-10T00:00:00.000Z"
    }
  ],
  "seo": {
    "id": "00000000-0000-0000-0000-000000000011",
    "entity_type": "college",
    "entity_id": "00000000-0000-0000-0000-000000000000",
    "page_key": null,
    "meta_title": "Example Institute of Technology – Fees, Courses, Cutoff",
    "meta_description": "Check fees, placements, rankings and courses.",
    "focus_keyword": "example institute delhi",
    "canonical_url": null,
    "og_image_url": null,
    "seo_slug": "example-institute-of-technology",
    "robots_index": true,
    "robots_follow": true,
    "include_in_sitemap": true
  }
}
```

---

## 7. Database Relationships

### One-to-One (1:1)
- `auth.users(id)` ↔ `admin_profiles(id)` (`PK/FK`, `ON DELETE CASCADE`)
- `auth.users(id)` ↔ `profiles(id)` (`PK/FK`, `ON DELETE CASCADE`)
- `colleges(id)` ↔ `college_locations(college_id)` (`UNIQUE FK`, `ON DELETE CASCADE`)

### One-to-Many (1:N)
- `admin_roles` → `admin_profiles` (`role_id`)
- `admin_profiles` → `colleges`, `courses`, `exams`, `blogs`, `faqs`, `media`, `site_settings`, `activity_logs`, `enquiries` (`assigned_counsellor_id`), `enquiry_notes`, `enquiry_followups`
- `course_categories` → `courses` (`category_id`)
- `exam_categories` → `exams` (`category_id`)
- `blog_categories` → `blogs` (`category_id`)
- `colleges` → `college_admissions`, `college_placements`, `college_rankings`, `college_facilities`, `college_gallery`, `college_fees`, `college_reviews`, `college_scholarships`, `cutoff_data`, `faqs`, `enquiries` (`preferred_college_id`)
- `college_courses` → `college_fees` (`college_course_id`)
- `courses` → `college_reviews`, `cutoff_data`, `faqs`, `enquiries` (`interested_course_id`)
- `exams` → `exam_dates`, `exam_faqs`, `predictor_categories`, `cutoff_data`, `predictor_history`, `faqs`
- `predictor_categories` → `predictor_rules`, `cutoff_data`, `predictor_history`
- `profiles` → `college_reviews`, `college_comparisons`, `user_notifications`, `predictor_history`, `enquiries` (`user_id`)
- `enquiries` → `enquiry_notes`, `enquiry_followups`

### Many-to-Many (M:N) & Junction Tables
- `admin_roles` ↔ `admin_permissions` via **`admin_role_permissions`** (`UNIQUE(role_id, permission_id)`)
- `colleges` ↔ `courses` via **`college_courses`** (`UNIQUE(college_id, course_id, specialization)`)
- `exams` ↔ `colleges` via **`exam_colleges`** (`UNIQUE(exam_id, college_id)`)
- `profiles` ↔ `colleges` (bookmarks) via **`saved_colleges`** (`UNIQUE(user_id, college_id)`)
- `college_comparisons` ↔ `colleges` via **`comparison_colleges`** (`UNIQUE(comparison_id, college_id)`)

### Polymorphic / Array References (No DB Foreign Key)
- `seo_metadata`: `(entity_type, entity_id)` / `(entity_type, page_key)` — no FK constraint.
- `activity_logs.entity_id`: polymorphic UUID reference — no FK constraint.
- `blogs.related_college_ids` (`UUID[]`), `blogs.related_exam_ids` (`UUID[]`), `college_comparisons.college_ids` (`UUID[]`).
- `courses.entrance_exams` (`TEXT[]`), `college_admissions.entrance_exams` (`TEXT[]`), `blogs.tags` (`TEXT[]`) — string arrays rather than FKs to `exams` / `blog_tags`.

---

## 8. Mermaid ER Diagram

```mermaid
erDiagram
    colleges ||--o| college_locations : "has location"
    colleges ||--o{ college_courses : "offers"
    courses ||--o{ college_courses : "offered at"
    course_categories ||--o{ courses : "categorizes"
    colleges ||--o{ college_fees : "charges"
    college_courses ||--o{ college_fees : "fee for course"
    colleges ||--o{ college_admissions : "has cycle"
    colleges ||--o{ college_placements : "reports"
    colleges ||--o{ college_rankings : "holds"
    colleges ||--o{ college_facilities : "provides"
    colleges ||--o{ college_gallery : "displays"
    colleges ||--o{ college_reviews : "reviewed in"
    profiles ||--o{ college_reviews : "writes"
    courses ||--o{ college_reviews : "reviewed for"
    colleges ||--o{ college_scholarships : "offers scholarship"

    exam_categories ||--o{ exams : "categorizes"
    exams ||--o{ exam_dates : "schedules"
    exams ||--o{ exam_faqs : "answers"
    exams ||--o{ exam_colleges : "accepted by"
    colleges ||--o{ exam_colleges : "accepts"

    exams ||--o{ predictor_categories : "powers"
    predictor_categories ||--o{ predictor_rules : "defines rules"
    colleges ||--o{ cutoff_data : "has cutoff"
    courses ||--o{ cutoff_data : "cutoff for"
    exams ||--o{ cutoff_data : "exam cutoff"
    predictor_categories ||--o{ cutoff_data : "grouped under"

    profiles ||--o{ saved_colleges : "saves"
    colleges ||--o{ saved_colleges : "saved by"
    profiles ||--o{ college_comparisons : "creates"
    college_comparisons ||--o{ comparison_colleges : "contains"
    colleges ||--o{ comparison_colleges : "compared in"
    profiles ||--o{ user_notifications : "receives"
    profiles ||--o{ predictor_history : "runs"

    profiles ||--o{ enquiries : "submits"
    colleges ||--o{ enquiries : "preferred"
    courses ||--o{ enquiries : "interested in"
    admin_profiles ||--o{ enquiries : "assigned counsellor"
    enquiries ||--o{ enquiry_notes : "has notes"
    enquiries ||--o{ enquiry_followups : "has followups"

    admin_roles ||--o{ admin_profiles : "assigned to"
    admin_roles ||--o{ admin_role_permissions : "grants"
    admin_permissions ||--o{ admin_role_permissions : "granted to"
    blog_categories ||--o{ blogs : "categorizes"
    colleges ||--o{ faqs : "college FAQs"
    courses ||--o{ faqs : "course FAQs"
    exams ||--o{ faqs : "exam FAQs"
```

---

## 9. Existing College Records Summary

- **Live Database Verification:**
  - **Tables & Storage Confirmed Present:** Read-only OpenAPI (`GET /rest/v1/`) and Storage (`GET /storage/v1/bucket`) probes against `https://nbtztdimzcqthqbytvjm.supabase.co` confirmed all **40 tables** exist in `public` and all **6 Storage buckets** (`college-logos`, `college-images`, `college-gallery`, `blog-images`, `exam-images`, `website-assets`) exist and currently contain **0 objects** (`[]`).
  - **Live Row Counts & Sample Rows Blocked:** `SELECT` queries on `colleges` returned `42501: permission denied for table colleges` (`401` for `anon`, `403` for `service_role`), so live row counts and records could not be read.
  - **Env Misconfiguration Found:** Root `.env` contains the Supabase Dashboard URL (`https://supabase.com/dashboard/project/nbtztdimzcqthqbytvjm`) instead of the Project API URL (`https://nbtztdimzcqthqbytvjm.supabase.co`), and `apps/admin/.env.local` has `NEXT_PUBLIC_SUPABASE_URL` empty.
- **Seeded Records in SQL Files (`supabase/seed.sql` & `20261210000003_finalize_schema_alignment.sql`):**
  - `colleges`: **0 seeded rows** (all college records must be created via Admin Panel `/admin/colleges/create` or imported directly).
  - `admin_roles`: **5 seeded rows** (`SUPER_ADMIN`, `CONTENT_MANAGER`, `COUNSELLOR`, `EDITOR`, `VIEWER`).
  - `admin_permissions`: **25 seeded rows** across `colleges`, `courses`, `exams`, `admissions`, `predictors`, `blogs`, `faqs`, `enquiries`, `users`, `media`, `seo`, `reports`, `roles`, `settings`.
  - `course_categories`: **6 seeded rows** (Engineering & Technology, Management & Business, Medical & Allied Health, Law & Legal Studies, Commerce & Finance, Arts/Humanities/Design).
  - `exam_categories`: **5 seeded rows** (`engineering-entrance`, `management-entrance`, `medical-entrance`, `law-entrance`, `cuet`).
  - `blog_categories`: **4 seeded rows** (`admission-alerts`, `exam-updates`, `college-reviews`, `career-guidance`).
  - `site_settings`: **3 seeded rows** (`branding`, `contact`, `social`).

---

## 10. Courses and Admissions Structure

### Courses Architecture
1. **Master Catalog (`courses` + `course_categories`):**
   - Stores canonical course definitions (`name`, `slug`, `level`, `stream`, `degree`, `duration`, `eligibility`, `description`, `career_opportunities`, `entrance_exams TEXT[]`, `status`, `deleted_at`).
2. **College-Course Association (`college_courses`):**
   - Links a `college_id` to a `course_id` with college-specific overrides (`degree`, `specialization`, `duration`, `eligibility`, `entrance_exam`).
   - Enforces `UNIQUE(college_id, course_id, specialization)` — note that in PostgreSQL, multiple `NULL` values in `specialization` are treated as distinct unless `NULLS NOT DISTINCT` is specified (not set here).
   - **Important admin mutation pattern:** `PATCH /api/colleges/[id]` deletes all `college_courses` rows for `college_id` (which cascades to `college_fees`) and re-inserts the submitted array.

### Admissions Architecture
- Stored in **`college_admissions`** (1:N per college, though `EditCollegePage` currently reads `college_admissions[0]`):
  - `academic_year` (`TEXT`, e.g., `'2026-27'`)
  - `notification_title` (`TEXT`)
  - `admission_process` (`TEXT`)
  - `eligibility_criteria` (`TEXT`)
  - `entrance_exams` (`TEXT[]`)
  - `application_start_date` / `application_end_date` (`DATE`)
  - `counselling_details` (`TEXT`)
  - `required_documents` (`TEXT`)
  - `status` (`publication_status`, independent of `colleges.status`!)

---

## 11. Fees, Placements and Rankings Structure

### Fees (`college_fees`)
- Linked to `colleges(id)` (NOT NULL) and optionally `college_courses(id)` (`ON DELETE CASCADE`).
- Stores `annual_fee` (`NUMERIC(12, 2)`), `total_fee` (`NUMERIC(12, 2)`), `currency` (`TEXT`, default `'INR'`), and `fee_notes` (`TEXT`).
- In `POST / PATCH /api/colleges`, fees are only inserted if `item.annual_fee` or `item.total_fee` is truthy on a `college_courses` item.

### Placements (`college_placements`)
- Linked to `colleges(id)` (`ON DELETE CASCADE`).
- Stores `placement_year` (`INTEGER`), `average_package` (`NUMERIC(12, 2)`), `median_package` (`NUMERIC(12, 2)`), `highest_package` (`NUMERIC(12, 2)`), `placement_percentage` (`NUMERIC(5, 2)` constrained `0..100`), `top_recruiters` (`TEXT[]`), and `placement_report_url` (`TEXT`).
- Note: Packages are `NUMERIC(12, 2)` without an explicit unit column (no INR vs LPA metadata field in the table; `formatCurrencyINR` in `packages/shared/utils/index.ts` formats numbers directly as `INR` currency).

### Rankings & Accreditations (`college_rankings` + `colleges.accreditation`)
- `colleges.accreditation` stores a summary string (e.g., `"NAAC A+"`).
- `college_rankings` stores `agency` (NOT NULL, e.g., `'NIRF'`), `rank_position` (`TEXT` NOT NULL, e.g., `'27'` or `'101-150'`), `ranking_year` (`INTEGER`), `accreditation` (`TEXT`), `naac_grade` (`TEXT`), and `nirf_ranking` (`INTEGER`).
- Note: `CollegeForm.tsx` and `/api/colleges/[id]` treat `college_admissions`, `college_placements`, and `college_rankings` as single-record forms (`[0]`) on edit, deleting and replacing all rows for that college on save.

---

## 12. Image and Storage Structure

### Storage Buckets (`20261210000002_rls_and_storage.sql`)
All **6 buckets** are created with `public = true`:
1. `college-logos` — Used by `CollegeForm.tsx` (`folder="logos"`, stored in `colleges.logo_url`)
2. `college-images` — Used by `CollegeForm.tsx` (`folder="covers"` → `colleges.cover_image_url`; `folder="og"` → `seo_metadata.og_image_url`)
3. `college-gallery` — Used by `CollegeForm.tsx` (`folder="gallery"` → `college_gallery.image_url`)
4. `blog-images` — Blog featured/content images (`blogs.featured_image_url`)
5. `exam-images` — Exam logos (`exams.logo_url`)
6. `website-assets` — Default bucket in `/api/media/upload` and `ImageUploader.tsx` (`folder="general-assets"`)

### Upload Flow & Tracking (`media` Table)
- Upload endpoint: `POST /api/media/upload` (requires `media:write` permission).
- Accepted MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`, `image/gif`.
- Size limits: Server route allows **10 MB** (matching `supabase/config.toml`), while `ImageUploader.tsx` enforces **5 MB** client-side.
- Path pattern: `${folder}/${Date.now()}-${random6}-${sanitizedName}.${ext}`.
- After upload to Supabase Storage, `supabase.storage.from(bucket).getPublicUrl(storagePath)` generates `public_url`, and a tracking row is inserted into `public.media`.
- **Important nuance:** `CollegeForm.tsx` stores only `image_url` in `college_gallery` and omits `storage_path` when inserting into `college_gallery` (`storage_path` remains `NULL` on `college_gallery` rows).
- **Local static assets in `apps/web/public/images/`:** Currently holds 6 local static landing-page images (`01_hero_student_campus.webp`, `02_campus_building_banner.webp`, `03_student_studying.webp`, `04_college_predictor_graphic.webp`, `05_counselling_session.webp`, `36b8f208-5244-4c14-a571-bdb5b89cedf8.png`), separate from Supabase Storage.

---

## 13. RLS Policies and Security

RLS is **enabled on all 42 tables** (`20261210000002`, `20261210000003`, & `20261218000001`). Never disable or alter these in read-only audits.

### Security Helper Functions (`SECURITY DEFINER`, `SET search_path = public`)
- `is_active_admin()`: Returns `TRUE` if `auth.uid()` exists in `admin_profiles` with `is_active = TRUE`.
- `has_admin_permission(required_perm TEXT)`: Returns `TRUE` if `auth.uid()` is an active admin whose `admin_roles.slug = 'SUPER_ADMIN'` OR whose role is mapped to `admin_permissions.slug = required_perm`.

### Access Matrix by Role

| Table Group | `anon` (Public) | `authenticated` (Student) | Active Admin (via `has_admin_permission`) |
| :--- | :--- | :--- | :--- |
| `admin_roles`, `admin_permissions`, `admin_role_permissions`, `admin_profiles` | No access | No access | `SELECT` if `is_active_admin()`; `ALL` if `roles:manage` |
| `colleges`, `courses`, `exams`, `blogs` | `SELECT` where `status = 'PUBLISHED' AND deleted_at IS NULL` | Same as `anon` | `SELECT` all if `is_active_admin()`; `ALL` via module `:write` |
| `college_admissions` *(tightened in `20261218000001`)* | `SELECT` where `status = 'PUBLISHED'` AND parent college is `PUBLISHED` & not deleted | Same as `anon` | `SELECT` all if `is_active_admin()`; `ALL` via `admissions:write` |
| `college_locations`, `college_courses`, `college_fees`, `college_placements`, `college_rankings`, `college_facilities`, `college_gallery` *(tightened in `20261218000001`)* | `SELECT` where parent `colleges` row is `PUBLISHED` & `deleted_at IS NULL` | Same as `anon` | `SELECT` all if `is_active_admin()`; `ALL` via `colleges:write` |
| `college_reviews` *(added `20261218000001`)* | `SELECT` where `status = 'APPROVED'` AND parent college is `PUBLISHED` & not deleted | `SELECT` approved or own; `INSERT` own (`status = 'PENDING'`, `admin_response IS NULL`) for published colleges; `UPDATE` own only while `PENDING` (cannot approve or set `admin_response`); `DELETE` own | `SELECT` all if `is_active_admin()`; `ALL` via `reviews:write` or `colleges:write` |
| `college_scholarships` *(added `20261218000001`)* | `SELECT` where `status = 'PUBLISHED'` AND parent college is `PUBLISHED` & not deleted | Same as `anon` | `SELECT` all if `is_active_admin()`; `ALL` via `scholarships:write` or `colleges:write` |
| `course_categories`, `exam_dates`, `exam_colleges`, `predictor_rules`, `blog_categories`, `blog_tags`, `seo_metadata` | `SELECT USING (TRUE)` | Same as `anon` | `ALL` via module `:write` |
| `exam_faqs`, `faqs`, `predictor_categories`, `exam_categories` | `SELECT` where `is_active = TRUE` | Same as `anon` | `SELECT` all if `is_active_admin()`; `ALL` via module `:write` |
| `cutoff_data` | `SELECT` where `is_verified = TRUE` | Same as `anon` | `SELECT` all if `is_active_admin()`; `ALL` via `predictors:write` |
| `site_settings` | `SELECT` where `setting_group IN ('general', 'branding', 'contact', 'social')` | Same as `anon` | `SELECT` all if `is_active_admin()`; `ALL` via `settings:write` |
| `profiles` | No access | `SELECT`/`UPDATE` own row (`id = auth.uid()`) | `SELECT` if `is_active_admin()`; `ALL` via `users:write` |
| `saved_colleges`, `college_comparisons`, `comparison_colleges`, `predictor_history` | No access (unless `user_id = auth.uid()` matches) | `ALL` on own rows (`user_id = auth.uid()`) | `ALL` if `is_active_admin()` |
| `user_notifications` | No access | `SELECT`/`UPDATE` own rows (`user_id = auth.uid()`) | `ALL` if `is_active_admin()` |
| `enquiries` | `INSERT WITH CHECK (TRUE)` only | `INSERT` only | `SELECT` (`enquiries:read`), `UPDATE`/`DELETE` (`enquiries:write`) |
| `enquiry_notes`, `enquiry_followups` | No access | No access | `ALL` if `enquiries:read` or `enquiries:write` |
| `media`, `activity_logs` | No access | No access | `media`: `SELECT`/`ALL` (`media:write`); `activity_logs`: `SELECT`/`INSERT` (`is_active_admin()`) |

### Storage Policies (`storage.objects`)
- **Public Read:** `SELECT` allowed on all 6 buckets (`college-logos`, `college-images`, `college-gallery`, `blog-images`, `exam-images`, `website-assets`).
- **Admin Write:** `INSERT`, `UPDATE`, `DELETE` on those 6 buckets require `is_active_admin()`.

### Security Observations
- **Fixed in `20261218000001`:** All 8 existing college child tables (`college_locations`, `college_courses`, `college_fees`, `college_admissions`, `college_placements`, `college_rankings`, `college_facilities`, `college_gallery`) now require the parent `colleges` row to be `PUBLISHED` and `deleted_at IS NULL` for public `SELECT` access.
- **Unrestricted `enquiry_notes`/`enquiry_followups` write:** Policy from `000002` grants `FOR ALL` to anyone with `enquiries:read` OR `enquiries:write`.
- **Live DB Schema Grants Required:** As verified in the live probe (`42501: permission denied for table colleges`), schema/table `GRANT`s for `anon`, `authenticated`, and `service_role` on the initial 40 tables must be verified/applied in the live Supabase SQL Editor (see Section 19).

---

## 14. Database Functions and Triggers

### Functions
1. `set_updated_at()` (`PL/pgSQL`, `RETURNS TRIGGER`) — Automatically sets `NEW.updated_at = NOW()` before updates.
2. `is_active_admin()` (`SQL`, `STABLE`, `SECURITY DEFINER`, `SET search_path = public`) — Checks active admin membership in `admin_profiles`.
3. `has_admin_permission(required_perm TEXT)` (`SQL`, `STABLE`, `SECURITY DEFINER`, `SET search_path = public`) — Checks `SUPER_ADMIN` role or explicit permission slug.

### `BEFORE UPDATE` Triggers (`28` total)
All execute `set_updated_at()` via `trg_<table_name>_updated_at`:
- **From `000001` (23 tables):** `admin_roles`, `admin_profiles`, `course_categories`, `courses`, `colleges`, `college_locations`, `college_courses`, `college_fees`, `college_admissions`, `college_placements`, `college_rankings`, `exams`, `exam_dates`, `exam_faqs`, `predictor_categories`, `predictor_rules`, `cutoff_data`, `blogs`, `faqs`, `profiles`, `enquiries`, `enquiry_followups`, `seo_metadata`.
- **From `000003` (3 tables):** `exam_categories`, `user_notifications`, `predictor_history`.
- **From `20261218000001` (2 tables):** `college_reviews`, `college_scholarships`.
- *(Note: `site_settings` has an `updated_at` column but no `trg_site_settings_updated_at` trigger; `admin_permissions`, `admin_role_permissions`, `college_facilities`, `college_gallery`, `exam_colleges`, `blog_categories`, `blog_tags`, `saved_colleges`, `college_comparisons`, `comparison_colleges`, `enquiry_notes`, `media`, `activity_logs` are append/replace tables without `updated_at`.)*

---

## 15. Admin Panel Database Integration

- **Clients (`apps/admin/src/lib/supabase/`):**
  - `client.ts`: Browser client via `createBrowserClient` (`@supabase/ssr`).
  - `server.ts`: Cookie-aware SSR client via `createServerClient` (`@supabase/ssr`) used by Server Components and API routes.
  - `admin.ts`: Privileged client using `SUPABASE_SERVICE_ROLE_KEY` (`server-only`); currently present as infrastructure (API routes primarily use `createServerSupabaseClient()` so RLS + user session execute natively).
- **Auth & Middleware (`apps/admin/src/middleware.ts`, `src/lib/auth/session.ts`):**
  - When `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is missing, middleware activates a preview/demo fallback (`cg_demo_session=1` cookie) returning empty arrays on `GET` and `400` on mutations.
  - When configured, `requireAdmin` / `requireAdminApi` validates `supabase.auth.getUser()`, loads `admin_profiles` + `admin_roles` + `admin_permissions`, and logs mutations via `logActivity()` into `activity_logs`.
- **Admin CRUD Status:** **Fully implemented** for all modules:
  - Colleges (`CollegeForm.tsx` 11-step wizard, `/admin/colleges`, `/create`, `/[id]` detail view, `/[id]/edit`) creates/updates/soft-deletes across 10 tables (`colleges` + 8 child tables + `seo_metadata`), supporting `is_featured`, `featured_rank`, `brochure_url`, `college_courses` (`eligibility`, `total_seats`, `study_mode`), multiple fee records (`college_fees`), multiple admission cycles (`college_admissions`, incl. `application_url`), multiple placement years (`college_placements`), multiple ranking records (`college_rankings`), and gallery items (`title`, `caption`, `sort_order`), plus safe child-record sync in `src/lib/colleges/persistence.ts` without cascading fee deletions, server-side `city`/`state`/`featured` filtering, starting annual fee & approved rating columns, and bulk actions (`POST /api/colleges/bulk`).
  - **College Reviews Moderation (`/admin/college-reviews`, with `/admin/reviews` redirect):** Filter by status/search, view full review, approve/reject, respond (`admin_response`), and delete.
  - **Scholarships Management (`/admin/scholarships`):** Full create, edit, filter, publish/archive, and delete for `college_scholarships`.
  - **Dashboard (`/admin/dashboard`):** Displays `Total Colleges`, `Published Colleges`, `Draft Colleges`, `Featured Colleges`, `Total Courses`, `Total Exams`, `Pending Reviews`, `Approved Reviews`, `Total Scholarships`, `Registered Students`, `Total Enquiries`, `Pending Enquiries`, and `Published Blogs`.
  - Full CRUD also implemented for Courses, Exams, Admissions (including `application_url`), Predictors (`cutoff_data`), Blogs, FAQs, Enquiries, Users, Media, SEO, Roles/Permissions, Settings, and Reports.

---

## 16. Public Website Database Integration

- **Current Status (`apps/web/`):** **Not yet integrated with Supabase.**
  - `apps/web/package.json` only includes `next`, `react`, `react-dom`, `clsx`, `lucide-react`, `tailwind-merge` (no `@supabase/supabase-js` or `@supabase/ssr`).
  - `apps/web/app/page.tsx` and `components/home/*` consume static arrays from `apps/web/lib/data.ts` (`navLinks`, `stats`, `streams`, `exams`, `updates`, `stories`, `faqs`).
  - `apps/web/next.config.ts` does **not** configure `images.remotePatterns` for `**.supabase.co` or `**.supabase.in` (unlike `apps/admin/next.config.ts`).
  - `apps/web/tsconfig.json` does **not** yet map `@shared/*` to `../../packages/shared/*` (unlike `apps/admin/tsconfig.json`).
  - Only `/` (`app/page.tsx`) exists; `/colleges`, `/colleges/[slug]`, `/exams`, `/courses`, `/predictor`, etc. do not exist yet.
- **Can the public website already fetch published colleges once wired?**
  - **Yes, at the database/RLS level:** `colleges` allows `anon` `SELECT` where `status = 'PUBLISHED' AND deleted_at IS NULL`, and all college subtables (`college_locations`, `college_courses`, `college_fees`, `college_placements`, `college_rankings`, `college_facilities`, `college_gallery`) + `courses` (`PUBLISHED`) + `college_admissions` (`PUBLISHED`) + `seo_metadata` allow `anon` `SELECT`.
  - **Blocker:** `apps/web` currently lacks Supabase client packages/helpers, `NEXT_PUBLIC_SUPABASE_URL` is empty in `.env`, and `apps/web` has no listing/detail routes yet.

---

## 17. Existing API Endpoints

All existing endpoints live under `apps/admin/src/app/api/` (none exist in `apps/web/`):

| Route | Methods | Auth Guard / Permission | Tables Touched |
| :--- | :--- | :--- | :--- |
| `/api/auth/demo-login` | `POST`, `DELETE` | None (sets/clears `cg_demo_session` when unconfigured) | None |
| `/api/colleges` | `GET`, `POST` | `colleges:read`, `colleges:write` | `colleges` + all 8 college child tables + `seo_metadata` + `activity_logs` |
| `/api/colleges/[id]` | `GET`, `PATCH`, `DELETE` | `colleges:read`, `colleges:write` | `colleges` + all 8 college child tables + `seo_metadata` + `activity_logs` |
| `/api/colleges/bulk` | `POST` | `colleges:write` | `colleges`, `activity_logs` |
| `/api/courses` & `/api/courses/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | `courses:read`, `courses:write` | `courses`, `course_categories`, `activity_logs` |
| `/api/exams` & `/api/exams/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | `exams:read`, `exams:write` | `exams`, `exam_categories`, `exam_dates`, `activity_logs` |
| `/api/admissions` & `/api/admissions/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | `admissions:read`, `admissions:write` | `college_admissions` (incl. `application_url`), `colleges`, `activity_logs` |
| `/api/reviews` & `/api/reviews/[id]` *(added)* | `GET`, `PATCH`, `DELETE` | `reviews:read`/`colleges:read`, `reviews:write`/`colleges:write` | `college_reviews`, `colleges`, `profiles`, `courses`, `activity_logs` |
| `/api/scholarships` & `/api/scholarships/[id]` *(added)* | `GET`, `POST`, `PATCH`, `DELETE` | `scholarships:read`/`colleges:read`, `scholarships:write`/`colleges:write` | `college_scholarships`, `colleges`, `activity_logs` |
| `/api/predictors` & `/api/predictors/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | `predictors:read`, `predictors:write` | `cutoff_data`, `predictor_categories`, `colleges`, `courses`, `exams`, `activity_logs` |
| `/api/blogs` & `/api/blogs/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | `blogs:read`, `blogs:write` | `blogs`, `blog_categories`, `activity_logs` |
| `/api/faqs` & `/api/faqs/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | `faqs:read`, `faqs:write` | `faqs`, `colleges`, `courses`, `exams` |
| `/api/enquiries` & `/api/enquiries/[id]` | `GET`, `PATCH` | `enquiries:read`, `enquiries:write` | `enquiries`, `enquiry_notes`, `enquiry_followups`, `admin_profiles` |
| `/api/users` & `/api/users/[id]` | `GET`, `PATCH` | `users:read`, `users:write` | `profiles`, `saved_colleges`, `enquiries` |
| `/api/media` & `/api/media/upload` | `GET`, `POST`, `DELETE` | `media:read`, `media:write` | `media`, Supabase Storage (`6` buckets), `activity_logs` |
| `/api/seo` | `GET`, `POST` | `seo:read`, `seo:write` | `seo_metadata`, `activity_logs` |
| `/api/roles` | `GET`, `PATCH` | `roles:manage` | `admin_roles`, `admin_permissions`, `admin_role_permissions`, `admin_profiles`, `activity_logs` |
| `/api/settings` | `GET`, `PATCH` | `requireAdminApi()`, `settings:write` | `site_settings`, `admin_profiles`, `activity_logs` |
| `/api/reports` | `GET` | `reports:read` | `colleges`, `exams`, `blogs`, `enquiries`, `profiles` |

---

## 18. Missing Fields and Data Gaps

### A. Resolved by Migration `20261218000001_careers360_enhancements.sql` & Synchronization Updates
- Added `college_reviews` table + `college_rating_stats` view (`average_rating`, `review_count`).
- Added `college_scholarships` table (`MERIT`, `NEED_BASED`, `CATEGORY_BASED`, `OTHER`).
- Added `colleges.is_featured`, `colleges.featured_rank`, `colleges.brochure_url`.
- Added `college_courses.total_seats`, `college_courses.study_mode`.
- Added `college_admissions.application_url`.
- Added `college_gallery.title`.
- Tightened public `SELECT` RLS policies on all 8 existing college child tables.
- Synchronized `packages/shared/types/database.ts` with complete `Row`, `Insert`, `Update`, and `Relationships` across all **42 tables + 1 view** (`college_rating_stats`).
- Fixed `PATCH /api/colleges/[id]` via `src/lib/colleges/persistence.ts` to update/insert/delete `college_courses` and `college_fees` safely without cascading fee deletion, and enabled multi-record admissions, placements, rankings, and fees across `CollegeForm.tsx` and `/api/colleges/*`.
- Fixed `GET /api/colleges` server-side `city`/`state` filtering (`!inner`), added State & Featured filters, Starting Annual Fee, and Approved Rating columns, plus `/admin/colleges/[id]` detail view and Dashboard review/scholarship/featured/draft metrics.

### B. Remaining Gaps
1. **Live Supabase Migration & Schema Grants:** `20261218000001_careers360_enhancements.sql` must be applied to the live database, and schema/table `GRANT`s for `anon`, `authenticated`, and `service_role` must be verified/applied (see Section 19).
2. **Static Data in `apps/web`:** `apps/web/lib/data.ts` still uses static landing-page data and references 4 missing local images (`/images/update-1.png`, `/images/update-2.png`, `/images/update-3.png`, `/images/avatar.png`).
3. **Freeform `colleges.category` & Single-Column `college_rankings` Search:** `colleges.category` remains a `TEXT` field rather than FK to `course_categories`.

---

## 19. Migration Execution & Recommendations for Careers360-Style College Discovery

### A. Executing the New Migration & Fixing Live Configuration
1. **Fix `NEXT_PUBLIC_SUPABASE_URL`:**
   - Replace the Dashboard URL in `.env` and populate `apps/admin/.env.local` (and `apps/web/.env.local` when created) with `https://nbtztdimzcqthqbytvjm.supabase.co`.
2. **Run Migration `20261218000001_careers360_enhancements.sql`:**
   - Apply via **Supabase Dashboard → SQL Editor** (paste `supabase/migrations/20261218000001_careers360_enhancements.sql` and run) or via Supabase CLI (`supabase db push`).
3. **Verify / Restore Live Schema Privileges (Manual Supabase SQL Editor Step):**
   - Because live probes returned `42501: permission denied for table colleges`, run the standard Supabase schema/table grants in SQL Editor if needed:
     ```sql
     GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
     GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated;
     GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
     GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
     ```
     *(RLS policies still strictly restrict which rows `anon` and `authenticated` can read or write.)*

### B. Recommendations for `apps/web` Public Integration
> **Note:** Everything below is a **recommendation** (not yet implemented in `apps/web`).

1. **Public Read Query Pattern:** Build server-side queries in `apps/web` using `@supabase/ssr` / `@supabase/supabase-js` (`anon` key) querying `colleges` (`eq('status', 'PUBLISHED').is('deleted_at', null)`) joined with `college_locations`, `college_courses`, `college_fees`, `college_rankings`, `college_placements`, `college_scholarships`, and `college_rating_stats`. Use `!inner` on `college_locations` when filtering by `city`/`state`.
2. **Website Configuration:** Add `@supabase/supabase-js` and `@supabase/ssr` to `apps/web/package.json`, add `images.remotePatterns` (`**.supabase.co`, `**.supabase.in`) to `apps/web/next.config.ts`, and add `@shared/*` path alias to `apps/web/tsconfig.json`.

---

## 20. Suggested Frontend Data Mapping

Mapping between a Careers360-style **College Listing Card** and **verified existing database fields** (plus explicit notes where a field does not exist yet):

| Card UI Element | Verified DB Source (`table.column`) | Transformation / Notes | Status |
| :--- | :--- | :--- | :--- |
| **College Name** | `colleges.name` | Direct string | **Verified DB Field** |
| **College Detail Slug** | `colleges.slug` | Route to `/colleges/${college.slug}` | **Verified DB Field** |
| **College Logo** | `colleges.logo_url` | Public URL from `college-logos` bucket (nullable → fallback icon) | **Verified DB Field** |
| **Campus Image** | `colleges.cover_image_url` (fallback: `college_gallery[0].image_url` ordered by `sort_order ASC`) | Public URL from `college-images` / `college-gallery` | **Verified DB Field** |
| **City** | `college_locations.city` | 1:1 relation (`college_locations?.city`) | **Verified DB Field** |
| **State** | `college_locations.state` | 1:1 relation (`college_locations?.state`) | **Verified DB Field** |
| **Ownership** | `colleges.college_type` | Enum (`PRIVATE`, `GOVERNMENT`, `DEEMED`, `AUTONOMOUS`, `PUBLIC_PRIVATE`) — format for display | **Verified DB Field** |
| **Courses** | `college_courses` joined with `courses(name, degree, stream)` | Display distinct degrees/streams, `total_seats`, `study_mode`, and total count | **Verified DB Field** |
| **Annual Fees** | `college_fees.annual_fee` (`currency`) | Aggregate min–max across `college_fees` for the college (format with `formatCurrencyINR`); fallback `total_fee` | **Verified DB Field** |
| **Accreditation** | `colleges.accreditation` / `college_rankings.naac_grade` / `college_rankings.accreditation` | Prefer `colleges.accreditation` or `college_rankings[0]?.naac_grade` | **Verified DB Field** |
| **Ranking Badge** | `college_rankings.nirf_ranking` / `college_rankings.agency` + `rank_position` | E.g., `NIRF #${nirf_ranking}` or `${agency} #${rank_position}` | **Verified DB Field** |
| **Placement Details** | `college_placements` (`average_package`, `highest_package`, `placement_percentage`, `placement_year`) | Latest row ordered by `placement_year DESC` | **Verified DB Field** |
| **Admission Info & Apply Now** | `college_admissions` (`academic_year`, `application_start_date`, `application_end_date`, `application_url`, `entrance_exams`, `status`) | Filter `status = 'PUBLISHED'`; render **Apply Now** button only when `application_url` is a valid URL | **Verified DB Field** |
| **Featured Priority** | `colleges.is_featured`, `colleges.featured_rank` | Filter `is_featured = true`, order by `featured_rank ASC NULLS LAST` | **Verified DB Field** |
| **Rating & Review Count** | `college_rating_stats` (`average_rating`, `review_count`) + `college_reviews` | Computed from `APPROVED` reviews only | **Verified DB Field** |
| **Brochure Download** | `colleges.brochure_url` | Render Download/View Brochure action when non-null | **Verified DB Field** |
| **Scholarships** | `college_scholarships` (`name`, `scholarship_type`, `amount`, `amount_type`, `application_deadline`, `application_url`, `status`) | Filter `status = 'PUBLISHED'` on published parent college | **Verified DB Field** |
