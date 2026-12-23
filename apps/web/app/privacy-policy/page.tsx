import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildWebPageSchema } from '@/lib/seo/schema';

const TITLE = 'Privacy Policy | MMT Education';
const DESCRIPTION =
  'Understand how MMT Education collects, stores, uses, and protects student account details, free counselling enquiries, authentication sessions, and usage analytics.';

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/privacy-policy',
  keywords: [
    'MMT Education privacy policy',
    'CampusGuide data privacy',
    'student counselling data protection India',
  ],
});

const LAST_UPDATED = 'December 23, 2026';

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy-policy' },
        ])}
      />
      <JsonLd
        data={buildWebPageSchema({
          name: TITLE,
          description: DESCRIPTION,
          path: '/privacy-policy',
        })}
      />
      <Navbar />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Privacy Policy' },
        ]}
      />

      <main className="bg-white py-10 sm:py-14">
        <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <header className="border-b border-slate-200 pb-6 text-center sm:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mmt-green">
              <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
              Data Protection &amp; Privacy
            </span>
            <SplitHeading
              as="h1"
              greenText="Privacy"
              blackText="Policy"
              align="left"
              mobileCenter="sm"
              immediate
              showGoldLine
              className="mt-3 text-3xl sm:text-4xl"
            />
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              This Privacy Policy describes how MMT Education (&ldquo;CampusGuide&rdquo;,
              operated by{' '}
              <strong className="text-mmt-black">
                [Actual Registered Company Name — To Be Confirmed]
              </strong>
              ) collects, uses, stores, and handles information provided by visitors and
              registered students.
            </p>
            <p className="mt-2 text-xs font-medium text-slate-500">
              Last Updated: {LAST_UPDATED}
            </p>
          </header>

          <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700 sm:text-base">
            <section aria-labelledby="pp-1">
              <h2 id="pp-1" className="text-lg font-bold text-mmt-green sm:text-xl">
                1. Introduction
              </h2>
              <p className="mt-2.5">
                We respect your privacy and are committed to transparent handling of
                personal data submitted while researching colleges, reading articles,
                creating an account, or requesting free admission counselling on MMT
                Education. By using our platform, you acknowledge the data practices
                described in this Privacy Policy.
              </p>
            </section>

            <section aria-labelledby="pp-2">
              <h2 id="pp-2" className="text-lg font-bold text-mmt-green sm:text-xl">
                2. Information Collected From Users
              </h2>
              <p className="mt-2.5">
                Depending on how you interact with MMT Education, we collect information
                directly submitted through registration, counselling, or grievance forms,
                alongside essential session and technical diagnostics needed to operate the
                site reliably.
              </p>
            </section>

            <section aria-labelledby="pp-3">
              <h2 id="pp-3" className="text-lg font-bold text-mmt-green sm:text-xl">
                3. Personal Information (Name, Email, Mobile Number)
              </h2>
              <p className="mt-2.5">
                When you register an account or submit an enquiry or grievance, we collect
                identifying contact details including your <strong>Full Name</strong>,{' '}
                <strong>Email Address</strong>, and <strong>10-digit Mobile Number</strong>{' '}
                so our academic team can respond to your request accurately.
              </p>
            </section>

            <section aria-labelledby="pp-4">
              <h2 id="pp-4" className="text-lg font-bold text-mmt-green sm:text-xl">
                4. Account Registration Information
              </h2>
              <p className="mt-2.5">
                Student account signups and logins are managed via Supabase Authentication
                (`auth.users`) alongside your student profile record (`profiles`), which
                stores your full name, email address, phone number, email verification status,
                and account status. Passwords are never stored in plaintext inside profile
                tables; Supabase Authentication handles credential hashing server-side.
              </p>
            </section>

            <section aria-labelledby="pp-5">
              <h2 id="pp-5" className="text-lg font-bold text-mmt-green sm:text-xl">
                5. College Enquiry and Counselling Form Information
              </h2>
              <p className="mt-2.5">
                When logged-in students submit a booking via{' '}
                <Link
                  href="/free-counselling"
                  className="font-semibold text-mmt-green underline underline-offset-2"
                >
                  Free Counselling
                </Link>
                , we store your enquiry details—such as preferred college, interested stream
                or course, preferred city/state location, and optional academic notes or exam
                scores—inside our counselling enquiries records (`enquiries`) linked to your
                student profile.
              </p>
            </section>

            <section aria-labelledby="pp-6">
              <h2 id="pp-6" className="text-lg font-bold text-mmt-green sm:text-xl">
                6. Device, Browser and Usage Information
              </h2>
              <p className="mt-2.5">
                Standard web servers and optional analytics tools may automatically record
                non-identifying technical telemetry such as browser type, viewport/device
                category, referring page URL, visited paths, and approximate timestamps to
                maintain website performance and troubleshoot errors.
              </p>
            </section>

            <section aria-labelledby="pp-7">
              <h2 id="pp-7" className="text-lg font-bold text-mmt-green sm:text-xl">
                7. How Personal Information Is Used
              </h2>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-6">
                <li>To authenticate student accounts and secure access to `/free-counselling`.</li>
                <li>To record and track counselling requests and grievance submissions.</li>
                <li>To verify email ownership and facilitate password recovery requests.</li>
                <li>To improve directory accuracy, navigation, and educational content quality.</li>
              </ul>
            </section>

            <section aria-labelledby="pp-8">
              <h2 id="pp-8" className="text-lg font-bold text-mmt-green sm:text-xl">
                8. Communication and Enquiry Follow-Ups
              </h2>
              <p className="mt-2.5">
                When you request Free Counselling or submit a grievance, MMT Education
                counsellors or authorized administrators may contact you via phone call, SMS,
                or email to discuss college shortlisting, eligibility criteria, admission
                timelines, or the status of your ticket.
              </p>
            </section>

            <section aria-labelledby="pp-9">
              <h2 id="pp-9" className="text-lg font-bold text-mmt-green sm:text-xl">
                9. College Recommendations and Educational Guidance
              </h2>
              <p className="mt-2.5">
                Academic preferences you select (such as stream like Engineering or Law, or
                location like Noida and Greater Noida) help us present relevant college
                profiles and shortlist recommendations during counselling conversations.
              </p>
            </section>

            <section aria-labelledby="pp-10">
              <h2 id="pp-10" className="text-lg font-bold text-mmt-green sm:text-xl">
                10. Cookies and Similar Technologies
              </h2>
              <p className="mt-2.5">
                MMT Education uses essential HTTP/browser cookies managed by Supabase SSR to
                keep signed-in students authenticated across page refreshes and route
                redirects. You may clear or block cookies through browser settings, though
                disabling essential cookies will prevent authenticated access to Free
                Counselling.
              </p>
            </section>

            <section aria-labelledby="pp-11">
              <h2 id="pp-11" className="text-lg font-bold text-mmt-green sm:text-xl">
                11. Analytics and Website Performance Tracking
              </h2>
              <p className="mt-2.5">
                When configured by the website administrator, aggregate page-view and
                non-personally-identifiable interaction events (for example, indicating that
                a counselling submission succeeded without transmitting student names, emails,
                or phone numbers) may be logged through Google Analytics 4 or Google Tag
                Manager with IP anonymization enabled.
              </p>
            </section>

            <section aria-labelledby="pp-12">
              <h2 id="pp-12" className="text-lg font-bold text-mmt-green sm:text-xl">
                12. Sharing of Information With Service Providers or Partners
              </h2>
              <p className="mt-2.5">
                We do not sell student contact lists indiscriminately. However, information
                may be processed by or shared with:
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-6">
                <li>
                  <strong>Infrastructure &amp; Authentication Providers:</strong> Supabase and
                  cloud hosting providers operating our database, authentication, and web
                  delivery.
                </li>
                <li>
                  <strong>Colleges, Universities &amp; Admission Partners:</strong> Where
                  necessary to fulfill a student&apos;s explicit admission enquiry or
                  counselling request for specific institutions.
                </li>
                <li>
                  <strong>Legal Obligations:</strong> Where disclosure is required under
                  applicable Indian law, regulation, or enforceable government order.
                </li>
              </ul>
            </section>

            <section aria-labelledby="pp-13">
              <h2 id="pp-13" className="text-lg font-bold text-mmt-green sm:text-xl">
                13. Data Storage and Security
              </h2>
              <p className="mt-2.5">
                Account credentials and student enquiries are stored inside hosted Supabase
                PostgreSQL infrastructure protected by Row Level Security (RLS) policies, so
                authenticated students can access only their own profile and submitted
                counselling requests while administrative access requires active role-based
                verification. While we apply reasonable technical safeguards, no internet
                transmission or digital storage system can be guaranteed completely immune
                from security risks.
              </p>
            </section>

            <section aria-labelledby="pp-14">
              <h2 id="pp-14" className="text-lg font-bold text-mmt-green sm:text-xl">
                14. Data Retention
              </h2>
              <p className="mt-2.5">
                We retain student profile and enquiry records for as long as needed to
                deliver counselling support, maintain platform records, or fulfill statutory
                obligations, unless you request earlier deletion where permissible by law.
              </p>
            </section>

            <section aria-labelledby="pp-15">
              <h2 id="pp-15" className="text-lg font-bold text-mmt-green sm:text-xl">
                15. User Rights and Requests
              </h2>
              <p className="mt-2.5">
                Subject to applicable Indian data protection law (including principles under
                the Digital Personal Data Protection framework, where applicable), you may
                request access to personal data you have submitted, ask for correction of
                inaccurate contact or academic details, or withdraw consent for optional
                counselling outreach.
              </p>
            </section>

            <section aria-labelledby="pp-16">
              <h2 id="pp-16" className="text-lg font-bold text-mmt-green sm:text-xl">
                16. Account Deletion and Data Deletion Requests
              </h2>
              <p className="mt-2.5">
                Registered students can log out at any time from Free Counselling and may
                request deletion of their account profile and stored counselling records by
                contacting privacy support or submitting a verified request through our{' '}
                <Link
                  href="/grievance-redressal"
                  className="font-semibold text-mmt-green underline underline-offset-2"
                >
                  Grievance Redressal
                </Link>{' '}
                page.
              </p>
            </section>

            <section aria-labelledby="pp-17">
              <h2 id="pp-17" className="text-lg font-bold text-mmt-green sm:text-xl">
                17. Children&apos;s Privacy and Information Handling
              </h2>
              <p className="mt-2.5">
                Many college applicants researching undergraduate courses are minors aged
                16–18. Visitors under 18 years of age should create accounts or submit
                contact information for admission counselling only with parental or
                guardian review and consent. Parents or guardians who believe a child has
                submitted personal data without consent may request prompt removal.
              </p>
            </section>

            <section aria-labelledby="pp-18">
              <h2 id="pp-18" className="text-lg font-bold text-mmt-green sm:text-xl">
                18. Third-Party Website Privacy
              </h2>
              <p className="mt-2.5">
                Clicking external links to university admissions portals or official college
                websites directs you outside MMT Education. Those external sites operate under
                their own privacy policies, and we encourage reviewing them before entering
                application or payment data.
              </p>
            </section>

            <section aria-labelledby="pp-19">
              <h2 id="pp-19" className="text-lg font-bold text-mmt-green sm:text-xl">
                19. Policy Updates
              </h2>
              <p className="mt-2.5">
                We may revise this Privacy Policy as platform features, analytics tools, or
                applicable Indian regulations evolve. Material updates will be reflected on
                this page with a revised &ldquo;Last Updated&rdquo; date.
              </p>
            </section>

            <section aria-labelledby="pp-20">
              <h2 id="pp-20" className="text-lg font-bold text-mmt-green sm:text-xl">
                20. Contact Details for Privacy-Related Questions
              </h2>
              <div className="mt-3 rounded-2xl border border-slate-200 bg-mmt-neutral/60 p-5 text-sm">
                <p>
                  <strong className="text-mmt-black">Privacy Contact / Entity:</strong> MMT
                  Education ([Actual Registered Company Name — To Be Confirmed])
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Privacy Email:</strong>{' '}
                  [Official Privacy Email — To Be Confirmed]
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Registered Address:</strong>{' '}
                  [Registered Office Address — To Be Confirmed]
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Online Redressal:</strong>{' '}
                  <Link
                    href="/grievance-redressal"
                    className="font-semibold text-mmt-green underline underline-offset-2"
                  >
                    Submit a Privacy or Data Request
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
