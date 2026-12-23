import Link from "next/link";
import { streams } from "../../lib/data";
import { Button, Label, card } from "../ui";
import { SplitHeading } from "../animations/SplitHeading";

export default function Streams() {
  return (
    <section id="streams" className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Label>Explore by stream</Label>
          <SplitHeading
            as="h2"
            greenText="Find Colleges"
            blackText="For Your Field"
            className="mt-3 text-2xl sm:text-3xl"
          />
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Browse colleges across major academic streams, accepted entrance exams, and
            popular degree pathways in Uttar Pradesh &amp; Delhi NCR.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
          {streams.map((s) => {
            const href = `/colleges?state=Uttar%20Pradesh&stream=${encodeURIComponent(
              s.name
            )}`;
            return (
              <Link
                key={s.name}
                href={href}
                className={`${card} group flex flex-col items-center p-3.5 text-center hover:-translate-y-1 hover:border-mmt-green/40 hover:shadow-md sm:p-5`}
              >
                <span
                  className="h-0.5 w-8 rounded-full bg-mmt-gold transition-all group-hover:w-12"
                  aria-hidden="true"
                />
                <h3 className="mt-3.5 text-base font-bold text-mmt-green">
                  {s.name}
                </h3>
                <p className="mt-1.5 text-xs font-medium text-mmt-black">{s.sub}</p>
                <p className="mt-2 rounded-full border border-slate-200/80 bg-mmt-neutral px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {s.exams}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-mmt-green group-hover:underline">
                  Explore <span className="text-mmt-gold" aria-hidden="true">→</span>
                </span>
              </Link>
            );
          })}
        </div>

        <div className="mt-9 text-center">
          <Button href="/colleges">Explore All Streams</Button>
        </div>
      </div>
    </section>
  );
}
