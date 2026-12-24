'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Edit, Plus, Trash2, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchAndFilter';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/States';
import { FormField } from '@/components/ui/FormSection';
import { useToast } from '@/components/ui/ToastNotification';
import { useUndoDelete } from '@/lib/useUndoDelete';
import { formatCurrencyINR, formatDateShort } from '@shared/utils';
import { SCHOLARSHIP_AMOUNT_TYPES, SCHOLARSHIP_TYPES } from '@shared/constants';

interface ScholarshipRow {
  id: string;
  college_id: string;
  name: string;
  description: string;
  scholarship_type: string;
  amount: number | null;
  amount_type: string;
  eligibility_criteria: string | null;
  application_start_date: string | null;
  application_deadline: string | null;
  application_url: string | null;
  status: string;
  colleges?: { id: string; name: string } | null;
}

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

const EMPTY_FORM = {
  college_id: '',
  name: '',
  description: '',
  scholarship_type: 'MERIT',
  amount: '',
  amount_type: 'FIXED',
  eligibility_criteria: '',
  application_start_date: '',
  application_deadline: '',
  application_url: '',
  status: 'DRAFT',
};

export default function ScholarshipsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<ScholarshipRow[]>([]);
  const [colleges, setColleges] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [scholarshipType, setScholarshipType] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ScholarshipRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScholarshipRow | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      if (scholarshipType) params.set('scholarshipType', scholarshipType);

      const [schRes, colRes] = await Promise.all([
        fetch(`/api/scholarships?${params.toString()}`),
        fetch('/api/colleges?limit=100'),
      ]);
      const schJson = await schRes.json();
      const colJson = await colRes.json();
      if (!schRes.ok || !schJson.success) {
        throw new Error(schJson.error || 'Failed to load scholarships');
      }
      setRows(schJson.data);
      setTotalPages(schJson.meta?.totalPages || 1);
      setTotal(schJson.meta?.total || 0);
      setColleges(colJson.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load scholarships');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, status, scholarshipType]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const { executeDelete, deleting } = useUndoDelete({
    module: 'scholarships',
    onAfterMutation: fetchData,
    onPendingHide: (id) => setPendingIds((prev) => new Set(prev).add(id)),
    onPendingUnhide: (id) =>
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      }),
  });

  const openCreate = () => {
    setFormError(null);
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (row: ScholarshipRow) => {
    setFormError(null);
    setEditing(row);
    setForm({
      college_id: row.college_id,
      name: row.name,
      description: row.description,
      scholarship_type: row.scholarship_type,
      amount: row.amount != null ? String(row.amount) : '',
      amount_type: row.amount_type,
      eligibility_criteria: row.eligibility_criteria || '',
      application_start_date: row.application_start_date || '',
      application_deadline: row.application_deadline || '',
      application_url: row.application_url || '',
      status: row.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const endpoint = editing ? `/api/scholarships/${editing.id}` : '/api/scholarships';
      const method = editing ? 'PATCH' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          amount: form.amount ? Number(form.amount) : null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Save failed');
      toast({
        title: editing ? 'Scholarship updated' : 'Scholarship created',
        variant: 'success',
      });
      setModalOpen(false);
      fetchData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error';
      setFormError(msg);
      toast({ title: msg, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: ScholarshipRow) => {
    const visibleBefore = rows.filter((r) => !pendingIds.has(r.id)).length;
    const ok = await executeDelete({
      ids: [row.id],
      endpoint: `/api/scholarships/${row.id}`,
      successTitle: 'Scholarship deleted successfully.',
      undoDescription: `"${row.name}" was removed.`,
    });
    if (ok) {
      setDeleteTarget(null);
      if (visibleBefore <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
    }
  };

  const columns: Column<ScholarshipRow>[] = [
    {
      key: 'name',
      header: 'Scholarship',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-navy">{r.name}</p>
          <p className="text-xs text-brand-secondary">{r.colleges?.name || '—'}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (r) => (
        <span className="text-xs font-medium text-brand-secondary">
          {r.scholarship_type.replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Benefit',
      render: (r) => {
        if (r.amount == null) return r.amount_type;
        if (r.amount_type === 'PERCENTAGE') return `${r.amount}% Tuition Waiver`;
        return formatCurrencyINR(r.amount);
      },
    },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (r) => formatDateShort(r.application_deadline),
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
            title="Edit"
            onClick={() => openEdit(r)}
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-blue"
          >
            <Edit className="h-4 w-4" />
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
        title="Scholarships Management"
        description="Manage merit, need-based, and category scholarships linked to colleges."
        breadcrumbs={[{ label: 'Scholarships' }]}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Scholarship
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
          placeholder="Search scholarship name or details..."
        />
        <FilterDropdown
          label="Type"
          value={scholarshipType}
          onChange={(v) => {
            setScholarshipType(v);
            setPage(1);
          }}
          options={SCHOLARSHIP_TYPES.map((t) => ({
            label: t.replace(/_/g, ' '),
            value: t,
          }))}
        />
        <FilterDropdown
          label="Status"
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          options={['DRAFT', 'PUBLISHED', 'ARCHIVED'].map((s) => ({
            label: s,
            value: s,
          }))}
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchData} />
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
          emptyTitle="No scholarships yet"
          emptyDescription="Add college scholarships to display financial aid options on college profiles."
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-4">
              <h2 className="text-lg font-bold text-brand-navy">
                {editing ? 'Edit Scholarship' : 'Add Scholarship'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-brand-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              {formError && (
                <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormField label="College" required>
                  <select
                    required
                    value={form.college_id}
                    onChange={(e) => setForm({ ...form, college_id: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">Select college...</option>
                    {colleges.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Status" required>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className={inputClass}
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </FormField>
              </div>
              <FormField label="Scholarship Name" required>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Merit-cum-Means Tuition Waiver"
                  className={inputClass}
                />
              </FormField>
              <FormField label="Description" required>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={inputClass}
                />
              </FormField>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <FormField label="Scholarship Type" required>
                  <select
                    value={form.scholarship_type}
                    onChange={(e) =>
                      setForm({ ...form, scholarship_type: e.target.value })
                    }
                    className={inputClass}
                  >
                    {SCHOLARSHIP_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Amount Type" required>
                  <select
                    value={form.amount_type}
                    onChange={(e) => setForm({ ...form, amount_type: e.target.value })}
                    className={inputClass}
                  >
                    {SCHOLARSHIP_AMOUNT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Amount / %">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    placeholder="50000 or 50"
                    className={inputClass}
                  />
                </FormField>
              </div>
              <FormField label="Eligibility Criteria">
                <textarea
                  rows={2}
                  value={form.eligibility_criteria}
                  onChange={(e) =>
                    setForm({ ...form, eligibility_criteria: e.target.value })
                  }
                  className={inputClass}
                />
              </FormField>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <FormField label="Application Start Date">
                  <input
                    type="date"
                    value={form.application_start_date}
                    onChange={(e) =>
                      setForm({ ...form, application_start_date: e.target.value })
                    }
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Application Deadline">
                  <input
                    type="date"
                    value={form.application_deadline}
                    onChange={(e) =>
                      setForm({ ...form, application_deadline: e.target.value })
                    }
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Application URL">
                  <input
                    type="url"
                    value={form.application_url}
                    onChange={(e) =>
                      setForm({ ...form, application_url: e.target.value })
                    }
                    placeholder="https://college.edu/scholarships"
                    className={inputClass}
                  />
                </FormField>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-brand-navy"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editing ? 'Update Scholarship' : 'Save Scholarship'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Scholarship"
        description={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
