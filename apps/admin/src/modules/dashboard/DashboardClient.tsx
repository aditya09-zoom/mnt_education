'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  FileEdit,
  Cpu,
  Stethoscope,
  Briefcase,
  Scale,
  Users,
  MessageSquareText,
  Clock,
  BookOpen,
  Newspaper,
  Plus,
  Calendar,
  Eye,
  Edit,
} from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DashboardCharts } from '@/modules/dashboard/DashboardCharts';
import type {
  DashboardData,
  DashboardDateRangeKey,
} from '@/services/dashboard.service';
import { formatDateShort } from '@shared/utils';
import { cn } from '@/utils/cn';

const RANGE_OPTIONS: Array<{ key: DashboardDateRangeKey; label: string }> = [
  { key: 'all', label: 'All Time' },
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: 'year', label: 'This Year' },
  { key: 'custom', label: 'Custom Range' },
];

export function DashboardClient({
  initialData,
  adminName,
}: {
  initialData: DashboardData;
  adminName: string;
}) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [range, setRange] = useState<DashboardDateRangeKey>(initialData.filter.range);
  const [fromDate, setFromDate] = useState(initialData.filter.from ?? '');
  const [toDate, setToDate] = useState(initialData.filter.to ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const loadRange = async (
    nextRange: DashboardDateRangeKey,
    customFrom = fromDate,
    customTo = toDate
  ) => {
    setRange(nextRange);
    if (nextRange === 'custom' && (!customFrom || !customTo)) return;
    setLoading(true);
    setError(null);
    try {
      const sp = new URLSearchParams({ range: nextRange });
      if (nextRange === 'custom') {
        sp.set('from', customFrom);
        sp.set('to', customTo);
      }
      const res = await fetch(`/api/dashboard?${sp.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to load analytics');
      }
      setData(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to refresh analytics');
    } finally {
      setLoading(false);
    }
  };

  const { stats, periodDeltas } = data;

  return (
    <div className="space-y-6">
      {/* Professional SaaS Header */}
      <div className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-light-blue px-3 py-1 text-[11px] font-semibold text-brand-blue">
              <Calendar className="h-3.5 w-3.5" />
              <span>{todayFormatted}</span>
            </div>
            <h1 className="mt-2.5 text-xl sm:text-2xl font-bold tracking-tight text-brand-navy">
              CampusGuide Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-brand-secondary">
              Welcome back, <span className="font-semibold text-brand-navy">{adminName}</span>.
              Monitor real-time institutions, student registrations, and counselling leads.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/colleges/create"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-blue px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add New College
            </Link>
            <Link
              href="/admin/courses"
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-light-blue hover:text-brand-blue transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Course
            </Link>
            <Link
              href="/admin/colleges"
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg transition-colors"
            >
              All Colleges
            </Link>
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg transition-colors"
            >
              Students
            </Link>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg transition-colors"
            >
              Enquiries
            </Link>
            <Link
              href="/admin/blogs"
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg transition-colors"
            >
              Manage Content
            </Link>
          </div>
        </div>

        {/* Date Range Filter Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => loadRange(opt.key)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  range === opt.key
                    ? 'bg-brand-navy text-white'
                    : 'border border-brand-border bg-white text-brand-secondary hover:border-brand-blue/40 hover:text-brand-navy'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {range === 'custom' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadRange('custom', fromDate, toDate);
              }}
              className="flex flex-wrap items-center gap-2 text-xs"
            >
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                required
                aria-label="Start date"
                className="rounded-lg border border-brand-border px-2.5 py-1.5 text-brand-navy"
              />
              <span className="text-brand-secondary">to</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                required
                aria-label="End date"
                className="rounded-lg border border-brand-border px-2.5 py-1.5 text-brand-navy"
              />
              <button
                type="submit"
                className="rounded-lg bg-brand-blue px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
              >
                Apply
              </button>
            </form>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* KPI Cards Grid (with loading skeleton state) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-brand-border bg-white p-5"
            >
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-7 w-16 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total Colleges"
            value={stats.totalColleges}
            icon={Building2}
            tone="navy"
            href="/admin/colleges"
            trend={
              periodDeltas
                ? { delta: periodDeltas.colleges, label: 'vs prev period' }
                : null
            }
          />
          <StatCard
            title="Published Colleges"
            value={stats.publishedColleges}
            icon={CheckCircle2}
            tone="green"
            href="/admin/colleges?status=PUBLISHED"
          />
          <StatCard
            title="Draft Colleges"
            value={stats.draftColleges}
            icon={FileEdit}
            tone="gold"
            href="/admin/colleges?status=DRAFT"
          />
          <StatCard
            title="Engineering Colleges"
            value={stats.engineeringColleges}
            icon={Cpu}
            tone="blue"
            href="/admin/colleges?category=Engineering"
          />
          <StatCard
            title="Medical Colleges"
            value={stats.medicalColleges}
            icon={Stethoscope}
            tone="green"
            href="/admin/colleges?category=Medical"
          />
          <StatCard
            title="Management Colleges"
            value={stats.managementColleges}
            icon={Briefcase}
            tone="gold"
            href="/admin/colleges?category=Management"
          />
          <StatCard
            title="Law Colleges"
            value={stats.lawColleges}
            icon={Scale}
            tone="accent"
            href="/admin/colleges?category=Law"
          />
          <StatCard
            title="Total Courses"
            value={stats.totalCourses}
            icon={BookOpen}
            tone="blue"
            href="/admin/courses"
          />
          <StatCard
            title="Registered Students"
            value={stats.registeredStudents}
            icon={Users}
            tone="blue"
            href="/admin/users"
            trend={
              periodDeltas
                ? { delta: periodDeltas.students, label: 'vs prev period' }
                : null
            }
          />
          <StatCard
            title="Total Counselling Enquiries"
            value={stats.totalEnquiries}
            icon={MessageSquareText}
            tone="navy"
            href="/admin/enquiries"
            trend={
              periodDeltas
                ? { delta: periodDeltas.enquiries, label: 'vs prev period' }
                : null
            }
          />
          <StatCard
            title="Pending Enquiries"
            value={stats.pendingEnquiries}
            icon={Clock}
            tone="accent"
            href="/admin/enquiries?leadStatus=NEW"
          />
          <StatCard
            title="Published Blogs"
            value={stats.publishedBlogs}
            icon={Newspaper}
            tone="green"
            href="/admin/blogs"
          />
        </div>
      )}

      {/* Charts */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 animate-pulse rounded-xl border border-brand-border bg-white p-5" />
          <div className="h-72 animate-pulse rounded-xl border border-brand-border bg-white p-5" />
        </div>
      ) : (
        <DashboardCharts data={data} />
      )}

      {/* Recent Colleges, Enquiries & Registered Users */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Colleges */}
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-brand-navy">Recent Colleges</h3>
            <Link
              href="/admin/colleges"
              className="text-xs font-semibold text-brand-blue hover:underline"
            >
              View all →
            </Link>
          </div>
          {data.recentColleges.length === 0 ? (
            <p className="py-6 text-center text-xs text-brand-secondary">
              No colleges recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.recentColleges.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/colleges/${c.id}/edit`}
                      className="block truncate text-xs sm:text-sm font-semibold text-brand-navy hover:text-brand-blue"
                    >
                      {c.name}
                    </Link>
                    <p className="truncate text-[11px] text-brand-secondary">
                      {[c.category || 'Uncategorized', c.city, formatDateShort(c.updated_at)]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <StatusBadge status={c.status} />
                    <Link
                      href={`/admin/colleges/${c.id}/edit`}
                      title="Edit College"
                      className="rounded p-1 text-brand-secondary hover:bg-brand-light-blue hover:text-brand-blue"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Counselling Enquiries */}
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-brand-navy">
              Recent Counselling Enquiries
            </h3>
            <Link
              href="/admin/enquiries"
              className="text-xs font-semibold text-brand-blue hover:underline"
            >
              View all →
            </Link>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p className="py-6 text-center text-xs text-brand-secondary">
              No student enquiries recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.recentEnquiries.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-semibold text-brand-navy">
                      {e.student_name}
                    </p>
                    <p className="truncate text-[11px] text-brand-secondary">
                      {[e.email || e.phone, formatDateShort(e.created_at)]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <StatusBadge status={e.lead_status} />
                    <Link
                      href="/admin/enquiries"
                      title="View Enquiry"
                      className="rounded p-1 text-brand-secondary hover:bg-brand-light-blue hover:text-brand-blue"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-brand-navy">Recent Users</h3>
            <Link
              href="/admin/users"
              className="text-xs font-semibold text-brand-blue hover:underline"
            >
              View all →
            </Link>
          </div>
          {data.recentUsers.length === 0 ? (
            <p className="py-6 text-center text-xs text-brand-secondary">
              No registered students yet.
            </p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.recentUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-semibold text-brand-navy">
                      {u.full_name || 'Student User'}
                    </p>
                    <p className="truncate text-[11px] text-brand-secondary">
                      {u.email} • {formatDateShort(u.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={u.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Blogs & Audit Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-brand-navy">Recent Blog Articles</h3>
            <Link
              href="/admin/blogs"
              className="text-xs font-semibold text-brand-blue hover:underline"
            >
              Manage Blogs →
            </Link>
          </div>
          {data.recentBlogs.length === 0 ? (
            <p className="py-6 text-center text-xs text-brand-secondary">
              No blog articles created yet.
            </p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.recentBlogs.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-2 py-2.5">
                  <p className="truncate text-xs sm:text-sm font-medium text-brand-navy">
                    {b.title}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={b.status} />
                    <span className="text-[11px] text-brand-secondary">
                      {formatDateShort(b.published_at || b.created_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <h3 className="text-sm font-bold text-brand-navy mb-4">
            Recent Admin Activity
          </h3>
          {data.recentActivities.length === 0 ? (
            <p className="py-6 text-center text-xs text-brand-secondary">
              No admin activity logged yet.
            </p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.recentActivities.map((act) => (
                <div key={act.id} className="flex items-center justify-between gap-2 py-2.5">
                  <p className="truncate text-xs sm:text-sm font-medium text-brand-navy">
                    <span className="capitalize">{act.action}</span> {act.module}
                    {act.entity_label ? `: ${act.entity_label}` : ''}
                  </p>
                  <span className="text-[11px] text-brand-secondary shrink-0">
                    {formatDateShort(act.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
