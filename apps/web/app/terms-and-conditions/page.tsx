import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildWebPageSchema } from '@/lib/seo/schema';

const TITLE = 'Terms & Conditions | MMT Education';
const DESCRIPTION =
  'Read the Terms & Conditions governing your use of MMT Education (CampusGuide), including student registration, college discovery listings, admission counselling enquiries, and content disclaimers.';

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/terms-and-conditions',
  keywords: [
    'MMT Education terms and conditions',
    'CampusGuide terms of use',
    'education portal user agreement India',
  ],
});

const LAST_UPDATED = 'December 23, 2026';

export default function TermsAndConditionsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Terms & Conditions', path: '/terms-and-conditions' },
        ])}
      />
      <JsonLd
        data={buildWebPageSchema({
          name: TITLE,
          description: DESCRIPTION,
          path: '/terms-and-conditions',
        })}
      />
      <Navbar />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Terms & Conditions' },
        ]}
      />

      <main className="bg-white py-10 sm:py-14">
        <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <header className="border-b border-slate-200 pb-6 text-center sm:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mmt-green">
              <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
              Legal Agreement
            </span>
            <SplitHeading
              as="h1"
              greenText="Terms &"
              blackText="Conditions"
              align="left"
              mobileCenter="sm"
              immediate
              showGoldLine
              className="mt-3 text-3xl sm:text-4xl"
            />
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Please read these Terms &amp; Conditions carefully before browsing colleges,
              reading education guides, registering a student account, or requesting free
              counselling on MMT Education.
            </p>
            <p className="mt-2 text-xs font-medium text-slate-500">
              Last Updated: {LAST_UPDATED}
            </p>
          </header>

          <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700 sm:text-base">
            <section aria-labelledby="tc-1">
              <h2 id="tc-1" className="text-lg font-bold text-mmt-green sm:text-xl">
                1. Introduction and Acceptance of Terms
              </h2>
              <p className="mt-2.5">
                These Terms &amp; Conditions (&ldquo;Terms&rdquo;) govern your access to
                and use of the MMT Education website (also operating under the CampusGuide
                platform name) and its associated student discovery, blog, and counselling
                features. By accessing, browsing, or registering on this website, you agree
                to be bound by these Terms and our{' '}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-mmt-green underline underline-offset-2"
                >
                  Privacy Policy
                </Link>
                . If you do not agree with any part of these Terms, please discontinue use
                of the website.
              </p>
            </section>

            <section aria-labelledby="tc-2">
              <h2 id="tc-2" className="text-lg font-bold text-mmt-green sm:text-xl">
                2. About MMT Education
              </h2>
              <p className="mt-2.5">
                MMT Education is an independent higher-education discovery, information,
                and student counselling platform designed to help prospective students and
                parents compare colleges, degree programs, entrance exam pathways, tuition
                structures, and campus resources across Noida, Greater Noida, Delhi NCR, and
                Uttar Pradesh. Platform ownership entity:{' '}
                <strong className="text-mmt-black">
                  [Actual Registered Company Name — To Be Confirmed]
                </strong>
                .
              </p>
            </section>

            <section aria-labelledby="tc-3">
              <h2 id="tc-3" className="text-lg font-bold text-mmt-green sm:text-xl">
                3. Eligibility to Use the Website
              </h2>
              <p className="mt-2.5">
                Public browsing of college directories and educational articles is available
                to general visitors. To register a student account or submit a Free
                Counselling request, you must provide accurate personal and contact
                information and be legally competent to consent under applicable Indian law.
                If you are under 18 years of age, you represent that you are using the
                counselling and registration features under the supervision and consent of a
                parent or legal guardian.
              </p>
            </section>

            <section aria-labelledby="tc-4">
              <h2 id="tc-4" className="text-lg font-bold text-mmt-green sm:text-xl">
                4. User Registration and Account Responsibilities
              </h2>
              <p className="mt-2.5">
                Access to personalized services such as{' '}
                <Link
                  href="/free-counselling"
                  className="font-semibold text-mmt-green underline underline-offset-2"
                >
                  Free Counselling
                </Link>{' '}
                requires account creation via{' '}
                <Link
                  href="/signup"
                  className="font-semibold text-mmt-green underline underline-offset-2"
                >
                  Signup
                </Link>{' '}
                and authentication via{' '}
                <Link
                  href="/login"
                  className="font-semibold text-mmt-green underline underline-offset-2"
                >
                  Login
                </Link>
                . You are responsible for maintaining the confidentiality of your password
                and for all activities conducted under your registered session. Notify us
                immediately via the Grievance Redressal channel if you suspect unauthorized
                access to your account.
              </p>
            </section>

            <section aria-labelledby="tc-5">
              <h2 id="tc-5" className="text-lg font-bold text-mmt-green sm:text-xl">
                5. Accuracy of User-Provided Information
              </h2>
              <p className="mt-2.5">
                When filling out registration, counselling, or grievance forms, you agree to
                submit true, complete, and up-to-date details (including full name, active
                email address, 10-digit mobile number, and academic preferences). Submitting
                impersonated, false, or misleading details may result in cancellation of
                counselling requests or restriction of account access.
              </p>
            </section>

            <section aria-labelledby="tc-6">
              <h2 id="tc-6" className="text-lg font-bold text-mmt-green sm:text-xl">
                6. Educational Information and College Details
              </h2>
              <p className="mt-2.5">
                MMT Education compiles institutional data—including course durations,
                specializations, fee notes, accreditations, approvals, campus photos, and
                placement summaries—from official university websites, statutory portals, and
                publicly released disclosures. Educational rules, tuition schedules, seat
                matrices, and entrance cutoffs are periodically revised by institutions and
                counselling authorities without prior notice to third-party directories.
              </p>
            </section>

            <section aria-labelledby="tc-7">
              <h2 id="tc-7" className="text-lg font-bold text-mmt-green sm:text-xl">
                7. College Listings and Admission Information
              </h2>
              <p className="mt-2.5">
                Listing of any university, college, or institute on MMT Education does not
                constitute an endorsement, agency appointment, or affiliation unless
                explicitly stated. Prospective applicants must verify current academic-year
                prospectuses, fee circulars, and statutory approvals (such as UGC, AICTE,
                BCI, NAAC, or NBA) directly on the respective institution&apos;s official
                portal prior to paying admission fees.
              </p>
            </section>

            <section aria-labelledby="tc-8">
              <h2 id="tc-8" className="text-lg font-bold text-mmt-green sm:text-xl">
                8. Counselling and Enquiry Services
              </h2>
              <p className="mt-2.5">
                Free Counselling requests submitted on MMT Education are intended solely to
                assist students in shortlisting institutions, reviewing eligibility criteria,
                and understanding application timelines. By submitting a counselling or
                admission enquiry form, you authorize MMT Education advisors—and where
                relevant to your selected institution or enquiry, relevant partner colleges
                or counsellors—to contact you via phone, email, or messaging regarding your
                academic request.
              </p>
            </section>

            <section aria-labelledby="tc-9">
              <h2 id="tc-9" className="text-lg font-bold text-mmt-green sm:text-xl">
                9. No Guarantee of Admission, Placement or Scholarship
              </h2>
              <p className="mt-2.5">
                MMT Education provides informational guidance only and does not guarantee
                admission to any university or college, allotment of a specific branch or
                seat category, grant of scholarships, or future employment/placement salary
                packages. Final admission and scholarship decisions rest solely with the
                respective educational institution and designated examination or
                counselling authority.
              </p>
            </section>

            <section aria-labelledby="tc-10">
              <h2 id="tc-10" className="text-lg font-bold text-mmt-green sm:text-xl">
                10. Intellectual Property and Website Content Ownership
              </h2>
              <p className="mt-2.5">
                All original editorial text, blog articles, layout architecture, graphics,
                MMT Education brand logos, and compilation structures on this website belong
                to MMT Education or its respective licensors and are protected under
                applicable intellectual property laws. Institutional trademarks, university
                names, and official college logos displayed for identification remain the
                property of their respective universities and institutions.
              </p>
            </section>

            <section aria-labelledby="tc-11">
              <h2 id="tc-11" className="text-lg font-bold text-mmt-green sm:text-xl">
                11. Permitted and Prohibited Website Usage
              </h2>
              <p className="mt-2.5">
                You may view, search, and download publicly accessible pages for personal,
                non-commercial academic research. You must not:
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-6">
                <li>
                  Scrape, crawl abusively, harvest personal data, or systematically mirror
                  directory databases for commercial redistribution without written consent.
                </li>
                <li>
                  Attempt to bypass authentication guards, Row Level Security rules, or
                  security controls on user accounts or backend APIs.
                </li>
                <li>
                  Submit automated spam, malicious payloads, defamatory content, or
                  fraudulent enquiries.
                </li>
              </ul>
            </section>

            <section aria-labelledby="tc-12">
              <h2 id="tc-12" className="text-lg font-bold text-mmt-green sm:text-xl">
                12. Third-Party Websites and External Links
              </h2>
              <p className="mt-2.5">
                College profile pages and educational articles contain outbound links to
                official university websites, application portals, and public brochure PDFs.
                MMT Education does not operate or control external third-party websites and
                assumes no responsibility for their content, uptime, fee payment gateways, or
                data practices.
              </p>
            </section>

            <section aria-labelledby="tc-13">
              <h2 id="tc-13" className="text-lg font-bold text-mmt-green sm:text-xl">
                13. Limitation of Liability
              </h2>
              <p className="mt-2.5">
                To the maximum extent permitted by applicable law, MMT Education and its
                operators, employees, and advisors shall not be liable for any indirect,
                incidental, consequential, or special damages—including missed admission
                deadlines, fee changes, or institutional policy revisions—arising out of
                reliance on information displayed on this website or temporary service
                unavailability.
              </p>
            </section>

            <section aria-labelledby="tc-14">
              <h2 id="tc-14" className="text-lg font-bold text-mmt-green sm:text-xl">
                14. Disclaimer Regarding Educational Information
              </h2>
              <p className="mt-2.5">
                The platform and all listings are provided on an &ldquo;as is&rdquo; and
                &ldquo;as available&rdquo; basis. While reasonable efforts are made to
                keep institutional profiles, cutoffs, and tuition ranges accurate and dated
                to their reference year, MMT Education makes no warranties regarding
                absolute completeness or real-time synchronization with every university
                notice.
              </p>
            </section>

            <section aria-labelledby="tc-15">
              <h2 id="tc-15" className="text-lg font-bold text-mmt-green sm:text-xl">
                15. Changes to Website Services and Terms
              </h2>
              <p className="mt-2.5">
                MMT Education reserves the right to modify, suspend, or update website
                features or revise these Terms at any time. Updated Terms take effect upon
                publication on this page with an updated revision date. Continued use of
                the website after revisions constitutes acceptance of the updated Terms.
              </p>
            </section>

            <section aria-labelledby="tc-16">
              <h2 id="tc-16" className="text-lg font-bold text-mmt-green sm:text-xl">
                16. Suspension or Termination of User Access
              </h2>
              <p className="mt-2.5">
                We reserve the right to suspend or terminate user accounts or block access if
                an account violates these Terms, supplies fabricated identity details, or
                engages in abusive activity that compromises platform security or other users.
              </p>
            </section>

            <section aria-labelledby="tc-17">
              <h2 id="tc-17" className="text-lg font-bold text-mmt-green sm:text-xl">
                17. Governing Law and Jurisdiction in India
              </h2>
              <p className="mt-2.5">
                These Terms shall be governed by and construed in accordance with the laws of
                India. Any disputes arising out of or relating to the use of MMT Education
                shall be subject to the jurisdiction of competent courts in{' '}
                <strong className="text-mmt-black">
                  [Applicable City / State Jurisdiction in India — To Be Confirmed]
                </strong>
                .
              </p>
            </section>

            <section aria-labelledby="tc-18">
              <h2 id="tc-18" className="text-lg font-bold text-mmt-green sm:text-xl">
                18. Contact Information
              </h2>
              <div className="mt-3 rounded-2xl border border-slate-200 bg-mmt-neutral/60 p-5 text-sm">
                <p>
                  <strong className="text-mmt-black">Entity / Brand:</strong> MMT Education (
                  [Actual Registered Company Name — To Be Confirmed])
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Support Email:</strong>{' '}
                  [Official Support Email — To Be Confirmed]
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Registered Address:</strong>{' '}
                  [Registered Office Address — To Be Confirmed]
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Grievance Portal:</strong>{' '}
                  <Link
                    href="/grievance-redressal"
                    className="font-semibold text-mmt-green underline underline-offset-2"
                  >
                    Submit a Grievance or Content Correction
                  </Link>
                </p>
              </div>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
