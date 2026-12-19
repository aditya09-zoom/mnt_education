'use client';

import React, { useState } from 'react';
import type { AdminSession } from '@/lib/auth/session';
import { cn } from '@/utils/cn';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { MobileBottomNav } from './MobileBottomNav';

export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-brand-bg">
      <AdminSidebar
        session={session}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div
        className={cn(
          'flex min-h-screen flex-col min-w-0 transition-all duration-200',
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
        )}
      >
        <AdminHeader
          session={session}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-8">
          {children}
        </main>
        <MobileBottomNav onOpenMore={() => setMobileOpen(true)} />
      </div>
    </div>
  );
}
