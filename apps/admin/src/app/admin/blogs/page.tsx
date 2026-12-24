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
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { useToast } from '@/components/ui/ToastNotification';
import { useUndoDelete } from '@/lib/useUndoDelete';
import { formatDateShort, slugify } from '@shared/utils';
import { PUBLICATION_STATUSES } from '@shared/constants';

interface BlogRow {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  featured_image_url: string | null;
  author_name: string | null;
  category_id: string | null;
  tags: string[];
  content: string;
  seo_title: string | null;
  seo_description: string | null;
  canonical_url: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
  blog_categories?: { id: string; name: string } | null;
}

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

export default function BlogsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<BlogRow[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    short_description: '',
    featured_image_url: '',
    category_id: '',
    tags: '',
    content: '',
    seo_title: '',
    seo_description: '',
    canonical_url: '',
    status: 'DRAFT',
  });

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      const res = await fetch(`/api/blogs?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load blogs');
      setRows(json.data);
      setCategories(json.categories || []);
      setTotal(json.meta?.total ?? json.data.length);
      setTotalPages(json.meta?.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load blogs');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, status]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const { executeDelete, deleting } = useUndoDelete({
    module: 'blogs',
    onAfterMutation: fetchBlogs,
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
      title: '',
      slug: '',
      short_description: '',
      featured_image_url: '',
      category_id: '',
      tags: '',
      content: '',
      seo_title: '',
      seo_description: '',
      canonical_url: '',
      status: 'DRAFT',
    });
    setModalOpen(true);
  };

  const openEdit = (row: BlogRow) => {
    setFormError(null);
    setEditing(row);
    setForm({
      title: row.title,
      slug: row.slug,
      short_description: row.short_description || '',
      featured_image_url: row.featured_image_url || '',
      category_id: row.category_id || '',
      tags: (row.tags || []).join(', '),
      content: row.content,
      seo_title: row.seo_title || '',
      seo_description: row.seo_description || '',
      canonical_url: row.canonical_url || '',
      status: row.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (targetStatus: string) => {
    setFormError(null);
    setSaving(true);
    try {
      const payload = {
        ...form,
        category_id: form.category_id || null,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        status: targetStatus,
      };
      const res = await fetch(editing ? `/api/blogs/${editing.id}` : '/api/blogs', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Save failed');
      toast({ title: editing ? 'Blog updated' : 'Blog saved', variant: 'success' });
      setModalOpen(false);
      fetchBlogs();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error';
      setFormError(msg);
      toast({ title: msg, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: BlogRow) => {
    const visibleBefore = rows.filter((r) => !pendingIds.has(r.id)).length;
    const ok = await executeDelete({
      ids: [row.id],
      endpoint: `/api/blogs/${row.id}`,
      successTitle: 'Blog deleted successfully.',
      undoDescription: `"${row.title}" was moved out of active blogs.`,
    });
    if (ok) {
      setDeleteTarget(null);
      if (visibleBefore <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
    }
  };

  const columns: Column<BlogRow>[] = [
    {
      key: 'title',
      header: 'Article',
      render: (r) => (
        <div className="flex items-center gap-3">
          {r.featured_image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={r.featured_image_url} alt={r.title} className="h-10 w-14 rounded-lg object-cover border border-brand-border shrink-0" />
          )}
          <div>
            <p className="font-semibold text-brand-navy">{r.title}</p>
            <p className="text-xs text-brand-secondary">{r.blog_categories?.name || 'Uncategorized'}</p>
          </div>
        </div>
      ),
    },
    { key: 'author', header: 'Author', render: (r) => r.author_name || '—' },
    { key: 'date', header: 'Date', render: (r) => formatDateShort(r.published_at || r.created_at) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => openEdit(r)} className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-blue" title="Edit">
            <Edit className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setDeleteTarget(r)} className="rounded p-1.5 text-brand-secondary hover:bg-red-50 hover:text-brand-danger" title="Delete">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blogs & News"
        description="Publish admission alerts, exam updates, and college reviews."
        breadcrumbs={[{ label: 'Blogs & News' }]}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Create Blog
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
          placeholder="Search blog titles..."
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
        <ErrorState message={error} onRetry={fetchBlogs} />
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
          emptyTitle="No blogs created yet"
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-4">
              <h2 className="text-lg font-bold text-brand-navy">{editing ? 'Edit Blog' : 'Create Blog'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-brand-secondary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              {formError && (
                <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Blog Title" required>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        title: e.target.value,
                        slug: editing ? f.slug : slugify(e.target.value),
                      }))
                    }
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Slug" required>
                  <input type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className={inputClass} />
                </FormField>
                <FormField label="Category">
                  <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className={inputClass}>
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Tags (comma-separated)">
                  <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="JEE, Delhi NCR, B.Tech" className={inputClass} />
                </FormField>
              </div>
              <FormField label="Featured Image">
                <ImageUploader
                  value={form.featured_image_url}
                  onChange={(url) => setForm({ ...form, featured_image_url: url })}
                  bucket="blog-images"
                  folder="featured"
                  label="Upload Featured Image"
                />
              </FormField>
              <FormField label="Short Description">
                <textarea rows={2} value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Content" required>
                <RichTextEditor rows={8} value={form.content} onChange={(val) => setForm({ ...form, content: val })} />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="SEO Title">
                  <input type="text" value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Canonical URL">
                  <input type="url" value={form.canonical_url} onChange={(e) => setForm({ ...form, canonical_url: e.target.value })} className={inputClass} />
                </FormField>
              </div>
              <FormField label="SEO Description">
                <textarea rows={2} value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} className={inputClass} />
              </FormField>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-brand-navy">Cancel</button>
                <button type="button" disabled={saving} onClick={() => handleSave('DRAFT')} className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg">
                  Save Draft
                </button>
                <button type="button" disabled={saving} onClick={() => handleSave('PUBLISHED')} className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Publish Blog'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Blog"
        description={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
