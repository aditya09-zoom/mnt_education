import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';

export function CollegesFinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-navy px-6 py-10 text-white shadow-sm sm:flex-row sm:items-center sm:px-10 sm:py-12">
          <div className="max-w-2xl">
            <h2
              id="final-cta-heading"
              className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl"
            >
              Your College Search Starts Here
            </h2>
            <p className="mt-2.5 text-pretty text-sm leading-relaxed text-white/80 sm:text-base">
              Explore colleges, discover courses and find the information you need to
              make your next academic decision.
            </p>
            <div className="mt-6">
              <Link
                href={buildCollegesUrl({ state: ALLOWED_STATE })}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-bold text-navy transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              >
                Explore Colleges
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="hidden h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-white p-2 shadow-md md:block">
            <Image
              src="/images/icons/graduation-books.jpg"
              alt=""
              width={88}
              height={88}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
