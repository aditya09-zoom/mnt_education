'use client';

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createClient, isSupabaseBrowserConfigured } from '@/lib/supabase/client';
import type { StudentProfileRecord } from '@/lib/student/profile';

const GUEST_COMPARE_KEY = 'mmt_guest_compare_colleges_v1';
const MAX_COMPARE = 4;

interface PortalRedirectActionSyncProps {
  authLoading: boolean;
  user: User | null;
  onSaveWishlist: (collegeId: string) => Promise<void>;
  onAddCompare: (collegeId: string) => Promise<void>;
}

function WishlistRedirectActionSync({
  authLoading,
  user,
  onSaveWishlist,
  onAddCompare,
}: PortalRedirectActionSyncProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const handledKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (authLoading || !user || !searchParams) return;
    const wishlistAction = searchParams.get('wishlistAction');
    const compareAction = searchParams.get('compareAction');
    const collegeId = searchParams.get('collegeId');
    if (!collegeId) return;

    if (wishlistAction === 'save') {
      const dedupeKey = `${user.id}:wishlist:${collegeId}`;
      if (handledKeyRef.current === dedupeKey) return;
      handledKeyRef.current = dedupeKey;

      void onSaveWishlist(collegeId).finally(() => {
        const cleanParams = new URLSearchParams(searchParams.toString());
        cleanParams.delete('wishlistAction');
        cleanParams.delete('collegeId');
        const nextQuery = cleanParams.toString();
        const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname || '/';
        router.replace(nextUrl, { scroll: false });
      });
    } else if (compareAction === 'add') {
      const dedupeKey = `${user.id}:compare:${collegeId}`;
      if (handledKeyRef.current === dedupeKey) return;
      handledKeyRef.current = dedupeKey;

      void onAddCompare(collegeId).finally(() => {
        const cleanParams = new URLSearchParams(searchParams.toString());
        cleanParams.delete('compareAction');
        cleanParams.delete('collegeId');
        const nextQuery = cleanParams.toString();
        const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname || '/';
        router.replace(nextUrl, { scroll: false });
      });
    }
  }, [authLoading, onAddCompare, onSaveWishlist, pathname, router, searchParams, user]);

  return null;
}

interface ToastMessage {
  id: number;
  tone: 'success' | 'info' | 'error';
  message: string;
  actionHref?: string;
  actionLabel?: string;
}

export interface ActiveCollegeStickyInfo {
  id: string;
  name: string;
  slug: string;
  applicationUrl: string | null;
  officialWebsite: string | null;
}

interface StudentPortalContextValue {
  user: User | null;
  profile: StudentProfileRecord | null;
  authLoading: boolean;
  wishlistIds: string[];
  compareIds: string[];
  wishlistBusyIds: Record<string, boolean>;
  compareBusyIds: Record<string, boolean>;
  maxCompare: number;
  activeCollege: ActiveCollegeStickyInfo | null;
  setActiveCollege: (college: ActiveCollegeStickyInfo | null) => void;
  toggleWishlist: (
    collegeId: string,
    collegeName?: string
  ) => Promise<{ ok: boolean; saved?: boolean }>;
  removeFromWishlist: (
    collegeId: string,
    collegeName?: string
  ) => Promise<boolean>;
  addToCompare: (
    collegeId: string,
    collegeName?: string
  ) => Promise<{ ok: boolean; limitReached?: boolean }>;
  removeFromCompare: (collegeId: string, collegeName?: string) => Promise<void>;
  toggleCompare: (
    collegeId: string,
    collegeName?: string
  ) => Promise<{ ok: boolean; added?: boolean }>;
  clearCompare: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: (redirectTo?: string) => Promise<void>;
  showToast: (
    tone: ToastMessage['tone'],
    message: string,
    action?: { href: string; label: string }
  ) => void;
}

const StudentPortalContext = createContext<StudentPortalContextValue | null>(null);

function readGuestCompareIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_COMPARE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(parsed.filter((v): v is string => typeof v === 'string' && v.length > 0))
    ).slice(0, MAX_COMPARE);
  } catch {
    return [];
  }
}

