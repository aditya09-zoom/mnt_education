import Image from "next/image";
import Link from "next/link";
import { SplitHeading } from "../animations/SplitHeading";
import TextType from "../animations/TextType";
import { HeroSearchForm } from "./HeroSearchForm";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white text-mmt-black">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        {/* Left Content Column */}
        <div className="text-center lg:col-span-7 lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-mmt-green">
            <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
            MMT Education • Discover • Compare • Choose
          </span>

          <SplitHeading
            as="h1"
            greenText="Discover Your Future"
            blackText="With MMT Education"
            align="left"
            mobileCenter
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

          <p className="mx-auto mt-3 max-w-xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
            Explore verified colleges in Delhi NCR and Uttar Pradesh with MMT
            Education — compare courses, annual fees, entrance exams, and
            placements in one place.
          </p>

          <HeroSearchForm />

          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-sm text-slate-600 lg:justify-start">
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
              <div>
                <p className="text-xs font-bold text-mmt-black sm:text-sm">
                  Verified College Profiles
                </p>
                <p className="text-[11px] text-slate-600">
                  Courses, fees &amp; placements across UP &amp; NCR
                </p>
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
