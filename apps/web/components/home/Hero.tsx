import Image from "next/image";
import Link from "next/link";
import { MapPin, Search, Flame, ArrowRight, ShieldCheck } from "lucide-react";
import { SplitHeading } from "../animations/SplitHeading";
import TextType from "../animations/TextType";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white text-mmt-black">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        {/* Left Content Column */}
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-mmt-green">
            <MapPin size={12} className="text-mmt-gold" aria-hidden="true" />
            MMT Education • Discover • Compare • Choose
          </span>

          <SplitHeading
            as="h1"
            greenText="Discover Your Future"
            blackText="With MMT Education"
            align="left"
            immediate
            showGoldLine
            className="mt-4 text-3xl leading-[1.12] sm:text-5xl lg:text-[3.25rem]"
          />

          <p className="mt-5 min-h-[3.25rem] text-base font-semibold leading-snug text-mmt-black sm:min-h-[2rem] sm:text-xl">
            <TextType
              prefix="Build Your Future With "
              prefixClassName="text-mmt-black font-semibold"
              text={[
                "Quality Education",
                "Better Opportunities",
                "Career Confidence",
                "The Right Guidance",
              ]}
              typingSpeed={65}
              deletingSpeed={35}
              pauseDuration={1800}
              typeEffect="rise"
              cursorStyle="bar"
              cursorColor="#064B35"
              startOnVisible
              loop
              className="font-bold text-mmt-green"
            />
          </p>

          <p className="mt-3 max-w-xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
            Explore verified colleges in Delhi NCR and Uttar Pradesh with MMT
            Education — compare courses, annual fees, entrance exams, and
            placements in one place.
          </p>

          <form
            action="/colleges"
            className="mt-7 flex max-w-xl items-center rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm transition focus-within:border-mmt-green focus-within:ring-2 focus-within:ring-mmt-green/10"
          >
            <Search
              size={18}
              className="ml-3.5 shrink-0 text-mmt-green"
              aria-hidden="true"
            />
            <input
              name="q"
              placeholder="Search college, course or city..."
              aria-label="Search colleges"
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base text-mmt-black placeholder:text-slate-400 outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-mmt-green bg-mmt-green px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:border-mmt-gold/70 hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
            >
              <span>Search Colleges</span>
              <ArrowRight
                size={14}
                className="text-mmt-gold-soft"
                aria-hidden="true"
              />
            </button>
          </form>

          <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-slate-600">
            <Flame size={15} className="text-mmt-gold" aria-hidden="true" />
            <b className="text-mmt-black">Popular:</b>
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
                {i > 0 && <span className="mr-2 text-slate-300">•</span>}
                <Link
                  href={p.href}
                  className="font-semibold text-mmt-green underline-offset-4 hover:text-mmt-forest hover:underline"
                >
                  {p.label}
                </Link>
              </span>
            ))}
          </p>
        </div>

        {/* Right Visual Column */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-3 shadow-md">
            <div
              className="mx-auto mb-2 h-[2px] w-16 rounded-full bg-mmt-gold"
              aria-hidden="true"
            />
            <Image
              src="/images/36b8f208-5244-4c14-a571-bdb5b89cedf8.png"
              alt="Student preparing for higher education with MMT Education"
              width={1024}
              height={576}
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="h-[260px] w-full rounded-2xl bg-white object-contain object-bottom sm:h-[320px] lg:h-[360px]"
            />
            <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-mmt-neutral px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mmt-tint text-mmt-green">
                  <ShieldCheck size={18} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold text-mmt-black sm:text-sm">
                    Verified College Profiles
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Courses, fees &amp; placements across UP &amp; NCR
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full border border-mmt-gold/40 bg-white px-2.5 py-1 text-[11px] font-bold text-mmt-green">
                2026 Guide
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
