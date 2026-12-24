'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, X, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/States';
import { FormField } from '@/components/ui/FormSection';
import { useToast } from '@/components/ui/ToastNotification';
import { useUndoDelete } from '@/lib/useUndoDelete';

interface CutoffRow {
  id: string;
  academic_year: number;
  round_number: number;
  category_name: string;
  domicile: string;
  opening_rank: number;
  closing_rank: number;
  is_verified: boolean;
  colleges?: { id: string; name: string } | null;
  courses?: { id: string; name: string } | null;
  exams?: { id: string; name: string } | null;
}

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

export default function PredictorsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<CutoffRow[]>([]);
  const [colleges, setColleges] = useState<Array<{ id: string; name: string }>>([]);
  const [courses, setCourses] = useState<Array<{ id: string; name: string }>>([]);
  const [exams, setExams] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<CutoffRow | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    college_id: '',
    course_id: '',
    exam_id: '',
    academic_year: '2025',
    round_number: '1',
    category_name: 'General',
    domicile: 'Delhi Region',
    opening_rank: '',
    closing_rank: '',
    source_url: '',
    is_verified: true,
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      const [pRes, cRes, crsRes, eRes] = await Promise.all([
        fetch(`/api/predictors?${params.toString()}`),
        fetch('/api/colleges?limit=100'),
        fetch('/api/courses?limit=100'),
        fetch('/api/exams?limit=100'),
      ]);
      const pJson = await pRes.json();
      const cJson = await cRes.json();
      const crsJson = await crsRes.json();
      const eJson = await eRes.json();
      if (!pRes.ok || !pJson.success) throw new Error(pJson.error || 'Failed to load cutoff data');
      setRows(pJson.data);
      setTotal(pJson.meta?.total ?? pJson.data.length);
      setTotalPages(pJson.meta?.totalPages ?? 1);
      setColleges(cJson.data || []);
      setCourses(crsJson.data || []);
      setExams(eJson.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load predictor data');
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const { executeDelete, deleting } = useUndoDelete({
    module: 'predictors',
    onAfterMutation: fetchData,
    onPendingHide: (id) => setPendingIds((prev) => new Set(prev).add(id)),
    onPendingUnhide: (id) =>
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      }),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const res = await fetch('/api/predictors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Save failed');
      toast({ title: 'Verified cutoff record added', variant: 'success' });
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

  const handleDelete = async (row: CutoffRow) => {
    const visibleBefore = rows.filter((r) => !pendingIds.has(r.id)).length;
    const ok = await executeDelete({
      ids: [row.id],
      endpoint: `/api/predictors/${row.id}`,
      successTitle: 'Cutoff record deleted successfully.',
      undoDescription: `${row.colleges?.name || 'College'} ${row.academic_year} Round ${row.round_number} cutoff removed.`,
    });
    if (ok) {
      setDeleteTarget(null);
      if (visibleBefore <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
    }
  };

  const columns: Column<CutoffRow>[] = [
    { key: 'college', header: 'College', render: (r) => r.colleges?.name || '—' },
    { key: 'exam', header: 'Exam', render: (r) => r.exams?.name || '—' },
    { key: 'academic_year', header: 'Year', render: (r) => r.academic_year },
    { key: 'round_number', header: 'Round', render: (r) => `Round ${r.round_number}` },
    { key: 'category_name', header: 'Category / Domicile', render: (r) => `${r.category_name} (${r.domicile})` },
    { key: 'ranks', header: 'Opening – Closing', render: (r) => `${r.opening_rank} – ${r.closing_rank}` },
    {
      key: 'verified',
      header: 'Verified',
      render: (r) =>
        r.is_verified ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-success">
            <CheckCircle2 className="h-3.5 w-3.5" /> Verified
          </span>
        ) : (
          <span className="text-xs text-brand-secondary">Pending</span>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <button
          type="button"
          onClick={() => setDeleteTarget(r)}
          className="rounded p-1.5 text-brand-secondary hover:bg-red-50 hover:text-brand-danger"
          title="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Predictor Cutoff Data"
        description="Manage verified historical opening & closing ranks for future college predictors."
        breadcrumbs={[{ label: 'Predictors' }]}
        actions={
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Cutoff Record
          </button>
        }
      />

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
          emptyTitle="No cutoff records yet"
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-4">
              <h2 className="text-lg font-bold text-brand-navy">Add Verified Cutoff</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-brand-secondary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              {formError && (
                <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}
              <FormField label="College" required>
                <select required value={form.college_id} onChange={(e) => setForm({ ...form, college_id: e.target.value })} className={inputClass}>
                  <option value="">Select college...</option>
                  {colleges.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Course">
                <select value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} className={inputClass}>
                  <option value="">Select course...</option>
                  {courses.map((cr) => (
                    <option key={cr.id} value={cr.id}>{cr.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Entrance Exam">
                <select value={form.exam_id} onChange={(e) => setForm({ ...form, exam_id: e.target.value })} className={inputClass}>
                  <option value="">Select exam...</option>
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>{ex.name}</option>
                  ))}
                </select>
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Academic Year" required>
                  <input required type="number" value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Round" required>
                  <input required type="number" value={form.round_number} onChange={(e) => setForm({ ...form, round_number: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Category" required>
                  <input required type="text" value={form.category_name} onChange={(e) => setForm({ ...form, category_name: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Domicile">
                  <input type="text" value={form.domicile} onChange={(e) => setForm({ ...form, domicile: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Opening Rank" required>
                  <input required type="number" value={form.opening_rank} onChange={(e) => setForm({ ...form, opening_rank: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Closing Rank" required>
                  <input required type="number" value={form.closing_rank} onChange={(e) => setForm({ ...form, closing_rank: e.target.value })} className={inputClass} />
                </FormField>
              </div>
              <FormField label="Official Source URL">
                <input type="url" value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} className={inputClass} />
              </FormField>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-brand-navy">
                <input type="checkbox" checked={form.is_verified} onChange={(e) => setForm({ ...form, is_verified: e.target.checked })} className="h-4 w-4 rounded border-brand-border text-brand-blue" />
                Verified against official counselling data
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-brand-navy">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Cutoff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Cutoff Record"
        description={`Delete cutoff record for "${deleteTarget?.colleges?.name || 'this college'}" (${deleteTarget?.academic_year})?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
