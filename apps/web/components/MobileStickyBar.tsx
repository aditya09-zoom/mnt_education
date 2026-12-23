'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStudentPortal } from '@/components/student/StudentPortalProvider';
import {
  CompareIcon,
  HeartIcon,
} from '@/components/colleges/CollegeCardActions';

const HIDDEN_PREFIXES = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/free-counselling',
];

/**
 * Mobile & tablet sticky bottom CTA bar with Wishlist on left, centered Apply Now,
 * and Add to Compare on right, plus a safe document-flow spacer.
 */
export function MobileStickyBar() {
  const pathname = usePathname() || '/';
  const {
    activeCollege,
    wishlistIds,
    compareIds,
    wishlistBusyIds,
    compareBusyIds,
    toggleWishlist,
    toggleCompare,
  } = useStudentPortal();

  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const isCollegeDetail = Boolean(
    activeCollege && pathname === `/colleges/${activeCollege.slug}`
  );

  if (isCollegeDetail && activeCollege) {
    const isSaved = wishlistIds.includes(activeCollege.id);
    const isWishBusy = Boolean(wishlistBusyIds[activeCollege.id]);
    const isCompared = compareIds.includes(activeCollege.id);
    const isCompareBusy = Boolean(compareBusyIds[activeCollege.id]);

    const applyHref =
      activeCollege.applicationUrl ||
      activeCollege.officialWebsite ||
      `/free-counselling?college=${encodeURIComponent(activeCollege.slug)}`;
    const isExternalApply = Boolean(
      activeCollege.applicationUrl || activeCollege.officialWebsite
    );

    return (
      <>
        <div className="h-[78px] lg:hidden" aria-hidden="true" />
        <aside
          aria-label={`Quick actions for ${activeCollege.name}`}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-mmt-gold/35 bg-white/95 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom,0px))] shadow-[0_-10px_28px_-12px_rgba(6,75,53,0.2)] backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto grid max-w-lg grid-cols-[1fr_1.35fr_1fr] items-center gap-2">
            {/* Left: Wishlist Button */}
            <button
              type="button"
              disabled={isWishBusy}
              aria-pressed={isSaved}
              aria-label={
                isSaved
                  ? `Remove ${activeCollege.name} from Wishlist`
                  : `Add ${activeCollege.name} to Wishlist`
              }
              onClick={() => void toggleWishlist(activeCollege.id, activeCollege.name)}
              className={`inline-flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full border px-2 py-1 text-[11px] font-bold transition active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green disabled:cursor-wait ${
                isSaved
                  ? 'border-mmt-gold bg-mmt-tint text-mmt-green shadow-sm'
                  : 'border-slate-200 bg-white text-mmt-black hover:border-mmt-gold/60 hover:text-mmt-green'
              }`}
            >
              {isWishBusy ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-mmt-green border-t-transparent"
                />
              ) : (
                <span className={isSaved ? 'text-rose-600' : 'text-mmt-green'}>
                  <HeartIcon filled={isSaved} />
                </span>
              )}
              <span className="truncate leading-none">
                {isSaved ? 'Saved' : 'Wishlist'}
              </span>
            </button>

            {/* Center: Apply Now Button */}
            {isExternalApply ? (
              <a
                href={applyHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-mmt-green bg-mmt-green px-3.5 py-2 text-center text-xs font-bold text-white shadow-sm transition active:scale-[0.98] hover:border-mmt-gold hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green sm:text-sm"
              >
                <span>Apply Now</span>
                <span aria-hidden="true" className="text-mmt-gold-soft">
                  ↗
                </span>
              </a>
            ) : (
              <Link
                href={applyHref}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-mmt-green bg-mmt-green px-3.5 py-2 text-center text-xs font-bold text-white shadow-sm transition active:scale-[0.98] hover:border-mmt-gold hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green sm:text-sm"
              >
                <span>Apply Now</span>
                <span aria-hidden="true" className="text-mmt-gold-soft">
                  →
                </span>
              </Link>
            )}

            {/* Right: Add to Compare Button */}
            <button
              type="button"
              disabled={isCompareBusy}
              aria-pressed={isCompared}
              aria-label={
                isCompared
                  ? `Remove ${activeCollege.name} from Compare`
                  : `Add ${activeCollege.name} to Compare`
              }
              onClick={() => void toggleCompare(activeCollege.id, activeCollege.name)}
              className={`inline-flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full border px-2 py-1 text-[10px] font-bold transition active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green disabled:cursor-wait sm:text-[11px] ${
                isCompared
                  ? 'border-mmt-gold bg-mmt-gold/20 text-mmt-black shadow-sm'
                  : 'border-mmt-green/35 bg-white text-mmt-green hover:border-mmt-gold hover:bg-mmt-tint/50'
              }`}
            >
              {isCompareBusy ? (
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-mmt-green border-t-transparent"
                />
              ) : (
                <CompareIcon />
              )}
              <span className="truncate leading-none">
                {isCompared ? 'Added' : 'Add to Compare'}
              </span>
            </button>
          </div>
        </aside>
      </>
    );
  }

  return (
    <>
      <div className="h-[78px] lg:hidden" aria-hidden="true" />
      <aside
        aria-label="Quick actions"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-mmt-gold/30 bg-white/95 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom,0px))] shadow-[0_-10px_28px_-12px_rgba(17,17,17,0.16)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-[1fr_1.35fr_1fr] items-center gap-2">
          {/* Left: Wishlist */}
          <Link
            href="/profile/wishlist"
            className="relative inline-flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-mmt-black transition active:scale-[0.97] hover:border-mmt-gold hover:text-mmt-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
          >
            <span className={wishlistIds.length > 0 ? 'text-rose-600' : 'text-mmt-green'}>
              <HeartIcon filled={wishlistIds.length > 0} />
            </span>
            <span className="leading-none">Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="absolute right-2.5 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-mmt-green px-1 text-[9px] font-extrabold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Center: Apply Now */}
          <Link
            href="/free-counselling"
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-mmt-green bg-mmt-green px-3.5 py-2 text-center text-xs font-bold text-white shadow-sm transition active:scale-[0.98] hover:border-mmt-gold hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green sm:text-sm"
          >
            <span>Apply Now</span>
            <span aria-hidden="true" className="text-mmt-gold-soft">
              →
            </span>
          </Link>

          {/* Right: Compare */}
          <Link
            href="/compare"
            className="relative inline-flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full border border-mmt-green/35 bg-white px-2 py-1 text-[11px] font-bold text-mmt-green transition active:scale-[0.97] hover:border-mmt-gold hover:bg-mmt-tint/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
          >
            <CompareIcon />
            <span className="leading-none">Compare</span>
            {compareIds.length > 0 && (
              <span className="absolute right-2.5 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-mmt-gold px-1 text-[9px] font-extrabold text-mmt-black">
                {compareIds.length}
              </span>
            )}
          </Link>
        </div>
      </aside>
    </>
  );
}
