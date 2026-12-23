import { stats } from "../../lib/data";
import { card } from "../ui";

export default function Stats() {
  return (
    <section className="bg-white py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`${card} grid grid-cols-2 gap-y-5 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-slate-100`}
        >
          {stats.map((s) => (
            <div key={s.label} className="px-4 text-center">
              <p className="text-2xl font-extrabold leading-none text-mmt-green sm:text-3xl">
                {s.value}
              </p>
              <div
                className="mx-auto my-2 h-0.5 w-8 rounded-full bg-mmt-gold"
                aria-hidden="true"
              />
              <p className="text-sm font-bold text-mmt-black">{s.label}</p>
              <p className="mt-0.5 text-xs text-slate-600">{s.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
