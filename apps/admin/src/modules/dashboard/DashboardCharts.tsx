'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import type { DashboardData } from '@/services/dashboard.service';

const CATEGORY_COLORS: Record<string, string> = {
  Engineering: '#2F5BEA',
  Medical: '#16A34A',
  Management: '#F5B83D',
  Law: '#F97316',
  Other: '#0B1B3F',
};

const STATUS_COLORS: Record<string, string> = {
  Published: '#16A34A',
  Draft: '#F5B83D',
  Scheduled: '#2F5BEA',
  Archived: '#64748B',
};

const ENQUIRY_COLORS: Record<string, string> = {
  NEW: '#2F5BEA',
  CONTACTED: '#F5B83D',
  FOLLOW_UP_REQUIRED: '#F97316',
  CONVERTED: '#16A34A',
  CLOSED: '#64748B',
};

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-brand-border bg-brand-bg/40 px-6 text-center text-xs text-brand-secondary">
      {message}
    </div>
  );
}

export function DashboardCharts({ data }: { data: DashboardData }) {
  const {
    categoryBreakdown,
    stateBreakdown,
    growthSeries,
    collegeStatusBreakdown,
    enquiryStatusBreakdown,
    mostViewedColleges,
    filter,
  } = data;

  const totalCategorized = categoryBreakdown.reduce((s, d) => s + d.count, 0);
  const totalStatus = collegeStatusBreakdown.reduce((s, d) => s + d.count, 0);
  const hasGrowth = growthSeries.some(
    (g) => g.colleges > 0 || g.students > 0 || g.enquiries > 0
  );
  const hasEnquiries = enquiryStatusBreakdown.some((e) => e.count > 0);

  return (
    <div className="space-y-6">
      {/* Row 1: Category Donut + State Distribution Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* A. Pie / Donut Chart – College Distribution by Category */}
        <div className="lg:col-span-5 rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-brand-navy">
                College Distribution by Category
              </h3>
              <p className="text-xs text-brand-secondary">
                Share across Engineering, Medical, Management &amp; Law
              </p>
            </div>
            <span className="rounded-full bg-brand-light-blue px-2.5 py-0.5 text-[11px] font-bold text-brand-blue shrink-0">
              {totalCategorized} total
            </span>
          </div>

          {categoryBreakdown.length > 0 ? (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="relative h-60 w-full sm:w-56 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={3}
                    >
                      {categoryBreakdown.map((entry) => (
                        <Cell
                          key={entry.category}
                          fill={CATEGORY_COLORS[entry.category] ?? '#64748B'}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => {
                        const pct =
                          totalCategorized > 0
                            ? ((Number(value) / totalCategorized) * 100).toFixed(1)
                            : '0';
                        return [`${value} colleges (${pct}%)`, name];
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-secondary">
                    Colleges
                  </span>
                  <span className="text-xl font-bold text-brand-navy">
                    {totalCategorized}
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-2.5">
                {categoryBreakdown.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between rounded-lg border border-brand-border/80 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: CATEGORY_COLORS[item.category] ?? '#64748B',
                        }}
                      />
                      <span className="font-medium text-brand-navy truncate">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-brand-navy">{item.count}</span>
                      <span className="text-brand-secondary">({item.percentage}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyChart message="No colleges found for the selected date range." />
          )}
        </div>

        {/* B. Bar Chart – State-wise College Distribution */}
        <div className="lg:col-span-7 rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-brand-navy">
              State-wise College Distribution
            </h3>
            <p className="text-xs text-brand-secondary">
              Published &amp; draft campuses sorted by highest count across Indian states
            </p>
          </div>

          {stateBreakdown.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stateBreakdown}
                  margin={{ top: 8, right: 12, left: 0, bottom: 24 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF2" vertical={false} />
                  <XAxis
                    dataKey="state"
                    tick={{ fontSize: 11, fill: '#0B1B3F' }}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={52}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                  />
                  <Tooltip
                    formatter={(val: number) => [`${val} colleges`, 'Count']}
                  />
                  <Bar
                    dataKey="count"
                    name="Colleges"
                    fill="#2F5BEA"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="No state location records available for the selected range." />
          )}
        </div>
      </div>

      {/* Row 2: Growth Analytics + Publication Status Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* C. Line / Area Chart – Growth Analytics */}
        <div className="lg:col-span-8 rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-brand-navy">
                Platform Growth Analytics
              </h3>
              <p className="text-xs text-brand-secondary">
                Actual database timestamps grouped by{' '}
                {filter.granularity === 'day' ? 'day' : 'month'} (Colleges, Students &amp; Enquiries)
              </p>
            </div>
          </div>

          {hasGrowth ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={growthSeries}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF2" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="colleges"
                    name="Colleges Added"
                    stroke="#0B1B3F"
                    fill="#EEF3FF"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="students"
                    name="Student Signups"
                    stroke="#2F5BEA"
                    fill="#DBEAFE"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="enquiries"
                    name="Counselling Enquiries"
                    stroke="#F97316"
                    fill="#FFEDD5"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="No creation events recorded in this date window." />
          )}
        </div>

        {/* D. Pie Chart – College Publication Status */}
        <div className="lg:col-span-4 rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-brand-navy">
              College Publication Status
            </h3>
            <p className="text-xs text-brand-secondary">
              Published vs Draft &amp; Scheduled institutions
            </p>
          </div>

          {totalStatus > 0 ? (
            <div className="space-y-3">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={collegeStatusBreakdown}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={74}
                      paddingAngle={3}
                    >
                      {collegeStatusBreakdown.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] ?? '#64748B'}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {collegeStatusBreakdown.map((item) => (
                  <div
                    key={item.status}
                    className="flex items-center justify-between rounded-lg bg-brand-bg/60 px-2.5 py-1.5 text-xs"
                  >
                    <span className="flex items-center gap-1.5 text-brand-secondary">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: STATUS_COLORS[item.status] ?? '#64748B',
                        }}
                      />
                      {item.status}
                    </span>
                    <span className="font-bold text-brand-navy">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyChart message="No publication records match this period." />
          )}
        </div>
      </div>

      {/* Row 3: Counselling Enquiry Analytics + Most Viewed Colleges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* E. Counselling Enquiry Analytics */}
        <div className="lg:col-span-7 rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-brand-navy">
                Counselling Enquiry Funnel
              </h3>
              <p className="text-xs text-brand-secondary">
                Breakdown by lead status across recorded student enquiries
              </p>
            </div>
            <span className="rounded-full bg-brand-bg px-2.5 py-1 text-xs font-semibold text-brand-navy">
              {data.stats.totalEnquiries} total
            </span>
          </div>

          {hasEnquiries ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={enquiryStatusBreakdown} layout="vertical" margin={{ left: 12, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF2" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={96}
                    tick={{ fontSize: 11, fill: '#0B1B3F' }}
                  />
                  <Tooltip />
                  <Bar dataKey="count" name="Enquiries" radius={[0, 6, 6, 0]} maxBarSize={26}>
                    {enquiryStatusBreakdown.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={ENQUIRY_COLORS[entry.status] ?? '#2F5BEA'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="No counselling enquiries recorded in this timeframe." />
          )}
        </div>

        {/* Most Viewed Colleges */}
        <div className="lg:col-span-5 rounded-xl border border-brand-border bg-white p-5 shadow-card">
          <h3 className="text-sm font-bold text-brand-navy">
            Most Viewed Colleges
          </h3>
          <p className="text-xs text-brand-secondary mb-4">
            Real tracked college profile views
          </p>
          {mostViewedColleges.length > 0 ? (
            <div className="space-y-2.5">
              {mostViewedColleges.map((c, idx) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-brand-border px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-brand-light-blue text-[11px] font-bold text-brand-blue">
                      #{idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-brand-navy truncate">
                      {c.name}
                    </span>
                  </div>
                  <span className="rounded-full bg-brand-light-blue px-2.5 py-0.5 text-xs font-semibold text-brand-blue shrink-0">
                    {c.views_count} views
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyChart message="No college view events recorded yet. Public page traffic will populate this list automatically." />
          )}
        </div>
      </div>
    </div>
  );
}
