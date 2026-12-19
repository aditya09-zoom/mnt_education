import Image from "next/image";
import Link from "next/link";
import { MapPin, Search, Flame, ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative flex min-h-[520px] items-center overflow-hidden bg-navy text-white sm:min-h-[580px] lg:min-h-[640px]">
      {/* Clean text-free campus & students background */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/images/home-hero-bg.jpg"
          alt="Students on a modern university campus"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[76%_top] opacity-45 sm:opacity-65 lg:object-right-top lg:opacity-100"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B1B3F] via-[#0B1B3F]/85 to-[#0B1B3F]/25 lg:via-[#0B1B3F]/75 lg:via-[38%] lg:to-transparent"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-gold backdrop-blur-sm">
            <MapPin size={12} aria-hidden="true" />
            MNT Education • Discover • Compare • Choose
          </span>

          <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl">
            Find the Right College.
            <br />
            <span className="text-gold">Build Your Future.</span>
          </h1>

          <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-slate-200 sm:text-lg">
            Explore top colleges in Delhi NCR and Uttar Pradesh with MNT Education
            CampusGuide — compare fees, courses, rankings, and placements all in one
            place.
          </p>

          <form
            action="/colleges"
            className="mt-7 flex max-w-xl items-center rounded-2xl border border-white/20 bg-white p-1.5 shadow-lg"
          >
            <Search
              size={18}
              className="ml-3.5 shrink-0 text-brand"
              aria-hidden="true"
            />
            <input
              name="q"
              placeholder="Search college, course or city..."
              aria-label="Search colleges"
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base text-navy placeholder:text-slate-400 outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span>Search Colleges</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </form>

          <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-200">
            <Flame size={15} className="text-gold" aria-hidden="true" />
            <b className="text-white">Popular:</b>
            {[
              {
                label: "Law in Greater Noida",
                href: "/colleges?state=Uttar%20Pradesh&city=Greater%20Noida&stream=Law",
              },
              {
                label: "Colleges in Noida",
                href: "/colleges?state=Uttar%20Pradesh&city=Noida",
              },
              {
                label: "All UP Colleges",
                href: "/colleges?state=Uttar%20Pradesh",
              },
            ].map((p, i) => (
              <span key={p.label}>
                {i > 0 && <span className="mr-2 text-white/40">•</span>}
                <Link
                  href={p.href}
                  className="font-medium text-gold hover:underline"
                >
                  {p.label}
                </Link>
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
