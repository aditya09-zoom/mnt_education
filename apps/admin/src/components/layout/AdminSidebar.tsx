'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  BookOpen,
  FileCheck2,
  CalendarClock,
  Calculator,
  Newspaper,
  HelpCircle,
  MessageSquareText,
  Users,
  Image as ImageIcon,
  Globe,
  BarChart3,
  ShieldCheck,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  GraduationCap,
  Star,
  Award,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import type { AdminSession } from '@/lib/auth/session';

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string | string[];
}

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Colleges', href: '/admin/colleges', icon: Building2, permission: 'colleges:read' },
  { label: 'Courses', href: '/admin/courses', icon: BookOpen, permission: 'courses:read' },
  { label: 'Exams', href: '/admin/exams', icon: FileCheck2, permission: 'exams:read' },
  { label: 'Admissions', href: '/admin/admissions', icon: CalendarClock, permission: 'admissions:read' },
  { label: 'College Reviews', href: '/admin/college-reviews', icon: Star, permission: ['reviews:read', 'colleges:read'] },
  { label: 'Scholarships', href: '/admin/scholarships', icon: Award, permission: ['scholarships:read', 'colleges:read'] },
  { label: 'Predictors', href: '/admin/predictors', icon: Calculator, permission: 'predictors:read' },
  { label: 'Blogs & News', href: '/admin/blogs', icon: Newspaper, permission: 'blogs:read' },
  { label: 'FAQs', href: '/admin/faqs', icon: HelpCircle, permission: 'faqs:read' },
  { label: 'Student Enquiries', href: '/admin/enquiries', icon: MessageSquareText, permission: 'enquiries:read' },
  { label: 'Users', href: '/admin/users', icon: Users, permission: 'users:read' },
  { label: 'Media Library', href: '/admin/media', icon: ImageIcon, permission: 'media:read' },
  { label: 'SEO Management', href: '/admin/seo', icon: Globe, permission: 'seo:read' },
  { label: 'Reports & Analytics', href: '/admin/reports', icon: BarChart3, permission: 'reports:read' },
  { label: 'Roles & Permissions', href: '/admin/roles', icon: ShieldCheck, permission: 'roles:manage' },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminSidebar({
  session,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  session: AdminSession;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const visibleItems = ADMIN_NAV_ITEMS.filter((item) => {
    if (!item.permission) return true;
    if (session.roleSlug === 'SUPER_ADMIN') return true;
    if (Array.isArray(item.permission)) {
      return item.permission.some((p) => session.permissions.includes(p));
    }
    return session.permissions.includes(item.permission);
  });

  const renderNav = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-brand-navy text-white">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link
          href="/admin/dashboard"
          onClick={isMobile ? onCloseMobile : undefined}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-blue text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-white truncate">
                CampusGuide
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-brand-amber">
                Admin Panel
              </p>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={isMobile ? onCloseMobile : undefined}
              title={collapsed && !isMobile ? item.label : undefined}
              className={cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-blue text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white',
                collapsed && !isMobile && 'justify-center px-2'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Role Footer */}
      {(!collapsed || isMobile) && (
        <div className="border-t border-white/10 p-4">
          <div className="rounded-lg bg-white/5 px-3 py-2">
            <p className="text-[11px] text-slate-400">Signed in as</p>
            <p className="text-xs font-semibold text-white truncate">
              {session.fullName}
            </p>
            <p className="text-[11px] text-brand-amber">{session.roleName}</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={cn(
          'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block transition-all duration-200 border-r border-brand-navy',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        <div className="h-full">{renderNav(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-brand-navy/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full shadow-xl">
            {renderNav(true)}
          </aside>
        </div>
      )}
    </>
  );
}
