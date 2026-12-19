import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import type { AdminRoleSlug } from '@shared/types';

export interface AdminSession {
  userId: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  roleSlug: AdminRoleSlug;
  roleName: string;
  permissions: string[];
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isSupabaseServerConfigured()) {
    const cookieStore = await cookies();
    if (cookieStore.get('cg_demo_session')?.value === '1') {
      return {
        userId: 'demo-admin',
        email: 'admin@campusguide.in',
        fullName: 'CampusGuide Admin',
        avatarUrl: null,
        roleSlug: 'SUPER_ADMIN',
        roleName: 'Super Admin (Preview)',
        permissions: [],
      };
    }
    return null;
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from('admin_profiles')
      .select(
        `
        id,
        email,
        full_name,
        avatar_url,
        is_active,
        admin_roles (
          id,
          name,
          slug,
          admin_role_permissions (
            admin_permissions (
              slug
            )
          )
        )
      `
      )
      .eq('id', user.id)
      .single();

    if (profileError || !profile || !profile.is_active) {
      return null;
    }

    const roleData = Array.isArray(profile.admin_roles)
      ? profile.admin_roles[0]
      : profile.admin_roles;

    if (!roleData) {
      return null;
    }

    const permissions: string[] = [];
    const rolePerms = (roleData as { admin_role_permissions?: Array<{ admin_permissions?: { slug: string } | Array<{ slug: string }> }> }).admin_role_permissions ?? [];
    for (const rp of rolePerms) {
      const perm = Array.isArray(rp.admin_permissions)
        ? rp.admin_permissions[0]
        : rp.admin_permissions;
      if (perm?.slug) {
        permissions.push(perm.slug);
      }
    }

    return {
      userId: profile.id,
      email: profile.email,
      fullName: profile.full_name,
      avatarUrl: profile.avatar_url,
      roleSlug: roleData.slug as AdminRoleSlug,
      roleName: roleData.name,
      permissions,
    };
  } catch {
    return null;
  }
}

export function hasPermission(session: AdminSession | null, requiredPerm?: string | string[]): boolean {
  if (!session) return false;
  if (!requiredPerm) return true;
  if (session.roleSlug === 'SUPER_ADMIN') return true;
  if (Array.isArray(requiredPerm)) {
    return requiredPerm.some((p) => session.permissions.includes(p));
  }
  return session.permissions.includes(requiredPerm);
}

export async function requireAdmin(requiredPerm?: string | string[]): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }
  if (requiredPerm && !hasPermission(session, requiredPerm)) {
    redirect('/admin/dashboard?error=forbidden');
  }
  return session;
}

export async function requireAdminApi(requiredPerm?: string | string[]): Promise<
  | { session: AdminSession; error: null }
  | { session: null; error: { message: string; status: number } }
> {
  if (!isSupabaseServerConfigured()) {
    return {
      session: null,
      error: {
        message: 'Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.',
        status: 503,
      },
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      error: { message: 'Unauthorized: Admin authentication required', status: 401 },
    };
  }

  if (requiredPerm && !hasPermission(session, requiredPerm)) {
    const label = Array.isArray(requiredPerm) ? requiredPerm.join(' or ') : requiredPerm;
    return {
      session: null,
      error: { message: `Forbidden: Missing permission ${label}`, status: 403 },
    };
  }

  return { session, error: null };
}

export async function logActivity(params: {
  adminId: string;
  action: string;
  module: string;
  entityId?: string;
  entityLabel?: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    const supabase = await createServerSupabaseClient();
    await supabase.from('activity_logs').insert({
      admin_id: params.adminId,
      action: params.action,
      module: params.module,
      entity_id: params.entityId ?? null,
      entity_label: params.entityLabel ?? null,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Non-blocking audit log
  }
}
