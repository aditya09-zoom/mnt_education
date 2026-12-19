'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { useToast } from '@/components/ui/ToastNotification';

interface Role {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  admin_role_permissions: Array<{ permission_id: string }>;
}

interface Permission {
  id: string;
  module: string;
  action: string;
  slug: string;
}

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  role_id: string;
}

export default function RolesPage() {
  const { toast } = useToast();
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/roles');
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load roles');
      setRoles(json.roles);
      setPermissions(json.permissions);
      setAdmins(json.admins);
      if (!selectedRoleId && json.roles.length > 0) {
        setSelectedRoleId(json.roles[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load roles');
    } finally {
      setLoading(false);
    }
  }, [selectedRoleId]);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRole = roles.find((r) => r.id === selectedRoleId);
  const activePermIds = new Set(
    selectedRole?.admin_role_permissions.map((rp) => rp.permission_id) ?? []
  );

  const togglePermission = async (permId: string) => {
    if (!selectedRole || selectedRole.slug === 'SUPER_ADMIN') return;
    const next = new Set(activePermIds);
    if (next.has(permId)) next.delete(permId);
    else next.add(permId);

    const res = await fetch('/api/roles', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'role_permissions',
        role_id: selectedRole.id,
        permission_ids: Array.from(next),
      }),
    });
    if (res.ok) {
      toast({ title: 'Role permissions updated', variant: 'success' });
      fetchData();
    }
  };

  const updateAdminRole = async (adminId: string, roleId: string, isActive: boolean) => {
    const res = await fetch('/api/roles', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'admin_profile',
        admin_id: adminId,
        role_id: roleId,
        is_active: isActive,
      }),
    });
    if (res.ok) {
      toast({ title: 'Admin account updated', variant: 'success' });
      fetchData();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        description="Enforce server-side and RLS role-based access control across CampusGuide Admin."
        breadcrumbs={[{ label: 'Roles & Permissions' }]}
      />

      {error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="space-y-6">
          {/* Role Permission Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="rounded-xl border border-brand-border bg-white p-3 shadow-card space-y-1 h-fit">
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`w-full text-left rounded-lg px-3 py-2.5 transition-colors ${
                    selectedRoleId === role.id
                      ? 'bg-brand-blue text-white'
                      : 'text-brand-navy hover:bg-brand-bg'
                  }`}
                >
                  <p className="text-xs font-semibold">{role.name}</p>
                  <p className={`text-[11px] ${selectedRoleId === role.id ? 'text-blue-100' : 'text-brand-secondary'}`}>
                    {role.slug}
                  </p>
                </button>
              ))}
            </div>

            <div className="lg:col-span-3 rounded-xl border border-brand-border bg-white p-5 shadow-card">
              <div className="flex items-center gap-2 border-b border-brand-border pb-3 mb-4">
                <ShieldCheck className="h-5 w-5 text-brand-blue" />
                <div>
                  <h3 className="text-sm font-semibold text-brand-navy">
                    {selectedRole?.name} Permissions
                  </h3>
                  <p className="text-xs text-brand-secondary">
                    {selectedRole?.slug === 'SUPER_ADMIN'
                      ? 'Super Admin automatically holds all permissions.'
                      : selectedRole?.description}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {permissions.map((perm) => {
                  const checked =
                    selectedRole?.slug === 'SUPER_ADMIN' || activePermIds.has(perm.id);
                  return (
                    <label
                      key={perm.id}
                      className="flex items-center gap-2 rounded-lg border border-brand-border px-3 py-2 text-xs font-medium text-brand-navy cursor-pointer hover:bg-brand-bg/50"
                    >
                      <input
                        type="checkbox"
                        disabled={selectedRole?.slug === 'SUPER_ADMIN'}
                        checked={checked}
                        onChange={() => togglePermission(perm.id)}
                        className="h-4 w-4 rounded border-brand-border text-brand-blue"
                      />
                      <span>{perm.slug}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Admin Users Table */}
          <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
            <h3 className="text-sm font-semibold text-brand-navy mb-4">Admin Accounts</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-brand-border text-brand-secondary uppercase">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {admins.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 pr-4 font-semibold text-brand-navy">{a.full_name}</td>
                      <td className="py-2.5 pr-4 text-brand-secondary">{a.email}</td>
                      <td className="py-2.5 pr-4">
                        <select
                          value={a.role_id}
                          onChange={(e) => updateAdminRole(a.id, e.target.value, a.is_active)}
                          className="rounded-lg border border-brand-border px-2 py-1 text-xs"
                        >
                          {roles.map((r) => (
                            <option key={r.id} value={r.id}>{r.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5">
                        <input
                          type="checkbox"
                          checked={a.is_active}
                          onChange={(e) => updateAdminRole(a.id, a.role_id, e.target.checked)}
                          className="h-4 w-4 rounded border-brand-border text-brand-blue"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
