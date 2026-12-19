'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Ban, PauseCircle } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchAndFilter';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useToast } from '@/components/ui/ToastNotification';
import { formatDateShort } from '@shared/utils';

interface UserRow {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  email_verified: boolean;
  status: string;
  created_at: string;
  saved_colleges?: Array<{ id: string }>;
  enquiries?: Array<{ id: string }>;
}

export default function UsersPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      const res = await fetch(`/api/users?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load users');
      setRows(json.data);
      setTotalPages(json.meta.totalPages || 1);
      setTotal(json.meta.total || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load users');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const updateStatus = async (id: string, nextStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED') => {
    const res = await fetch(`/api/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast({ title: `User marked ${nextStatus.toLowerCase()}`, variant: 'success' });
      fetchUsers();
    } else {
      toast({ title: json.error || 'Update failed', variant: 'error' });
    }
  };

  const columns: Column<UserRow>[] = [
    {
      key: 'name',
      header: 'Student',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-navy">{r.full_name || 'Unnamed Student'}</p>
          <p className="text-xs text-brand-secondary">{r.email}</p>
        </div>
      ),
    },
    { key: 'phone', header: 'Phone', render: (r) => r.phone || '—' },
    { key: 'saved', header: 'Saved Colleges', render: (r) => r.saved_colleges?.length ?? 0 },
    { key: 'enquiries', header: 'Enquiries', render: (r) => r.enquiries?.length ?? 0 },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'joined', header: 'Joined', render: (r) => formatDateShort(r.created_at) },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => updateStatus(r.id, 'ACTIVE')} title="Activate" className="rounded p-1.5 text-brand-secondary hover:bg-green-50 hover:text-brand-success">
            <CheckCircle2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => updateStatus(r.id, 'INACTIVE')} title="Deactivate" className="rounded p-1.5 text-brand-secondary hover:bg-amber-50 hover:text-brand-warning">
            <PauseCircle className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => updateStatus(r.id, 'SUSPENDED')} title="Suspend" className="rounded p-1.5 text-brand-secondary hover:bg-red-50 hover:text-brand-danger">
            <Ban className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Registered Users"
        description="View student accounts, saved colleges, enquiry history, and account status."
        breadcrumbs={[{ label: 'Users' }]}
      />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-border bg-white p-4 shadow-card">
        <SearchBar value={search} onChange={setSearch} placeholder="Search students by name, email, or phone..." />
        <FilterDropdown
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { label: 'Active', value: 'ACTIVE' },
            { label: 'Inactive', value: 'INACTIVE' },
            { label: 'Suspended', value: 'SUSPENDED' },
          ]}
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchUsers} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          loading={loading}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          emptyTitle="No registered students yet"
        />
      )}
    </div>
  );
}
