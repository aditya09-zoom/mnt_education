import { Landmark, Users, ShieldCheck, Star } from "lucide-react";
import { stats } from "../../lib/data";
import { card } from "../ui";

const icons = [Landmark, Users, ShieldCheck, Star];

export default function Stats() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div
        className={`${card} grid grid-cols-2 gap-y-5 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-slate-100`}
      >
        {stats.map((s, i) => {
          const Icon = icons[i];
          return (
            <div
              key={s.label}
              className="flex items-center justify-center gap-3.5 px-3"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-tint">
                <Icon
                  className={i === 2 || i === 3 ? "text-gold" : "text-brand"}
                  size={26}
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="text-2xl font-extrabold leading-none text-navy">
                  {s.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-navy">{s.label}</p>
                <p className="text-xs text-slate-500">{s.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
