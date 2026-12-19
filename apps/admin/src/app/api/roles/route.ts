import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET() {
  const { error } = await requireAdminApi('roles:manage');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const supabase = await createServerSupabaseClient();
  const [rolesRes, permsRes, adminsRes] = await Promise.all([
    supabase
      .from('admin_roles')
      .select('*, admin_role_permissions(permission_id)')
      .order('name'),
    supabase.from('admin_permissions').select('*').order('module').order('action'),
    supabase
      .from('admin_profiles')
      .select('id, email, full_name, is_active, last_login_at, role_id, admin_roles(name, slug)')
      .order('created_at', { ascending: false }),
  ]);

  return NextResponse.json({
    success: true,
    roles: rolesRes.data ?? [],
    permissions: permsRes.data ?? [],
    admins: adminsRes.data ?? [],
  });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireAdminApi('roles:manage');
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const body = await req.json();
  const supabase = await createServerSupabaseClient();

  if (body.type === 'role_permissions' && body.role_id && Array.isArray(body.permission_ids)) {
    await supabase.from('admin_role_permissions').delete().eq('role_id', body.role_id);
    if (body.permission_ids.length > 0) {
      await supabase.from('admin_role_permissions').insert(
        body.permission_ids.map((pid: string) => ({
          role_id: body.role_id,
          permission_id: pid,
        }))
      );
    }
    await logActivity({
      adminId: session.userId,
      action: 'updated permissions',
      module: 'roles',
      entityId: body.role_id,
    });
    return NextResponse.json({ success: true });
  }

  if (body.type === 'admin_profile' && body.admin_id) {
    const { error: updErr } = await supabase
      .from('admin_profiles')
      .update({
        role_id: body.role_id,
        is_active: body.is_active,
      })
      .eq('id', body.admin_id);

    if (updErr) {
      return NextResponse.json({ success: false, error: updErr.message }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false, error: 'Invalid request payload' }, { status: 400 });
}
