'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  Clock,
  MapPin,
  Megaphone,
  Users,
  Activity,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/FeedbackStates';
import { facultyService } from '@/services/facultyService';
import { MOCK_ACTIVITIES } from '@/data/mockData';
import type {
  Announcement,
  AttendanceRecord,
  Course,
  FacultyMember,
  TimetableSession,
} from '@/types';

export default function FacultyDashboardPage() {
  const [profile, setProfile] = useState<FacultyMember | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [timetable, setTimetable] = useState<TimetableSession[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const [prof, crs, tt, att, ann] = await Promise.all([
        facultyService.getProfile(),
        facultyService.getAssignedCourses(),
        facultyService.getMyTimetable(),
        facultyService.getAttendanceRecords(),
        facultyService.getAnnouncements(),
      ]);
      setProfile(prof);
      setCourses(crs);
      setTimetable(tt);
      setAttendance(att);
      setAnnouncements(ann);
    } catch {
      setError('Failed to load faculty dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <LoadingSkeleton rows={6} />;
  if (error || !profile) {
    return (
      <ErrorState
        message={error || 'Profile unavailable.'}
        onRetry={loadDashboard}
      />
    );
  }

  const todaysClasses = timetable.filter((t) => t.day === 'Monday');
  const upcomingClasses = timetable.slice(0, 3);
  const avgAttendance =
    attendance.length > 0
      ? Math.round(
          attendance.reduce((sum, a) => sum + a.percentage, 0) /
            attendance.length
        )
      : 0;

  const attendanceChartData = attendance.map((a) => ({
    course: a.courseName.split(' ').slice(0, 2).join(' '),
    percentage: a.percentage,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${profile.name}`}
        description={`${profile.designation} • ${profile.departmentName} (${profile.officeRoom})`}
        actions={
          <Link
            href="/faculty/attendance"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            Record Attendance
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Assigned Courses"
          value={courses.length}
          subtitle="Active this semester"
          icon={<BookOpen className="h-5 w-5" />}
          accentClass="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Total Students"
          value={5}
          subtitle="Across assigned courses"
          icon={<Users className="h-5 w-5" />}
          accentClass="bg-sky-50 text-sky-600"
        />
        <StatCard
          title="Today's Classes"
          value={todaysClasses.length}
          subtitle="Scheduled sessions today"
          icon={<CalendarClock className="h-5 w-5" />}
          accentClass="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Attendance Summary"
          value={`${avgAttendance}%`}
          subtitle={`${attendance.length} recorded sessions`}
          icon={<ClipboardCheck className="h-5 w-5" />}
          accentClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Upcoming Classes
            </h2>
            <Link
              href="/faculty/timetable"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Full timetable
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingClasses.map((cls, idx) => (
              <div
                key={cls.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-indigo-600">
                      {cls.day}
                    </span>
                    <StatusBadge
                      label={idx === 0 ? 'Current' : 'Upcoming'}
                      tone={idx === 0 ? 'success' : 'info'}
                    />
                  </div>
                  <p className="mt-1 font-medium text-slate-900">
                    {cls.subject}
                  </p>
                  <p className="text-xs text-slate-500">{cls.courseName}</p>
                </div>
                <div className="text-right text-xs text-slate-600">
                  <p className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {cls.startTime} – {cls.endTime}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {cls.classroom}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Course Attendance Summary (%)
            </h2>
            <p className="text-xs text-slate-500">
              Average attendance across your recent sessions
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="course" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" domain={[0, 100]} />
                <Tooltip />
                <Bar
                  dataKey="percentage"
                  name="Attendance %"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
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
                Announcements
              </h2>
            </div>
            <Link
              href="/faculty/announcements"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {announcements.slice(0, 3).map((ann) => (
              <div key={ann.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">
                    {ann.title}
                  </p>
                  <StatusBadge label={ann.priority} />
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                  {ann.content}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {ann.category} • {ann.date}
                </p>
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
            {MOCK_ACTIVITIES.slice(2).map((act) => (
              <div key={act.id} className="flex items-start gap-3">
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <div>
                  <p className="text-sm text-slate-800">{act.action}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {act.module} • {act.timestamp}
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
