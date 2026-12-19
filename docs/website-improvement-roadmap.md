# Website Improvement Roadmap – MNT Education (CampusGuide)

Improvements prioritized by user experience, business objectives, conversion potential, SEO value, visual quality, performance, and accessibility.

| Priority | Category | Improvement Item | Target Files / Routes | Status |
|---|---|---|---|---|
| **P0** | Technical SEO | Add dynamic `sitemap.ts` (including live Supabase published college slugs) and `robots.ts` | `apps/web/app/sitemap.ts`, `apps/web/app/robots.ts` | Implementing Now |
| **P0** | Keyword & On-Page SEO | Integrate **MNT Education** (`mnt education`) naturally into root metadata, homepage title/description, hero context, and footer brand identity | `apps/web/app/layout.tsx`, `apps/web/app/page.tsx`, `apps/web/components/home/Hero.tsx`, `apps/web/components/Footer.tsx` | Implementing Now |
| **P0** | Structured Data & Canonical | Add page-specific metadata, canonical URL, Open Graph, `Organization`, `WebSite` (`SearchAction`), and `FAQPage` JSON-LD to Homepage | `apps/web/app/page.tsx` | Implementing Now |
| **P0** | Navigation & Internal Linking | Replace placeholder `href="#"` links in `Navbar.tsx` (`Exams`, `Courses`, `Resources`, `Counselling`, CTA) with real in-app routes & section anchors | `apps/web/components/Navbar.tsx` | Implementing Now |
| **P1** | Mobile & Accessibility | Enforce 44×44px (`min-h-11 min-w-11` / `h-11 w-11`) minimum touch targets on mobile menu toggles, story carousel buttons, and primary CTAs; guard horizontal overflow | `apps/web/app/globals.css`, `apps/web/components/Navbar.tsx`, `apps/web/components/home/Stories.tsx`, `apps/web/components/ui.tsx` | Implementing Now |
| **P1** | Content & Visual Quality | Enriched homepage sections with structured highlight cards, 6 updates, 3 stories, and crisp high-res images (`864px–1152px`) | `apps/web/components/home/Features.tsx`, `Updates.tsx`, `Stories.tsx`, `Streams.tsx`, `Cta.tsx` | Completed |
| **P2** | Image Generation Follow-up | Regenerate dedicated custom visuals for *Smart shortlisting* (`Predictor`) and *Expert guidance* (`Counselling`) once `image-generator` quota resets | `apps/web/public/images/` | Blocked on Model Quota (HTTP 429) |
| **P2** | Catalog Expansion (Admin) | Verify and publish additional UP colleges across Engineering, Medical, Management, Commerce, and Lucknow/Ghaziabad/Varanasi via `apps/admin` | `apps/admin` + Supabase | Requires Verified Institutional Data |
