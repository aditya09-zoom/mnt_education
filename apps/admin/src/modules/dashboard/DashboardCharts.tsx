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
} from 'recharts';

const PIE_COLORS = ['#16A34A', '#64748B', '#2457C5', '#E6B45C'];

export function DashboardCharts({
  monthlyEnquiries,
  monthlyRegistrations,
  collegeStatusBreakdown,
  mostViewedColleges,
}: {
  monthlyEnquiries: Array<{ month: string; count: number }>;
  monthlyRegistrations: Array<{ month: string; count: number }>;
  collegeStatusBreakdown: Array<{ status: string; count: number }>;
  mostViewedColleges: Array<{ id: string; name: string; views_count: number }>;
}) {
  const hasCollegeStatusData = collegeStatusBreakdown.some((d) => d.count > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Enquiries */}
      <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold text-brand-navy">
          Monthly Student Enquiries
        </h3>
        <p className="text-xs text-brand-secondary mb-4">
          Last 6 months enquiry volume from Supabase
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyEnquiries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF2" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="count"
                name="Enquiries"
                stroke="#2457C5"
                fill="#EAF2FF"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Student Registrations */}
      <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold text-brand-navy">
          Monthly Student Registrations
        </h3>
        <p className="text-xs text-brand-secondary mb-4">
          Registered user profiles over the last 6 months
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyRegistrations}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF2" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
              <Tooltip />
              <Bar
                dataKey="count"
                name="Students"
                fill="#14213D"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* College Publishing Status */}
      <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold text-brand-navy">
          College Publishing Status
        </h3>
        <p className="text-xs text-brand-secondary mb-4">
          Distribution of colleges by publication state
        </p>
        {hasCollegeStatusData ? (
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={collegeStatusBreakdown}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {collegeStatusBreakdown.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 pr-4 shrink-0">
              {collegeStatusBreakdown.map((item, idx) => (
                <div key={item.status} className="flex items-center gap-2 text-xs">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="text-brand-secondary">{item.status}:</span>
                  <span className="font-semibold text-brand-navy">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-xs text-brand-secondary">
            No colleges added yet. Add your first college to view distribution.
          </div>
        )}
      </div>

      {/* Most Viewed Colleges (real tracking only) */}
      <div className="rounded-xl border border-brand-border bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold text-brand-navy">
          Most Viewed Colleges
        </h3>
        <p className="text-xs text-brand-secondary mb-4">
          Based on recorded college page views
        </p>
        {mostViewedColleges.length > 0 ? (
          <div className="space-y-3">
            {mostViewedColleges.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-lg border border-brand-border px-3.5 py-2.5"
              >
                <span className="text-sm font-medium text-brand-navy truncate">
                  {c.name}
                </span>
                <span className="rounded-full bg-brand-light-blue px-2.5 py-0.5 text-xs font-semibold text-brand-blue">
                  {c.views_count} views
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-52 flex items-center justify-center text-center px-6 text-xs text-brand-secondary">
            No college view events recorded yet. Analytics will populate
            automatically once public website traffic is tracked.
          </div>
        )}
      </div>
    </div>
  );
}
