'use client';

import Link from 'next/link';
import { HeadingType } from '@/components/animations/SplitHeading';
import { useStudentPortal } from '@/components/student/StudentPortalProvider';
import { ProfileShell } from './ProfileShell';
import type { StudentProfileRecord } from '@/lib/student/profile';

interface ProfileOverviewClientProps {
  initialProfile: StudentProfileRecord;
  initialWishlistCount: number;
  initialCompareCount: number;
  initialEnquiryCount: number;
}

export function ProfileOverviewClient({
  initialProfile,
  initialWishlistCount,
  initialCompareCount,
  initialEnquiryCount,
}: ProfileOverviewClientProps) {
  const { profile, wishlistIds, compareIds, authLoading } = useStudentPortal();

  const activeProfile = profile ?? initialProfile;
  const liveWishlistCount = authLoading ? initialWishlistCount : wishlistIds.length;
  const liveCompareCount = authLoading ? initialCompareCount : compareIds.length;

  return (
    <ProfileShell
      activeTab="overview"
      title={`Welcome, ${activeProfile.full_name || 'Student'}`}
      subtitle="Manage your saved colleges, side-by-side comparisons, and account details."
      studentName={activeProfile.full_name}
      studentEmail={activeProfile.email}
    >
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/profile/wishlist"
          className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-mmt-green/40 hover:shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Saved Colleges
          </p>
          <p className="mt-2 text-3xl font-extrabold text-mmt-green">
            {liveWishlistCount}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-mmt-green group-hover:underline">
            <span>View My Wishlist</span>
            <span aria-hidden="true">→</span>
          </p>
        </Link>

        <Link
          href="/compare"
          className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-mmt-green/40 hover:shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Compare Queue
          </p>
          <p className="mt-2 text-3xl font-extrabold text-mmt-black">
            {liveCompareCount}
            <span className="text-base font-semibold text-slate-400"> / 4</span>
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-mmt-green group-hover:underline">
            <span>Compare Colleges</span>
            <span aria-hidden="true">→</span>
          </p>
        </Link>

        <Link
          href="/free-counselling"
          className="group rounded-2xl border border-mmt-gold/50 bg-mmt-tint/50 p-5 shadow-sm transition hover:border-mmt-gold hover:shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-mmt-green">
            Counselling Requests
          </p>
          <p className="mt-2 text-3xl font-extrabold text-mmt-green">
            {initialEnquiryCount}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-mmt-green group-hover:underline">
            <span>Request Guidance</span>
            <span aria-hidden="true">→</span>
          </p>
        </Link>
      </div>

      {/* Account Information Card */}
      <div className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center justify-between gap-3 border-b border-slate-100 pb-4 text-center sm:flex-row sm:text-left">
          <div className="w-full text-center">
            <HeadingType
              as="h2"
              text="Account Information"
              className="text-lg font-bold text-mmt-black"
            />
            <p className="mt-0.5 text-xs text-slate-500">
              Your registered CampusGuide student details.
            </p>
          </div>
          <Link
            href="/profile/settings"
            className="inline-flex min-h-[38px] shrink-0 items-center rounded-xl border border-mmt-green/30 bg-mmt-tint/40 px-4 py-1.5 text-xs font-bold text-mmt-green transition hover:border-mmt-green hover:bg-mmt-green hover:text-white"
          >
            Edit Profile
          </Link>
        </div>

        <dl className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Full Name
            </dt>
            <dd className="mt-1 text-sm font-bold text-mmt-black">
              {activeProfile.full_name || 'Not added yet'}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Email Address
            </dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold text-mmt-black">
              <span>{activeProfile.email}</span>
              {activeProfile.email_verified && (
                <span className="rounded-full bg-mmt-tint px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-mmt-green">
                  Verified
                </span>
              )}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Mobile Number
            </dt>
            <dd className="mt-1 text-sm font-semibold text-mmt-black">
              {activeProfile.phone || 'Not added yet'}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Location
            </dt>
            <dd className="mt-1 text-sm font-semibold text-mmt-black">
              {[activeProfile.city, activeProfile.state].filter(Boolean).join(', ') ||
                'Not specified'}
            </dd>
          </div>
        </dl>
      </div>
    </ProfileShell>
  );
}
