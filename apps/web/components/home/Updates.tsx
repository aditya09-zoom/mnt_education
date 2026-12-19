import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { updates } from "../../lib/data";
import { Button, Label, card } from "../ui";

export function Updates() {
  return (
    <section id="home-updates" className="border-y border-slate-100 bg-slate-50/60 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Label tone="blue">Stay informed</Label>
          <h2 className="mt-3 text-balance text-2xl font-extrabold text-navy sm:text-3xl">
            Latest education &amp; admission updates
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            Essential insights on entrance exams, annual fee comparisons, placements,
            and city-wise college guides across Uttar Pradesh.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {updates.map((u) => (
            <Link
              key={u.title}
              href={u.href}
              className={`${card} group flex flex-col justify-between p-6 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md`}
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
                  <span className="inline-block rounded-full bg-tint px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-brand">
                    {u.tag}
                  </span>
                  <h3 className="mt-2 text-base font-bold leading-snug text-navy group-hover:text-brand">
                    {u.title}
                  </h3>
                </div>
              </div>
              <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
                {u.desc}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand">
                Explore Guide
                <ArrowRight size={12} aria-hidden="true" />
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
