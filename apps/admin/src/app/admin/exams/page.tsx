'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchAndFilter';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/States';
import { FormField } from '@/components/ui/FormSection';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { useToast } from '@/components/ui/ToastNotification';
import { useUndoDelete } from '@/lib/useUndoDelete';
import { slugify } from '@shared/utils';
import { PUBLICATION_STATUSES } from '@shared/constants';

interface ExamRow {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  category: string;
  category_id: string | null;
  conducting_authority: string | null;
  exam_mode: string | null;
  eligibility: string | null;
  syllabus: string | null;
  exam_pattern: string | null;
  application_process: string | null;
  official_website: string | null;
  seo_title: string | null;
  seo_description: string | null;
  status: string;
  exam_dates?: Array<{ title: string; event_type: string; event_date: string | null }>;
}

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

export default function ExamsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<ExamRow[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExamRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExamRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    logo_url: '',
    category: 'Engineering',
    category_id: '',
    conducting_authority: '',
    exam_mode: 'Online (CBT)',
    eligibility: '',
    syllabus: '',
    exam_pattern: '',
    application_process: '',
    official_website: '',
    seo_title: '',
    seo_description: '',
    status: 'DRAFT',
    app_start_date: '',
    app_end_date: '',
    exam_date: '',
    admit_card_date: '',
    result_date: '',
  });

  const fetchExams = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      const res = await fetch(`/api/exams?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load exams');
      setRows(json.data);
      setCategories(json.categories || []);
      setTotalPages(json.meta.totalPages || 1);
      setTotal(json.meta.total || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load exams');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, status]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const { executeDelete, deleting } = useUndoDelete({
    module: 'exams',
    onAfterMutation: fetchExams,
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
    setForm({
      name: '',
      slug: '',
      logo_url: '',
      category: 'Engineering',
      category_id: '',
      conducting_authority: '',
      exam_mode: 'Online (CBT)',
      eligibility: '',
      syllabus: '',
      exam_pattern: '',
      application_process: '',
      official_website: '',
      seo_title: '',
      seo_description: '',
      status: 'DRAFT',
      app_start_date: '',
      app_end_date: '',
      exam_date: '',
      admit_card_date: '',
      result_date: '',
    });
    setModalOpen(true);
  };

  const openEdit = (row: ExamRow) => {
    setFormError(null);
    setEditing(row);
    const getDate = (type: string) =>
      row.exam_dates?.find((d) => d.event_type === type)?.event_date || '';
    setForm({
      name: row.name,
      slug: row.slug,
      logo_url: row.logo_url || '',
      category: row.category,
      category_id: row.category_id || '',
      conducting_authority: row.conducting_authority || '',
      exam_mode: row.exam_mode || 'Online (CBT)',
      eligibility: row.eligibility || '',
      syllabus: row.syllabus || '',
      exam_pattern: row.exam_pattern || '',
      application_process: row.application_process || '',
      official_website: row.official_website || '',
      seo_title: row.seo_title || '',
      seo_description: row.seo_description || '',
      status: row.status,
      app_start_date: getDate('APPLICATION_START'),
      app_end_date: getDate('APPLICATION_END'),
      exam_date: getDate('EXAM_DATE'),
      admit_card_date: getDate('ADMIT_CARD'),
      result_date: getDate('RESULT_DATE'),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const {
        app_start_date,
        app_end_date,
        exam_date,
        admit_card_date,
        result_date,
        ...rest
      } = form;
      const dates = [
        app_start_date && { title: 'Application Start', event_type: 'APPLICATION_START', event_date: app_start_date },
        app_end_date && { title: 'Application End', event_type: 'APPLICATION_END', event_date: app_end_date },
        exam_date && { title: 'Exam Date', event_type: 'EXAM_DATE', event_date: exam_date },
        admit_card_date && { title: 'Admit Card', event_type: 'ADMIT_CARD', event_date: admit_card_date },
        result_date && { title: 'Result Date', event_type: 'RESULT_DATE', event_date: result_date },
      ].filter(Boolean);

      const payload = {
        ...rest,
        category_id: rest.category_id || null,
        dates,
      };
      const res = await fetch(editing ? `/api/exams/${editing.id}` : '/api/exams', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Save failed');
      toast({ title: editing ? 'Exam updated' : 'Exam created', variant: 'success' });
      setModalOpen(false);
      fetchExams();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error';
      setFormError(msg);
      toast({ title: msg, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: ExamRow) => {
    const visibleBefore = rows.filter((r) => !pendingIds.has(r.id)).length;
    const ok = await executeDelete({
      ids: [row.id],
      endpoint: `/api/exams/${row.id}`,
      successTitle: 'Exam deleted successfully.',
      undoDescription: `"${row.name}" was removed from active entrance exams.`,
    });
    if (ok) {
      setDeleteTarget(null);
      if (visibleBefore <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
    }
  };

  const columns: Column<ExamRow>[] = [
    {
      key: 'name',
      header: 'Exam',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-navy">{r.name}</p>
          <p className="text-xs text-brand-secondary">{r.conducting_authority || r.slug}</p>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (r) => r.category },
    { key: 'exam_mode', header: 'Mode', render: (r) => r.exam_mode || '—' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(r)}
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-blue"
            title="Edit"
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
        title="Entrance Exams"
        description="Manage entrance exam schedules, categories, patterns, eligibility, and important dates."
        breadcrumbs={[{ label: 'Exams' }]}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Exam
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
          placeholder="Search exams..."
        />
        <FilterDropdown
          label="Status"
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          options={PUBLICATION_STATUSES.map((s) => ({ label: s, value: s }))}
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchExams} />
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
          emptyTitle="No exams added yet"
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-4">
              <h2 className="text-lg font-bold text-brand-navy">
                {editing ? 'Edit Exam' : 'Add Exam'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-brand-secondary hover:text-brand-navy">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              {formError && (
                <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Exam Name" required>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        name: e.target.value,
                        slug: editing ? f.slug : slugify(e.target.value),
                      }))
                    }
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Slug" required>
                  <input required type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className={inputClass} />
                </FormField>
                <FormField label="Exam Category (Table)">
                  <select
                    value={form.category_id}
                    onChange={(e) => {
                      const cat = categories.find((c) => c.id === e.target.value);
                      setForm({
                        ...form,
                        category_id: e.target.value,
                        category: cat?.name || form.category,
                      });
                    }}
                    className={inputClass}
                  >
                    <option value="">Select category...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Category Label" required>
                  <input required type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Conducting Authority">
                  <input type="text" value={form.conducting_authority} onChange={(e) => setForm({ ...form, conducting_authority: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Exam Mode">
                  <input type="text" value={form.exam_mode} onChange={(e) => setForm({ ...form, exam_mode: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Official Website">
                  <input type="url" value={form.official_website} onChange={(e) => setForm({ ...form, official_website: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Status">
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}>
                    {PUBLICATION_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-brand-bg/50 p-3.5">
                <FormField label="Application Start">
                  <input type="date" value={form.app_start_date} onChange={(e) => setForm({ ...form, app_start_date: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Application End">
                  <input type="date" value={form.app_end_date} onChange={(e) => setForm({ ...form, app_end_date: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Exam Date">
                  <input type="date" value={form.exam_date} onChange={(e) => setForm({ ...form, exam_date: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Admit Card Date">
                  <input type="date" value={form.admit_card_date} onChange={(e) => setForm({ ...form, admit_card_date: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Result Date">
                  <input type="date" value={form.result_date} onChange={(e) => setForm({ ...form, result_date: e.target.value })} className={inputClass} />
                </FormField>
              </div>

              <FormField label="Exam Logo">
                <ImageUploader
                  value={form.logo_url}
                  onChange={(url) => setForm({ ...form, logo_url: url })}
                  bucket="exam-images"
                  folder="logos"
                  label="Upload Exam Logo"
                />
              </FormField>
              <FormField label="Eligibility">
                <textarea rows={2} value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Application Process">
                <textarea rows={2} value={form.application_process} onChange={(e) => setForm({ ...form, application_process: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Exam Pattern">
                <textarea rows={2} value={form.exam_pattern} onChange={(e) => setForm({ ...form, exam_pattern: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Syllabus Summary">
                <textarea rows={3} value={form.syllabus} onChange={(e) => setForm({ ...form, syllabus: e.target.value })} className={inputClass} />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="SEO Title">
                  <input type="text" value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="SEO Description">
                  <input type="text" value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} className={inputClass} />
                </FormField>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-brand-navy">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Exam'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Exam"
        description={`Delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
