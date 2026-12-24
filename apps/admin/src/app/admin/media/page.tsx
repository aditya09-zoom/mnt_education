'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, Copy, Trash2, Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchAndFilter';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { useToast } from '@/components/ui/ToastNotification';
import { STORAGE_BUCKETS } from '@shared/constants';

interface MediaItem {
  id: string;
  file_name: string;
  bucket: string;
  public_url: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string | null;
  folder: string;
  created_at: string;
}

const FOLDERS = [
  'colleges',
  'college-logos',
  'college-galleries',
  'blogs',
  'exams',
  'website-banners',
  'general-assets',
];

export default function MediaLibraryPage() {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('');
  const [bucket, setBucket] = useState<string>('website-assets');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search) params.set('search', search);
      if (folder) params.set('folder', folder);
      const res = await fetch(`/api/media?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load media');
      setItems(json.data);
      setTotal(json.meta?.total ?? json.data.length);
      setTotalPages(Math.max(1, json.meta?.totalPages ?? 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load media library');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, folder]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('bucket', bucket);
      formData.append('folder', folder || 'general-assets');

      const res = await fetch('/api/media/upload', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Upload failed');
      toast({ title: 'Asset uploaded to Supabase Storage', variant: 'success' });
      fetchMedia();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'Upload failed', variant: 'error' });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({ title: 'Image URL copied to clipboard', variant: 'info' });
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/media?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast({ title: 'Media deleted from storage', variant: 'success' });
      setDeleteTarget(null);
      if (items.length <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        fetchMedia();
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media Library"
        description="Upload and manage persistent images, logos, and banners in Supabase Storage."
        breadcrumbs={[{ label: 'Media Library' }]}
        actions={
          <div className="flex items-center gap-2">
            <select
              value={bucket}
              onChange={(e) => setBucket(e.target.value)}
              className="rounded-lg border border-brand-border bg-white px-3 py-2 text-xs text-brand-navy"
            >
              {STORAGE_BUCKETS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Upload Asset
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-border bg-white p-4 shadow-card">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search file name..."
        />
        <FilterDropdown
          label="Folder"
          value={folder}
          onChange={(v) => {
            setFolder(v);
            setPage(1);
          }}
          options={FOLDERS.map((f) => ({ label: f, value: f }))}
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchMedia} />
      ) : loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState title="No media assets yet" description="Upload images or logos to Supabase Storage." />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((item) => (
              <div key={item.id} className="rounded-xl border border-brand-border bg-white overflow-hidden shadow-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.public_url} alt={item.alt_text || item.file_name} className="h-40 w-full object-cover bg-brand-bg" />
                <div className="p-3 space-y-2">
                  <p className="text-xs font-semibold text-brand-navy truncate" title={item.file_name}>
                    {item.file_name}
                  </p>
                  <p className="text-[11px] text-brand-secondary">
                    {item.bucket} • {(item.size_bytes / 1024).toFixed(1)} KB
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.public_url)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand-blue hover:underline"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded p-1 text-brand-secondary hover:bg-red-50 hover:text-brand-danger"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="overflow-hidden rounded-xl border border-brand-border shadow-card">
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              limit={limit}
              onLimitChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(1);
              }}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        description={`Remove "${deleteTarget?.file_name}" from Supabase Storage?`}
        confirmLabel="Delete"
        onConfirm={() => deleteTarget && handleDelete(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
