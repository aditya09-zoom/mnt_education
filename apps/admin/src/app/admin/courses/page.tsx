'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Edit, Trash2, CheckCircle2, XCircle, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchAndFilter';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/States';
import { FormField } from '@/components/ui/FormSection';
import { useToast } from '@/components/ui/ToastNotification';
import { useUndoDelete } from '@/lib/useUndoDelete';
import { slugify } from '@shared/utils';
import { PUBLICATION_STATUSES } from '@shared/constants';

interface CourseRow {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  level: string;
  stream: string;
  degree: string;
  duration: string;
  eligibility: string | null;
  description: string | null;
  career_opportunities: string | null;
  status: string;
  course_categories?: { id: string; name: string } | null;
}

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

export default function CoursesPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<CourseRow[]>([]);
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
  const [editing, setEditing] = useState<CourseRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CourseRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    category_id: '',
    level: 'Undergraduate',
    stream: 'Engineering',
    degree: 'B.Tech',
    duration: '4 Years',
    eligibility: '',
    description: '',
    career_opportunities: '',
    status: 'DRAFT',
  });

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      const res = await fetch(`/api/courses?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load courses');
      setRows(json.data);
      setCategories(json.categories || []);
      setTotalPages(json.meta.totalPages || 1);
      setTotal(json.meta.total || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load courses');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, status]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const { executeDelete, deleting } = useUndoDelete({
    module: 'courses',
    onAfterMutation: fetchCourses,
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
      category_id: '',
      level: 'Undergraduate',
      stream: 'Engineering',
      degree: 'B.Tech',
      duration: '4 Years',
      eligibility: '',
      description: '',
      career_opportunities: '',
      status: 'DRAFT',
    });
    setModalOpen(true);
  };

  const openEdit = (row: CourseRow) => {
    setFormError(null);
    setEditing(row);
    setForm({
      name: row.name,
      slug: row.slug,
      category_id: row.category_id || '',
      level: row.level,
      stream: row.stream,
      degree: row.degree,
      duration: row.duration,
      eligibility: row.eligibility || '',
      description: row.description || '',
      career_opportunities: row.career_opportunities || '',
      status: row.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const payload = { ...form, category_id: form.category_id || null };
      const res = await fetch(editing ? `/api/courses/${editing.id}` : '/api/courses', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Save failed');
      toast({ title: editing ? 'Course updated' : 'Course created', variant: 'success' });
      setModalOpen(false);
      fetchCourses();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error';
      setFormError(msg);
      toast({ title: msg, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (row: CourseRow) => {
    const nextStatus = row.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    const res = await fetch(`/api/courses/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast({ title: `Course ${nextStatus.toLowerCase()}`, variant: 'success' });
      fetchCourses();
    }
  };

  const handleDelete = async (row: CourseRow) => {
    const visibleBefore = rows.filter((r) => !pendingIds.has(r.id)).length;
    const ok = await executeDelete({
      ids: [row.id],
      endpoint: `/api/courses/${row.id}`,
      successTitle: 'Course deleted successfully.',
      undoDescription: `"${row.name}" was removed from active courses.`,
    });
    if (ok) {
      setDeleteTarget(null);
      if (visibleBefore <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
    }
  };

  const columns: Column<CourseRow>[] = [
    {
      key: 'name',
      header: 'Course Name',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-navy">{r.name}</p>
          <p className="text-xs text-brand-secondary">{r.slug}</p>
        </div>
      ),
    },
    { key: 'degree', header: 'Degree', render: (r) => r.degree },
    { key: 'level', header: 'Level', render: (r) => r.level },
    { key: 'stream', header: 'Stream', render: (r) => r.stream },
    { key: 'duration', header: 'Duration', render: (r) => r.duration },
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
            onClick={() => openEdit(r)}
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-blue"
            title="Edit"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleToggleStatus(r)}
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-success"
            title={r.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
          >
            {r.status === 'PUBLISHED' ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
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
        title="Courses"
        description="Manage degree programs, streams, durations, and eligibility criteria."
        breadcrumbs={[{ label: 'Courses' }]}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Course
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
          placeholder="Search courses, degrees, streams..."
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
        <ErrorState message={error} onRetry={fetchCourses} />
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
          emptyTitle="No courses yet"
          emptyDescription="Create courses so colleges can associate them with fee structures."
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-4">
              <h2 className="text-lg font-bold text-brand-navy">
                {editing ? 'Edit Course' : 'Add Course'}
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
                <FormField label="Course Name" required>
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
                  <input
                    required
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Category">
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Course Level" required>
                  <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className={inputClass}>
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Doctorate">Doctorate</option>
                  </select>
                </FormField>
                <FormField label="Stream" required>
                  <input required type="text" value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Degree" required>
                  <input required type="text" value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Duration" required>
                  <input required type="text" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Status">
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}>
                    {PUBLICATION_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </FormField>
              </div>
              <FormField label="Eligibility">
                <textarea rows={2} value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Description">
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Career Opportunities">
                <textarea rows={2} value={form.career_opportunities} onChange={(e) => setForm({ ...form, career_opportunities: e.target.value })} className={inputClass} />
              </FormField>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-brand-navy">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Course"
        description={`Delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
