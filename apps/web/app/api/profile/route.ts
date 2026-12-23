import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ensureStudentProfile } from '@/lib/student/profile';
import {
  normalizeIndianPhone,
  validateFullName,
  validateIndianMobile,
} from '@/lib/auth/validation';

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: 'Please log in to view your profile.' },
      { status: 401 }
    );
  }

  const profile = await ensureStudentProfile(supabase, user);

  const [wishlistRes, compareRes, enquiryRes] = await Promise.all([
    supabase
      .from('saved_colleges')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),
    supabase
      .from('college_comparisons')
      .select('college_ids')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('counselling_enquiries')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),
  ]);

  const compareIds = Array.isArray(compareRes.data?.college_ids)
    ? compareRes.data.college_ids.map(String).slice(0, 4)
    : [];

  return NextResponse.json({
    profile,
    stats: {
      wishlistCount: wishlistRes.count ?? 0,
      compareCount: compareIds.length,
      enquiryCount: enquiryRes.count ?? 0,
    },
  });
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Your session has expired. Please log in again.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      full_name?: unknown;
      phone?: unknown;
      city?: unknown;
      state?: unknown;
    };

    const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
    const phoneInput = typeof body.phone === 'string' ? body.phone.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const state = typeof body.state === 'string' ? body.state.trim() : '';

    const nameErr = validateFullName(fullName);
    if (nameErr) {
      return NextResponse.json({ error: nameErr }, { status: 400 });
    }

    let normalizedPhone: string | null = null;
    if (phoneInput) {
      const phoneErr = validateIndianMobile(phoneInput);
      if (phoneErr) {
        return NextResponse.json({ error: phoneErr }, { status: 400 });
      }
      normalizedPhone = normalizeIndianPhone(phoneInput);
    }

    if (city.length > 80 || state.length > 80) {
      return NextResponse.json(
        { error: 'City and state names must be 80 characters or fewer.' },
        { status: 400 }
      );
    }

    await ensureStudentProfile(supabase, user);

    const { data: updated, error: updateError } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        phone: normalizedPhone,
        city: city || null,
        state: state || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
      .select('id, email, full_name, phone, city, state, email_verified, created_at, updated_at')
      .single();

    if (updateError || !updated) {
      return NextResponse.json(
        { error: updateError?.message || 'Unable to update profile settings.' },
        { status: 500 }
      );
    }

    await supabase.auth.updateUser({
      data: {
        full_name: fullName,
        phone: normalizedPhone,
      },
    });

    return NextResponse.json({ profile: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update profile.' },
      { status: 500 }
    );
  }
}
