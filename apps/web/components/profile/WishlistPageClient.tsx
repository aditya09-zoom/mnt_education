'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CollegeListItem } from '@/lib/colleges/types';
import { formatCollegeType, formatFeeAmount } from '@/lib/colleges/format';
import { HeadingType } from '@/components/animations/SplitHeading';
import TextType from '@/components/animations/TextType';
import { LoadingButton, LoadingLinkButton } from '@/components/LoadingButton';
import { CompareToggleButton } from '@/components/colleges/CollegeCardActions';
import { CollegeImage } from '@/components/colleges/CollegeImage';
import { useStudentPortal } from '@/components/student/StudentPortalProvider';
import { ProfileShell } from './ProfileShell';

interface WishlistPageClientProps {
  studentName: string | null;
  studentEmail: string;
  initialColleges: CollegeListItem[];
}

export function WishlistPageClient({
  studentName,
  studentEmail,
  initialColleges,
}: WishlistPageClientProps) {
  const { removeFromWishlist, compareIds } = useStudentPortal();
  const [colleges, setColleges] = useState<CollegeListItem[]>(initialColleges);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleRemove = async (college: CollegeListItem) => {
    setRemovingId(college.id);
    try {
      const ok = await removeFromWishlist(college.id, college.name);
      if (ok) {
        setColleges((prev) => prev.filter((item) => item.id !== college.id));
      }
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <ProfileShell
      activeTab="wishlist"
      title="My Wishlist"
      subtitle="Colleges you have shortlisted and saved to your personal CampusGuide account."
      studentName={studentName}
      studentEmail={studentEmail}
    >
      {/* Top Compare Quick Banner when items exist */}
      {compareIds.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mmt-gold/50 bg-white px-5 py-3.5 shadow-sm">
          <p className="text-sm font-semibold text-mmt-black">
            You have{' '}
            <span className="font-bold text-mmt-green">{compareIds.length}</span>{' '}
            {compareIds.length === 1 ? 'college' : 'colleges'} ready to compare side by side.
          </p>
          <Link
            href="/compare"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-mmt-green px-4 py-1.5 text-xs font-bold text-white transition hover:bg-mmt-forest"
          >
            Go to Compare ({compareIds.length}/4) →
          </Link>
        </div>
      )}

      {colleges.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-mmt-gold/40 bg-mmt-tint text-mmt-green">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </div>
          <HeadingType
            as="h2"
            text="Your Wishlist is Empty"
            className="mt-4 text-xl font-extrabold text-mmt-black"
          />
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Save colleges you are interested in and access them here.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/colleges"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-mmt-green px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-mmt-forest"
            >
              <span>Explore Colleges</span>
              <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {colleges.map((college) => {
            const locationText = college.location
              ? [college.location.city, college.location.state]
                  .filter(Boolean)
                  .join(', ')
              : 'Location Not Available';
            const visibleCourses = college.courses.slice(0, 3);
            const startingFeeText = formatFeeAmount(
              college.starting_annual_fee,
              college.fee_currency
            );

            return (
              <article
                key={college.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition hover:border-mmt-green/35 hover:shadow-md"
              >
                <div className="relative h-40 w-full border-b border-slate-100 bg-mmt-neutral">
                  <CollegeImage
                    src={college.cover_image_url}
                    alt={`Campus building of ${college.name}`}
                    collegeName={college.name}
                    variant="campus"
                    fallbackLogoSrc={college.logo_url}
                    className="h-full w-full"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start gap-3.5">
                  <CollegeImage
                    src={college.logo_url}
                    alt={`${college.name} logo`}
                    collegeName={college.name}
                    variant="logo"
                    className="h-14 w-14 rounded-xl text-xs"
                    imgClassName="p-1.5"
                  />

                  <div className="min-w-0 flex-1">
                    <h2 className="text-center text-base font-bold leading-snug text-mmt-green">
                      <Link
                        href={`/colleges/${college.slug}`}
                        className="inline-block w-full hover:text-mmt-forest hover:underline"
                      >
                        <TextType
                          text={[college.name]}
                          typingSpeed={75}
                          pauseDuration={1500}
                          deletingSpeed={50}
                          deleteMode="backspace"
                          typeEffect="none"
                          mistakes={0}
                          cursorStyle="underscore"
                          cursorGlide
                          showCursor
                          cursorColor="currentColor"
                          prefixColor="currentColor"
                          cursorBlinkDuration={0.5}
                          cursorCharacter="_"
                          prefix=""
                          startOnVisible
                          loop
                          reserveSpace
                        />
                      </Link>
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-mmt-gold"
                        aria-hidden="true"
                      />
                      <span className="truncate">{locationText}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-mmt-black">
                        {formatCollegeType(college.college_type)}
                      </span>
                      {startingFeeText && (
                        <span className="rounded-md bg-mmt-tint px-2 py-0.5 text-[11px] font-semibold text-mmt-green">
                          Fee: {startingFeeText}/yr
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {visibleCourses.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {visibleCourses.map((course) => (
                      <span
                        key={course.id}
                        className="rounded-full border border-slate-200 bg-mmt-neutral px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {course.name}
                      </span>
                    ))}
                    {college.courses.length > 3 && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        +{college.courses.length - 3} more
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  <LoadingLinkButton
                    href={`/colleges/${college.slug}`}
                    variant="primary"
                    size="sm"
                    rounded="xl"
                    loadingText="Opening..."
                    className="flex-1 px-3.5 text-xs"
                  >
                    View College →
                  </LoadingLinkButton>

                  <CompareToggleButton
                    collegeId={college.id}
                    collegeName={college.name}
                    variant="card"
                  />

                  <LoadingButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    rounded="xl"
                    isLoading={removingId === college.id}
                    loadingText="Removing..."
                    onClick={() => void handleRemove(college)}
                    className="border-red-200 px-3 text-xs text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-800"
                  >
                    Remove
                  </LoadingButton>
                </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </ProfileShell>
  );
}
