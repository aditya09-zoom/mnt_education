import Image from "next/image";
import { Check } from "lucide-react";
import { Button, Label } from "../ui";
import { SplitHeading } from "../animations/SplitHeading";

export default function Cta() {
  return (
    <section
      id="home-cta"
      aria-labelledby="home-cta-heading"
      className="border-t border-slate-100 bg-white py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-mmt-green/20 bg-white p-6 shadow-md sm:p-10 lg:p-12">
          <div
            className="absolute inset-x-0 top-0 h-1 bg-mmt-gold"
            aria-hidden="true"
          />
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex justify-start">
                <Label tone="gold">Start Your College Search</Label>
              </div>
              <SplitHeading
                as="h2"
                id="home-cta-heading"
                greenText="Confused About Which"
                blackText="College To Pick?"
                align="left"
                className="mt-3 text-2xl leading-tight sm:text-3xl lg:text-4xl"
              />
              <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
                Explore top colleges in Uttar Pradesh &amp; Delhi NCR, compare verified
                courses, annual tuition fees, entrance criteria, and placement outcomes
                in one place.
              </p>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-mmt-black sm:text-sm">
                {[
                  "Verified Campus Data",
                  "City & Fee Filters",
                  "Direct Application Info",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <span className="grid h-4 w-4 place-items-center rounded-full bg-mmt-green text-white">
                      <Check
                        size={10}
                        className="text-mmt-gold-soft"
                        aria-hidden="true"
                      />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="/free-counselling">Book Free Counselling</Button>
                <Button href="/colleges?state=Uttar%20Pradesh" variant="secondary">
                  Browse Colleges
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
                <Image
                  src="/images/colleges-hero-campus.jpg"
                  alt="Modern college campus building"
                  width={1152}
                  height={864}
                  className="h-[260px] w-full rounded-xl object-cover object-center sm:h-[320px] lg:h-[360px]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
