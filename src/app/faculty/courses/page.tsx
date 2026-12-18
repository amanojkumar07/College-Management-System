'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Users } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { FilterDropdown, SearchBar } from '@/components/common/SearchAndFilter';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/common/FeedbackStates';
import { facultyService } from '@/services/facultyService';
import type { Course, Student } from '@/types';

export default function FacultyCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [enrolledStudents, setEnrolledStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await facultyService.getAssignedCourses();
      setCourses(data);
    } catch {
      setError('Failed to load assigned courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const q = search.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
      const matchesSem =
        !semesterFilter || String(c.semester) === semesterFilter;
      return matchesSearch && matchesSem;
    });
  }, [courses, search, semesterFilter]);

  const handleViewCourse = async (course: Course) => {
    setSelectedCourse(course);
    setStudentsLoading(true);
    try {
      const st = await facultyService.getEnrolledStudentsForCourse(course.id);
      setEnrolledStudents(st);
    } finally {
      setStudentsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Courses"
        description="Courses assigned to you for the current academic term."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search assigned courses..."
          className="sm:w-72"
        />
        <FilterDropdown
          label="Semesters"
          value={semesterFilter}
          onChange={setSemesterFilter}
          options={[3, 4, 5].map((s) => ({
            label: `Semester ${s}`,
            value: String(s),
          }))}
          className="sm:w-44"
        />
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={loadCourses} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No assigned courses found"
          description="Try clearing your search or semester filter."
          icon={<BookOpen className="h-6 w-6" />}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((course) => (
            <div
              key={course.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    {course.code}
                  </span>
                  <StatusBadge label={course.status} />
                </div>
                <h2 className="mt-3 text-lg font-semibold text-slate-900">
                  {course.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {course.departmentName} • Semester {course.semester} •{' '}
                  {course.credits} Credits
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {course.description}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-end border-t border-slate-100 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Users className="h-4 w-4" />}
                  onClick={() => handleViewCourse(course)}
                >
                  View Details &amp; Students
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedCourse)}
        onClose={() => setSelectedCourse(null)}
        title={selectedCourse?.name || 'Course Details'}
        subtitle={
          selectedCourse
            ? `${selectedCourse.code} • Semester ${selectedCourse.semester} • ${selectedCourse.credits} Credits`
            : ''
        }
        size="lg"
        footer={
          <Button variant="outline" onClick={() => setSelectedCourse(null)}>
            Close
          </Button>
        }
      >
        {selectedCourse && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              {selectedCourse.description}
            </p>
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                Enrolled Students ({enrolledStudents.length})
              </h3>
              {studentsLoading ? (
                <LoadingSkeleton rows={3} />
              ) : enrolledStudents.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No students enrolled yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {enrolledStudents.map((st) => (
                    <div
                      key={st.id}
                      className="flex items-center justify-between px-4 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{st.name}</p>
                        <p className="text-xs text-slate-500">
                          {st.id} • {st.email}
                        </p>
                      </div>
                      <StatusBadge label={st.enrollmentStatus} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
