import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { updates } from "../../lib/data";
import { Button, Label, card } from "../ui";
import { SplitHeading } from "../animations/SplitHeading";

export function Updates() {
  return (
    <section id="home-updates" className="border-t border-slate-100 bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Label>Stay informed</Label>
          <SplitHeading
            as="h2"
            greenText="Latest Education"
            blackText="& Admission Updates"
            className="mt-3 text-2xl sm:text-3xl"
          />
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Essential insights on entrance exams, annual fee comparisons, placements,
            and city-wise college guides across Uttar Pradesh.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {updates.map((u) => (
            <Link
              key={u.title}
              href={u.href}
              className={`${card} group flex flex-col justify-between p-6 hover:-translate-y-0.5 hover:border-mmt-green/40 hover:shadow-md`}
            >
              <div className="flex items-start gap-4">
                <Image
                  src={u.img}
                  alt=""
                  width={88}
                  height={88}
                  className="h-20 w-20 shrink-0 rounded-2xl border border-slate-100 bg-white object-contain p-1.5 shadow-sm"
                />
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full border border-mmt-gold/35 bg-mmt-neutral px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-mmt-green">
                    {u.tag}
                  </span>
                  <h3 className="mt-2 text-base font-bold leading-snug text-mmt-green group-hover:text-mmt-forest">
                    {u.title}
                  </h3>
                </div>
              </div>
              <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
                {u.desc}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-mmt-green group-hover:underline">
                Explore Guide
                <ArrowRight size={12} className="text-mmt-gold" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Button href="/colleges?state=Uttar%20Pradesh">View All Updates</Button>
        </div>
      </div>
    </section>
  );
}
