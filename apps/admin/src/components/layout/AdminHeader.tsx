'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Menu,
  Search,
  Bell,
  LogOut,
  Settings,
  ChevronDown,
  User,
} from 'lucide-react';
import type { AdminSession } from '@/lib/auth/session';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/ToastNotification';

export function AdminHeader({
  session,
  onOpenMobileMenu,
}: {
  session: AdminSession;
  onOpenMobileMenu: () => void;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/admin/colleges?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleLogout = async () => {
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        await supabase.auth.signOut();
        await fetch('/api/auth/logout', { method: 'POST' });
      } else {
        await fetch('/api/auth/demo-login', { method: 'DELETE' });
      }
      toast({ title: 'Logged out successfully', variant: 'success' });
      router.push('/admin/login');
      router.refresh();
    } catch {
      toast({ title: 'Failed to log out', variant: 'error' });
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-brand-border bg-white">
      <div className="flex h-full w-full max-w-[1600px] mx-auto items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex lg:hidden rounded-lg border border-brand-border p-2 text-brand-navy hover:bg-brand-bg"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form onSubmit={handleGlobalSearch} className="relative max-w-md w-full hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-secondary" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search colleges, courses, exams..."
            className="w-full rounded-lg border border-brand-border bg-brand-bg/60 py-1.5 pl-9 pr-3 text-sm text-brand-navy placeholder:text-brand-secondary focus:border-brand-blue focus:bg-white focus:outline-none"
          />
        </form>
      </div>

      <div className="flex items-center gap-2.5">
        <Link
          href="/admin/enquiries"
          className="relative rounded-lg border border-brand-border p-2 text-brand-secondary hover:bg-brand-bg hover:text-brand-navy transition-colors"
          title="Student Enquiries & Notifications"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg border border-brand-border bg-white px-2.5 py-1.5 hover:bg-brand-bg transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-light-blue text-brand-blue font-semibold text-xs">
              {session.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-brand-navy leading-tight">
                {session.fullName}
              </p>
              <p className="text-[11px] text-brand-secondary leading-tight">
                {session.roleName}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-brand-secondary" />
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute right-0 z-20 mt-2 w-52 rounded-xl border border-brand-border bg-white py-1.5 shadow-lg">
                <div className="border-b border-brand-border px-3.5 py-2">
                  <p className="text-xs font-semibold text-brand-navy truncate">
                    {session.fullName}
                  </p>
                  <p className="text-[11px] text-brand-secondary truncate">
                    {session.email}
                  </p>
                </div>
                <Link
                  href="/admin/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-brand-navy hover:bg-brand-bg"
                >
                  <User className="h-3.5 w-3.5 text-brand-secondary" />
                  Admin Profile
                </Link>
                <Link
                  href="/admin/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-brand-navy hover:bg-brand-bg"
                >
                  <Settings className="h-3.5 w-3.5 text-brand-secondary" />
                  Platform Settings
                </Link>
                <div className="my-1 border-t border-brand-border" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-brand-danger hover:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      </div>
    </header>
  );
}
