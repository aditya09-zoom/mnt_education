import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET() {
  const { session, error } = await requireAdminApi();
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const supabase = await createServerSupabaseClient();
  const { data: settings } = await supabase.from('site_settings').select('*');

  return NextResponse.json({
    success: true,
    settings: settings ?? [],
    profile: {
      id: session.userId,
      email: session.email,
      fullName: session.fullName,
      roleName: session.roleName,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireAdminApi('settings:write');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  const supabase = await createServerSupabaseClient();

  if (body.setting_key && body.setting_value) {
    const { error: upsertErr } = await supabase.from('site_settings').upsert(
      {
        setting_key: body.setting_key,
        setting_group: body.setting_group || 'general',
        setting_value: body.setting_value,
        updated_by: session.userId,
      },
      { onConflict: 'setting_key' }
    );
    if (upsertErr) {
      return NextResponse.json({ success: false, error: upsertErr.message }, { status: 400 });
    }
  }

  if (body.full_name) {
    await supabase
      .from('admin_profiles')
      .update({ full_name: body.full_name })
      .eq('id', session.userId);
  }

  await logActivity({
    adminId: session.userId,
    action: 'updated',
    module: 'settings',
    entityLabel: body.setting_key || 'profile',
  });

  return NextResponse.json({ success: true });
}
