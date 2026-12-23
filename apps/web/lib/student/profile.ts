import type { User, SupabaseClient } from '@supabase/supabase-js';

export interface StudentProfileRecord {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  email_verified: boolean;
  created_at?: string;
}

/**
 * Ensures a row exists in public.profiles for the authenticated auth.users account.
 * Never trusts client-supplied user IDs and never creates duplicate profile rows.
 */
export async function ensureStudentProfile(
  supabase: SupabaseClient,
  user: User
): Promise<StudentProfileRecord | null> {
  const { data: existing } = await supabase
    .from('profiles')
    .select('id, email, full_name, phone, city, state, email_verified, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (existing) {
    return existing as StudentProfileRecord;
  }

  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const fullName =
    typeof meta?.full_name === 'string' && meta.full_name.trim()
      ? meta.full_name.trim()
      : null;
  const phone =
    typeof meta?.phone === 'string' && meta.phone.trim() ? meta.phone.trim() : null;

  const { data: inserted, error } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      email: user.email ?? '',
      full_name: fullName,
      phone,
      email_verified: Boolean(user.email_confirmed_at),
    })
    .select('id, email, full_name, phone, city, state, email_verified, created_at')
    .single();

  if (error || !inserted) {
    // Handle concurrent trigger/insert race cleanly by re-reading
    const { data: retry } = await supabase
      .from('profiles')
      .select('id, email, full_name, phone, city, state, email_verified, created_at')
      .eq('id', user.id)
      .maybeSingle();
    return (retry as StudentProfileRecord | null) ?? null;
  }

  return inserted as StudentProfileRecord;
}
