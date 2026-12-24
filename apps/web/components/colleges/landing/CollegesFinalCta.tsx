import Image from 'next/image';
import { ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';
import { SplitHeading } from '../../animations/SplitHeading';
import { LoadingLinkButton } from '../../LoadingButton';

export function CollegesFinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="border-t border-slate-100 bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl border border-mmt-green/20 bg-white px-6 py-10 text-center shadow-md sm:flex-row sm:items-center sm:px-10 sm:py-12">
          <div
            className="absolute inset-x-0 top-0 h-1 bg-mmt-gold"
            aria-hidden="true"
          />
          <div className="mx-auto max-w-2xl text-center">
            <SplitHeading
              as="h2"
              id="final-cta-heading"
              greenText="Your College Search"
              blackText="Starts Here"
              align="center"
              className="text-2xl sm:text-3xl"
            />
            <p className="mt-3.5 text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
              Explore colleges, discover courses and find the information you need to
              make your next academic decision with MMT Education.
            </p>
            <div className="mt-6 flex justify-center">
              <LoadingLinkButton
                href={buildCollegesUrl({ state: ALLOWED_STATE })}
                variant="primary"
                size="md"
                rounded="full"
                loadingText="Opening..."
              >
                <span>Explore Colleges</span>
                <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
              </LoadingLinkButton>
            </div>
          </div>

          <div className="hidden h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm md:block">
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
