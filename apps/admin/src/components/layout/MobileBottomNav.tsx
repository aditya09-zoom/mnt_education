'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  MessageSquareText,
  Newspaper,
  Menu,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const MOBILE_TABS = [
  { label: 'Home', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Colleges', href: '/admin/colleges', icon: Building2 },
  { label: 'Enquiries', href: '/admin/enquiries', icon: MessageSquareText },
  { label: 'Blogs', href: '/admin/blogs', icon: Newspaper },
];

export function MobileBottomNav({ onOpenMore }: { onOpenMore: () => void }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-brand-border bg-white/95 backdrop-blur-md lg:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors active:scale-95',
                isActive ? 'text-brand-blue' : 'text-brand-secondary'
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={onOpenMore}
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-brand-secondary active:scale-95"
        >
          <Menu className="h-5 w-5" />
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}
