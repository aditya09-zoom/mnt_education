'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Ban, PauseCircle } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchAndFilter';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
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
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusConfirm, setStatusConfirm] = useState<{
    row: UserRow;
    nextStatus: 'INACTIVE' | 'SUSPENDED';
  } | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);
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
  }, [page, limit, search, status, fromDate, toDate]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const updateStatus = async (id: string, nextStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED') => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast({ title: `User marked ${nextStatus.toLowerCase()}`, variant: 'success' });
        setStatusConfirm(null);
        fetchUsers();
      } else {
        toast({ title: json.error || 'Update failed', variant: 'error' });
      }
    } finally {
      setUpdatingStatus(false);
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
          <button type="button" onClick={() => setStatusConfirm({ row: r, nextStatus: 'INACTIVE' })} title="Deactivate" className="rounded p-1.5 text-brand-secondary hover:bg-amber-50 hover:text-brand-warning">
            <PauseCircle className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setStatusConfirm({ row: r, nextStatus: 'SUSPENDED' })} title="Suspend" className="rounded p-1.5 text-brand-secondary hover:bg-red-50 hover:text-brand-danger">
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
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search students by name, email, or phone..."
        />
        <FilterDropdown
          label="Status"
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          options={[
            { label: 'Active', value: 'ACTIVE' },
            { label: 'Inactive', value: 'INACTIVE' },
            { label: 'Suspended', value: 'SUSPENDED' },
          ]}
        />
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            aria-label="Joined from date"
            className="rounded-lg border border-brand-border bg-white px-2.5 py-2 text-xs text-brand-navy focus:border-brand-blue focus:outline-none"
          />
          <span className="text-xs text-brand-secondary">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            aria-label="Joined to date"
            className="rounded-lg border border-brand-border bg-white px-2.5 py-2 text-xs text-brand-navy focus:border-brand-blue focus:outline-none"
          />
        </div>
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
          limit={limit}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
          onPageChange={setPage}
          emptyTitle="No registered students yet"
        />
      )}

      <ConfirmDialog
        open={Boolean(statusConfirm)}
        title={statusConfirm?.nextStatus === 'SUSPENDED' ? 'Suspend User Account' : 'Deactivate User Account'}
        description={`Change status of "${statusConfirm?.row.full_name || statusConfirm?.row.email}" to ${statusConfirm?.nextStatus}? You can reactivate this account anytime.`}
        confirmLabel={statusConfirm?.nextStatus === 'SUSPENDED' ? 'Suspend' : 'Deactivate'}
        loading={updatingStatus}
        onConfirm={() => statusConfirm && updateStatus(statusConfirm.row.id, statusConfirm.nextStatus)}
        onCancel={() => setStatusConfirm(null)}
      />
    </div>
  );
}
