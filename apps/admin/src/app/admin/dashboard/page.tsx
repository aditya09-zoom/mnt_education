import React from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  BookOpen,
  FileCheck2,
  Users,
  MessageSquareText,
  Clock,
  Newspaper,
  Plus,
  Star,
  Award,
  FileEdit,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { getDashboardData } from '@/services/dashboard.service';
import { DashboardCharts } from '@/modules/dashboard/DashboardCharts';
import { formatDateShort } from '@shared/utils';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const data = await getDashboardData();
  const { stats } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        description="Real-time CampusGuide platform metrics, activity, and quick actions."
        breadcrumbs={[{ label: 'Dashboard' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/colleges/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add College
            </Link>
            <Link
              href="/admin/courses"
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Course
            </Link>
            <Link
              href="/admin/exams"
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Exam
            </Link>
            <Link
              href="/admin/blogs"
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Blog
            </Link>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg transition-colors"
            >
              View Enquiries
            </Link>
          </div>
        }
      />

      {/* 8 Top Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Colleges"
          value={stats.totalColleges}
          icon={Building2}
          tone="navy"
        />
        <StatCard
          title="Published Colleges"
          value={stats.publishedColleges}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Draft Colleges"
          value={stats.draftColleges}
          icon={FileEdit}
          tone="amber"
        />
        <StatCard
          title="Featured Colleges"
          value={stats.featuredColleges}
          icon={Sparkles}
          tone="blue"
        />
        <StatCard
          title="Total Courses"
          value={stats.totalCourses}
          icon={BookOpen}
          tone="blue"
        />
        <StatCard
          title="Total Exams"
          value={stats.totalExams}
          icon={FileCheck2}
          tone="amber"
        />
        <StatCard
          title="Pending Reviews"
          value={stats.pendingReviews}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Approved Reviews"
          value={stats.approvedReviews}
          icon={Star}
          tone="green"
        />
        <StatCard
          title="Total Scholarships"
          value={stats.totalScholarships}
          icon={Award}
          tone="navy"
        />
        <StatCard
          title="Registered Students"
          value={stats.registeredStudents}
          icon={Users}
          tone="blue"
        />
        <StatCard
          title="Total Enquiries"
          value={stats.totalEnquiries}
          icon={MessageSquareText}
          tone="navy"
        />
        <StatCard
          title="Pending Enquiries"
          value={stats.pendingEnquiries}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Published Blogs"
          value={stats.publishedBlogs}
          icon={Newspaper}
          tone="green"
        />
      </div>

      {/* Charts */}
      <DashboardCharts
        monthlyEnquiries={data.monthlyEnquiries}
        monthlyRegistrations={data.monthlyRegistrations}
        collegeStatusBreakdown={data.collegeStatusBreakdown}
        mostViewedColleges={data.mostViewedColleges}
      />

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Added Colleges */}
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-brand-navy">
              Recently Added Colleges
            </h3>
            <Link
              href="/admin/colleges"
              className="text-xs font-medium text-brand-blue hover:underline"
            >
              View all
            </Link>
          </div>
          {data.recentColleges.length === 0 ? (
            <p className="text-xs text-brand-secondary py-6 text-center">
              No colleges found in the database.
            </p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.recentColleges.map((c) => (
                <div key={c.id} className="flex items-center justify-between py-2.5">
                  <div className="min-w-0 pr-3">
                    <Link
                      href={`/admin/colleges/${c.id}/edit`}
                      className="text-sm font-medium text-brand-navy hover:text-brand-blue truncate block"
                    >
                      {c.name}
                    </Link>
                    <p className="text-xs text-brand-secondary">
                      {formatDateShort(c.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Latest Student Enquiries */}
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-brand-navy">
              Latest Student Enquiries
            </h3>
            <Link
              href="/admin/enquiries"
              className="text-xs font-medium text-brand-blue hover:underline"
            >
              View all
            </Link>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p className="text-xs text-brand-secondary py-6 text-center">
              No student enquiries recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.recentEnquiries.map((e) => (
                <div key={e.id} className="flex items-center justify-between py-2.5">
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-medium text-brand-navy truncate">
                      {e.student_name}
                    </p>
                    <p className="text-xs text-brand-secondary truncate">
                      {e.interested_course_name || 'General Enquiry'} •{' '}
                      {formatDateShort(e.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={e.lead_status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Published Blogs */}
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-brand-navy">
              Recently Published Blogs
            </h3>
            <Link
              href="/admin/blogs"
              className="text-xs font-medium text-brand-blue hover:underline"
            >
              View all
            </Link>
          </div>
          {data.recentBlogs.length === 0 ? (
            <p className="text-xs text-brand-secondary py-6 text-center">
              No published blogs yet.
            </p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.recentBlogs.map((b) => (
                <div key={b.id} className="flex items-center justify-between py-2.5">
                  <p className="text-sm font-medium text-brand-navy truncate pr-3">
                    {b.title}
                  </p>
                  <span className="text-xs text-brand-secondary shrink-0">
                    {formatDateShort(b.published_at || b.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Admin Actions */}
        <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <h3 className="text-sm font-semibold text-brand-navy mb-4">
            Recent Admin Activities
          </h3>
          {data.recentActivities.length === 0 ? (
            <p className="text-xs text-brand-secondary py-6 text-center">
              No admin activity logged yet.
            </p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.recentActivities.map((act) => (
                <div key={act.id} className="flex items-center justify-between py-2.5">
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-medium text-brand-navy truncate">
                      <span className="capitalize">{act.action}</span> {act.module}
                      {act.entity_label ? `: ${act.entity_label}` : ''}
                    </p>
                  </div>
                  <span className="text-xs text-brand-secondary shrink-0">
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
