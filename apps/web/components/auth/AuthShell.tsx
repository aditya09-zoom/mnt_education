import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/Navbar';

interface AuthShellProps {
  children: React.ReactNode;
  badgeText?: string;
  asideHeading?: string;
  asideSubtitle?: string;
}

const HIGHLIGHTS = [
  '1-on-1 stream, course & college shortlisting',
  'Verified annual tuition fees & admission criteria',
  'Personalised support for UP & Delhi NCR campuses',
  '100% free & confidential guidance for students',
];

export function AuthShell({
  children,
  badgeText = 'Student Portal',
  asideHeading = 'Guidance Built Around Your Goals',
  asideSubtitle = 'Access free personalized counselling, save shortlisted colleges, and navigate entrance timelines with confidence.',
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-mmt-tint/40 via-white to-white text-mmt-black">
      <div
        className="h-[2px] w-full bg-gradient-to-r from-mmt-green via-mmt-gold to-mmt-green"
        aria-hidden="true"
      />

      {/* Minimal Brand Header */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />

          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-tint/50 sm:text-sm"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Primary Form Container */}
          <div className="min-w-0 lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_18px_45px_-24px_rgba(6,75,53,0.18)] sm:p-9">
              <div
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-mmt-green via-mmt-gold to-mmt-green/60"
                aria-hidden="true"
              />
              {children}
            </div>
          </div>

          {/* Subtle Desktop Education Info Column */}
          <aside className="hidden lg:col-span-5 lg:block">
            <div className="rounded-3xl border border-mmt-green/15 bg-white p-7 shadow-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mmt-gold/45 bg-mmt-neutral px-3 py-1 text-xs font-bold uppercase tracking-wider text-mmt-green">
                <ShieldCheck size={13} className="text-mmt-gold" aria-hidden="true" />
                {badgeText}
              </span>

              <h2 className="mt-4 text-2xl font-extrabold leading-snug text-mmt-green">
                {asideHeading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {asideSubtitle}
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100 bg-mmt-neutral p-3">
                <Image
                  src="/images/icons/admissions-checklist.jpg"
                  alt="MMT Education student admission counselling"
                  width={600}
                  height={400}
                  className="h-48 w-full rounded-xl bg-white object-contain p-2"
                />
              </div>

              <ul className="mt-5 space-y-2.5">
                {HIGHLIGHTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm font-medium text-mmt-black"
                  >
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mmt-green text-white">
                      <CheckCircle2
                        size={12}
                        className="text-mmt-gold-soft"
                        aria-hidden="true"
                      />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 MMT Education • CampusGuide Student Portal</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-mmt-green hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-mmt-green hover:underline">
              Terms of Use
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
