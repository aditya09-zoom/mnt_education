'use client';

import Link from 'next/link';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { HeadingType } from '@/components/animations/SplitHeading';
import { LoadingButton } from '@/components/LoadingButton';
import { useStudentPortal } from '@/components/student/StudentPortalProvider';

export type ProfileNavKey = 'overview' | 'wishlist' | 'compare' | 'settings';

interface ProfileShellProps {
  activeTab: ProfileNavKey;
  title: string;
  subtitle: string;
  studentName: string | null;
  studentEmail: string;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  key: ProfileNavKey;
  label: string;
  href: string;
  badgeType?: 'wishlist' | 'compare';
}> = [
  { key: 'overview', label: 'Overview', href: '/profile' },
  { key: 'wishlist', label: 'My Wishlist', href: '/profile/wishlist', badgeType: 'wishlist' },
  { key: 'compare', label: 'Compare Colleges', href: '/compare', badgeType: 'compare' },
  { key: 'settings', label: 'Account Settings', href: '/profile/settings' },
];

export function getStudentInitials(name: string, email: string): string {
  const source = name.trim() || email.split('@')[0] || 'ST';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileShell({
  activeTab,
  title,
  subtitle,
  studentName,
  studentEmail,
  children,
}: ProfileShellProps) {
  const { wishlistIds, compareIds, logout } = useStudentPortal();
  const [loggingOut, setLoggingOut] = useState(false);

  const initials = getStudentInitials(studentName ?? '', studentEmail);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout('/');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-mmt-neutral text-mmt-black">
      <Navbar />

      <main className="flex-1">
        {/* Top Student Header */}
        <section className="border-b border-slate-200/80 bg-white py-7 sm:py-9">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Breadcrumbs
              items={[
                { label: 'Home', href: '/' },
                { label: 'Student Profile', href: '/profile' },
                ...(activeTab !== 'overview' ? [{ label: title }] : []),
              ]}
            />

            <div className="mt-4 flex flex-col items-center gap-4 text-center">
              <div className="flex flex-col items-center gap-3">
                <div
                  aria-hidden="true"
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-mmt-gold/50 bg-mmt-green text-lg font-extrabold text-mmt-gold-soft shadow-sm"
                >
                  {initials}
                </div>
                <div className="text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-mmt-gold/40 bg-mmt-tint/70 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-mmt-green">
                    Student Dashboard
                  </span>
                  <HeadingType
                    as="h1"
                    immediate
                    text={title}
                    className="mt-1.5 text-2xl font-extrabold tracking-tight text-mmt-black sm:text-3xl"
                  />
                  <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/colleges"
                  className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
                >
                  Explore Colleges
                </Link>
                <Link
                  href="/free-counselling"
                  className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-mmt-green px-4 py-2 text-xs font-semibold text-white transition hover:bg-mmt-forest"
                >
                  Free Counselling →
                </Link>
              </div>
            </div>

            {/* Mobile Horizontal Tabs */}
            <nav
              aria-label="Profile navigation mobile"
              className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:hidden"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = item.key === activeTab;
                const badgeCount =
                  item.badgeType === 'wishlist'
                    ? wishlistIds.length
                    : item.badgeType === 'compare'
                      ? compareIds.length
                      : 0;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      isActive
                        ? 'border-mmt-green bg-mmt-green text-white shadow-sm'
                        : 'border-slate-200 bg-mmt-neutral text-mmt-black hover:border-mmt-green/40 hover:bg-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {badgeCount > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'bg-mmt-gold text-mmt-black'
                            : 'bg-mmt-tint text-mmt-green'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </Link>
                );
              })}

              <button
                type="button"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                {loggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </nav>
          </div>
        </section>

        {/* Main Content Grid */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Desktop Left Sidebar */}
            <aside className="hidden lg:col-span-3 lg:block">
              <div className="sticky top-24 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
                <div className="border-b border-slate-100 px-2 pb-4">
                  <p className="truncate text-sm font-bold text-mmt-black">
                    {studentName || 'Student Account'}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {studentEmail}
                  </p>
                </div>

                <nav aria-label="Profile navigation" className="mt-3 space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const isActive = item.key === activeTab;
                    const badgeCount =
                      item.badgeType === 'wishlist'
                        ? wishlistIds.length
                        : item.badgeType === 'compare'
                          ? compareIds.length
                          : 0;
                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                          isActive
                            ? 'bg-mmt-green text-white shadow-sm'
                            : 'text-mmt-black hover:bg-mmt-tint/60 hover:text-mmt-green'
                        }`}
                      >
                        <span>{item.label}</span>
                        {badgeCount > 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              isActive
                                ? 'bg-mmt-gold text-mmt-black'
                                : 'bg-mmt-tint text-mmt-green'
                            }`}
                          >
                            {badgeCount}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <LoadingButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    fullWidth
                    rounded="xl"
                    isLoading={loggingOut}
                    loadingText="Logging out..."
                    onClick={() => void handleLogout()}
                    className="border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-800"
                  >
                    Logout
                  </LoadingButton>
                </div>
              </div>
            </aside>

            {/* Right Section */}
            <div className="lg:col-span-9">{children}</div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
