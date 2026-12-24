import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import {
  getDashboardData,
  type DashboardDateRangeKey,
} from '@/services/dashboard.service';

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi();
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const { searchParams } = req.nextUrl;
  const range = (searchParams.get('range') || 'all') as DashboardDateRangeKey;
  const from = searchParams.get('from') || undefined;
  const to = searchParams.get('to') || undefined;

  const data = await getDashboardData({ range, from, to });
  return NextResponse.json({ success: true, data });
}
