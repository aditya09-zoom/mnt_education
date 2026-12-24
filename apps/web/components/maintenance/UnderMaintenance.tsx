import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { HeadingType } from '@/components/animations/SplitHeading';
import { LoadingLinkButton } from '@/components/LoadingButton';

export interface UnderMaintenanceProps {
  pageTitle?: string;
  sectionLabel?: string;
  description?: string;
  showExploreColleges?: boolean;
  includeChrome?: boolean;
}

export function UnderMaintenance({
  pageTitle,
  sectionLabel = 'Page Under Development',
  description = 'This page is currently under development. Our team is working to make your experience better. Please check back soon.',
  showExploreColleges = true,
  includeChrome = true,
}: UnderMaintenanceProps) {
  const content = (
    <main className="flex flex-1 items-center justify-center bg-[#EEF3FF]/45 px-4 py-14 sm:px-6 sm:py-20">
      <section
        aria-labelledby="maintenance-heading"
        className="w-full max-w-2xl rounded-3xl border border-[#2F5BEA]/15 bg-white p-7 text-center shadow-[0_18px_45px_-20px_rgba(11,27,63,0.18)] sm:p-11"
      >
        {/* Clean Geometric Maintenance Illustration */}
        <div
          className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border border-[#2F5BEA]/20 bg-[#EEF3FF] shadow-inner"
          aria-hidden="true"
        >
          <svg
            width="52"
            height="52"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="10"
              y="12"
              width="44"
              height="34"
              rx="6"
              fill="#FFFFFF"
              stroke="#0B1B3F"
              strokeWidth="2.5"
            />
            <path
              d="M10 21H54"
              stroke="#0B1B3F"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="16.5" cy="16.5" r="1.75" fill="#F97316" />
            <circle cx="22.5" cy="16.5" r="1.75" fill="#F5B83D" />
            <circle cx="28.5" cy="16.5" r="1.75" fill="#2F5BEA" />
            <path
              d="M21 31H35"
              stroke="#2F5BEA"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M21 38H29"
              stroke="#0B1B3F"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.45"
            />
            <circle
              cx="45"
              cy="43"
              r="11"
              fill="#EEF3FF"
              stroke="#2F5BEA"
              strokeWidth="2.5"
            />
            <path
              d="M45 37.5V43L48.5 45"
              stroke="#F97316"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Status & Dynamic Page Title */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F5B83D]/55 bg-[#EEF3FF] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0B1B3F]">
            <span
              className="h-2 w-2 rounded-full bg-[#F97316]"
              aria-hidden="true"
            />
            {sectionLabel}
          </span>
          {pageTitle && (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-semibold text-[#2F5BEA]">
              {pageTitle}
            </span>
          )}
        </div>

        {/* Heading */}
        <HeadingType
          as="h1"
          id="maintenance-heading"
          immediate
          text="We're Working on Something Better!"
          segments={[
            { text: "We're Working on", className: 'text-[#0B1B3F]' },
            { text: 'Something Better!', className: 'text-[#2F5BEA]' },
          ]}
          className="mt-5 text-2xl font-extrabold tracking-tight text-[#0B1B3F] sm:text-3xl lg:text-4xl"
        />

        {/* Accent Bar */}
        <div
          className="mx-auto mt-3.5 h-1 w-16 rounded-full bg-[#F5B83D]"
          aria-hidden="true"
        />

        {/* Description */}
        <p className="mx-auto mt-4 max-w-lg text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
          {description}
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <LoadingLinkButton
            href="/"
            variant="primary"
            size="md"
            rounded="full"
            loadingText="Opening..."
            className="w-full sm:w-auto"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Home</span>
          </LoadingLinkButton>

          {showExploreColleges && (
            <LoadingLinkButton
              href="/colleges"
              variant="secondary"
              size="md"
              rounded="full"
              loadingText="Opening..."
              className="w-full sm:w-auto"
            >
              <span>Explore Colleges</span>
              <span aria-hidden="true" className="text-mmt-gold">
                →
              </span>
            </LoadingLinkButton>
          )}
        </div>
      </section>
    </main>
  );

  if (!includeChrome) {
    return content;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0B1B3F]">
      <Navbar />
      {content}
      <Footer />
    </div>
  );
}
