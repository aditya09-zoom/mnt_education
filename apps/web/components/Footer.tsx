import Link from "next/link";
import { Logo } from "./Navbar";

const discoverLinks = [
  { label: "College Discovery Hub", href: "/colleges" },
  { label: "Delhi NCR Colleges", href: "/colleges?region=delhi-ncr" },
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
  { short: "YT", label: "YouTube" },
  { short: "IG", label: "Instagram" },
  { short: "in", label: "LinkedIn" },
  { short: "X", label: "X" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-mmt-black">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto h-[2px] w-24 bg-mmt-gold sm:mx-0" aria-hidden="true" />
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 text-center sm:px-6 sm:text-left md:grid-cols-2 lg:grid-cols-12 lg:px-8">
        {/* Brand Column */}
        <div className="lg:col-span-4">
          <div className="flex justify-center sm:justify-start">
            <Logo />
          </div>
          <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-slate-600 sm:mx-0">
            <strong className="font-semibold text-mmt-black">MMT Education</strong> — your
            trusted platform for college discovery, course &amp; fee comparisons, and
            admission guidance across Uttar Pradesh and Delhi NCR.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-mmt-gold/35 bg-mmt-neutral px-3 py-1 text-xs font-semibold text-mmt-green">
            <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
            Covering Uttar Pradesh &amp; Delhi NCR
          </p>

          <div className="mt-5 flex items-center justify-center gap-2.5 sm:justify-start">
            {socials.map((s) => (
              <Link
                key={s.label}
                href="/colleges"
                aria-label={s.label}
                className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-xs font-bold text-mmt-green transition hover:-translate-y-0.5 hover:border-mmt-gold hover:bg-mmt-green hover:text-white"
              >
                {s.short}
              </Link>
            ))}
          </div>
        </div>

        {/* Discover Column */}
        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-mmt-green">
            Discover Colleges
          </h3>
          <span className="mx-auto mt-2 block h-0.5 w-8 bg-mmt-gold sm:mx-0" aria-hidden="true" />
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
            {discoverLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 transition hover:text-mmt-green"
                >
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* By City & Top Colleges */}
        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-mmt-green">
            Popular Cities &amp; Colleges
          </h3>
          <span className="mx-auto mt-2 block h-0.5 w-8 bg-mmt-gold sm:mx-0" aria-hidden="true" />
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
            {cityLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 transition hover:text-mmt-green"
                >
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Resources Column */}
        <div className="lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-mmt-green">
            Quick Links
          </h3>
          <span className="mx-auto mt-2 block h-0.5 w-8 bg-mmt-gold sm:mx-0" aria-hidden="true" />
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
            {companyLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 transition hover:text-mmt-green"
                >
                  <span>{item.label}</span>
                  <span className="text-mmt-gold" aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-mmt-gold/30 bg-mmt-black text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-center text-xs sm:flex-row sm:items-center sm:px-6 sm:text-left lg:px-8">
          <nav
            aria-label="Legal and sitemap links"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-start"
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
