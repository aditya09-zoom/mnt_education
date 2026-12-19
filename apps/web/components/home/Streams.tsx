import Link from "next/link";
import {
  Settings,
  BarChart3,
  HeartPulse,
  Scale,
  ShoppingCart,
  Code,
  ArrowRight,
} from "lucide-react";
import { streams } from "../../lib/data";
import { Button, Label, card } from "../ui";

const icons = [Settings, BarChart3, HeartPulse, Scale, ShoppingCart, Code];

export default function Streams() {
  return (
    <section id="streams" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <Label>Explore by stream</Label>
        <h2 className="mt-3 text-balance text-2xl font-extrabold text-navy sm:text-3xl">
          Find colleges for your field
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
          Browse colleges across major academic streams, accepted entrance exams, and
          popular degree pathways in Uttar Pradesh &amp; Delhi NCR.
        </p>
      </div>

      <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {streams.map((s, i) => {
          const Icon = icons[i];
          const href = `/colleges?state=Uttar%20Pradesh&stream=${encodeURIComponent(
            s.name
          )}`;
          return (
            <Link
              key={s.name}
              href={href}
              className={`${card} group flex flex-col items-center p-5 text-center transition hover:-translate-y-1 hover:border-brand/40 hover:shadow-md`}
            >
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-tint text-brand transition group-hover:bg-brand group-hover:text-white">
                <Icon size={28} aria-hidden="true" />
              </div>
              <h3 className="mt-3.5 text-base font-bold text-navy">{s.name}</h3>
              <p className="mt-1 text-xs font-medium text-slate-600">{s.sub}</p>
              <p className="mt-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                {s.exams}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand group-hover:underline">
                Explore
                <ArrowRight size={12} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-9 text-center">
        <Button href="/colleges">Explore All Streams</Button>
      </div>
    </section>
  );
}
