import { NextResponse } from 'next/server';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';

export async function POST() {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore signOut failure
    }
  }
  return NextResponse.json({ success: true });
}
