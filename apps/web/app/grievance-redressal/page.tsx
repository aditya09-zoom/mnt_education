import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { GrievanceFormClient } from '@/components/legal/GrievanceFormClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildWebPageSchema } from '@/lib/seo/schema';

const TITLE = 'Grievance Redressal | MMT Education';
const DESCRIPTION =
  'Learn how students, parents, and institutions can report content inaccuracies, privacy concerns, account deletion requests, or service grievances on MMT Education.';

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/grievance-redressal',
  keywords: [
    'MMT Education grievance redressal',
    'CampusGuide complaint portal',
    'college information correction request',
  ],
});

const LAST_UPDATED = 'December 23, 2026';

export default function GrievanceRedressalPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Grievance Redressal', path: '/grievance-redressal' },
        ])}
      />
      <JsonLd
        data={buildWebPageSchema({
          name: TITLE,
          description: DESCRIPTION,
          path: '/grievance-redressal',
        })}
      />
      <Navbar />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Grievance Redressal' },
        ]}
      />

      <main className="bg-white py-10 sm:py-14">
        <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <header className="border-b border-slate-200 pb-6 text-center sm:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mmt-green">
              <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
              Transparency &amp; Support
            </span>
            <SplitHeading
              as="h1"
              greenText="Grievance"
              blackText="Redressal"
              align="left"
              mobileCenter="sm"
              immediate
              showGoldLine
              className="mt-3 text-3xl sm:text-4xl"
            />
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              MMT Education provides a structured channel for students, parents, visitors,
              and academic institutions to raise concerns regarding data privacy, website
              accuracy, or platform communications.
            </p>
            <p className="mt-2 text-xs font-medium text-slate-500">
              Last Updated: {LAST_UPDATED}
            </p>
          </header>

          <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700 sm:text-base">
            <section aria-labelledby="gr-1">
              <h2 id="gr-1" className="text-lg font-bold text-mmt-green sm:text-xl">
                1. Purpose of Grievance Redressal
              </h2>
              <p className="mt-2.5">
                Our Grievance Redressal mechanism ensures that genuine complaints, data
                correction requests, copyright notices, and privacy requests are logged,
                reviewed responsibly, and resolved fairly by the designated platform team.
              </p>
            </section>

            <section aria-labelledby="gr-2">
              <h2 id="gr-2" className="text-lg font-bold text-mmt-green sm:text-xl">
                2. Types of Complaints Users Can Submit
              </h2>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-6">
                <li>
                  Factual inaccuracies in published college profiles (fees, courses,
                  approvals, or official website links).
                </li>
                <li>
                  Privacy questions, consent withdrawal, or student account/data deletion
                  requests under our{' '}
                  <Link
                    href="/privacy-policy"
                    className="font-semibold text-mmt-green underline underline-offset-2"
                  >
                    Privacy Policy
                  </Link>
                  .
                </li>
                <li>
                  Concerns related to Free Counselling calls, follow-ups, or misleading
                  communication.
                </li>
                <li>
                  Intellectual property, content ownership, or institutional brand removal
                  notices.
                </li>
                <li>Accessibility barriers or broken functionality on website pages.</li>
              </ul>
            </section>

            <section aria-labelledby="gr-3">
              <h2 id="gr-3" className="text-lg font-bold text-mmt-green sm:text-xl">
                3. Process for Submitting a Grievance
              </h2>
              <p className="mt-2.5">
                You may lodge a complaint either by submitting the online Grievance Form below
                or by writing directly to our official grievance email once confirmed below.
                Every online submission is stored securely inside our administrative review
                queue for follow-up.
              </p>
            </section>

            <section aria-labelledby="gr-4">
              <h2 id="gr-4" className="text-lg font-bold text-mmt-green sm:text-xl">
                4. Required Information for Complaint Submission
              </h2>
              <p className="mt-2.5">
                To help our review team investigate swiftly, include:
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-6">
                <li>Your full name, email address, and active 10-digit mobile number.</li>
                <li>The category of complaint.</li>
                <li>
                  The exact MMT Education page URL or institution name (where applicable).
                </li>
                <li>
                  A clear summary of the issue and any official reference source supporting a
                  factual update.
                </li>
              </ul>
            </section>

            <section aria-labelledby="gr-5">
              <h2 id="gr-5" className="text-lg font-bold text-mmt-green sm:text-xl">
                5. Contact Email
              </h2>
              <p className="mt-2.5">
                Written complaints or supporting documents may be addressed to:{' '}
                <strong className="text-mmt-black">
                  [Official Grievance Contact Email — To Be Confirmed]
                </strong>
                .
              </p>
            </section>

            <section aria-labelledby="gr-6">
              <h2 id="gr-6" className="text-lg font-bold text-mmt-green sm:text-xl">
                6. Expected Response Timeline
              </h2>
              <p className="mt-2.5">
                Acknowledgment and resolution timelines:{' '}
                <strong className="text-mmt-black">
                  [Official Acknowledgment &amp; Resolution SLA Timeline — To Be Confirmed]
                </strong>
                . Factual updates accompanied by official institutional circulars are
                prioritized promptly upon verification.
              </p>
            </section>

            <section aria-labelledby="gr-7">
              <h2 id="gr-7" className="text-lg font-bold text-mmt-green sm:text-xl">
                7. Escalation Process
              </h2>
              <p className="mt-2.5">
                If your initial grievance submission is not resolved satisfactorily within the
                published timeline, reply to your existing ticket or submit a follow-up noting{' '}
                &ldquo;Escalation&rdquo; with your original submission date so it can be
                reviewed by the designated Grievance Officer / senior compliance contact.
              </p>
            </section>

            <section aria-labelledby="gr-8">
              <h2 id="gr-8" className="text-lg font-bold text-mmt-green sm:text-xl">
                8. Grievance Officer Details
              </h2>
              <div className="mt-3 rounded-2xl border border-slate-200 bg-mmt-neutral/60 p-5 text-sm">
                <p>
                  <strong className="text-mmt-black">Grievance Officer Name:</strong>{' '}
                  [Grievance Officer Name — To Be Confirmed]
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Designation:</strong> [Designation — To Be
                  Confirmed]
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Registered Entity:</strong> MMT Education (
                  [Actual Registered Company Name — To Be Confirmed])
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Email:</strong> [Grievance Officer Email —
                  To Be Confirmed]
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Phone:</strong> [Grievance Contact Phone —
                  To Be Confirmed]
                </p>
                <p className="mt-1.5">
                  <strong className="text-mmt-black">Office Address:</strong> [Registered Office
                  Address — To Be Confirmed]
                </p>
              </div>
            </section>

            <section aria-labelledby="gr-form-heading" className="border-t border-slate-200 pt-8">
              <h2 id="gr-form-heading" className="text-xl font-bold text-mmt-black sm:text-2xl">
                <span className="text-mmt-green">Submit a Grievance </span>
                <span className="text-mmt-black">Online</span>
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Complete the form below to log a complaint or data correction request
                directly with MMT Education.
              </p>
              <GrievanceFormClient />
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
