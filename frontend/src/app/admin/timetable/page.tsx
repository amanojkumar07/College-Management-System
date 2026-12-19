'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { FilterDropdown } from '@/components/common/SearchAndFilter';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormInput, FormSelect } from '@/components/common/FormControls';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/common/FeedbackStates';
import { adminService } from '@/services/adminService';
import { hasTimeOverlap, isValidTimeRange } from '@/lib/validation';
import type {
  Course,
  DayOfWeek,
  Department,
  FacultyMember,
  TimetableSession,
} from '@/types';

const DAYS: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export default function AdminTimetablePage() {
  const [sessions, setSessions] = useState<TimetableSession[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'weekly' | 'daily'>('weekly');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [deptFilter, setDeptFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<TimetableSession | null>(
    null
  );
  const [deletingSession, setDeletingSession] =
    useState<TimetableSession | null>(null);

  const [formData, setFormData] = useState({
    departmentId: '',
    courseId: '',
    subject: '',
    facultyId: '',
    classroom: '',
    day: 'Monday' as DayOfWeek,
    startTime: '09:00',
    endTime: '10:30',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [tt, depts, crs, fac] = await Promise.all([
        adminService.getTimetable(),
        adminService.getDepartments(),
        adminService.getCourses(),
        adminService.getFaculty(),
      ]);
      setSessions(tt);
      setDepartments(depts);
      setCourses(crs);
      setFaculty(fac);
    } catch {
      setError('Failed to load timetable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const conflictIds = useMemo(() => {
    const ids = new Set<string>();
    for (let i = 0; i < sessions.length; i++) {
      for (let j = i + 1; j < sessions.length; j++) {
        const a = sessions[i];
        const b = sessions[j];
        if (
          a.day === b.day &&
          hasTimeOverlap(a.startTime, a.endTime, b.startTime, b.endTime) &&
          (a.classroom.toLowerCase() === b.classroom.toLowerCase() ||
            a.facultyId === b.facultyId)
        ) {
          ids.add(a.id);
          ids.add(b.id);
        }
      }
    }
    return ids;
  }, [sessions]);

  const filtered = useMemo(() => {
    return sessions
      .filter((s) => {
        if (deptFilter && s.departmentId !== deptFilter) return false;
        if (courseFilter && s.courseId !== courseFilter) return false;
        if (facultyFilter && s.facultyId !== facultyFilter) return false;
        if (viewMode === 'daily' && s.day !== selectedDay) return false;
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [sessions, deptFilter, courseFilter, facultyFilter, viewMode, selectedDay]);

  const openAdd = () => {
    setEditingSession(null);
    setFormData({
      departmentId: departments[0]?.id || '',
      courseId: courses[0]?.id || '',
      subject: '',
      facultyId: faculty[0]?.id || '',
      classroom: '',
      day: viewMode === 'daily' ? selectedDay : 'Monday',
      startTime: '09:00',
      endTime: '10:30',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (session: TimetableSession) => {
    setEditingSession(session);
    setFormData({
      departmentId: session.departmentId,
      courseId: session.courseId,
      subject: session.subject,
      facultyId: session.facultyId,
      classroom: session.classroom,
      day: session.day,
      startTime: session.startTime,
      endTime: session.endTime,
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.departmentId) errors.departmentId = 'Department is required.';
    if (!formData.courseId) errors.courseId = 'Course is required.';
    if (!formData.subject.trim()) errors.subject = 'Subject topic is required.';
    if (!formData.facultyId) errors.facultyId = 'Faculty is required.';
    if (!formData.classroom.trim()) errors.classroom = 'Classroom is required.';
    if (!isValidTimeRange(formData.startTime, formData.endTime)) {
      errors.endTime = 'End time must be after start time.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const dept = departments.find((d) => d.id === formData.departmentId);
      const crs = courses.find((c) => c.id === formData.courseId);
      const fac = faculty.find((f) => f.id === formData.facultyId);
      const payload = {
        departmentId: formData.departmentId,
        departmentName: dept?.name || '',
        courseId: formData.courseId,
        courseName: crs?.name || '',
        subject: formData.subject.trim(),
        facultyId: formData.facultyId,
        facultyName: fac?.name || '',
        classroom: formData.classroom.trim(),
        day: formData.day,
        startTime: formData.startTime,
        endTime: formData.endTime,
      };
      if (editingSession) {
        const updated = await adminService.updateTimetableSession(
          editingSession.id,
          payload
        );
        setSessions((prev) =>
          prev.map((s) =>
            s.id === editingSession.id ? { ...s, ...updated } : s
          )
        );
      } else {
        const created = await adminService.createTimetableSession(payload);
        setSessions((prev) => [...prev, created]);
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingSession) return;
    setSaving(true);
    try {
      await adminService.deleteTimetableSession(deletingSession.id);
      setSessions((prev) => prev.filter((s) => s.id !== deletingSession.id));
      setDeletingSession(null);
    } finally {
      setSaving(false);
    }
  };

  const renderSessionCard = (s: TimetableSession) => {
    const hasConflict = conflictIds.has(s.id);
    return (
      <div
        key={s.id}
        className={`rounded-xl border p-4 transition-colors ${
          hasConflict
            ? 'border-rose-300 bg-rose-50/60'
            : 'border-slate-200 bg-white hover:border-indigo-200'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                {s.courseName}
              </span>
              {hasConflict && (
                <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                  <AlertTriangle className="h-3 w-3" />
                  Conflict Detected
                </span>
              )}
            </div>
            <h3 className="mt-2 font-semibold text-slate-900">{s.subject}</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {s.facultyName} • {s.departmentName}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => openEdit(s)}
              aria-label={`Edit ${s.subject}`}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeletingSession(s)}
              aria-label={`Delete ${s.subject}`}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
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
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable Management"
        description="Schedule classes, switch between weekly and daily views, and detect room or faculty conflicts."
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('weekly')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === 'weekly'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setViewMode('daily')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === 'daily'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Daily
              </button>
            </div>
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openAdd}>
              Add Session
            </Button>
          </div>
        }
      />

      {conflictIds.size > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
          <p>
            <strong>Schedule Conflict Warning:</strong> Overlapping classroom or
            faculty assignments detected. Highlighted sessions require adjustment.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <FilterDropdown
          label="Departments"
          value={deptFilter}
          onChange={setDeptFilter}
          options={departments.map((d) => ({ label: d.code, value: d.id }))}
        />
        <FilterDropdown
          label="Courses"
          value={courseFilter}
          onChange={setCourseFilter}
          options={courses.map((c) => ({ label: c.code, value: c.id }))}
        />
        <FilterDropdown
          label="Faculty"
          value={facultyFilter}
          onChange={setFacultyFilter}
          options={faculty.map((f) => ({ label: f.name, value: f.id }))}
        />
        {viewMode === 'daily' && (
          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value as DayOfWeek)}
            aria-label="Select Day"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {DAYS.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : viewMode === 'daily' ? (
        filtered.length === 0 ? (
          <EmptyState
            title={`No sessions on ${selectedDay}`}
            description="Add a new timetable session or adjust your filters."
            icon={<CalendarDays className="h-6 w-6" />}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map(renderSessionCard)}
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
                    {daySessions.map(renderSessionCard)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingSession ? 'Edit Timetable Session' : 'Add Timetable Session'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="tt-form" isLoading={saving}>
              {editingSession ? 'Save Changes' : 'Add Session'}
            </Button>
          </>
        }
      >
        <form id="tt-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              id="tt-dept"
              label="Department"
              required
              value={formData.departmentId}
              onChange={(e) =>
                setFormData({ ...formData, departmentId: e.target.value })
              }
              error={formErrors.departmentId}
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </FormSelect>
            <FormSelect
              id="tt-course"
              label="Course"
              required
              value={formData.courseId}
              onChange={(e) =>
                setFormData({ ...formData, courseId: e.target.value })
              }
              error={formErrors.courseId}
            >
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </FormSelect>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="tt-subject"
              label="Subject / Topic"
              required
              value={formData.subject}
              onChange={(e) =>
                setFormData({ ...formData, subject: e.target.value })
              }
              error={formErrors.subject}
              placeholder="e.g., Graph Algorithms"
            />
            <FormSelect
              id="tt-faculty"
              label="Faculty"
              required
              value={formData.facultyId}
              onChange={(e) =>
                setFormData({ ...formData, facultyId: e.target.value })
              }
              error={formErrors.facultyId}
            >
              <option value="">Select faculty</option>
              {faculty.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </FormSelect>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <FormSelect
              id="tt-day"
              label="Day"
              value={formData.day}
              onChange={(e) =>
                setFormData({ ...formData, day: e.target.value as DayOfWeek })
              }
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </FormSelect>
            <FormInput
              id="tt-room"
              label="Classroom"
              required
              value={formData.classroom}
              onChange={(e) =>
                setFormData({ ...formData, classroom: e.target.value })
              }
              error={formErrors.classroom}
              placeholder="Room A-204"
            />
            <FormInput
              id="tt-start"
              label="Start Time"
              type="time"
              required
              value={formData.startTime}
              onChange={(e) =>
                setFormData({ ...formData, startTime: e.target.value })
              }
            />
            <FormInput
              id="tt-end"
              label="End Time"
              type="time"
              required
              value={formData.endTime}
              onChange={(e) =>
                setFormData({ ...formData, endTime: e.target.value })
              }
              error={formErrors.endTime}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingSession)}
        onClose={() => setDeletingSession(null)}
        onConfirm={handleDelete}
        title="Delete Timetable Session"
        message={`Remove "${deletingSession?.subject}" (${deletingSession?.day} ${deletingSession?.startTime})?`}
        confirmLabel="Delete"
        isLoading={saving}
      />
    </div>
  );
}
