import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';

const PHONE_REGEX = /^[6-9]\d{9}$/;

function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export async function POST(req: NextRequest) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Supabase configuration is missing.' },
      { status: 500 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { success: false, error: 'Please log in to submit a free counselling request.' },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const studentName = String(body.student_name ?? '').trim();
    const rawPhone = String(body.phone ?? '').trim();
    const phone = normalizeIndianMobile(rawPhone);
    const email = String(body.email ?? user.email ?? '').trim().toLowerCase();
    const preferredCollegeId = body.preferred_college_id
      ? String(body.preferred_college_id).trim()
      : null;
    const preferredCollegeName = body.preferred_college_name
      ? String(body.preferred_college_name).trim()
      : null;
    const interestedCourseName = body.interested_course_name
      ? String(body.interested_course_name).trim()
      : null;
    const preferredLocation = body.preferred_location
      ? String(body.preferred_location).trim()
      : null;
    const message = body.message ? String(body.message).trim() : null;

    if (studentName.length < 2) {
      return NextResponse.json(
        { success: false, error: 'Please enter your full name.' },
        { status: 400 }
      );
    }
    if (!PHONE_REGEX.test(phone)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    // Ensure profile row exists without duplicating records
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    let hasProfileRow = Boolean(existingProfile?.id);
    if (!hasProfileRow && user.email) {
      const { error: profErr } = await supabase.from('profiles').insert({
        id: user.id,
        email: user.email,
        full_name: studentName,
        phone,
        email_verified: Boolean(user.email_confirmed_at),
      });
      if (!profErr) hasProfileRow = true;
    }

    const { data: enquiry, error: insertErr } = await supabase
      .from('enquiries')
      .insert({
        user_id: hasProfileRow ? user.id : null,
        student_name: studentName,
        phone,
        email,
        preferred_college_id: preferredCollegeId || null,
        preferred_college_name: preferredCollegeName || null,
        interested_course_name: interestedCourseName || null,
        preferred_location: preferredLocation || null,
        message: message || null,
        source: 'free-counselling',
        lead_status: 'NEW',
      })
      .select('id, student_name, interested_course_name, preferred_college_name, preferred_location, lead_status, created_at')
      .single();

    if (insertErr) {
      return NextResponse.json(
        { success: false, error: insertErr.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: enquiry });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Unable to submit request.',
      },
      { status: 500 }
    );
  }
}
