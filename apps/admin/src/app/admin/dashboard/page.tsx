import React from 'react';
import { getDashboardData } from '@/services/dashboard.service';
import { getAdminSession } from '@/lib/auth/session';
import { DashboardClient } from '@/modules/dashboard/DashboardClient';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const [data, session] = await Promise.all([
    getDashboardData({ range: 'all' }),
    getAdminSession(),
  ]);

  return (
    <DashboardClient
      initialData={data}
      adminName={session?.fullName || 'Admin'}
    />
  );
}
