'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Upload,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  FileJson,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { useToast } from '@/components/ui/ToastNotification';

interface PreviewRow {
  index: number;
  name: string;
  slug: string;
  city: string;
  state: string;
  logoUrl: string | null;
  valid: boolean;
  isDuplicate: boolean;
  duplicateReason: string | null;
  errors: string[];
}

interface PreviewSummary {
  total: number;
  valid: number;
  duplicates: number;
  invalid: number;
}

interface CommitResult {
  succeeded: Array<{ index: number; id: string; name: string; slug: string; action: string }>;
  failed: Array<{ index: number; name: string; slug: string; errors: string[] }>;
}

const SAMPLE_PAYLOAD = [
  {
    basic: {
      name: 'Example Institute of Technology',
      slug: 'example-institute-technology-noida',
      college_type: 'PRIVATE',
      established_year: 2005,
      official_website: 'https://example.edu.in',
      accreditation: 'AICTE, NAAC A',
      logo_url: '',
    },
    location: {
      country: 'India',
      state: 'Uttar Pradesh',
      city: 'Noida',
      full_address: 'Sector 62, Noida, Uttar Pradesh',
      pin_code: '201309',
    },
    overview: {
      short_description: 'Engineering college in Noida.',
    },
    status: 'DRAFT',
  },
];

