# Website Analysis – MNT Education (CampusGuide)

## 1. Project Configuration Summary
- **Platform / Brand:** CampusGuide by **MNT Education** (`mnt_education`)
- **Active Web Application:** `mnt_education/apps/web` (`http://localhost:3000`)
- **Reference / Model Platform:** Careers360 (`careers360.com` & `law.careers360.com`)
- **Category:** Education — College Discovery, Course & Fee Comparison, and Admission Guidance
- **Primary Target Audience:** Class 12 graduates, UG/PG applicants, law/engineering/medical/management aspirants, and parents
- **Primary Geography:** Noida, Greater Noida & Uttar Pradesh / Delhi NCR, India
- **Primary Objective:** Student discovery, informed college shortlisting, and application/counselling conversion
- **Tech Stack Identified:** Next.js 15 App Router, React, TypeScript, Tailwind CSS, `lucide-react`, Plus Jakarta Sans (`next/font/google`), Supabase PostgreSQL (`@supabase/ssr`), shared types in `packages/shared`.

---

## 2. Existing Website Inspection (`apps/web`)

### Route & File Architecture
- `app/layout.tsx`: Root layout loading `Plus_Jakarta_Sans` weights 400–800 and global metadata.
- `app/page.tsx`: Homepage (`Hero`, `Stats`, `Streams`, `Explore`, `Exams`, `Predictor`, `Counselling`, `Updates`, `Stories`, `FAQ`, `Cta`).
- `app/colleges/page.tsx`: Dual-mode route serving:
  - Standalone College Discovery Landing Page (`/colleges`) when no filter parameters are present.
  - Filtered College Listing Page (`/colleges?state=...&city=...&stream=...`) backed by server-side Supabase filtering and pagination (`queryColleges`).
- `app/colleges/[slug]/page.tsx`: Individual College Detail Profile with sticky section tabs (`Overview`, `Courses & Fees`, `Admissions`, `Placements`, `Rankings`, `Facilities`, `Gallery`, `Reviews`) plus `RecommendedCollegesSection` and JSON-LD breadcrumbs.
- Supporting `loading.tsx` and `not-found.tsx` fallbacks under `/colleges` and `/colleges/[slug]`.

### Navigation, Design System & Media
- **Header (`components/Navbar.tsx`):** Sticky top navigation with Careers360-inspired 3-column **Colleges** mega-dropdown (`Top Colleges` by stream, `By City` covering 12 UP/NCR cities, `Featured & Filters`), keyboard Escape/focus-out support, and mobile nested accordions.
- **Footer (`components/Footer.tsx`):** 4-column navy footer with discovery links, city/college shortcuts, quick links, and regional focus.
- **Design Palette:** Navy (`#0B1B3F`), Brand Blue (`#2F5BEA`), Light Tint (`#EEF3FF`), Gold (`#F5B83D`), Accent Orange (`#F97316`), white surfaces with subtle slate borders.
- **Visual Assets (`public/images/`):** High-resolution campus (`colleges-hero-campus.jpg`, `home-hero-bg.jpg`), student (`colleges-hero-student.jpg`), and custom 1024×1024 iconography under `public/images/icons/`.
- **Database Integration (`lib/colleges/queries.ts`):** Public Supabase SSR queries enforcing `status = 'PUBLISHED'` and `deleted_at IS NULL`, currently storing 5 published Law colleges (4 in Greater Noida, 1 in Noida) and 4 published Law courses.

---

## 3. Reference Website Analysis (Careers360 Model)
- **Information Architecture:** Stream-first and city-first discovery via a wide mega-dropdown (`Top Colleges` by stream + `By City`), leading into structured filterable directories.
- **Listing Experience:** Two-column desktop layout (collapsible filter sidebar + main results), active removable filter chips synced to URL query parameters, sort selector, and pagination.
- **College Profile Experience:** Hero summary with official website/brochure/apply actions, sticky horizontal section jump navigation, structured course-fee tables, placement metrics, rankings/accreditation, facilities, and reviews.
- **Trust Drivers:** Explicit distinction between verified institution data vs. missing fields (never showing invented numbers), clear fee breakdowns, and structured FAQs.

---

## 4. Business Model Understanding
- **Value Proposition:** Centralizes fragmented college admissions, annual fee schedules, entrance eligibility, accreditation, and placement records into one clean comparison platform by **MNT Education**.
- **Problems Solved:** Reduces guesswork across multiple university brochures; makes Noida and Greater Noida college comparison effortless by budget, stream, and ownership.
- **Primary Conversion Actions:**
  1. Hero & listing search/shortlisting into `/colleges`
  2. Navigating to individual college detail pages (`/colleges/[slug]`)
  3. Clicking verified official application (`Apply Now`) or brochure actions, and CTA counselling journeys.

---

## 5. Identified Gaps & Improvement Opportunities
1. **Missing Technical SEO Endpoints:** No `app/sitemap.ts` (`/sitemap.xml`) or `app/robots.ts` (`/robots.txt`) existed in `apps/web/app/`.
2. **`MNT Education` Brand & Keyword Integration:** Metadata, Homepage Open Graph/JSON-LD (`Organization`, `WebSite` with `SearchAction`, `FAQPage`), and brand copy did not reference the target **`MNT Education`** keyword.
3. **Broken/Placeholder Header & Button Links:** Non-Colleges items (`Exams`, `Courses`, `Resources`, `Counselling`) in `Navbar.tsx` and social links in `Footer.tsx` pointed to `href="#"` instead of active discovery routes/anchors.
4. **Homepage Metadata & Structured Data:** `app/page.tsx` inherited generic root metadata without a dedicated canonical URL, Open Graph tags, or structured data.
5. **Mobile Touch Targets & Overflow Hardening:** Several pill buttons/carousel controls (`Stories.tsx` arrows `h-9 w-9`, `Navbar.tsx` mobile hamburger button without padding/44px target, small mobile links) fell slightly below 44px touch targets; `html`/`body` needed explicit horizontal overflow clipping safety.
6. **External Verification Needed:** Live Supabase currently holds 5 Law colleges in Greater Noida & Noida; Engineering, Medical, Management, Commerce, IT & Computer, and other UP cities require verified admin data entry before publishing.
