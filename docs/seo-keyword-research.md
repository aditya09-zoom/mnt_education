# SEO & Keyword Research – MNT Education (CampusGuide)

> **Accuracy Note:** Search volume, keyword difficulty, and SERP rank positions are intentionally omitted rather than invented, in accordance with strict SEO data integrity rules. Priorities and search intent reflect actual platform scope and user journeys.

## 1. Keyword Taxonomy

### Brand & Core Entity Keywords
- **Primary Brand Keyword:** `mnt education` / `MNT Education`
- **Co-Branded Keywords:** `MNT Education CampusGuide`, `MNT Education college discovery`, `MNT Education Uttar Pradesh colleges`

### Primary & Commercial Discovery Keywords
- `best colleges in Uttar Pradesh`
- `colleges in Greater Noida`
- `colleges in Noida`
- `top law colleges in Uttar Pradesh`
- `colleges in Delhi NCR and Uttar Pradesh`

### Long-Tail & Local Intent Keywords
- `MNT Education Greater Noida law colleges fees and admissions`
- `best law colleges in Greater Noida with fees and placements`
- `top colleges in Noida for BA LLB and BBA LLB`
- `compare college fees and placements in Uttar Pradesh`
- `school of law Galgotias University Greater Noida courses and fees`
- `Lloyd Law College Greater Noida admissions placements`
- `Bennett University School of Law Greater Noida`
- `Amity Law School Noida courses fees placements`

### Informational Intent Keywords
- `how to choose a college in Uttar Pradesh after Class 12`
- `CLAT and CUET accepted law colleges in Greater Noida Noida`
- `college admission eligibility and required documents Uttar Pradesh`

---

## 2. Target Keyword Mapping Table

| Keyword | Search Intent | Target Page | Priority |
|---|---|---|---|
| `mnt education` | Brand / Navigational | `/` (Home) | P0 |
| `MNT Education CampusGuide` | Brand / Navigational | `/` (Home) | P0 |
| `MNT Education Uttar Pradesh colleges` | Brand + Commercial | `/colleges` | P0 |
| `best colleges in Uttar Pradesh` | Commercial Investigation | `/colleges` | P0 |
| `colleges in Greater Noida` | Local / Commercial | `/colleges?state=Uttar%20Pradesh&city=Greater%20Noida` | P0 |
| `colleges in Noida` | Local / Commercial | `/colleges?state=Uttar%20Pradesh&city=Noida` | P0 |
| `law colleges in Uttar Pradesh` | Commercial Investigation | `/colleges?state=Uttar%20Pradesh&stream=Law` | P0 |
| `top law colleges in Greater Noida fees placements` | Commercial / Long-Tail | `/colleges?state=Uttar%20Pradesh&city=Greater%20Noida&stream=Law` | P1 |
| `School of Law Galgotias University Greater Noida` | Navigational / Transactional | `/colleges/school-of-law-galgotias-university-greater-noida` | P1 |
| `Lloyd Law College Greater Noida fees admissions` | Navigational / Commercial | `/colleges/lloyd-law-college-greater-noida` | P1 |
| `Bennett University School of Law Greater Noida` | Navigational / Commercial | `/colleges/school-of-law-bennett-university-greater-noida` | P1 |
| `Amity Law School Amity University Noida` | Navigational / Commercial | `/colleges/amity-law-school-amity-university-noida` | P1 |
| `Noida International University School of Law` | Navigational / Commercial | `/colleges/school-of-law-and-legal-affairs-noida-international-university-greater-noida` | P1 |
| `how to compare college fees in Uttar Pradesh` | Informational | `/colleges#college-faq-heading` | P2 |
| `entrance exams accepted by UP colleges` | Informational | `/#streams` & `/colleges` | P2 |

---

## 3. On-Page & Technical SEO Checklist
- **Unique Title & Meta Description per Route:** Configured in `app/layout.tsx`, `app/page.tsx`, `app/colleges/page.tsx`, and `app/colleges/[slug]/page.tsx`.
- **Single Clear `<h1>` per Page:** Verified across `/`, `/colleges`, and `/colleges/[slug]`.
- **Canonical URLs & Open Graph:** Set cleanly using `NEXT_PUBLIC_APP_URL` across all public routes.
- **Structured Data (JSON-LD):**
  - `/` (`Home`): `Organization` (`MNT Education` / `CampusGuide`), `WebSite` with `SearchAction` (`/colleges?q=...`), and `FAQPage` matching visible FAQs.
  - `/colleges` (`Landing`): `BreadcrumbList` and `FAQPage` matching visible FAQs.
  - `/colleges/[slug]`: `BreadcrumbList` and institution profile metadata without fabricated ratings or prices.
- **Crawlability:** Dynamic `app/sitemap.ts` (`/sitemap.xml`) and `app/robots.ts` (`/robots.txt`).
