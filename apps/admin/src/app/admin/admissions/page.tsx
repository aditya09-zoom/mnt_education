'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { FormField } from '@/components/ui/FormSection';
import { useToast } from '@/components/ui/ToastNotification';
import { formatDateShort } from '@shared/utils';

interface AdmissionRow {
  id: string;
  college_id: string;
  academic_year: string | null;
  notification_title: string | null;
  application_start_date: string | null;
  application_end_date: string | null;
  application_url: string | null;
  status: string;
  colleges?: { id: string; name: string } | null;
}

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

export default function AdmissionsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<AdmissionRow[]>([]);
  const [colleges, setColleges] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    college_id: '',
    academic_year: '2026-27',
    notification_title: '',
    application_start_date: '',
    application_end_date: '',
    application_url: '',
    counselling_details: '',
    status: 'PUBLISHED',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [admRes, colRes] = await Promise.all([
        fetch('/api/admissions'),
        fetch('/api/colleges?limit=100'),
      ]);
      const admJson = await admRes.json();
      const colJson = await colRes.json();
      if (!admRes.ok || !admJson.success) throw new Error(admJson.error || 'Failed to load admissions');
      setRows(admJson.data);
      setColleges(colJson.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admissions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Save failed');
      toast({ title: 'Admission cycle created', variant: 'success' });
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'Error', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admissions/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast({ title: 'Admission entry deleted', variant: 'success' });
      fetchData();
    }
  };

  const columns: Column<AdmissionRow>[] = [
    {
      key: 'college',
      header: 'College',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-navy">{r.colleges?.name || '—'}</p>
          <p className="text-xs text-brand-secondary">{r.notification_title || 'Admission Cycle'}</p>
        </div>
      ),
    },
    { key: 'academic_year', header: 'Academic Year', render: (r) => r.academic_year || '—' },
    {
      key: 'dates',
      header: 'Application Window',
      render: (r) =>
        `${formatDateShort(r.application_start_date)} – ${formatDateShort(r.application_end_date)}`,
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <button
          type="button"
          onClick={() => handleDelete(r.id)}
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
        title="Admissions Management"
        description="Manage college admission cycles, deadlines, and counselling schedules."
        breadcrumbs={[{ label: 'Admissions' }]}
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Admission Cycle
          </button>
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : (
        <DataTable columns={columns} data={rows} loading={loading} emptyTitle="No admission cycles yet" />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-4">
              <h2 className="text-lg font-bold text-brand-navy">Add Admission Cycle</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-brand-secondary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <FormField label="College" required>
                <select required value={form.college_id} onChange={(e) => setForm({ ...form, college_id: e.target.value })} className={inputClass}>
                  <option value="">Select college...</option>
                  {colleges.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Academic Year">
                  <input type="text" value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Status">
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}>
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                  </select>
                </FormField>
              </div>
              <FormField label="Notification Title">
                <input type="text" value={form.notification_title} onChange={(e) => setForm({ ...form, notification_title: e.target.value })} placeholder="B.Tech Admissions 2026-27 Open" className={inputClass} />
              </FormField>
              <FormField label="Application URL">
                <input type="url" value={form.application_url} onChange={(e) => setForm({ ...form, application_url: e.target.value })} placeholder="https://admissions.college.edu/apply" className={inputClass} />
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Start Date">
                  <input type="date" value={form.application_start_date} onChange={(e) => setForm({ ...form, application_start_date: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="End Date">
                  <input type="date" value={form.application_end_date} onChange={(e) => setForm({ ...form, application_end_date: e.target.value })} className={inputClass} />
                </FormField>
              </div>
              <FormField label="Counselling Details">
                <textarea rows={3} value={form.counselling_details} onChange={(e) => setForm({ ...form, counselling_details: e.target.value })} className={inputClass} />
              </FormField>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-brand-navy">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
