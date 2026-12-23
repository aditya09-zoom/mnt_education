import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import {
  normalizeIndianPhone,
  validateEmail,
  validateFullName,
  validateIndianMobile,
} from '@/lib/auth/validation';

export async function POST(req: NextRequest) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Database configuration is missing.' },
      { status: 500 }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const fullName = String(body.full_name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const rawPhone = String(body.phone ?? '').trim();
    const phone = normalizeIndianPhone(rawPhone);
    const category = String(body.category ?? '').trim();
    const referenceUrl = String(body.reference_url ?? '').trim();
    const description = String(body.description ?? '').trim();

    const nameErr = validateFullName(fullName);
    if (nameErr) {
      return NextResponse.json({ success: false, error: nameErr }, { status: 400 });
    }
    const emailErr = validateEmail(email);
    if (emailErr) {
      return NextResponse.json({ success: false, error: emailErr }, { status: 400 });
    }
    const phoneErr = validateIndianMobile(rawPhone);
    if (phoneErr) {
      return NextResponse.json({ success: false, error: phoneErr }, { status: 400 });
    }
    if (!category) {
      return NextResponse.json(
        { success: false, error: 'Please select a complaint category.' },
        { status: 400 }
      );
    }
    if (description.length < 15) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please describe your grievance in at least 15 characters.',
        },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let linkedUserId: string | null = null;
    if (user) {
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle();
      if (existingProfile?.id) {
        linkedUserId = user.id;
      }
    }

    const formattedMessage = [
      `Category: ${category}`,
      referenceUrl ? `Affected URL / Page: ${referenceUrl}` : null,
      `Details: ${description}`,
    ]
      .filter(Boolean)
      .join('\n');

    const { error: insertErr } = await supabase.from('enquiries').insert({
      user_id: linkedUserId,
      student_name: fullName,
      phone,
      email,
      interested_course_name: category,
      message: formattedMessage,
      source: 'grievance-redressal',
      lead_status: 'NEW',
    });

    if (insertErr) {
      return NextResponse.json(
        { success: false, error: insertErr.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        'Your grievance has been recorded cleanly. Our review team will review the submission.',
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Unable to submit grievance.',
      },
      { status: 500 }
    );
  }
}
