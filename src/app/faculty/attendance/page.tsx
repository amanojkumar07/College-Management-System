'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  History,
  UserCheck,
  UserX,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { StatCard } from '@/components/common/StatCard';
import { SearchBar } from '@/components/common/SearchAndFilter';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormSelect } from '@/components/common/FormControls';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/common/FeedbackStates';
import { facultyService } from '@/services/facultyService';
import type {
  AttendanceRecord,
  AttendanceStatus,
  Course,
  Student,
  TimetableSession,
} from '@/types';

export default function FacultyAttendancePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [sessions, setSessions] = useState<TimetableSession[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [attendanceMap, setAttendanceMap] = useState<
    Record<string, AttendanceStatus>
  >({});
  const [studentSearch, setStudentSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadInitial = async () => {
    try {
      setLoading(true);
      setError(null);
      const [crs, tt, recs] = await Promise.all([
        facultyService.getAssignedCourses(),
        facultyService.getMyTimetable(),
        facultyService.getAttendanceRecords(),
      ]);
      setCourses(crs);
      setSessions(tt);
      setRecords(recs);
      if (crs.length > 0) {
        setSelectedCourseId(crs[0].id);
        const firstSession = tt.find((s) => s.courseId === crs[0].id);
        setSelectedSessionId(firstSession?.id || '');
      }
    } catch {
      setError('Failed to load attendance workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const courseSessions = useMemo(
    () => sessions.filter((s) => s.courseId === selectedCourseId),
    [sessions, selectedCourseId]
  );

  useEffect(() => {
    if (!selectedCourseId) return;
    const loadStudents = async () => {
      setStudentsLoading(true);
      try {
        const st = await facultyService.getEnrolledStudentsForCourse(
          selectedCourseId
        );
        setStudents(st);
        const initialMap: Record<string, AttendanceStatus> = {};
        st.forEach((s) => {
          initialMap[s.id] = 'Present';
        });
        setAttendanceMap(initialMap);
      } finally {
        setStudentsLoading(false);
      }
    };
    loadStudents();
  }, [selectedCourseId]);

  const selectedSession = courseSessions.find(
    (s) => s.id === selectedSessionId
  );

  const sessionAlreadyRecorded = useMemo(() => {
    if (!selectedSessionId) return false;
    return records.some((r) => r.sessionId === selectedSessionId);
  }, [records, selectedSessionId]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const totalStudents = students.length;
  const presentCount = Object.values(attendanceMap).filter(
    (v) => v === 'Present'
  ).length;
  const absentCount = totalStudents - presentCount;
  const percentage =
    totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

  const markAll = (status: AttendanceStatus) => {
    const next: Record<string, AttendanceStatus> = {};
    students.forEach((s) => {
      next[s.id] = status;
    });
    setAttendanceMap(next);
  };

  const handleConfirmSubmit = async () => {
    if (!selectedCourseId || !selectedSession || sessionAlreadyRecorded) return;
    setSubmitting(true);
    setError(null);
    try {
      const course = courses.find((c) => c.id === selectedCourseId);
      const created = await facultyService.submitAttendance({
        courseId: selectedCourseId,
        courseName: course?.name || '',
        subject: selectedSession.subject,
        sessionId: selectedSession.id,
        sessionLabel: `${selectedSession.day} ${selectedSession.startTime} - ${selectedSession.endTime} (${selectedSession.classroom})`,
        date: new Date().toISOString().slice(0, 10),
        records: students.map((s) => ({
          studentId: s.id,
          studentName: s.name,
          status: attendanceMap[s.id] || 'Present',
        })),
        totalStudents,
        presentCount,
        absentCount,
        percentage,
        submittedBy: 'Dr. Ananya Sharma',
      });
      setRecords((prev) => [created, ...prev]);
      setConfirmOpen(false);
      setSuccessMsg(
        `Attendance submitted for ${selectedSession.subject} (${percentage}% present).`
      );
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch {
      setError('Failed to submit attendance. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={6} />;
  if (error && courses.length === 0) {
    return <ErrorState message={error} onRetry={loadInitial} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        description="Mark session-wise student attendance for your assigned courses."
      />

      {successMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs md:grid-cols-2">
        <FormSelect
          id="att-course"
          label="Assigned Course"
          value={selectedCourseId}
          onChange={(e) => {
            const nextCourseId = e.target.value;
            setSelectedCourseId(nextCourseId);
            const first = sessions.find((s) => s.courseId === nextCourseId);
            setSelectedSessionId(first?.id || '');
          }}
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} - {c.name}
            </option>
          ))}
        </FormSelect>

        <FormSelect
          id="att-session"
          label="Scheduled Session"
          value={selectedSessionId}
          onChange={(e) => setSelectedSessionId(e.target.value)}
        >
          {courseSessions.length === 0 ? (
            <option value="">No scheduled sessions</option>
          ) : (
            courseSessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.day} {s.startTime}–{s.endTime} • {s.subject} ({s.classroom})
              </option>
            ))
          )}
        </FormSelect>
      </div>

      {sessionAlreadyRecorded && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <span>
            Attendance for this scheduled session has already been recorded.
            Duplicate submissions beyond scheduled sessions are disabled.
          </span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={totalStudents}
          icon={<ClipboardCheck className="h-5 w-5" />}
        />
        <StatCard
          title="Present"
          value={presentCount}
          icon={<UserCheck className="h-5 w-5" />}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Absent"
          value={absentCount}
          icon={<UserX className="h-5 w-5" />}
          accentClass="bg-rose-50 text-rose-600"
        />
        <StatCard
          title="Attendance %"
          value={`${percentage}%`}
          icon={<ClipboardCheck className="h-5 w-5" />}
          accentClass="bg-sky-50 text-sky-600"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={studentSearch}
            onChange={setStudentSearch}
            placeholder="Search student by name or ID..."
            className="sm:w-72"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAll('Present')}
              disabled={sessionAlreadyRecorded || students.length === 0}
            >
              Mark All Present
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAll('Absent')}
              disabled={sessionAlreadyRecorded || students.length === 0}
            >
              Mark All Absent
            </Button>
            <Button
              size="sm"
              disabled={
                sessionAlreadyRecorded ||
                !selectedSessionId ||
                students.length === 0
              }
              onClick={() => setConfirmOpen(true)}
            >
              Submit Attendance
            </Button>
          </div>
        </div>

        {studentsLoading ? (
          <LoadingSkeleton rows={4} />
        ) : filteredStudents.length === 0 ? (
          <EmptyState
            title="No students found"
            description="No enrolled students match your search for this course."
          />
        ) : (
          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {filteredStudents.map((st) => {
              const status = attendanceMap[st.id] || 'Present';
              return (
                <div
                  key={st.id}
                  className="flex flex-col justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium text-slate-900">{st.name}</p>
                    <p className="text-xs text-slate-500">
                      {st.id} • Semester {st.semester}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={sessionAlreadyRecorded}
                      onClick={() =>
                        setAttendanceMap((prev) => ({
                          ...prev,
                          [st.id]: 'Present',
                        }))
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        status === 'Present'
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Present
                    </button>
                    <button
                      type="button"
                      disabled={sessionAlreadyRecorded}
                      onClick={() =>
                        setAttendanceMap((prev) => ({
                          ...prev,
                          [st.id]: 'Absent',
                        }))
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        status === 'Absent'
                          ? 'bg-rose-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2">
          <History className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Previous Attendance Records
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {records.map((rec) => (
            <div
              key={rec.id}
              className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {rec.courseName} — {rec.subject}
                </p>
                <p className="text-xs text-slate-500">
                  {rec.date} • {rec.sessionLabel}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-600">
                  {rec.presentCount}/{rec.totalStudents} Present
                </span>
                <StatusBadge
                  label={`${rec.percentage}%`}
                  tone={rec.percentage >= 75 ? 'success' : 'warning'}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSubmit}
        title="Confirm Attendance Submission"
        message={`Submit attendance for "${selectedSession?.subject}"? (${presentCount} Present, ${absentCount} Absent — ${percentage}%)`}
        confirmLabel="Submit Attendance"
        variant="primary"
        isLoading={submitting}
      />
    </div>
  );
}
