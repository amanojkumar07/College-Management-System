'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  Building2,
  BookOpen,
  ClipboardCheck,
  CalendarDays,
  GraduationCap,
  Megaphone,
  Activity,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  ACADEMIC_PERFORMANCE_DATA,
  ATTENDANCE_OVERVIEW_DATA,
  ENROLLMENT_TREND_DATA,
  MOCK_ACTIVITIES,
  MOCK_ANNOUNCEMENTS,
  MOCK_COURSES,
  MOCK_DEPARTMENTS,
  MOCK_FACULTY,
  MOCK_STUDENTS,
  MOCK_TIMETABLE,
} from '@/data/mockData';

const DEPT_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#64748b'];

export default function AdminDashboardPage() {
  const activeEnrollments = MOCK_STUDENTS.filter(
    (s) => s.enrollmentStatus === 'Active'
  ).length;
  const todaysClasses = MOCK_TIMETABLE.filter((t) => t.day === 'Monday').length;
  const deptDistribution = MOCK_DEPARTMENTS.map((d) => ({
    name: d.code,
    students: d.studentCount || 0,
  }));
  const recentAnnouncements = MOCK_ANNOUNCEMENTS.slice(0, 3);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="Institution-wide overview of enrollments, departments, attendance, and academic performance."
        actions={
          <Link
            href="/admin/enrollment"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            + New Enrollment
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={1330}
          trend={{ value: '+4.2%', positive: true }}
          subtitle="vs last semester"
          icon={<Users className="h-5 w-5" />}
          accentClass="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Total Faculty"
          value={MOCK_FACULTY.length * 12}
          subtitle={`${MOCK_FACULTY.filter((f) => f.status === 'Active').length} active sample profiles`}
          icon={<UserCheck className="h-5 w-5" />}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Total Departments"
          value={MOCK_DEPARTMENTS.length}
          subtitle={`${MOCK_DEPARTMENTS.filter((d) => d.status === 'Active').length} active departments`}
          icon={<Building2 className="h-5 w-5" />}
          accentClass="bg-sky-50 text-sky-600"
        />
        <StatCard
          title="Total Courses"
          value={MOCK_COURSES.length}
          subtitle="Across 5 semesters"
          icon={<BookOpen className="h-5 w-5" />}
          accentClass="bg-amber-50 text-amber-600"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Active Enrollments"
          value={activeEnrollments}
          subtitle={`Out of ${MOCK_STUDENTS.length} registered records`}
          icon={<GraduationCap className="h-5 w-5" />}
          accentClass="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Today's Classes"
          value={todaysClasses}
          subtitle="Scheduled across all blocks"
          icon={<CalendarDays className="h-5 w-5" />}
          accentClass="bg-sky-50 text-sky-600"
        />
        <StatCard
          title="Attendance Overview"
          value="89.4%"
          trend={{ value: '+1.8%', positive: true }}
          subtitle="Weekly institutional average"
          icon={<ClipboardCheck className="h-5 w-5" />}
          accentClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Student Enrollment Statistics
            </h2>
            <p className="text-xs text-slate-500">
              Monthly enrollment growth vs target capacity
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ENROLLMENT_TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" domain={[1000, 1400]} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="students"
                  name="Enrolled Students"
                  stroke="#4f46e5"
                  fill="#e0e7ff"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="target"
                  name="Target"
                  stroke="#94a3b8"
                  fill="transparent"
                  strokeDasharray="4 4"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Department-wise Student Distribution
            </h2>
            <p className="text-xs text-slate-500">
              Active headcount across academic departments
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deptDistribution}
                  dataKey="students"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={88}
                  paddingAngle={3}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {deptDistribution.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={DEPT_COLORS[index % DEPT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Weekly Attendance Overview (%)
            </h2>
            <p className="text-xs text-slate-500">
              Present vs absent percentage by day
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ATTENDANCE_OVERVIEW_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip />
                <Legend />
                <Bar dataKey="present" name="Present %" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" name="Absent %" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Academic Performance Overview
            </h2>
            <p className="text-xs text-slate-500">
              Grade distribution across recent evaluations
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ACADEMIC_PERFORMANCE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="grade" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip />
                <Bar dataKey="count" name="Students" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Recent Announcements
              </h2>
            </div>
            <Link
              href="/admin/announcements"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentAnnouncements.map((item) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-slate-900">
                    {item.title}
                  </p>
                  <StatusBadge label={item.priority} />
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                  {item.content}
                </p>
                <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                  <span>{item.category}</span>
                  <span>•</span>
                  <span>{item.date}</span>
                  <span>•</span>
                  <StatusBadge label={item.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Recent Activities
            </h2>
          </div>
          <div className="space-y-4">
            {MOCK_ACTIVITIES.map((act) => (
              <div key={act.id} className="flex items-start gap-3">
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-800">{act.action}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {act.module} • {act.actor} • {act.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
