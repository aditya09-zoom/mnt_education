'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState, LoadingSkeleton } from '@/components/ui/States';

interface ReportsData {
  topColleges: Array<{ id: string; name: string; views_count: number; status: string }>;
  topExams: Array<{ id: string; name: string; views_count: number; status: string }>;
  topBlogs: Array<{ id: string; title: string; views_count: number; status: string }>;
  enquiryStatusCounts: Record<string, number>;
  totalEnquiries: number;
  totalRegistrations: number;
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const res = await fetch(`/api/reports?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load reports');
      setData(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports');
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const exportReport = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Enquiries (filtered)', String(data.totalEnquiries)],
      ['Total Registrations (filtered)', String(data.totalRegistrations)],
      ...Object.entries(data.enquiryStatusCounts).map(([k, v]) => [`Enquiry Status: ${k}`, String(v)]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusguide-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Database-driven platform analytics, lead conversion breakdown, and view metrics."
        breadcrumbs={[{ label: 'Reports & Analytics' }]}
        actions={
          <button
            type="button"
            onClick={exportReport}
            disabled={!data}
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-border bg-white p-4 shadow-card text-xs">
        <label className="flex items-center gap-2 font-medium text-brand-navy">
          From:
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-brand-border px-2.5 py-1.5" />
        </label>
        <label className="flex items-center gap-2 font-medium text-brand-navy">
          To:
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-brand-border px-2.5 py-1.5" />
        </label>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchReports} />
      ) : loading || !data ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
            <h3 className="text-sm font-semibold text-brand-navy mb-3">Enquiry Conversion Breakdown</h3>
            <p className="text-xs text-brand-secondary mb-4">
              Total enquiries: <strong>{data.totalEnquiries}</strong> • Registrations: <strong>{data.totalRegistrations}</strong>
            </p>
            {Object.keys(data.enquiryStatusCounts).length === 0 ? (
              <p className="text-xs text-brand-secondary py-6 text-center">No enquiries in this date range.</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(data.enquiryStatusCounts).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between rounded-lg bg-brand-bg/60 px-3 py-2 text-xs">
                    <span className="font-medium text-brand-navy">{status.replace(/_/g, ' ')}</span>
                    <span className="font-bold text-brand-blue">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
            <h3 className="text-sm font-semibold text-brand-navy mb-3">College Views</h3>
            {data.topColleges.length === 0 ? (
              <p className="text-xs text-brand-secondary py-6 text-center">No college view data recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {data.topColleges.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-lg border border-brand-border px-3 py-2 text-xs">
                    <span className="font-medium text-brand-navy truncate">{c.name}</span>
                    <span className="text-brand-secondary">{c.views_count} views</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
