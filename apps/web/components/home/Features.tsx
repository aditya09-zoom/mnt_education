import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Building2,
  IndianRupee,
  Award,
  MapPin,
  CalendarCheck,
  FileCheck2,
  Compass,
  Layers,
} from "lucide-react";
import { exams } from "../../lib/data";
import { Label, Button } from "../ui";
import { SplitHeading } from "../animations/SplitHeading";

const sectionBase = "border-t border-slate-100 bg-white py-16";
const innerWrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export function Explore() {
  const highlights = [
    {
      icon: IndianRupee,
      title: "Fee & Scholarship Clarity",
      desc: "Compare annual tuition, hostel costs, and total program fees clearly.",
    },
    {
      icon: Building2,
      title: "Course & Seat Matrix",
      desc: "View specializations, degree duration, eligibility, and total intake.",
    },
    {
      icon: Award,
      title: "Verified Placement Data",
      desc: "Check average, median, and highest packages with top campus recruiters.",
    },
    {
      icon: MapPin,
      title: "Campus & City Insights",
      desc: "Explore Knowledge Park, Noida, and UP locations with campus facilities.",
    },
  ];

  return (
    <section className={sectionBase}>
      <div className={innerWrap}>
        {/* Centered Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <Label>Discover more</Label>
          <SplitHeading
            as="h2"
            greenText="Explore Colleges"
            blackText="With Total Clarity"
            className="mt-3 text-2xl sm:text-3xl"
          />
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Every institution profile brings verified academics, fees, admissions, and
            campus outcomes into one organized view.
          </p>
        </div>

        {/* Image Left | Content Right */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm lg:col-span-6">
            <Image
              src="/images/colleges-hero-campus.jpg"
              alt="Modern college campus building"
              width={1152}
              height={864}
              className="h-[300px] w-full rounded-2xl object-cover object-center sm:h-[360px] lg:h-[420px]"
            />
          </div>

          <div className="lg:col-span-6">
            <h3 className="text-xl font-bold text-mmt-black sm:text-2xl">
              <span className="text-mmt-green">Verified college insights</span> in one
              organized view
            </h3>
            <p className="mt-3 text-pretty text-base leading-relaxed text-slate-600">
              Get complete details on fees, courses, placements, and accreditation of top
              colleges in Uttar Pradesh and Delhi NCR so you can shortlist with total
              confidence.
            </p>
            <p className="mt-2.5 text-pretty text-sm leading-relaxed text-slate-600">
              Avoid guesswork from scattered brochures — inspect BCI/NAAC approvals,
              campus facilities, and application timelines side by side.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-mmt-green">
                      <Icon
                        size={16}
                        className="shrink-0 text-mmt-gold"
                        aria-hidden="true"
                      />
                      <span>{item.title}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Centered CTA Button */}
        <div className="mt-10 text-center">
          <Button href="/colleges">Explore Colleges</Button>
        </div>
      </div>
    </section>
  );
}

