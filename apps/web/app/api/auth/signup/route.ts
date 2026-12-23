import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  normalizeIndianPhone,
  validateEmail,
  validateFullName,
  validateIndianMobile,
  validatePassword,
} from '@/lib/auth/validation';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fullName?: unknown;
      email?: unknown;
      phone?: unknown;
      password?: unknown;
    };

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const validationError =
      validateFullName(fullName) ||
      validateEmail(email) ||
      validateIndianMobile(phone) ||
      validatePassword(password);

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const normalizedPhone = normalizeIndianPhone(phone);
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json({ fallbackToClientSignup: true });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data, error } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        phone: normalizedPhone,
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
        return NextResponse.json(
          {
            error:
              'An account with this email address already exists. Please log in instead.',
          },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (data.user) {
      await adminClient
        .from('profiles')
        .upsert(
          {
            id: data.user.id,
            email,
            full_name: fullName,
            phone: normalizedPhone,
            email_verified: true,
          },
          { onConflict: 'id' }
        )
        .then(() => undefined);
    }

    return NextResponse.json({
      created: true,
      autoConfirmed: true,
      userId: data.user?.id ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Unable to create your account right now.',
      },
      { status: 500 }
    );
  }
}
