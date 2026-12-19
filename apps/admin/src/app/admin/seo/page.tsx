'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { FormSection, FormField } from '@/components/ui/FormSection';
import { ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { useToast } from '@/components/ui/ToastNotification';

const PAGE_KEYS = [
  { entity_type: 'global', page_key: 'global', label: 'Global Default SEO' },
  { entity_type: 'page', page_key: 'home', label: 'Homepage Metadata' },
  { entity_type: 'page', page_key: 'colleges', label: 'Colleges Directory Metadata' },
  { entity_type: 'page', page_key: 'courses', label: 'Courses Directory Metadata' },
  { entity_type: 'page', page_key: 'exams', label: 'Exams Directory Metadata' },
  { entity_type: 'page', page_key: 'blogs', label: 'Blogs & News Metadata' },
];

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

export default function SeoManagementPage() {
  const { toast } = useToast();
  const [selectedKey, setSelectedKey] = useState(PAGE_KEYS[0]);
  const [records, setRecords] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    meta_title: '',
    meta_description: '',
    focus_keyword: '',
    canonical_url: '',
    og_image_url: '',
    robots_index: true,
    robots_follow: true,
    include_in_sitemap: true,
  });

  const fetchSeo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/seo');
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load SEO metadata');
      setRecords(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load SEO');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSeo();
  }, [fetchSeo]);

  useEffect(() => {
    const match = records.find(
      (r) => r.entity_type === selectedKey.entity_type && r.page_key === selectedKey.page_key
    );
    setForm({
      meta_title: String(match?.meta_title || ''),
      meta_description: String(match?.meta_description || ''),
      focus_keyword: String(match?.focus_keyword || ''),
      canonical_url: String(match?.canonical_url || ''),
      og_image_url: String(match?.og_image_url || ''),
      robots_index: match ? Boolean(match.robots_index) : true,
      robots_follow: match ? Boolean(match.robots_follow) : true,
      include_in_sitemap: match ? Boolean(match.include_in_sitemap) : true,
    });
  }, [selectedKey, records]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          entity_type: selectedKey.entity_type,
          page_key: selectedKey.page_key,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Save failed');
      toast({ title: `${selectedKey.label} saved`, variant: 'success' });
      fetchSeo();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'Error', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="SEO Management"
        description="Configure global metadata, Open Graph tags, robots directives, and sitemap settings."
        breadcrumbs={[{ label: 'SEO Management' }]}
      />

      {error ? (
        <ErrorState message={error} onRetry={fetchSeo} />
      ) : loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="rounded-xl border border-brand-border bg-white p-3 shadow-card space-y-1 h-fit">
            {PAGE_KEYS.map((item) => (
              <button
                key={item.page_key}
                type="button"
                onClick={() => setSelectedKey(item)}
                className={`w-full text-left rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  selectedKey.page_key === item.page_key
                    ? 'bg-brand-blue text-white'
                    : 'text-brand-navy hover:bg-brand-bg'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="lg:col-span-3 space-y-4">
            <FormSection title={selectedKey.label}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Meta Title">
                  <input type="text" value={form.meta_title} onChange={(e) => setForm({ ...form, meta_title: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Focus Keyword">
                  <input type="text" value={form.focus_keyword} onChange={(e) => setForm({ ...form, focus_keyword: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Canonical URL">
                  <input type="url" value={form.canonical_url} onChange={(e) => setForm({ ...form, canonical_url: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="OG Image URL">
                  <input type="url" value={form.og_image_url} onChange={(e) => setForm({ ...form, og_image_url: e.target.value })} className={inputClass} />
                </FormField>
              </div>
              <FormField label="Meta Description">
                <textarea rows={3} value={form.meta_description} onChange={(e) => setForm({ ...form, meta_description: e.target.value })} className={inputClass} />
              </FormField>
              <div className="flex flex-wrap gap-6 pt-2 text-xs font-medium text-brand-navy">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form.robots_index} onChange={(e) => setForm({ ...form, robots_index: e.target.checked })} className="h-4 w-4 rounded text-brand-blue" />
                  Allow Search Indexing (index)
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form.robots_follow} onChange={(e) => setForm({ ...form, robots_follow: e.target.checked })} className="h-4 w-4 rounded text-brand-blue" />
                  Follow Links (follow)
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form.include_in_sitemap} onChange={(e) => setForm({ ...form, include_in_sitemap: e.target.checked })} className="h-4 w-4 rounded text-brand-blue" />
                  Include in Sitemap
                </label>
              </div>
              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save SEO Metadata'}
                </button>
              </div>
            </FormSection>
          </form>
        </div>
      )}
    </div>
  );
}
