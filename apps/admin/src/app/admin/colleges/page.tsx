'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Upload,
  Download,
  Edit,
  Trash2,
  Copy,
  CheckCircle2,
  XCircle,
  Building2,
  Eye,
  Star,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchBar, FilterDropdown } from '@/components/ui/SearchAndFilter';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/States';
import { useToast } from '@/components/ui/ToastNotification';
import { formatCurrencyINR, formatDateShort } from '@shared/utils';
import { COLLEGE_TYPES, PUBLICATION_STATUSES, DELHI_NCR_CITIES } from '@shared/constants';

interface CollegeRow {
  id: string;
  name: string;
  slug: string;
  code: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  college_type: string;
  established_year: number | null;
  is_featured: boolean;
  featured_rank: number | null;
  status: string;
  updated_at: string;
  college_locations: Array<{ city: string; state: string }> | { city: string; state: string } | null;
  college_courses: Array<{ id: string }>;
  starting_annual_fee: number | null;
  average_rating: number | null;
  review_count: number;
}

const COMMON_STATES = [
  'Delhi',
  'Haryana',
  'Uttar Pradesh',
  'Rajasthan',
  'Maharashtra',
  'Karnataka',
  'Tamil Nadu',
];

export default function CollegesListPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<CollegeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [collegeType, setCollegeType] = useState('');
  const [status, setStatus] = useState('');
  const [featured, setFeatured] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<CollegeRow | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const fetchColleges = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '15',
        sortBy,
        sortDir,
      });
      if (search) params.set('search', search);
      if (city) params.set('city', city);
      if (stateFilter) params.set('state', stateFilter);
      if (collegeType) params.set('collegeType', collegeType);
      if (status) params.set('status', status);
      if (featured) params.set('featured', featured);

      const res = await fetch(`/api/colleges?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to load colleges');
      }
      setRows(json.data);
      setTotalPages(json.meta.totalPages || 1);
      setTotal(json.meta.total || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load colleges');
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortDir, search, city, stateFilter, collegeType, status, featured]);

  useEffect(() => {
    fetchColleges();
  }, [fetchColleges]);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  };

  const handleToggleStatus = async (row: CollegeRow) => {
    const nextStatus = row.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    const res = await fetch(`/api/colleges/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statusOnly: true, status: nextStatus }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast({
        title: `College ${nextStatus === 'PUBLISHED' ? 'published' : 'unpublished'}`,
        variant: 'success',
      });
      fetchColleges();
    } else {
      toast({ title: json.error || 'Action failed', variant: 'error' });
    }
  };

  const handleDuplicate = async (id: string) => {
    const res = await fetch('/api/colleges/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'duplicate', ids: [id] }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast({ title: 'College duplicated as draft', variant: 'success' });
      fetchColleges();
    } else {
      toast({ title: json.error || 'Duplicate failed', variant: 'error' });
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/colleges/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (res.ok && json.success) {
      toast({ title: 'College deleted', variant: 'success' });
      setDeleteTarget(null);
      fetchColleges();
    } else {
      toast({ title: json.error || 'Delete failed', variant: 'error' });
    }
  };

  const handleBulkAction = async (action: 'publish' | 'unpublish' | 'delete') => {
    const res = await fetch('/api/colleges/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ids: selectedIds }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast({ title: `Bulk ${action} completed`, variant: 'success' });
      setSelectedIds([]);
      setBulkDeleteOpen(false);
      fetchColleges();
    } else {
      toast({ title: json.error || 'Bulk action failed', variant: 'error' });
    }
  };

  const handleExportCsv = () => {
    const headers = ['Name', 'Code', 'City', 'State', 'Type', 'Established', 'Status', 'Updated'];
    const lines = rows.map((r) => {
      const loc = Array.isArray(r.college_locations) ? r.college_locations[0] : r.college_locations;
      return [
        `"${r.name.replace(/"/g, '""')}"`,
        r.code || '',
        loc?.city || '',
        loc?.state || '',
        r.college_type,
        r.established_year || '',
        r.status,
        r.updated_at,
      ].join(',');
    });
    const blob = new Blob([[headers.join(','), ...lines].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusguide-colleges-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns: Column<CollegeRow>[] = [
    {
      key: 'name',
      header: 'College',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-3 min-w-[220px]">
          {r.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={r.logo_url}
              alt={r.name}
              className="h-9 w-9 rounded-lg object-cover border border-brand-border bg-white shrink-0"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-light-blue text-brand-blue shrink-0">
              <Building2 className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <Link
              href={`/admin/colleges/${r.id}/edit`}
              className="font-semibold text-brand-navy hover:text-brand-blue truncate block"
            >
              {r.name}
            </Link>
            <div className="flex items-center gap-2">
              <p className="text-xs text-brand-secondary">{r.code || r.slug}</p>
              {r.is_featured && (
                <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                  Featured{r.featured_rank != null ? ` #${r.featured_rank}` : ''}
                </span>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (r) => {
        const loc = Array.isArray(r.college_locations)
          ? r.college_locations[0]
          : r.college_locations;
        return loc ? `${loc.city}, ${loc.state}` : '—';
      },
    },
    {
      key: 'college_type',
      header: 'Type',
      render: (r) => (
        <span className="text-xs font-medium text-brand-secondary">
          {r.college_type.replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'cover_image_url',
      header: 'Hero Photo',
      render: (r) =>
        r.cover_image_url ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            <CheckCircle2 className="h-3 w-3" />
            Verified
          </span>
        ) : (
          <Link
            href={`/admin/colleges/${r.id}/edit`}
            className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
          >
            Missing Photo
          </Link>
        ),
    },
    {
      key: 'courses',
      header: 'Courses',
      render: (r) => (
        <span className="rounded-full bg-brand-bg px-2.5 py-0.5 text-xs font-semibold text-brand-navy">
          {r.college_courses?.length ?? 0}
        </span>
      ),
    },
    {
      key: 'starting_annual_fee',
      header: 'Starting Fee / Yr',
      render: (r) => (
        <span className="text-xs font-medium text-brand-navy">
          {formatCurrencyINR(r.starting_annual_fee)}
        </span>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (r) =>
        r.review_count > 0 && r.average_rating != null ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-700">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            {Number(r.average_rating).toFixed(1)} ({r.review_count})
          </span>
        ) : (
          <span className="text-xs text-brand-secondary">—</span>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'updated_at',
      header: 'Updated',
      sortable: true,
      render: (r) => (
        <span className="text-xs text-brand-secondary">
          {formatDateShort(r.updated_at)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <Link
            href={`/admin/colleges/${r.id}`}
            title="View Details"
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-navy"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <Link
            href={`/admin/colleges/${r.id}/edit`}
            title="Edit"
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-blue"
          >
            <Edit className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => handleToggleStatus(r)}
            title={r.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-success"
          >
            {r.status === 'PUBLISHED' ? (
              <XCircle className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleDuplicate(r.id)}
            title="Duplicate"
            className="rounded p-1.5 text-brand-secondary hover:bg-brand-bg hover:text-brand-navy"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            title="Delete"
            className="rounded p-1.5 text-brand-secondary hover:bg-red-50 hover:text-brand-danger"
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
        title="Colleges"
        description="Manage college profiles, courses, fees, admissions, placements, and rankings."
        breadcrumbs={[{ label: 'Colleges' }]}
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <Link
              href="/admin/colleges/import"
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg"
            >
              <Upload className="h-3.5 w-3.5" /> Bulk Import
            </Link>
            <Link
              href="/admin/colleges/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" /> Add College
            </Link>
          </>
        }
      />

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-border bg-white p-4 shadow-card">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search college name, code, or slug..."
        />
        <FilterDropdown
          label="City"
          value={city}
          onChange={(v) => {
            setCity(v);
            setPage(1);
          }}
          options={DELHI_NCR_CITIES.map((c) => ({ label: c, value: c }))}
        />
        <FilterDropdown
          label="State"
          value={stateFilter}
          onChange={(v) => {
            setStateFilter(v);
            setPage(1);
          }}
          options={COMMON_STATES.map((s) => ({ label: s, value: s }))}
        />
        <FilterDropdown
          label="Type"
          value={collegeType}
          onChange={(v) => {
            setCollegeType(v);
            setPage(1);
          }}
          options={COLLEGE_TYPES.map((t) => ({ label: t.replace(/_/g, ' '), value: t }))}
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
        <FilterDropdown
          label="Featured"
          value={featured}
          onChange={(v) => {
            setFeatured(v);
            setPage(1);
          }}
          options={[
            { label: 'Featured Only', value: 'true' },
            { label: 'Not Featured', value: 'false' },
          ]}
        />
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-brand-blue/30 bg-brand-light-blue px-4 py-2.5 text-xs">
          <span className="font-semibold text-brand-navy">
            {selectedIds.length} college(s) selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleBulkAction('publish')}
              className="rounded-lg bg-brand-success px-3 py-1.5 font-semibold text-white hover:bg-green-700"
            >
              Bulk Publish
            </button>
            <button
              type="button"
              onClick={() => handleBulkAction('unpublish')}
              className="rounded-lg border border-brand-border bg-white px-3 py-1.5 font-semibold text-brand-navy hover:bg-brand-bg"
            >
              Unpublish
            </button>
            <button
              type="button"
              onClick={() => setBulkDeleteOpen(true)}
              className="rounded-lg bg-brand-danger px-3 py-1.5 font-semibold text-white hover:bg-red-700"
            >
              Bulk Delete
            </button>
          </div>
        </div>
      )}

      {error ? (
        <ErrorState message={error} onRetry={fetchColleges} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          loading={loading}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          sortBy={sortBy}
          onSort={handleSort}
          selectable
          selectedIds={selectedIds}
          onSelectChange={setSelectedIds}
          emptyTitle="No colleges found"
          emptyDescription="Add your first college to start building the CampusGuide directory."
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete College"
        description={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        onConfirm={() => deleteTarget && handleDelete(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        title="Bulk Delete Colleges"
        description={`Delete ${selectedIds.length} selected college(s)?`}
        confirmLabel="Delete All"
        onConfirm={() => handleBulkAction('delete')}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </div>
  );
}
