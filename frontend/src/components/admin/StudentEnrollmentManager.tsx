'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { DataTable, type Column } from '@/components/common/DataTable';
import { FilterDropdown, SearchBar } from '@/components/common/SearchAndFilter';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { FormInput, FormSelect } from '@/components/common/FormControls';
import { ErrorState, LoadingSkeleton } from '@/components/common/FeedbackStates';
import { adminService } from '@/services/adminService';
import { isValidEmail, isValidPhone } from '@/lib/validation';
import type { Course, Department, EnrollmentStatus, Student } from '@/types';

const PAGE_SIZE = 6;

interface StudentEnrollmentManagerProps {
  mode: 'students' | 'enrollment';
}

export function StudentEnrollmentManager({
  mode,
}: StudentEnrollmentManagerProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    departmentId: '',
    courseId: '',
    semester: '1',
    admissionDate: new Date().toISOString().slice(0, 10),
    enrollmentStatus: 'Active' as EnrollmentStatus,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [st, depts, crs] = await Promise.all([
        adminService.getStudents(),
        adminService.getDepartments(),
        adminService.getCourses(),
      ]);
      setStudents(st);
      setDepartments(depts);
      setCourses(crs);
    } catch {
      setError('Failed to fetch student records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = search.toLowerCase();
      const matchesSearch =
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);
      const matchesDept = !deptFilter || s.departmentId === deptFilter;
      const matchesCourse = !courseFilter || s.courseId === courseFilter;
      const matchesSem =
        !semesterFilter || String(s.semester) === semesterFilter;
      return matchesSearch && matchesDept && matchesCourse && matchesSem;
    });
  }, [students, search, deptFilter, courseFilter, semesterFilter]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const availableCoursesForDept = useMemo(() => {
    if (!formData.departmentId) return courses;
    return courses.filter((c) => c.departmentId === formData.departmentId);
  }, [courses, formData.departmentId]);

  const openAdd = () => {
    const defaultDept = departments[0]?.id || '';
    const defaultCourse =
      courses.find((c) => c.departmentId === defaultDept)?.id ||
      courses[0]?.id ||
      '';
    setEditingStudent(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      departmentId: defaultDept,
      courseId: defaultCourse,
      semester: '1',
      admissionDate: new Date().toISOString().slice(0, 10),
      enrollmentStatus: 'Active',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      email: student.email,
      phone: student.phone,
      departmentId: student.departmentId,
      courseId: student.courseId,
      semester: String(student.semester),
      admissionDate: student.admissionDate,
      enrollmentStatus: student.enrollmentStatus,
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Student name is required.';
    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!isValidEmail(formData.email)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (!isValidPhone(formData.phone)) {
      errors.phone = 'Enter a valid 10-13 digit phone number.';
    }
    if (!formData.departmentId) errors.departmentId = 'Department is required.';
    if (!formData.courseId) errors.courseId = 'Course is required.';
    if (!formData.admissionDate)
      errors.admissionDate = 'Admission date is required.';

    const duplicateEmail = students.some(
      (s) =>
        s.email.toLowerCase() === formData.email.trim().toLowerCase() &&
        s.id !== editingStudent?.id
    );
    if (duplicateEmail) {
      errors.email = 'A student with this email is already enrolled.';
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
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        departmentId: formData.departmentId,
        departmentName: dept?.name || '',
        courseId: formData.courseId,
        courseName: crs?.name || '',
        semester: Number(formData.semester),
        admissionDate: formData.admissionDate,
        enrollmentStatus: formData.enrollmentStatus,
      };
      if (editingStudent) {
        const updated = await adminService.updateStudent(
          editingStudent.id,
          payload
        );
        setStudents((prev) =>
          prev.map((s) =>
            s.id === editingStudent.id ? { ...s, ...updated } : s
          )
        );
      } else {
        const created = await adminService.createStudent(payload);
        setStudents((prev) => [created, ...prev]);
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<Student>[] = [
    {
      key: 'id',
      header: 'Student ID',
      render: (s) => (
        <span className="font-mono text-xs font-semibold text-indigo-600">
          {s.id}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Student Name',
      render: (s) => (
        <div>
          <p className="font-medium text-slate-900">{s.name}</p>
          <p className="text-xs text-slate-500">{s.email}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department & Course',
      render: (s) => (
        <div>
          <p className="text-slate-900">{s.courseName}</p>
          <p className="text-xs text-slate-500">{s.departmentName}</p>
        </div>
      ),
    },
    {
      key: 'semester',
      header: 'Semester',
      render: (s) => `Sem ${s.semester}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <StatusBadge label={s.enrollmentStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (s) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setViewingStudent(s)}
            aria-label={`View ${s.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(s)}
            aria-label={`Edit ${s.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          mode === 'enrollment' ? 'Student Enrollment' : 'Student Directory'
        }
        description={
          mode === 'enrollment'
            ? 'Register new student enrollments, assign courses, and manage admission status.'
            : 'Browse enrolled students, inspect profiles, and update academic details.'
        }
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openAdd}>
            Enroll Student
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setCurrentPage(1);
          }}
          placeholder="Search student ID, name, email..."
        />
        <FilterDropdown
          label="Departments"
          value={deptFilter}
          onChange={(v) => {
            setDeptFilter(v);
            setCurrentPage(1);
          }}
          options={departments.map((d) => ({ label: d.code, value: d.id }))}
        />
        <FilterDropdown
          label="Courses"
          value={courseFilter}
          onChange={(v) => {
            setCourseFilter(v);
            setCurrentPage(1);
          }}
          options={courses.map((c) => ({ label: c.code, value: c.id }))}
        />
        <FilterDropdown
          label="Semesters"
          value={semesterFilter}
          onChange={(v) => {
            setSemesterFilter(v);
            setCurrentPage(1);
          }}
          options={[1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({
            label: `Semester ${s}`,
            value: String(s),
          }))}
        />
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <DataTable
          data={paginated}
          columns={columns}
          keyExtractor={(s) => s.id}
          pagination={{
            currentPage,
            totalItems: filtered.length,
            pageSize: PAGE_SIZE,
            onPageChange: setCurrentPage,
          }}
        />
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editingStudent
            ? 'Edit Student Enrollment'
            : 'New Student Registration'
        }
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="student-form" isLoading={saving}>
              {editingStudent ? 'Save Changes' : 'Register Student'}
            </Button>
          </>
        }
      >
        <form id="student-form" onSubmit={handleSave} className="space-y-4">
          <FormInput
            id="stu-name"
            label="Full Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder="e.g., Aarav Patel"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="stu-email"
              label="Email Address"
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              error={formErrors.email}
              placeholder="name@student.college.edu"
            />
            <FormInput
              id="stu-phone"
              label="Phone Number"
              required
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              error={formErrors.phone}
              placeholder="+91 98765 43210"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              id="stu-dept"
              label="Department"
              required
              value={formData.departmentId}
              onChange={(e) => {
                const nextDept = e.target.value;
                const firstCourse =
                  courses.find((c) => c.departmentId === nextDept)?.id || '';
                setFormData({
                  ...formData,
                  departmentId: nextDept,
                  courseId: firstCourse,
                });
              }}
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
              id="stu-course"
              label="Course"
              required
              value={formData.courseId}
              onChange={(e) =>
                setFormData({ ...formData, courseId: e.target.value })
              }
              error={formErrors.courseId}
            >
              <option value="">Select course</option>
              {availableCoursesForDept.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </FormSelect>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <FormSelect
              id="stu-sem"
              label="Semester"
              value={formData.semester}
              onChange={(e) =>
                setFormData({ ...formData, semester: e.target.value })
              }
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </FormSelect>
            <FormInput
              id="stu-date"
              label="Admission Date"
              type="date"
              required
              value={formData.admissionDate}
              onChange={(e) =>
                setFormData({ ...formData, admissionDate: e.target.value })
              }
              error={formErrors.admissionDate}
            />
            <FormSelect
              id="stu-status"
              label="Enrollment Status"
              value={formData.enrollmentStatus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  enrollmentStatus: e.target.value as EnrollmentStatus,
                })
              }
            >
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Graduated">Graduated</option>
              <option value="Suspended">Suspended</option>
            </FormSelect>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingStudent)}
        onClose={() => setViewingStudent(null)}
        title={viewingStudent?.name || 'Student Profile'}
        subtitle={viewingStudent?.id}
        footer={
          <Button variant="outline" onClick={() => setViewingStudent(null)}>
            Close
          </Button>
        }
      >
        {viewingStudent && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-slate-500">Enrollment Status</span>
              <StatusBadge label={viewingStudent.enrollmentStatus} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="font-medium text-slate-900">
                  {viewingStudent.email}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Phone</p>
                <p className="font-medium text-slate-900">
                  {viewingStudent.phone}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Department</p>
                <p className="font-medium text-slate-900">
                  {viewingStudent.departmentName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Course</p>
                <p className="font-medium text-slate-900">
                  {viewingStudent.courseName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Semester</p>
                <p className="font-medium text-slate-900">
                  Semester {viewingStudent.semester}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Admission Date</p>
                <p className="font-medium text-slate-900">
                  {viewingStudent.admissionDate}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