export function Exams() {
  const prepChecklist = [
    "Track national & state entrance exams accepted by each university",
    "Verify course-wise eligibility percentages and age criteria before applying",
    "Stay ahead of registration windows, admit cards, and counselling rounds",
  ];

  return (
    <section id="home-exams" className={sectionBase}>
      <div className={innerWrap}>
        {/* Centered Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <Label tone="gold">Entrance exams</Label>
          <SplitHeading
            as="h2"
            greenText="Prepare Smarter"
            blackText="For Entrance Exams"
            className="mt-3 text-2xl sm:text-3xl"
          />
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Understand which entrance test opens doors to your preferred Law,
            Engineering, Medical, or Management campus.
          </p>
        </div>

        {/* Content Left | Image Right */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <h3 className="text-xl font-bold text-mmt-black sm:text-2xl">
              <span className="text-mmt-green">Track accepted exams</span> &amp;
              eligibility requirements
            </h3>
            <p className="mt-3 text-pretty text-base leading-relaxed text-slate-600">
              Different colleges accept different national, state, and university-level
              tests. Check accepted exams, qualifying scores, and counselling schedules
              across leading law schools and universities.
            </p>

            <ul className="mt-5 space-y-2.5">
              {prepChecklist.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm font-medium text-mmt-black"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mmt-green text-white">
                    <Check size={11} className="text-mmt-gold-soft" aria-hidden="true" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                Popular Entrance Tests Covered
              </p>
              <ul className="flex flex-wrap gap-2">
                {exams.map((e) => (
                  <li key={e}>
                    <Link
                      href={`/colleges?state=Uttar%20Pradesh&q=${encodeURIComponent(e)}`}
                      className="inline-block rounded-full border border-mmt-green/20 bg-mmt-tint px-4 py-1.5 text-sm font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-green hover:text-white"
                    >
                      {e}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="order-1 overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm lg:order-2 lg:col-span-6">
            <Image
              src="/images/colleges-hero-student.jpg"
              alt="Student preparing for entrance exams"
              width={864}
              height={1152}
              className="h-[300px] w-full rounded-2xl bg-mmt-neutral object-contain object-top pt-2 sm:h-[360px] lg:h-[420px]"
            />
          </div>
        </div>

        {/* Centered CTA Button */}
        <div className="mt-10 text-center">
          <Button href="/colleges?state=Uttar%20Pradesh">
            Explore Exams &amp; Colleges
          </Button>
        </div>
      </div>
    </section>
  );
}

export function Predictor() {
  const shortlistingTools = [
    {
      icon: MapPin,
      title: "City-Wise Filtering",
      desc: "Narrow down institutions in Greater Noida, Noida, Lucknow, Ghaziabad & NCR.",
    },
    {
      icon: Layers,
      title: "Fee & Ownership Filters",
      desc: "Compare Private, University, and Government options across annual fee brackets.",
    },
    {
      icon: Compass,
      title: "Accreditation & Rankings",
      desc: "Prioritize NAAC-accredited, BCI-approved, and NIRF-ranked institutions.",
    },
  ];

  return (
    <section className={sectionBase}>
      <div className={innerWrap}>
        {/* Centered Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <Label>Smart shortlisting</Label>
          <SplitHeading
            as="h2"
            greenText="Shortlist Colleges"
            blackText="That Match Your Goals"
            className="mt-3 text-2xl sm:text-3xl"
          />
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Filter published colleges side by side using location, annual fees,
            placements, and recognized degrees.
          </p>
        </div>

        {/* Image Left | Content Right */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm lg:col-span-6">
            <Image
              src="/images/icons/compare-cards.jpg"
              alt="Compare shortlisted colleges side by side"
              width={1024}
              height={1024}
              className="h-[300px] w-full rounded-2xl bg-mmt-neutral object-contain p-4 sm:h-[360px] lg:h-[420px]"
            />
          </div>

          <div className="lg:col-span-6">
            <h3 className="text-xl font-bold text-mmt-black sm:text-2xl">
              <span className="text-mmt-green">Compare programs,</span> fees, and
              locations easily
            </h3>
            <p className="mt-3 text-pretty text-base leading-relaxed text-slate-600">
              Filter published institutions by city, academic stream, ownership type, and
              annual tuition range to quickly build a balanced shortlist for your budget
              and career goals.
            </p>

            <div className="mt-6 space-y-3">
              {shortlistingTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <div
                    key={tool.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md"
                  >
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mmt-tint text-mmt-green">
                      <Icon size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-mmt-green">{tool.title}</h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {tool.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Centered CTA Button */}
        <div className="mt-10 text-center">
          <Button href="/colleges?state=Uttar%20Pradesh">Shortlist Colleges</Button>
        </div>
      </div>
    </section>
  );
}

export function Counselling() {
  const steps = [
    {
      icon: Compass,
      title: "1. Profile & Stream Assessment",
      desc: "Identify the right degree track (BA LL.B, BBA LL.B, B.Tech, MBA, or MBBS).",
    },
    {
      icon: FileCheck2,
      title: "2. Admission & Document Readiness",
      desc: "Prepare required marksheets, entrance scorecards, and counselling forms on time.",
    },
    {
      icon: CalendarCheck,
      title: "3. Deadlines & Fee Finalization",
      desc: "Review scholarship windows, seat acceptance steps, and official application URLs.",
    },
  ];

  return (
    <section className={sectionBase}>
      <div className={innerWrap}>
        {/* Centered Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <Label tone="gold">Expert guidance</Label>
          <SplitHeading
            as="h2"
            greenText="Get Expert Counselling"
            blackText="& Clear Answers"
            className="mt-3 text-2xl sm:text-3xl"
          />
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            From selecting your stream to checking required documents and deadlines, get
            structured admission support at every stage.
          </p>
        </div>

        {/* Content Left | Image Right */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <h3 className="text-xl font-bold text-mmt-black sm:text-2xl">
              <span className="text-mmt-green">Make informed admission</span> choices
              step by step
            </h3>
            <p className="mt-3 text-pretty text-base leading-relaxed text-slate-600">
              Navigate college applications, seat allotment rounds, and campus comparisons
              with clear, student-first checklists and verified admission milestones.
            </p>

            <div className="mt-6 space-y-3">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md"
                  >
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-mmt-gold/30 bg-mmt-tint text-mmt-green">
                      <Icon size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-mmt-green">{step.title}</h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="order-1 overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm lg:order-2 lg:col-span-6">
            <Image
              src="/images/icons/admissions-checklist.jpg"
              alt="Admission counselling and application checklist"
              width={1024}
              height={1024}
              className="h-[300px] w-full rounded-2xl bg-mmt-neutral object-contain p-4 sm:h-[360px] lg:h-[420px]"
            />
          </div>
        </div>

        {/* Centered CTA Button */}
        <div className="mt-10 text-center">
          <Button href="/free-counselling">Book Free Counselling</Button>
        </div>
      </div>
    </section>
  );
}
