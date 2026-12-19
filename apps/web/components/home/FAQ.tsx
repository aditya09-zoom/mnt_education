"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { faqs } from "../../lib/data";
import { Button, Label } from "../ui";

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="home-faq-heading"
      className="border-y border-slate-100 bg-slate-50/70 py-14"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <Label tone="blue">Got questions?</Label>
          <h2
            id="home-faq-heading"
            className="mt-3 text-balance text-2xl font-extrabold text-navy sm:text-3xl"
          >
            Frequently asked questions
          </h2>
        </div>

        <ul className="mt-9 space-y-3">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <li
                key={f.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-navy transition hover:text-brand sm:text-base"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span>{f.q}</span>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-tint text-brand">
                    {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                      {f.a}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-9 text-center">
          <Button href="/colleges#college-faq-heading">View All FAQs</Button>
        </div>
      </div>
    </section>
  );
}
