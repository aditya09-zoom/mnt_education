'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download, Eye, X, Send, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchAndFilter';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/States';
import { useToast } from '@/components/ui/ToastNotification';
import { useUndoDelete } from '@/lib/useUndoDelete';
import { formatDateShort } from '@shared/utils';
import { LEAD_STATUSES } from '@shared/constants';

interface EnquiryRow {
  id: string;
  student_name: string;
  phone: string;
  email: string;
  interested_course_name: string | null;
  preferred_college_name: string | null;
  preferred_location: string | null;
  lead_status: string;
  follow_up_date: string | null;
  assigned_counsellor_id: string | null;
  created_at: string;
  admin_profiles?: { id: string; full_name: string } | null;
  enquiry_notes?: Array<{ id: string; note: string; created_at: string; admin_profiles?: { full_name: string } | null }>;
  enquiry_followups?: Array<{ id: string; scheduled_at: string; outcome: string | null }>;
}

export default function EnquiriesPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<EnquiryRow[]>([]);
  const [counsellors, setCounsellors] = useState<Array<{ id: string; full_name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [leadStatus, setLeadStatus] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<EnquiryRow | null>(null);

  const [selected, setSelected] = useState<EnquiryRow | null>(null);
  const [noteText, setNoteText] = useState('');
  const [followupDate, setFollowupDate] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const initialLeadStatus = sp.get('leadStatus');
    if (initialLeadStatus) setLeadStatus(initialLeadStatus);
  }, []);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) params.set('search', search);
      if (leadStatus) params.set('leadStatus', leadStatus);
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);
      const res = await fetch(`/api/enquiries?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load enquiries');
      setRows(json.data);
      setCounsellors(json.counsellors || []);
      setTotalPages(json.meta.totalPages || 1);
      setTotal(json.meta.total || 0);
      if (selected) {
        const refreshed = json.data.find((item: EnquiryRow) => item.id === selected.id);
        if (refreshed) setSelected(refreshed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load enquiries');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, leadStatus, fromDate, toDate, selected]);

  useEffect(() => {
    fetchEnquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, search, leadStatus, fromDate, toDate]);

  const { executeDelete, deleting } = useUndoDelete({
    module: 'enquiries',
    onAfterMutation: fetchEnquiries,
    onPendingHide: (id) => setPendingIds((prev) => new Set(prev).add(id)),
    onPendingUnhide: (id) =>
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      }),
  });

  const handleDelete = async (row: EnquiryRow) => {
    const visibleBefore = rows.filter((r) => !pendingIds.has(r.id)).length;
    const ok = await executeDelete({
      ids: [row.id],
      endpoint: `/api/enquiries/${row.id}`,
      successTitle: 'Enquiry deleted successfully.',
      undoDescription: `Enquiry from "${row.student_name}" was removed.`,
    });
    if (ok) {
      if (selected?.id === row.id) setSelected(null);
      setDeleteTarget(null);
      if (visibleBefore <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
    }
  };

  const updateEnquiry = async (id: string, payload: Record<string, unknown>) => {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast({ title: 'Enquiry updated', variant: 'success' });
      fetchEnquiries();
    } else {
      toast({ title: json.error || 'Update failed', variant: 'error' });
    }
  };

  const handleExportCsv = () => {
    const headers = ['Student Name', 'Phone', 'Email', 'Course', 'College', 'Location', 'Status', 'Date'];
    const lines = rows.map((r) =>
      [
        `"${r.student_name}"`,
        r.phone,
        r.email,
        `"${r.interested_course_name || ''}"`,
        `"${r.preferred_college_name || ''}"`,
        `"${r.preferred_location || ''}"`,
        r.lead_status,
        r.created_at,
      ].join(',')
    );
    const blob = new Blob([[headers.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusguide-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns: Column<EnquiryRow>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-navy">{r.student_name}</p>
          <p className="text-xs text-brand-secondary">{r.phone} • {r.email}</p>
        </div>
      ),
    },
    {
      key: 'interest',
      header: 'Course & College',
      render: (r) => (
        <div>
          <p className="text-xs font-medium text-brand-navy">{r.interested_course_name || '—'}</p>
          <p className="text-xs text-brand-secondary">{r.preferred_college_name || r.preferred_location || '—'}</p>
        </div>
      ),
    },
    {
      key: 'counsellor',
      header: 'Counsellor',
      render: (r) => r.admin_profiles?.full_name || 'Unassigned',
    },
    {
      key: 'status',
      header: 'Lead Status',
      render: (r) => <StatusBadge status={r.lead_status} />,
    },
    {
      key: 'date',
      header: 'Enquiry Date',
      render: (r) => <span className="text-xs text-brand-secondary">{formatDateShort(r.created_at)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSelected(r)}
            className="inline-flex items-center gap-1 rounded-lg border border-brand-border px-2.5 py-1 text-xs font-medium text-brand-navy hover:bg-brand-bg"
          >
            <Eye className="h-3.5 w-3.5" /> Details
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            title="Delete"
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
        title="Student Enquiries & CRM"
        description="Track student leads, assign counsellors, log notes, and schedule follow-ups."
        breadcrumbs={[{ label: 'Student Enquiries' }]}
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-border bg-white p-4 shadow-card">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search student name, email, or phone..."
        />
        <FilterDropdown
          label="Status"
          value={leadStatus}
          onChange={(v) => {
            setLeadStatus(v);
            setPage(1);
          }}
          options={LEAD_STATUSES.map((s) => ({ label: s.replace(/_/g, ' '), value: s }))}
        />
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            aria-label="Enquiries from date"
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
            aria-label="Enquiries to date"
            className="rounded-lg border border-brand-border bg-white px-2.5 py-2 text-xs text-brand-navy focus:border-brand-blue focus:outline-none"
          />
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchEnquiries} />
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
          emptyTitle="No student enquiries yet"
        />
      )}

      {/* Enquiry Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-brand-navy/40">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-brand-border pb-3">
              <div>
                <h2 className="text-lg font-bold text-brand-navy">{selected.student_name}</h2>
                <p className="text-xs text-brand-secondary">{selected.phone} • {selected.email}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-brand-secondary hover:text-brand-navy">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 rounded-xl bg-brand-bg p-4 text-xs">
              <div><span className="text-brand-secondary">Course:</span> <strong>{selected.interested_course_name || '—'}</strong></div>
              <div><span className="text-brand-secondary">Preferred College:</span> <strong>{selected.preferred_college_name || '—'}</strong></div>
              <div><span className="text-brand-secondary">Location:</span> <strong>{selected.preferred_location || '—'}</strong></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">Lead Status</label>
                <select
                  value={selected.lead_status}
                  onChange={(e) => updateEnquiry(selected.id, { lead_status: e.target.value })}
                  className="w-full rounded-lg border border-brand-border bg-white px-2.5 py-2 text-xs text-brand-navy"
                >
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">Assign Counsellor</label>
                <select
                  value={selected.assigned_counsellor_id || ''}
                  onChange={(e) => updateEnquiry(selected.id, { assigned_counsellor_id: e.target.value || null })}
                  className="w-full rounded-lg border border-brand-border bg-white px-2.5 py-2 text-xs text-brand-navy"
                >
                  <option value="">Unassigned</option>
                  {counsellors.map((c) => (
                    <option key={c.id} value={c.id}>{c.full_name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-brand-navy">Schedule Follow-up</label>
              <div className="flex gap-2">
                <input
                  type="datetime-local"
                  value={followupDate}
                  onChange={(e) => setFollowupDate(e.target.value)}
                  className="flex-1 rounded-lg border border-brand-border px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!followupDate) return;
                    updateEnquiry(selected.id, {
                      follow_up_date: followupDate,
                      followup_scheduled_at: new Date(followupDate).toISOString(),
                    });
                    setFollowupDate('');
                  }}
                  className="rounded-lg bg-brand-navy px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Schedule
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-brand-navy">Internal Notes</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add counsellor note..."
                  className="flex-1 rounded-lg border border-brand-border px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!noteText.trim()) return;
                    updateEnquiry(selected.id, { note: noteText.trim() });
                    setNoteText('');
                  }}
                  className="rounded-lg bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="space-y-2 pt-2">
                {(selected.enquiry_notes || []).map((n) => (
                  <div key={n.id} className="rounded-lg border border-brand-border p-2.5 text-xs">
                    <p className="text-brand-navy">{n.note}</p>
                    <p className="text-[11px] text-brand-secondary mt-1">
                      {n.admin_profiles?.full_name || 'Admin'} • {formatDateShort(n.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        description={`Delete counselling enquiry from "${deleteTarget?.student_name}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