function writeGuestCompareIds(ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    const clean = Array.from(new Set(ids)).slice(0, MAX_COMPARE);
    if (clean.length === 0) {
      window.localStorage.removeItem(GUEST_COMPARE_KEY);
    } else {
      window.localStorage.setItem(GUEST_COMPARE_KEY, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function StudentPortalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfileRecord | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [wishlistBusyIds, setWishlistBusyIds] = useState<Record<string, boolean>>({});
  const [compareBusyIds, setCompareBusyIds] = useState<Record<string, boolean>>({});
  const [activeCollege, setActiveCollege] = useState<ActiveCollegeStickyInfo | null>(
    null
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mergedGuestForUserRef = useRef<string | null>(null);

  const showToast = useCallback(
    (
      tone: ToastMessage['tone'],
      message: string,
      action?: { href: string; label: string }
    ) => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({
        id: Date.now(),
        tone,
        message,
        actionHref: action?.href,
        actionLabel: action?.label,
      });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 4200);
    },
    []
  );

  const syncAccountData = useCallback(async (activeUser: User | null) => {
    if (!activeUser) {
      setProfile(null);
      setWishlistIds([]);
      setCompareIds(readGuestCompareIds());
      mergedGuestForUserRef.current = null;
      return;
    }

    try {
      const guestPending = readGuestCompareIds();
      let comparePromise: Promise<Response>;

      if (
        guestPending.length > 0 &&
        mergedGuestForUserRef.current !== activeUser.id
      ) {
        mergedGuestForUserRef.current = activeUser.id;
        comparePromise = fetch('/api/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ college_ids: guestPending, merge: true }),
        });
        writeGuestCompareIds([]);
      } else {
        comparePromise = fetch('/api/compare?includeColleges=0');
      }

      const [profileRes, wishlistRes, compareRes] = await Promise.all([
        fetch('/api/profile'),
        fetch('/api/wishlist'),
        comparePromise,
      ]);

      if (profileRes.ok) {
        const pJson = (await profileRes.json()) as {
          profile?: StudentProfileRecord | null;
        };
        setProfile(pJson.profile ?? null);
      }

      if (wishlistRes.ok) {
        const wJson = (await wishlistRes.json()) as { collegeIds?: string[] };
        setWishlistIds(Array.isArray(wJson.collegeIds) ? wJson.collegeIds : []);
      }

      if (compareRes.ok) {
        const cJson = (await compareRes.json()) as { collegeIds?: string[] };
        setCompareIds(
          Array.isArray(cJson.collegeIds)
            ? cJson.collegeIds.slice(0, MAX_COMPARE)
            : []
        );
      }
    } catch {
      // Keep UI functional even if transient fetch fails
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseBrowserConfigured()) {
      setAuthLoading(false);
      setCompareIds(readGuestCompareIds());
      return;
    }

    const supabase = createClient();
    let mounted = true;

    const loadSession = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        if (!mounted) return;
        const nextUser = data.user ?? null;
        setUser(nextUser);
        await syncAccountData(nextUser);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    void loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setAuthLoading(false);
      void syncAccountData(nextUser);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [syncAccountData]);

  const handlePostLoginWishlistSave = useCallback(
    async (collegeId: string) => {
      setWishlistBusyIds((prev) => ({ ...prev, [collegeId]: true }));
      try {
        const res = await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ college_id: collegeId }),
        });
        const data = (await res.json()) as {
          collegeIds?: string[];
          collegeName?: string;
          error?: string;
        };
        if (res.ok) {
          if (Array.isArray(data.collegeIds)) {
            setWishlistIds(data.collegeIds);
          }
          showToast(
            'success',
            data.collegeName
              ? `Saved "${data.collegeName}" to your Wishlist.`
              : 'Added to Wishlist.',
            { href: '/profile/wishlist', label: 'View Wishlist' }
          );
        } else if (data.error) {
          showToast('error', data.error);
        }
      } finally {
        setWishlistBusyIds((prev) => {
          const next = { ...prev };
          delete next[collegeId];
          return next;
        });
      }
    },
    [showToast]
  );

  const handlePostLoginCompareAdd = useCallback(
    async (collegeId: string) => {
      setCompareBusyIds((prev) => ({ ...prev, [collegeId]: true }));
      try {
        const res = await fetch('/api/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ college_id: collegeId }),
        });
        const data = (await res.json()) as {
          collegeIds?: string[];
          error?: string;
        };
        if (res.ok && Array.isArray(data.collegeIds)) {
          setCompareIds(data.collegeIds);
          showToast(
            'success',
            `Added to Compare (${data.collegeIds.length}/4).`,
            { href: '/compare', label: 'Compare Now' }
          );
        } else if (data.error) {
          showToast('error', data.error, {
            href: '/compare',
            label: 'Manage Compare',
          });
        }
      } finally {
        setCompareBusyIds((prev) => {
          const next = { ...prev };
          delete next[collegeId];
          return next;
        });
      }
    },
    [showToast]
  );

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/profile');
    if (res.ok) {
      const json = (await res.json()) as { profile?: StudentProfileRecord | null };
      setProfile(json.profile ?? null);
    }
  }, [user]);

  const toggleWishlist = useCallback(
    async (
      collegeId: string,
      collegeName?: string
    ): Promise<{ ok: boolean; saved?: boolean }> => {
      if (!user) {
        const currentQuery =
          typeof window !== 'undefined' ? window.location.search.replace(/^\?/, '') : '';
        const basePath = pathname || '/colleges';
        const returnParams = new URLSearchParams(currentQuery);
        returnParams.set('wishlistAction', 'save');
        returnParams.set('collegeId', collegeId);
        const target = `${basePath}?${returnParams.toString()}`;
        router.push(`/login?redirect=${encodeURIComponent(target)}&reason=wishlist`);
        return { ok: false };
      }

      if (wishlistBusyIds[collegeId]) return { ok: false };

      const currentlySaved = wishlistIds.includes(collegeId);
      setWishlistBusyIds((prev) => ({ ...prev, [collegeId]: true }));

      try {
        const res = currentlySaved
          ? await fetch(`/api/wishlist?collegeId=${encodeURIComponent(collegeId)}`, {
              method: 'DELETE',
            })
          : await fetch('/api/wishlist', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ college_id: collegeId }),
            });

        const data = (await res.json()) as {
          collegeIds?: string[];
          error?: string;
        };

        if (res.status === 401) {
          const currentQuery =
            typeof window !== 'undefined'
              ? window.location.search.replace(/^\?/, '')
              : '';
          const target = currentQuery ? `${pathname}?${currentQuery}` : pathname || '/';
          router.push(`/login?redirect=${encodeURIComponent(target)}&reason=wishlist`);
          return { ok: false };
        }

        if (!res.ok) {
          showToast('error', data.error || 'Unable to update your Wishlist.');
          return { ok: false };
        }

        if (Array.isArray(data.collegeIds)) {
          setWishlistIds(data.collegeIds);
        }

        showToast(
          'success',
          currentlySaved
            ? `Removed${collegeName ? ` ${collegeName}` : ''} from Wishlist.`
            : `Added${collegeName ? ` ${collegeName}` : ''} to Wishlist.`,
          !currentlySaved ? { href: '/profile/wishlist', label: 'My Wishlist' } : undefined
        );
        return { ok: true, saved: !currentlySaved };
      } catch {
        showToast('error', 'Network error while updating Wishlist.');
        return { ok: false };
      } finally {
        setWishlistBusyIds((prev) => {
          const next = { ...prev };
          delete next[collegeId];
          return next;
        });
      }
    },
    [pathname, router, showToast, user, wishlistBusyIds, wishlistIds]
  );

  const removeFromWishlist = useCallback(
    async (collegeId: string, collegeName?: string): Promise<boolean> => {
      if (!user || wishlistBusyIds[collegeId]) return false;
      setWishlistBusyIds((prev) => ({ ...prev, [collegeId]: true }));

      try {
        const res = await fetch(
          `/api/wishlist?collegeId=${encodeURIComponent(collegeId)}`,
          { method: 'DELETE' }
        );
        const data = (await res.json()) as {
          collegeIds?: string[];
          error?: string;
        };

        if (!res.ok) {
          showToast('error', data.error || 'Unable to remove college.');
          return false;
        }

        if (Array.isArray(data.collegeIds)) {
          setWishlistIds(data.collegeIds);
        } else {
          setWishlistIds((prev) => prev.filter((id) => id !== collegeId));
        }

        showToast(
          'info',
          `Removed${collegeName ? ` ${collegeName}` : ''} from Wishlist.`
        );
        return true;
      } catch {
        showToast('error', 'Unable to reach server.');
        return false;
      } finally {
        setWishlistBusyIds((prev) => {
          const next = { ...prev };
          delete next[collegeId];
          return next;
        });
      }
    },
    [showToast, user, wishlistBusyIds]
  );

  const addToCompare = useCallback(
    async (
      collegeId: string,
      collegeName?: string
    ): Promise<{ ok: boolean; limitReached?: boolean }> => {
      if (!user) {
        const currentQuery =
          typeof window !== 'undefined' ? window.location.search.replace(/^\?/, '') : '';
        const basePath = pathname || '/colleges';
        const returnParams = new URLSearchParams(currentQuery);
        returnParams.set('compareAction', 'add');
        returnParams.set('collegeId', collegeId);
        const target = `${basePath}?${returnParams.toString()}`;
        router.push(`/login?redirect=${encodeURIComponent(target)}&reason=compare`);
        return { ok: false };
      }

      if (compareIds.includes(collegeId)) {
        showToast('info', 'This college is already in your comparison list.', {
          href: '/compare',
          label: 'Compare Now',
        });
        return { ok: true };
      }

      if (compareIds.length >= MAX_COMPARE) {
        showToast('error', 'You can compare up to 4 colleges at a time.', {
          href: '/compare',
          label: 'Manage Compare',
        });
        return { ok: false, limitReached: true };
      }

      if (compareBusyIds[collegeId]) return { ok: false };
      setCompareBusyIds((prev) => ({ ...prev, [collegeId]: true }));

      try {
        const res = await fetch('/api/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ college_id: collegeId }),
        });
        const data = (await res.json()) as {
          collegeIds?: string[];
          error?: string;
          code?: string;
        };

        if (!res.ok) {
          showToast(
            'error',
            data.error || 'Unable to add college to comparison.',
            { href: '/compare', label: 'View Compare' }
          );
          return {
            ok: false,
            limitReached: data.code === 'COMPARE_LIMIT_REACHED',
          };
        }

        const updatedIds = Array.isArray(data.collegeIds) ? data.collegeIds : compareIds;
        setCompareIds(updatedIds);
        showToast(
          'success',
          `Added${collegeName ? ` ${collegeName}` : ''} to Compare (${updatedIds.length}/4).`,
          { href: '/compare', label: 'Compare Now' }
        );
        return { ok: true };
      } catch {
        showToast('error', 'Network error while updating comparison.');
        return { ok: false };
      } finally {
        setCompareBusyIds((prev) => {
          const next = { ...prev };
          delete next[collegeId];
          return next;
        });
      }
    },
    [pathname, router, compareBusyIds, compareIds, showToast, user]
  );

  const removeFromCompare = useCallback(
    async (collegeId: string, collegeName?: string) => {
      if (!user) {
        const nextIds = compareIds.filter((id) => id !== collegeId);
        writeGuestCompareIds(nextIds);
        setCompareIds(nextIds);
        showToast(
          'info',
          `Removed${collegeName ? ` ${collegeName}` : ''} from comparison.`
        );
        return;
      }

      if (compareBusyIds[collegeId]) return;
      setCompareBusyIds((prev) => ({ ...prev, [collegeId]: true }));

      try {
        const res = await fetch(
          `/api/compare?collegeId=${encodeURIComponent(collegeId)}`,
          { method: 'DELETE' }
        );
        const data = (await res.json()) as {
          collegeIds?: string[];
          error?: string;
        };

        if (res.ok && Array.isArray(data.collegeIds)) {
          setCompareIds(data.collegeIds);
          showToast(
            'info',
            `Removed${collegeName ? ` ${collegeName}` : ''} from comparison.`
          );
        } else {
          showToast('error', data.error || 'Unable to remove college.');
        }
      } finally {
        setCompareBusyIds((prev) => {
          const next = { ...prev };
          delete next[collegeId];
          return next;
        });
      }
    },
    [pathname, router, compareBusyIds, compareIds, showToast, user]
  );

  const toggleCompare = useCallback(
    async (
      collegeId: string,
      collegeName?: string
    ): Promise<{ ok: boolean; added?: boolean }> => {
      if (compareIds.includes(collegeId)) {
        await removeFromCompare(collegeId, collegeName);
        return { ok: true, added: false };
      }
      const res = await addToCompare(collegeId, collegeName);
      return { ok: res.ok, added: res.ok ? true : undefined };
    },
    [addToCompare, compareIds, removeFromCompare]
  );

  const clearCompare = useCallback(async () => {
    if (!user) {
      writeGuestCompareIds([]);
      setCompareIds([]);
      showToast('info', 'Comparison list cleared.');
      return;
    }

    const res = await fetch('/api/compare?all=true', { method: 'DELETE' });
    if (res.ok) {
      setCompareIds([]);
      showToast('info', 'Comparison list cleared.');
    } else {
      showToast('error', 'Unable to clear comparison list.');
    }
  }, [showToast, user]);

  const logout = useCallback(
    async (redirectTo = '/') => {
      if (isSupabaseBrowserConfigured()) {
        const supabase = createClient();
        await supabase.auth.signOut();
      }
      setUser(null);
      setProfile(null);
      setWishlistIds([]);
      setCompareIds(readGuestCompareIds());
      showToast('info', 'You have been logged out.');
      router.push(redirectTo);
      router.refresh();
    },
    [router, showToast]
  );

  const value = useMemo<StudentPortalContextValue>(
    () => ({
      user,
      profile,
      authLoading,
      wishlistIds,
      compareIds,
      wishlistBusyIds,
      compareBusyIds,
      maxCompare: MAX_COMPARE,
      activeCollege,
      setActiveCollege,
      toggleWishlist,
      removeFromWishlist,
      addToCompare,
      removeFromCompare,
      toggleCompare,
      clearCompare,
      refreshProfile,
      logout,
      showToast,
    }),
    [
      activeCollege,
      addToCompare,
      authLoading,
      clearCompare,
      compareBusyIds,
      compareIds,
      logout,
      profile,
      refreshProfile,
      removeFromCompare,
      removeFromWishlist,
      showToast,
      toggleCompare,
      toggleWishlist,
      user,
      wishlistBusyIds,
      wishlistIds,
    ]
  );

  return (
    <StudentPortalContext.Provider value={value}>
      <Suspense fallback={null}>
        <WishlistRedirectActionSync
          authLoading={authLoading}
          user={user}
          onSaveWishlist={handlePostLoginWishlistSave}
          onAddCompare={handlePostLoginCompareAdd}
        />
      </Suspense>
      {children}

      {/* Accessible Global Status Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0"
        >
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl transition-all ${
              toast.tone === 'error'
                ? 'border-red-200 bg-red-50 text-red-900'
                : toast.tone === 'success'
                  ? 'border-mmt-gold/50 bg-mmt-green text-white'
                  : 'border-slate-200 bg-white text-mmt-black'
            }`}
          >
            <span className="leading-snug">{toast.message}</span>
            <div className="flex shrink-0 items-center gap-2">
              {toast.actionHref && toast.actionLabel && (
                <Link
                  href={toast.actionHref}
                  onClick={() => setToast(null)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    toast.tone === 'success'
                      ? 'bg-mmt-gold text-mmt-black hover:bg-mmt-gold-soft'
                      : 'bg-mmt-green text-white hover:bg-mmt-forest'
                  }`}
                >
                  {toast.actionLabel}
                </Link>
              )}
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setToast(null)}
                className="grid h-6 w-6 place-items-center rounded-full text-xs opacity-75 hover:opacity-100"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentPortalContext.Provider>
  );
}

export function useStudentPortal(): StudentPortalContextValue {
  const ctx = useContext(StudentPortalContext);
  if (!ctx) {
    throw new Error('useStudentPortal must be used within a StudentPortalProvider');
  }
  return ctx;
}
