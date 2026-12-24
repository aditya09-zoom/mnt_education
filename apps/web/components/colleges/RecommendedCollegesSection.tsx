import type { CollegeListItem } from '@/lib/colleges/types';
import { ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';
import { CollegeCard } from './CollegeCard';
import { SplitHeading } from '../animations/SplitHeading';
import { LoadingLinkButton } from '../LoadingButton';
import { Label } from '../ui';

export function RecommendedCollegesSection({
  items,
  headingGreen = 'Recommended Colleges',
  headingBlack = 'in Uttar Pradesh',
  description = 'Explore published colleges across Noida and Greater Noida with verified course, fee, admission, and campus details.',
  className = 'border-t border-slate-100 bg-white py-14',
}: {
  items: CollegeListItem[];
  headingGreen?: string;
  headingBlack?: string;
  description?: string;
  className?: string;
}) {
  const viewAllHref = buildCollegesUrl({ state: ALLOWED_STATE });

  return (
    <section
      aria-labelledby="recommended-colleges-heading"
      className={className}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="mx-auto max-w-2xl">
            <Label>Uttar Pradesh Directory</Label>
            <SplitHeading
              as="h2"
              id="recommended-colleges-heading"
              greenText={headingGreen}
              blackText={headingBlack}
              align="center"
              className="mt-2.5 text-2xl sm:text-3xl"
            />
            <p className="mt-3 text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
              {description}
            </p>
          </div>

          <LoadingLinkButton
            href={viewAllHref}
            variant="primary"
            size="md"
            rounded="full"
            loadingText="Opening..."
            className="shrink-0 self-center"
          >
            <span>View All Colleges</span>
            <span className="text-mmt-gold-soft" aria-hidden="true">
              →
            </span>
          </LoadingLinkButton>
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No other published colleges in Uttar Pradesh are currently available.
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((college) => (
              <CollegeCard key={college.id} college={college} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
