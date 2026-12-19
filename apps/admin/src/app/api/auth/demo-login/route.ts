import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { isSupabaseServerConfigured } from '@/lib/supabase/server';

export async function POST() {
  if (isSupabaseServerConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Demo login is disabled when Supabase is configured.' },
      { status: 403 }
    );
  }

  const cookieStore = await cookies();
  cookieStore.set('cg_demo_session', '1', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  });

  return NextResponse.json({ success: true });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete('cg_demo_session');
  return NextResponse.json({ success: true });
}
