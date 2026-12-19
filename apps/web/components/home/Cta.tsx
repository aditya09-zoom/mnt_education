import Image from "next/image";
import { Check } from "lucide-react";
import { Button } from "../ui";

export default function Cta() {
  return (
    <section id="home-cta" aria-labelledby="home-cta-heading" className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-lg sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="text-center lg:col-span-6 lg:text-left">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-gold">
              Start Your College Search
            </span>
            <h2
              id="home-cta-heading"
              className="mt-3 text-balance text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl"
            >
              Confused about which college to pick?
            </h2>
            <p className="mx-auto mt-3.5 max-w-xl text-pretty text-sm leading-relaxed text-white/80 sm:text-base lg:mx-0">
              Explore top colleges in Uttar Pradesh &amp; Delhi NCR, compare verified
              courses, annual tuition fees, entrance criteria, and placement outcomes
              in one place.
            </p>
            <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-semibold text-white/90 sm:text-sm lg:justify-start">
              {[
                "Verified Campus Data",
                "City & Fee Filters",
                "Direct Application Info",
              ].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-gold text-navy">
                    <Check size={10} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex justify-center lg:justify-start">
              <Button href="/colleges" gold>
                Book Free Counselling
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl bg-white p-2.5 shadow-xl">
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
    </section>
  );
}
