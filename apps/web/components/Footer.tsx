import Link from "next/link";
import { Logo } from "./Navbar";

const discoverLinks = [
  { label: "College Discovery Hub", href: "/colleges" },
  { label: "Management Colleges (India)", href: "/management-colleges" },
  { label: "MBA / PGDM Colleges", href: "/mba-colleges" },
  { label: "BBA / BMS / IPM Colleges", href: "/bba-colleges" },
  { label: "Executive MBA Colleges", href: "/executive-mba-colleges" },
  { label: "Delhi NCR Colleges", href: "/colleges?region=delhi-ncr" },
  { label: "Medical Colleges in Delhi NCR", href: "/colleges?region=delhi-ncr&stream=Medical" },
  { label: "Medical Colleges in UP", href: "/colleges?state=Uttar%20Pradesh&stream=Medical" },
  { label: "Compare Colleges", href: "/compare" },
  { label: "All Colleges in Uttar Pradesh", href: "/colleges?state=Uttar%20Pradesh" },
  { label: "Colleges in Delhi", href: "/colleges?state=Delhi" },
  { label: "Law Colleges in Uttar Pradesh", href: "/colleges?state=Uttar%20Pradesh&stream=Law" },
];

const cityLinks = [
  {
    label: "Colleges in Greater Noida",
    href: "/colleges?state=Uttar%20Pradesh&city=Greater%20Noida",
  },
  {
    label: "Colleges in Noida",
    href: "/colleges?state=Uttar%20Pradesh&city=Noida",
  },
  {
    label: "Medical Colleges in Lucknow",
    href: "/colleges?state=Uttar%20Pradesh&city=Lucknow&stream=Medical",
  },
  {
    label: "Medical Colleges in Greater Noida",
    href: "/colleges?state=Uttar%20Pradesh&city=Greater%20Noida&stream=Medical",
  },
  {
    label: "School of Law, Galgotias University",
    href: "/colleges/school-of-law-galgotias-university-greater-noida",
  },
  {
    label: "Lloyd Law College, Greater Noida",
    href: "/colleges/lloyd-law-college-greater-noida",
  },
];

const companyLinks = [
  { label: "Blog", href: "/blog" },
  { label: "Free Counselling", href: "/free-counselling" },
  { label: "Explore Streams", href: "/#streams" },
  { label: "College Selection FAQs", href: "/colleges#college-faq-heading" },
  { label: "Amity Law School, Noida", href: "/colleges/amity-law-school-amity-university-noida" },
  { label: "School of Law, Bennett University", href: "/colleges/school-of-law-bennett-university-greater-noida" },
];

