'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Save, Send } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormSelect } from '@/components/common/FormControls';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/common/FeedbackStates';
import { facultyService } from '@/services/facultyService';
import { calculateGrade } from '@/lib/validation';
import type { Course, StudentGrade } from '@/types';

export default function FacultyGradesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [grades, setGrades] = useState<StudentGrade[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [crs, grd] = await Promise.all([
        facultyService.getAssignedCourses(),
        facultyService.getGrades(),
      ]);
      setCourses(crs);
      setGrades(grd);
      if (crs.length > 0) {
        setSelectedCourseId(crs[0].id);
        setSelectedSemester(String(crs[0].semester));
      }
    } catch {
      setError('Failed to load marks & grades.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredGrades = useMemo(() => {
    return grades.filter((g) => {
      const matchCourse = !selectedCourseId || g.courseId === selectedCourseId;
      const matchSem =
        !selectedSemester || String(g.semester) === selectedSemester;
      return matchCourse && matchSem;
    });
  }, [grades, selectedCourseId, selectedSemester]);

  const updateMarks = (
    id: string,
    field: 'internalMarks' | 'externalMarks',
    rawValue: string
  ) => {
    const val = rawValue === '' ? 0 : Number(rawValue);
    const maxAllowed = field === 'internalMarks' ? 40 : 60;

    if (Number.isNaN(val) || val < 0 || val > maxAllowed) {
      setValidationErrors((prev) => ({
        ...prev,
        [id]: `${
          field === 'internalMarks' ? 'Internal' : 'External'
        } marks must be between 0 and ${maxAllowed}.`,
      }));
      return;
    }

    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    setGrades((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const internal = field === 'internalMarks' ? val : g.internalMarks;
        const external = field === 'externalMarks' ? val : g.externalMarks;
        const total = internal + external;
        const { grade, resultStatus } = calculateGrade(total);
        return {
          ...g,
          internalMarks: internal,
          externalMarks: external,
          totalMarks: total,
          grade,
          resultStatus,
        };
      })
    );
  };

  const handleSaveDraft = async () => {
    if (Object.keys(validationErrors).length > 0) return;
    setSaving(true);
    try {
      const updated = await facultyService.saveGradesDraft(filteredGrades);
      const map = new Map(updated.map((u) => [u.id, u]));
      setGrades((prev) => prev.map((g) => map.get(g.id) || g));
      setBannerMsg('Marks saved as Draft (not visible to students).');
      setTimeout(() => setBannerMsg(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (Object.keys(validationErrors).length > 0) return;
    setSaving(true);
    try {
      const updated = await facultyService.publishGrades(filteredGrades);
      const map = new Map(updated.map((u) => [u.id, u]));
      setGrades((prev) => prev.map((g) => map.get(g.id) || g));
      setPublishConfirmOpen(false);
      setBannerMsg('Grades published successfully.');
      setTimeout(() => setBannerMsg(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={6} />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  const passCount = filteredGrades.filter(
    (g) => g.resultStatus === 'Pass'
  ).length;
  const avgMarks =
    filteredGrades.length > 0
      ? Math.round(
          filteredGrades.reduce((s, g) => s + g.totalMarks, 0) /
            filteredGrades.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marks & Grades"
        description="Enter internal and external marks, save drafts, and publish finalized grades."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              leftIcon={<Save className="h-4 w-4" />}
              onClick={handleSaveDraft}
              isLoading={saving}
              disabled={
                filteredGrades.length === 0 ||
                Object.keys(validationErrors).length > 0
              }
            >
              Save as Draft
            </Button>
            <Button
              leftIcon={<Send className="h-4 w-4" />}
              onClick={() => setPublishConfirmOpen(true)}
              disabled={
                filteredGrades.length === 0 ||
                Object.keys(validationErrors).length > 0
              }
            >
              Publish Grades
            </Button>
          </div>
        }
      />

      {bannerMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{bannerMsg}</span>
        </div>
      )}

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs md:grid-cols-3">
        <FormSelect
          id="grd-course"
          label="Assigned Course"
          value={selectedCourseId}
          onChange={(e) => {
            const nextId = e.target.value;
            setSelectedCourseId(nextId);
            const crs = courses.find((c) => c.id === nextId);
            if (crs) setSelectedSemester(String(crs.semester));
          }}
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} - {c.name}
            </option>
          ))}
        </FormSelect>

        <FormSelect
          id="grd-sem"
          label="Semester"
          value={selectedSemester}
          onChange={(e) => setSelectedSemester(e.target.value)}
        >
          {[3, 4, 5].map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </FormSelect>

        <div className="flex items-end justify-between rounded-lg bg-slate-50 px-4 py-2.5 text-sm">
          <div>
            <p className="text-xs text-slate-500">Class Average</p>
            <p className="font-bold text-slate-900">{avgMarks} / 100</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Pass Rate</p>
            <p className="font-bold text-emerald-600">
              {filteredGrades.length > 0
                ? `${Math.round((passCount / filteredGrades.length) * 100)}%`
                : '—'}
            </p>
          </div>
        </div>
      </div>

      {filteredGrades.length === 0 ? (
        <EmptyState
          title="No grade records for this selection"
          description="Select another assigned course or semester."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Internal (0–40)</th>
                  <th className="px-4 py-3.5">External (0–60)</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Grade</th>
                  <th className="px-4 py-3.5">Result</th>
                  <th className="px-4 py-3.5">Publish Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGrades.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900">
                        {g.studentName}
                      </p>
                      <p className="text-xs text-slate-500">{g.studentId}</p>
                      {validationErrors[g.id] && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {validationErrors[g.id]}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        min={0}
                        max={40}
                        aria-label={`Internal marks for ${g.studentName}`}
                        value={g.internalMarks}
                        onChange={(e) =>
                          updateMarks(g.id, 'internalMarks', e.target.value)
                        }
                        className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        min={0}
                        max={60}
                        aria-label={`External marks for ${g.studentName}`}
                        value={g.externalMarks}
                        onChange={(e) =>
                          updateMarks(g.id, 'externalMarks', e.target.value)
                        }
                        className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {g.totalMarks}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-indigo-600">
                      {g.grade}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge label={g.resultStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge label={g.publishStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={publishConfirmOpen}
        onClose={() => setPublishConfirmOpen(false)}
        onConfirm={handlePublish}
        title="Publish Grades"
        message="Once published, these grades will become visible to students. Are you sure you want to publish?"
        confirmLabel="Publish Grades"
        variant="primary"
        isLoading={saving}
      />
    </div>
  );
}