export function BulkImportClient() {
  const { toast } = useToast();
  const [rawJson, setRawJson] = useState('');
  const [allowUpdateExisting, setAllowUpdateExisting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewRows, setPreviewRows] = useState<PreviewRow[] | null>(null);
  const [previewSummary, setPreviewSummary] = useState<PreviewSummary | null>(null);
  const [commitResult, setCommitResult] = useState<CommitResult | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawJson(text);
    setPreviewRows(null);
    setCommitResult(null);
  };

  const parseJsonInput = () => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!Array.isArray(parsed)) {
        toast({ title: 'JSON must be an array of college records', variant: 'error' });
        return null;
      }
      return parsed;
    } catch (err) {
      toast({
        title: 'Invalid JSON',
        description: err instanceof Error ? err.message : 'Unable to parse JSON',
        variant: 'error',
      });
      return null;
    }
  };

  const runPreview = async () => {
    const records = parseJsonInput();
    if (!records) return;
    setLoading(true);
    setCommitResult(null);
    try {
      const res = await fetch('/api/colleges/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'preview', records, allowUpdateExisting }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Preview failed');
      }
      setPreviewRows(json.rows);
      setPreviewSummary(json.summary);
      toast({ title: `Preview ready for ${json.summary.total} record(s)`, variant: 'success' });
    } catch (err) {
      toast({
        title: 'Preview failed',
        description: err instanceof Error ? err.message : 'Unable to validate records',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const runCommit = async () => {
    const records = parseJsonInput();
    if (!records) return;
    setLoading(true);
    try {
      const res = await fetch('/api/colleges/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'commit', records, allowUpdateExisting }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Import failed');
      }
      setCommitResult({ succeeded: json.succeeded, failed: json.failed });
      toast({
        title: `Imported ${json.succeeded.length} college(s)`,
        description: json.failed.length > 0 ? `${json.failed.length} failed/skipped.` : undefined,
        variant: json.failed.length > 0 ? 'info' : 'success',
      });
    } catch (err) {
      toast({
        title: 'Import failed',
        description: err instanceof Error ? err.message : 'Unable to import records',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-brand-navy">
              1. Upload or Paste College Import JSON
            </h2>
            <p className="text-xs text-brand-secondary">
              Preview, validate required fields, check duplicate slugs/names, and verify logos before saving.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setRawJson(JSON.stringify(SAMPLE_PAYLOAD, null, 2));
                setPreviewRows(null);
                setCommitResult(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-navy hover:bg-brand-bg"
            >
              <FileJson className="h-3.5 w-3.5" /> Load Template
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-bg px-3 py-1.5 text-xs font-semibold text-brand-navy hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              Upload .json
              <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        <textarea
          value={rawJson}
          onChange={(e) => {
            setRawJson(e.target.value);
            setPreviewRows(null);
          }}
          rows={10}
          placeholder="Paste JSON array of college records here..."
          className="w-full rounded-xl border border-brand-border bg-slate-50/50 p-3 font-mono text-xs text-brand-navy focus:border-brand-blue focus:bg-white focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-brand-navy">
            <input
              type="checkbox"
              checked={allowUpdateExisting}
              onChange={(e) => setAllowUpdateExisting(e.target.checked)}
              className="h-4 w-4 rounded border-brand-border text-brand-blue"
            />
            Allow updating existing college records with matching slug (idempotent re-import)
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading || !rawJson.trim()}
              onClick={runPreview}
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-blue bg-white px-4 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-light-blue disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Validate &amp; Preview
            </button>
            <button
              type="button"
              disabled={loading || !previewRows || previewRows.length === 0}
              onClick={runCommit}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Commit Import
            </button>
          </div>
        </div>
      </div>

      {previewRows && previewSummary && (
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-brand-navy">
              2. Validation Preview ({previewSummary.total} records)
            </h2>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-green-50 px-2.5 py-1 text-green-700">
                Ready: {previewSummary.valid}
              </span>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">
                Duplicates: {previewSummary.duplicates}
              </span>
              <span className="rounded-full bg-red-50 px-2.5 py-1 text-red-700">
                Invalid: {previewSummary.invalid}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-brand-border">
            <table className="min-w-full divide-y divide-brand-border text-left text-xs">
              <thead className="bg-brand-bg text-brand-navy">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">Logo</th>
                  <th className="px-3 py-2.5 font-semibold">College &amp; Slug</th>
                  <th className="px-3 py-2.5 font-semibold">Location</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">Validation Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border bg-white">
                {previewRows.map((row) => (
                  <tr key={`${row.index}-${row.slug}`}>
                    <td className="px-3 py-2.5 text-brand-secondary">{row.index + 1}</td>
                    <td className="px-3 py-2.5">
                      {row.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={row.logoUrl}
                          alt={row.name}
                          className="h-9 w-9 rounded-lg border border-brand-border bg-white object-contain p-0.5"
                        />
                      ) : (
                        <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-light-blue text-brand-blue">
                          <Building2 className="h-4 w-4" />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-brand-navy">{row.name}</p>
                      <p className="text-[11px] text-brand-secondary">{row.slug || '—'}</p>
                    </td>
                    <td className="px-3 py-2.5 text-brand-navy">
                      {[row.city, row.state].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      {!row.valid ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 font-semibold text-red-700">
                          <XCircle className="h-3 w-3" /> Invalid
                        </span>
                      ) : row.isDuplicate ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                          <AlertTriangle className="h-3 w-3" />{' '}
                          {allowUpdateExisting ? 'Will Update' : 'Duplicate'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 font-semibold text-green-700">
                          <CheckCircle2 className="h-3 w-3" /> Valid
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-brand-secondary">
                      {row.errors.length > 0 ? (
                        <ul className="list-disc pl-4 text-red-700">
                          {row.errors.map((err) => (
                            <li key={err}>{err}</li>
                          ))}
                        </ul>
                      ) : row.duplicateReason ? (
                        <span className="text-amber-700">{row.duplicateReason}</span>
                      ) : (
                        'Ready to import'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {commitResult && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-green-200 bg-green-50/50 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-green-800">
              Succeeded ({commitResult.succeeded.length})
            </h3>
            {commitResult.succeeded.length === 0 ? (
              <p className="text-xs text-green-700">No records were saved.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {commitResult.succeeded.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-2">
                    <span className="font-medium text-brand-navy">
                      {item.name} ({item.action})
                    </span>
                    <Link
                      href={`/admin/colleges/${item.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-brand-blue hover:underline"
                    >
                      View <ArrowRight className="h-3 w-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50/50 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-red-800">
              Failed / Skipped ({commitResult.failed.length})
            </h3>
            {commitResult.failed.length === 0 ? (
              <p className="text-xs text-red-700">Zero failures.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {commitResult.failed.map((item) => (
                  <li key={`${item.index}-${item.slug}`}>
                    <p className="font-semibold text-brand-navy">{item.name}</p>
                    <p className="text-red-700">{item.errors.join(' | ')}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
