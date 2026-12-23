'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Clock, MapPin } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/common/FeedbackStates';
import { facultyService } from '@/services/facultyService';
import type { DayOfWeek, TimetableSession } from '@/types';

const DAYS: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export default function FacultyTimetablePage() {
  const [sessions, setSessions] = useState<TimetableSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'weekly' | 'daily'>('weekly');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');

  const loadTimetable = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await facultyService.getMyTimetable();
      setSessions(data);
    } catch {
      setError('Failed to load your timetable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTimetable();
  }, []);

  const filtered = useMemo(() => {
    return sessions
      .filter((s) => (viewMode === 'daily' ? s.day === selectedDay : true))
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [sessions, viewMode, selectedDay]);

  const renderCard = (s: TimetableSession, idx: number) => (
    <div
      key={s.id}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
          {s.courseName}
        </span>
        <StatusBadge
          label={idx === 0 ? 'Current Session' : 'Upcoming'}
          tone={idx === 0 ? 'success' : 'info'}
        />
      </div>
      <h3 className="mt-2.5 text-base font-semibold text-slate-900">
        {s.subject}
      </h3>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          {s.startTime} – {s.endTime}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          {s.classroom}
        </span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Timetable"
        description="Weekly and daily teaching schedule with classroom details."
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('weekly')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                  viewMode === 'weekly'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setViewMode('daily')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                  viewMode === 'daily'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600'
                }`}
              >
                Daily
              </button>
            </div>
            {viewMode === 'daily' && (
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value as DayOfWeek)}
                aria-label="Select Day"
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            )}
          </div>
        }
      />

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={loadTimetable} />
      ) : viewMode === 'daily' ? (
        filtered.length === 0 ? (
          <EmptyState
            title={`No classes on ${selectedDay}`}
            description="You have no scheduled sessions for this day."
            icon={<CalendarClock className="h-6 w-6" />}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((s, i) => renderCard(s, i))}
          </div>
        )
      ) : (
        <div className="space-y-6">
          {DAYS.map((day) => {
            const daySessions = filtered.filter((s) => s.day === day);
            return (
              <div key={day} className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
                    {day}
                  </h2>
                  <span className="text-xs text-slate-400">
                    {daySessions.length} session(s)
                  </span>
                </div>
                {daySessions.length === 0 ? (
                  <p className="text-xs italic text-slate-400">
                    No classes scheduled.
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {daySessions.map((s, i) => renderCard(s, i))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
