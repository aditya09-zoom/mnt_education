"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { stories } from "../../lib/data";
import { Button, Label, card } from "../ui";
import { SplitHeading } from "../animations/SplitHeading";

export default function Stories() {
  const [i, setI] = useState(0);
  const s = stories[i];
  const go = (d: number) => setI((i + d + stories.length) % stories.length);
  const btn =
    "grid h-11 w-11 place-items-center rounded-full border border-mmt-green/25 bg-white text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-green hover:text-white";

  return (
    <section className="border-t border-slate-100 bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Label tone="gold">Student experiences</Label>
          <SplitHeading
            as="h2"
            greenText="Student Stories"
            blackText="& Admission Journeys"
            className="mt-3 text-2xl sm:text-3xl"
          />
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Hear how students explore colleges across Noida and Greater Noida using
            verified course, fee, and placement profiles.
          </p>
        </div>

        <div
          className={`${card} mx-auto mt-10 flex max-w-5xl flex-col items-center gap-7 p-6 sm:flex-row sm:p-8 lg:p-10`}
        >
          <div className="shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            <Image
              src={s.img}
              alt={`${s.name}, ${s.course} student story on MMT Education`}
              width={240}
              height={240}
              className="h-32 w-32 rounded-xl object-cover object-top sm:h-40 sm:w-40"
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="mb-2 flex items-center justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-1 rounded-full border border-mmt-gold/35 bg-mmt-neutral px-3 py-1 text-xs font-bold text-mmt-green">
                <Quote size={12} className="text-mmt-gold" aria-hidden="true" />
                {s.highlight}
              </span>
            </div>
            <p className="text-pretty text-base leading-relaxed text-mmt-black sm:text-lg">
              “{s.quote}”
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
              <div>
                <p className="text-base font-bold text-mmt-green">{s.name}</p>
                <p className="text-sm text-slate-600">{s.course}</p>
              </div>
              {stories.length > 1 && (
                <div className="flex items-center gap-2">
                  <span className="mr-1 text-xs font-semibold text-slate-500">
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
