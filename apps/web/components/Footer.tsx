import Link from "next/link";
import { MapPin, ArrowUpRight } from "lucide-react";
import { Logo } from "./Navbar";

const discoverLinks = [
  { label: "College Discovery Hub", href: "/colleges" },
  { label: "All Colleges in Uttar Pradesh", href: "/colleges?state=Uttar%20Pradesh" },
  { label: "Featured Colleges", href: "/colleges?featured=true" },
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
    <footer className="border-t border-slate-200/20 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-12 lg:px-8">
        {/* Brand Column */}
        <div className="lg:col-span-4">
          <Logo light />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/80">
            CampusGuide by <strong className="font-semibold text-white">MNT Education</strong> —
            your trusted platform for college discovery, course &amp; fee comparisons,
            and admission guidance across Uttar Pradesh and Delhi NCR.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-gold">
            <MapPin size={13} aria-hidden="true" />
            Covering Noida &amp; Greater Noida, Uttar Pradesh
          </p>

          <div className="mt-5 flex items-center gap-2.5">
            {socials.map((s) => (
              <Link
                key={s.label}
                href="/colleges"
                aria-label={s.label}
                className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-xs font-bold text-white transition hover:bg-gold hover:text-navy"
              >
                {s.short}
              </Link>
            ))}
          </div>
        </div>

        {/* Discover Column */}
        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gold">
            Discover Colleges
          </h3>
          <ul className="mt-3.5 space-y-2.5 text-sm text-white/80">
            {discoverLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 transition hover:text-white"
                >
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* By City & Top Colleges */}
        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gold">
            Popular Cities &amp; Colleges
          </h3>
          <ul className="mt-3.5 space-y-2.5 text-sm text-white/80">
            {cityLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 transition hover:text-white"
                >
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Resources Column */}
        <div className="lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gold">
            Quick Links
          </h3>
          <ul className="mt-3.5 space-y-2.5 text-sm text-white/80">
            {companyLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 transition hover:text-white"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={12} className="opacity-60" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-white/70 sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 MNT Education • CampusGuide. All rights reserved.</p>
          <p>Independent College Discovery Platform • Uttar Pradesh &amp; Delhi NCR</p>
        </div>
      </div>
    </footer>
  );
}
