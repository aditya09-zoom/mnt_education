"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { stories } from "../../lib/data";
import { Button, Label, card } from "../ui";

export default function Stories() {
  const [i, setI] = useState(0);
  const s = stories[i];
  const go = (d: number) => setI((i + d + stories.length) % stories.length);
  const btn =
    "grid h-11 w-11 place-items-center rounded-full bg-tint text-brand transition hover:bg-brand hover:text-white";

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Label>Student experiences</Label>
          <h2 className="mt-3 text-balance text-2xl font-extrabold text-navy sm:text-3xl">
            Student stories &amp; admission journeys
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            Hear how students explore colleges across Noida and Greater Noida using
            verified course, fee, and placement profiles.
          </p>
        </div>

        <div
          className={`${card} mx-auto mt-10 flex max-w-5xl flex-col items-center gap-7 p-6 sm:flex-row sm:p-8 lg:p-10`}
        >
          <div className="shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-1.5 shadow-sm">
            <Image
              src={s.img}
              alt={s.name}
              width={240}
              height={240}
              className="h-32 w-32 rounded-xl object-cover object-top sm:h-40 sm:w-40"
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="mb-2 flex items-center justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-1 rounded-full bg-tint px-3 py-1 text-xs font-bold text-brand">
                <Quote size={12} aria-hidden="true" />
                {s.highlight}
              </span>
            </div>
            <p className="text-pretty text-base leading-relaxed text-slate-700 sm:text-lg">
              “{s.quote}”
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
              <div>
                <p className="text-base font-bold text-navy">{s.name}</p>
                <p className="text-sm text-slate-500">{s.course}</p>
              </div>
              {stories.length > 1 && (
                <div className="flex items-center gap-2">
                  <span className="mr-1 text-xs font-semibold text-slate-400">
                    {i + 1} / {stories.length}
                  </span>
                  <button
                    type="button"
                    className={btn}
                    aria-label="Previous story"
                    onClick={() => go(-1)}
                  >
                    <ArrowLeft size={15} />
                  </button>
                  <button
                    type="button"
                    className={btn}
                    aria-label="Next story"
                    onClick={() => go(1)}
                  >
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 text-center">
          <Button href="/colleges">Explore Colleges</Button>
        </div>
      </div>
    </section>
  );
}
