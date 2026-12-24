'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar } from '@/components/ui/SearchAndFilter';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/States';
import { FormField } from '@/components/ui/FormSection';
import { useToast } from '@/components/ui/ToastNotification';
import { useUndoDelete } from '@/lib/useUndoDelete';

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  category: string;
  college_id: string | null;
  course_id: string | null;
  exam_id: string | null;
  display_order: number;
  is_active: boolean;
  colleges?: { id: string; name: string } | null;
  courses?: { id: string; name: string } | null;
  exams?: { id: string; name: string } | null;
}

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

export default function FaqsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<FaqRow[]>([]);
  const [colleges, setColleges] = useState<Array<{ id: string; name: string }>>([]);
  const [courses, setCourses] = useState<Array<{ id: string; name: string }>>([]);
  const [exams, setExams] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<FaqRow | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FaqRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    question: '',
    answer: '',
    category: 'General',
    college_id: '',
    course_id: '',
    exam_id: '',
    display_order: '0',
    is_active: true,
  });

  const fetchFaqs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) params.set('search', search);
      const [faqRes, colRes, crsRes, exmRes] = await Promise.all([
        fetch(`/api/faqs?${params.toString()}`),
        fetch('/api/colleges?limit=100'),
        fetch('/api/courses?limit=100'),
        fetch('/api/exams?limit=100'),
      ]);
      const json = await faqRes.json();
      if (!faqRes.ok || !json.success) throw new Error(json.error || 'Failed to load FAQs');
      setRows(json.data);
      setTotal(json.meta?.total ?? json.data.length);
      setTotalPages(json.meta?.totalPages ?? 1);
      const colJson = await colRes.json();
      const crsJson = await crsRes.json();
      const exmJson = await exmRes.json();
      setColleges(colJson.data || []);
      setCourses(crsJson.data || []);
      setExams(exmJson.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load FAQs');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search]);

  useEffect(() => {
    fetchFaqs();
  }, [fetchFaqs]);

  const { executeDelete, deleting } = useUndoDelete({
    module: 'faqs',
    onAfterMutation: fetchFaqs,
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
      const res = await fetch(editing ? `/api/faqs/${editing.id}` : '/api/faqs', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          college_id: form.college_id || null,
          course_id: form.course_id || null,
          exam_id: form.exam_id || null,
          display_order: Number(form.display_order || 0),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Save failed');
      toast({ title: editing ? 'FAQ updated' : 'FAQ added', variant: 'success' });
      setModalOpen(false);
      fetchFaqs();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error';
      setFormError(msg);
      toast({ title: msg, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: FaqRow) => {
    const visibleBefore = rows.filter((r) => !pendingIds.has(r.id)).length;
    const ok = await executeDelete({
      ids: [row.id],
      endpoint: `/api/faqs/${row.id}`,
      successTitle: 'FAQ deleted successfully.',
      undoDescription: `"${row.question.slice(0, 60)}" was removed.`,
    });
    if (ok) {
      setDeleteTarget(null);
      if (visibleBefore <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
    }
  };

  const columns: Column<FaqRow>[] = [
    {
      key: 'question',
      header: 'Question',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-navy">{r.question}</p>
          <p className="text-xs text-brand-secondary line-clamp-1">{r.answer}</p>
        </div>
      ),
    },
    {
      key: 'scope',
      header: 'Linked Entity',
      render: (r) =>
        r.colleges?.name || r.courses?.name || r.exams?.name || 'Global',
    },
    { key: 'category', header: 'Category', render: (r) => r.category },
    { key: 'order', header: 'Order', render: (r) => r.display_order },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.is_active ? 'ACTIVE' : 'INACTIVE'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setEditing(r);
              setForm({
                question: r.question,
                answer: r.answer,
                category: r.category,
                college_id: r.college_id || '',
                course_id: r.course_id || '',
                exam_id: r.exam_id || '',
                display_order: String(r.display_order),
                is_active: r.is_active,
              });
              setModalOpen(true);
            }}
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-blue"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="rounded p-1.5 text-brand-secondary hover:bg-red-50 hover:text-brand-danger"
            title="Delete"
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
        title="FAQ Management"
        description="Manage global, college, course, and exam frequently asked questions."
        breadcrumbs={[{ label: 'FAQs' }]}
        actions={
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setEditing(null);
              setForm({
                question: '',
                answer: '',
                category: 'General',
                college_id: '',
                course_id: '',
                exam_id: '',
                display_order: '0',
                is_active: true,
              });
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add FAQ
          </button>
        }
      />

      <div className="rounded-xl border border-brand-border bg-white p-4 shadow-card">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search FAQs..."
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchFaqs} />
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
          emptyTitle="No FAQs yet"
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-4">
              <h2 className="text-lg font-bold text-brand-navy">{editing ? 'Edit FAQ' : 'Add FAQ'}</h2>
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
              <FormField label="Question" required>
                <input required type="text" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Answer" required>
                <textarea required rows={4} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className={inputClass} />
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Category">
                  <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Display Order">
                  <input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} className={inputClass} />
                </FormField>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FormField label="Related College">
                  <select value={form.college_id} onChange={(e) => setForm({ ...form, college_id: e.target.value })} className={inputClass}>
                    <option value="">None (Global)</option>
                    {colleges.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Related Course">
                  <select value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} className={inputClass}>
                    <option value="">None</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Related Exam">
                  <select value={form.exam_id} onChange={(e) => setForm({ ...form, exam_id: e.target.value })} className={inputClass}>
                    <option value="">None</option>
                    {exams.map((ex) => (
                      <option key={ex.id} value={ex.id}>{ex.name}</option>
                    ))}
                  </select>
                </FormField>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-brand-navy">
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 rounded border-brand-border text-brand-blue" />
                Active
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-brand-navy">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete FAQ"
        description={`Delete "${deleteTarget?.question}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
