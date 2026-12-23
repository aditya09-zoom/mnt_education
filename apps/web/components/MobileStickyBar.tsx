"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const HIDDEN_PREFIXES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/free-counselling",
];

/**
 * Compact mobile-only sticky bottom CTA bar with safe-area padding and matching
 * document-flow spacer so footer/legal links are never covered.
 */
export function MobileStickyBar() {
  const pathname = usePathname() || "/";

  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  return (
    <>
      <div className="h-[72px] lg:hidden" aria-hidden="true" />
      <aside
        aria-label="Quick actions"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom,0px))] shadow-[0_-8px_24px_-12px_rgba(17,17,17,0.16)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto flex max-w-md items-center gap-2.5">
          <Link
            href="/colleges?state=Uttar%20Pradesh"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-mmt-green/40 bg-white px-3.5 py-2 text-xs font-bold text-mmt-green transition active:scale-[0.99] hover:border-mmt-gold hover:bg-mmt-tint/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green sm:text-sm"
          >
            Explore Colleges
          </Link>
          <Link
            href="/free-counselling"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-mmt-green bg-mmt-green px-3.5 py-2 text-xs font-bold text-white shadow-sm transition active:scale-[0.99] hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green sm:text-sm"
          >
            <span>Free Counselling</span>
            <span aria-hidden="true" className="text-mmt-gold-soft">
              →
            </span>
          </Link>
        </div>
      </aside>
    </>
  );
}
