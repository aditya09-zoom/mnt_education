'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Eye, Star, Trash2, X, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchAndFilter';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/States';
import { FormField } from '@/components/ui/FormSection';
import { useToast } from '@/components/ui/ToastNotification';
import { useUndoDelete } from '@/lib/useUndoDelete';
import { formatDateShort } from '@shared/utils';
import { REVIEW_STATUSES } from '@shared/constants';

interface ReviewRow {
  id: string;
  college_id: string;
  user_id: string;
  rating: number;
  review_title: string;
  review_content: string;
  academic_year: string | null;
  status: string;
  admin_response: string | null;
  created_at: string;
  colleges?: { id: string; name: string } | null;
  profiles?: { id: string; full_name: string | null; email: string } | null;
  courses?: { id: string; name: string } | null;
}

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

export default function CollegeReviewsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const [moderating, setModerating] = useState<ReviewRow | null>(null);
  const [modStatus, setModStatus] = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('APPROVED');
  const [adminResponse, setAdminResponse] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ReviewRow | null>(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search) params.set('search', search);
      if (status) params.set('status', status);

      const res = await fetch(`/api/reviews?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to load reviews');
      }
      setRows(json.data);
      setTotalPages(json.meta?.totalPages || 1);
      setTotal(json.meta?.total || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reviews');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, status]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const { executeDelete, deleting } = useUndoDelete({
    module: 'reviews',
    onAfterMutation: fetchReviews,
    onPendingHide: (id) => setPendingIds((prev) => new Set(prev).add(id)),
    onPendingUnhide: (id) =>
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      }),
  });

  const handleQuickModerate = async (
    row: ReviewRow,
    nextStatus: 'APPROVED' | 'REJECTED'
  ) => {
    const res = await fetch(`/api/reviews/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: nextStatus,
        admin_response: row.admin_response,
      }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast({ title: `Review ${nextStatus.toLowerCase()}`, variant: 'success' });
      fetchReviews();
    } else {
      toast({ title: json.error || 'Moderation failed', variant: 'error' });
    }
  };

  const handleModalSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moderating) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/reviews/${moderating.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: modStatus,
          admin_response: adminResponse || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Update failed');
      toast({ title: 'Review updated', variant: 'success' });
      setModerating(null);
      fetchReviews();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'Error', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: ReviewRow) => {
    const visibleBefore = rows.filter((r) => !pendingIds.has(r.id)).length;
    const ok = await executeDelete({
      ids: [row.id],
      endpoint: `/api/reviews/${row.id}`,
      successTitle: 'Review deleted successfully.',
      undoDescription: `"${row.review_title}" was removed.`,
    });
    if (ok) {
      setDeleteTarget(null);
      if (visibleBefore <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
    }
  };

  const columns: Column<ReviewRow>[] = [
    {
      key: 'college',
      header: 'College',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-navy">{r.colleges?.name || '—'}</p>
          <p className="text-xs text-brand-secondary">
            {r.courses?.name || 'General'} {r.academic_year ? `• ${r.academic_year}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'reviewer',
      header: 'Reviewer',
      render: (r) => (
        <div>
          <p className="text-xs font-medium text-brand-navy">
            {r.profiles?.full_name || 'Student'}
          </p>
          <p className="text-[11px] text-brand-secondary">{r.profiles?.email || '—'}</p>
        </div>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (r) => (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
          {Number(r.rating).toFixed(1)}
        </span>
      ),
    },
    {
      key: 'review_title',
      header: 'Review Title',
      render: (r) => (
        <div className="max-w-xs">
          <p className="font-medium text-brand-navy truncate">{r.review_title}</p>
          <p className="text-xs text-brand-secondary line-clamp-1">{r.review_content}</p>
        </div>
      ),
    },
    {
      key: 'created_at',
      header: 'Review Date',
      render: (r) => (
        <span className="text-xs text-brand-secondary">{formatDateShort(r.created_at)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="View & Moderate"
            onClick={() => {
              setModerating(r);
              setModStatus(
                (r.status as 'PENDING' | 'APPROVED' | 'REJECTED') || 'PENDING'
              );
              setAdminResponse(r.admin_response || '');
            }}
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-blue"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Approve"
            onClick={() => handleQuickModerate(r, 'APPROVED')}
            className="rounded p-1.5 text-brand-secondary hover:bg-green-50 hover:text-brand-success"
          >
            <CheckCircle2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Reject"
            onClick={() => handleQuickModerate(r, 'REJECTED')}
            className="rounded p-1.5 text-brand-secondary hover:bg-red-50 hover:text-brand-danger"
          >
            <XCircle className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Delete"
            onClick={() => setDeleteTarget(r)}
            className="rounded p-1.5 text-brand-secondary hover:bg-red-50 hover:text-brand-danger"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="College Reviews Moderation"
        description="Inspect, approve, reject, and respond to student reviews before they appear publicly."
        breadcrumbs={[{ label: 'College Reviews' }]}
      />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-border bg-white p-4 shadow-card">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search review title, content, or year..."
        />
        <FilterDropdown
          label="Status"
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          options={REVIEW_STATUSES.map((s) => ({ label: s, value: s }))}
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchReviews} />
      ) : (
        <DataTable
          columns={columns}
          data={rows.filter((r) => !pendingIds.has(r.id))}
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
          emptyTitle="No student reviews yet"
          emptyDescription="Submitted student college reviews will appear here for moderation."
        />
      )}

      {moderating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-4">
              <div>
                <h2 className="text-lg font-bold text-brand-navy">Review Details & Moderation</h2>
                <p className="text-xs text-brand-secondary">
                  {moderating.colleges?.name} • Rating {Number(moderating.rating).toFixed(1)}/5
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModerating(null)}
                className="text-brand-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mb-4 rounded-xl bg-brand-bg/50 p-3.5 text-xs space-y-1">
              <p className="font-bold text-brand-navy">{moderating.review_title}</p>
              <p className="text-brand-secondary leading-relaxed">
                {moderating.review_content}
              </p>
            </div>
            <form onSubmit={handleModalSave} className="space-y-4">
              <FormField label="Moderation Status" required>
                <select
                  value={modStatus}
                  onChange={(e) =>
                    setModStatus(e.target.value as 'PENDING' | 'APPROVED' | 'REJECTED')
                  }
                  className={inputClass}
                >
                  {REVIEW_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Admin Response (Optional)">
                <textarea
                  rows={3}
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  placeholder="Official response displayed alongside approved review..."
                  className={inputClass}
                />
              </FormField>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModerating(null)}
                  className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-brand-navy"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Moderation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Review"
        description={`Are you sure you want to delete "${deleteTarget?.review_title}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
