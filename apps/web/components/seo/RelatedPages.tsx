import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';
import type { ContextualSeoLink } from '@/lib/seo/internalLinks';
import { SplitHeading } from '../animations/SplitHeading';

export function RelatedPages({
  links,
  greenHeading = 'Continue Exploring',
  blackHeading = 'MMT Education',
}: {
  links: ContextualSeoLink[];
  greenHeading?: string;
  blackHeading?: string;
}) {
  if (links.length === 0) return null;

  return (
    <section
      aria-labelledby="related-silo-links-heading"
      className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200 bg-mmt-neutral/50 p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <Compass size={19} className="shrink-0 text-mmt-green" aria-hidden="true" />
          <SplitHeading
            as="h2"
            id="related-silo-links-heading"
            greenText={greenHeading}
            blackText={blackHeading}
            align="left"
            className="text-xl sm:text-2xl"
          />
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {links.map((item) => (
            <Link
              key={item.href + item.title}
              href={item.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-mmt-green/40 hover:shadow-md"
            >
              <div>
                <span className="inline-block rounded-full border border-mmt-gold/35 bg-mmt-neutral px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-mmt-green">
                  {item.badge}
                </span>
                <h3 className="mt-2.5 text-sm font-bold leading-snug text-mmt-black group-hover:text-mmt-green">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-mmt-green group-hover:underline">
                Open Page
                <ArrowRight size={12} className="text-mmt-gold" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