const socials = [
  {
    label: "YouTube",
    containerClass:
      "border-[#FF0000]/25 bg-[#FF0000]/[0.05] text-[#FF0000] hover:border-[#FF0000]/60 hover:bg-[#FF0000]/10",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22.54 6.42a2.78 2.78 0 0 0-1.94-1.96C18.88 4 12 4 12 4s-6.88 0-8.6.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 1.96C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58Z"
          fill="#FF0000"
        />
        <path d="M9.75 15.02V8.98L15.45 12l-5.7 3.02Z" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    containerClass:
      "border-[#DD2A7B]/25 bg-[#DD2A7B]/[0.05] text-[#DD2A7B] hover:border-[#DD2A7B]/60 hover:bg-[#DD2A7B]/10",
    icon: (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mmt-ig-brand" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F58529" />
            <stop offset="45%" stopColor="#DD2A7B" />
            <stop offset="78%" stopColor="#8134AF" />
            <stop offset="100%" stopColor="#515BD4" />
          </linearGradient>
        </defs>
        <rect
          x="2.5"
          y="2.5"
          width="19"
          height="19"
          rx="5.5"
          stroke="url(#mmt-ig-brand)"
          strokeWidth="2.1"
        />
        <circle
          cx="12"
          cy="12"
          r="4.2"
          stroke="url(#mmt-ig-brand)"
          strokeWidth="2.1"
        />
        <circle cx="17.3" cy="6.7" r="1.35" fill="#DD2A7B" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    containerClass:
      "border-[#0A66C2]/25 bg-[#0A66C2]/[0.05] text-[#0A66C2] hover:border-[#0A66C2]/60 hover:bg-[#0A66C2]/10",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A1.96 1.96 0 1 0 5.25 7.42 1.96 1.96 0 0 0 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.38 8.22 13.48 9.2 13.04 9.93V8.5H9.67C9.72 9.48 9.67 19.5 9.67 19.5H13.04V13.36C13.04 13.02 13.07 12.69 13.17 12.45C13.44 11.78 14.05 11.09 15.08 11.09C16.43 11.09 17.07 12.12 17.07 13.62V19.5H20.44V13.02Z"
          fill="#0A66C2"
        />
      </svg>
    ),
  },
  {
    label: "X",
    containerClass:
      "border-slate-300 bg-slate-100/75 text-[#111111] hover:border-[#111111]/60 hover:bg-slate-200/80",
    icon: (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"
          fill="#111111"
        />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer className="overflow-x-hidden border-t border-slate-200 bg-white text-mmt-black">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto h-[2px] w-24 bg-mmt-gold lg:mx-0" aria-hidden="true" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:grid lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Separate Brand Div (Centered on mobile/tablet, Left 4 cols on desktop) */}
        <div className="mx-auto flex w-full max-w-sm flex-col items-center border-b border-slate-100 pb-8 text-center lg:col-span-4 lg:mx-0 lg:max-w-none lg:items-start lg:border-b-0 lg:pb-0 lg:text-left">
          <div className="flex justify-center lg:justify-start">
            <Logo />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            <strong className="font-semibold text-mmt-black">MMT Education</strong> — your
            trusted platform for college discovery, course &amp; fee comparisons, and
            admission guidance across Uttar Pradesh and Delhi NCR.
          </p>
          <p className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-mmt-gold/35 bg-mmt-neutral px-3.5 py-1.5 text-[11px] font-semibold text-mmt-green sm:text-xs">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mmt-gold" aria-hidden="true" />
            <span>Covering Uttar Pradesh &amp; Delhi NCR</span>
          </p>

          <div className="mt-5 flex items-center justify-center gap-3 lg:justify-start">
            {socials.map((s) => (
              <Link
                key={s.label}
                href="/colleges"
                aria-label={s.label}
                title={s.label}
                className={`grid h-11 w-11 place-items-center rounded-full border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green ${s.containerClass}`}
              >
                {s.icon}
              </Link>
            ))}
          </div>
        </div>

        {/* Separate Links Div (2 Columns on mobile/tablet, 3 Columns on desktop) */}
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 text-left lg:col-span-8 lg:mt-0 lg:grid-cols-8 lg:gap-8">
          {/* Mobile Col 1: Discover Colleges + Quick Links below it */}
          <div className="col-span-1 flex min-w-0 flex-col gap-8 lg:contents">
            {/* Discover Column */}
            <div className="min-w-0 lg:order-1 lg:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-mmt-green sm:text-sm">
                Discover Colleges
              </h3>
              <span className="mt-2 block h-0.5 w-8 bg-mmt-gold" aria-hidden="true" />
              <ul className="mt-4 space-y-2.5 text-xs leading-snug text-slate-600 sm:text-sm">
                {discoverLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-start gap-1 break-words transition hover:text-mmt-green"
                    >
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Links Column (directly below Discover on mobile) */}
            <div className="min-w-0 lg:order-3 lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-mmt-green sm:text-sm">
                Quick Links
              </h3>
              <span className="mt-2 block h-0.5 w-8 bg-mmt-gold" aria-hidden="true" />
              <ul className="mt-4 space-y-2.5 text-xs leading-snug text-slate-600 sm:text-sm">
                {companyLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-start gap-1 break-words transition hover:text-mmt-green"
                    >
                      <span>{item.label}</span>
                      <span className="shrink-0 text-mmt-gold" aria-hidden="true">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Mobile Col 2: Popular Cities & Colleges */}
          <div className="col-span-1 min-w-0 lg:order-2 lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-mmt-green sm:text-sm">
              Popular Cities &amp; Colleges
            </h3>
            <span className="mt-2 block h-0.5 w-8 bg-mmt-gold" aria-hidden="true" />
            <ul className="mt-4 space-y-2.5 text-xs leading-snug text-slate-600 sm:text-sm">
              {cityLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-start gap-1 break-words transition hover:text-mmt-green"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-mmt-gold/30 bg-mmt-black text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-center text-xs sm:flex-row sm:items-center sm:px-6 sm:text-left lg:px-8">
          <nav
            aria-label="Legal and sitemap links"
            className="grid w-full max-w-xs grid-cols-2 gap-x-6 gap-y-2 text-center sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:items-center sm:justify-start sm:gap-x-5 sm:text-left"
          >
            <a
              href="/sitemap.xml"
              className="text-slate-300 transition hover:text-mmt-gold-soft hover:underline"
            >
              Sitemap
            </a>
            <Link
              href="/terms-and-conditions"
              className="text-slate-300 transition hover:text-mmt-gold-soft hover:underline"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/privacy-policy"
              className="text-slate-300 transition hover:text-mmt-gold-soft hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/grievance-redressal"
              className="text-slate-300 transition hover:text-mmt-gold-soft hover:underline"
            >
              Grievance Redressal
            </Link>
          </nav>

          <p className="text-slate-400 sm:text-right">
            Copyright © 2026 MMT Education. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
