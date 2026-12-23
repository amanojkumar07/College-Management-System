'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { DataTable, type Column } from '@/components/common/DataTable';
import { FilterDropdown, SearchBar } from '@/components/common/SearchAndFilter';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  FormInput,
  FormSelect,
  FormTextarea,
} from '@/components/common/FormControls';
import { ErrorState, LoadingSkeleton } from '@/components/common/FeedbackStates';
import { adminService } from '@/services/adminService';
import type { Course, Department, EntityStatus } from '@/types';

const PAGE_SIZE = 5;

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    departmentId: '',
    semester: '1',
    credits: '4',
    description: '',
    status: 'Active' as EntityStatus,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [crs, depts] = await Promise.all([
        adminService.getCourses(),
        adminService.getDepartments(),
      ]);
      setCourses(crs);
      setDepartments(depts);
    } catch {
      setError('Failed to fetch courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const q = search.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.departmentName.toLowerCase().includes(q);
      const matchesDept = !deptFilter || c.departmentId === deptFilter;
      const matchesSem =
        !semesterFilter || String(c.semester) === semesterFilter;
      return matchesSearch && matchesDept && matchesSem;
    });
  }, [courses, search, deptFilter, semesterFilter]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const openAdd = () => {
    setEditingCourse(null);
    setFormData({
      name: '',
      code: '',
      departmentId: departments[0]?.id || '',
      semester: '1',
      credits: '4',
      description: '',
      status: 'Active',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      name: course.name,
      code: course.code,
      departmentId: course.departmentId,
      semester: String(course.semester),
      credits: String(course.credits),
      description: course.description,
      status: course.status,
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Course name is required.';
    if (!formData.code.trim()) errors.code = 'Course code is required.';
    if (!formData.departmentId) errors.departmentId = 'Department is required.';
    const sem = Number(formData.semester);
    if (!sem || sem < 1 || sem > 8)
      errors.semester = 'Semester must be between 1 and 8.';
    const credits = Number(formData.credits);
    if (!credits || credits < 1 || credits > 10)
      errors.credits = 'Credits must be between 1 and 10.';
    if (!formData.description.trim())
      errors.description = 'Course description is required.';

    const duplicate = courses.some(
      (c) =>
        c.code.toLowerCase() === formData.code.trim().toLowerCase() &&
        c.id !== editingCourse?.id
    );
    if (duplicate) errors.code = 'Course code already exists.';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const dept = departments.find((d) => d.id === formData.departmentId);
      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        departmentId: formData.departmentId,
        departmentName: dept?.name || '',
        semester: Number(formData.semester),
        credits: Number(formData.credits),
        description: formData.description.trim(),
        status: formData.status,
      };
      if (editingCourse) {
        const updated = await adminService.updateCourse(
          editingCourse.id,
          payload
        );
        setCourses((prev) =>
          prev.map((c) => (c.id === editingCourse.id ? { ...c, ...updated } : c))
        );
      } else {
        const created = await adminService.createCourse(payload);
        setCourses((prev) => [created, ...prev]);
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCourse) return;
    setSaving(true);
    try {
      await adminService.deleteCourse(deletingCourse.id);
      setCourses((prev) => prev.filter((c) => c.id !== deletingCourse.id));
      setDeletingCourse(null);
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<Course>[] = [
    {
      key: 'code',
      header: 'Course Code',
      render: (c) => (
        <div>
          <span className="font-semibold text-indigo-600">{c.code}</span>
          <p className="text-xs text-slate-400">{c.id}</p>
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Course Name',
      render: (c) => <span className="font-medium text-slate-900">{c.name}</span>,
    },
    {
      key: 'department',
      header: 'Department',
      render: (c) => c.departmentName,
    },
    {
      key: 'semester',
      header: 'Sem / Credits',
      render: (c) => `Sem ${c.semester} • ${c.credits} Cr`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <StatusBadge label={c.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (c) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setViewingCourse(c)}
            aria-label={`View ${c.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(c)}
            aria-label={`Edit ${c.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingCourse(c)}
            aria-label={`Delete ${c.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Management"
        description="Manage curriculum courses, credits, semesters, and department associations."
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openAdd}>
            Add Course
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setCurrentPage(1);
          }}
          placeholder="Search courses by name or code..."
          className="sm:w-72"
        />
        <FilterDropdown
          label="Departments"
          value={deptFilter}
          onChange={(v) => {
            setDeptFilter(v);
            setCurrentPage(1);
          }}
          options={departments.map((d) => ({ label: d.code, value: d.id }))}
          className="sm:w-44"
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
          className="sm:w-44"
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
          keyExtractor={(c) => c.id}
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
        title={editingCourse ? 'Edit Course' : 'Add New Course'}
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="course-form" isLoading={saving}>
              {editingCourse ? 'Save Changes' : 'Create Course'}
            </Button>
          </>
        }
      >
        <form id="course-form" onSubmit={handleSave} className="space-y-4">
          <FormInput
            id="course-name"
            label="Course Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder="e.g., Data Structures & Algorithms"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="course-code"
              label="Course Code"
              required
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value.toUpperCase() })
              }
              error={formErrors.code}
              placeholder="e.g., CS301"
            />
            <FormSelect
              id="course-dept"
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
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <FormInput
              id="course-sem"
              label="Semester"
              type="number"
              min={1}
              max={8}
              required
              value={formData.semester}
              onChange={(e) =>
                setFormData({ ...formData, semester: e.target.value })
              }
              error={formErrors.semester}
            />
            <FormInput
              id="course-credits"
              label="Credits"
              type="number"
              min={1}
              max={10}
              required
              value={formData.credits}
              onChange={(e) =>
                setFormData({ ...formData, credits: e.target.value })
              }
              error={formErrors.credits}
            />
            <FormSelect
              id="course-status"
              label="Status"
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as EntityStatus,
                })
              }
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </FormSelect>
          </div>
          <FormTextarea
            id="course-desc"
            label="Course Description"
            required
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            error={formErrors.description}
          />
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingCourse)}
        onClose={() => setViewingCourse(null)}
        title={viewingCourse?.name || 'Course Details'}
        subtitle={viewingCourse ? `${viewingCourse.code} • ${viewingCourse.id}` : ''}
        footer={
          <Button variant="outline" onClick={() => setViewingCourse(null)}>
            Close
          </Button>
        }
      >
        {viewingCourse && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-slate-500">Status</span>
              <StatusBadge label={viewingCourse.status} />
            </div>
            <p>
              <span className="font-medium text-slate-900">Department: </span>
              {viewingCourse.departmentName}
            </p>
            <p>
              <span className="font-medium text-slate-900">Semester: </span>
              {viewingCourse.semester} •{' '}
              <span className="font-medium text-slate-900">Credits: </span>
              {viewingCourse.credits}
            </p>
            <p className="leading-relaxed text-slate-600">
              {viewingCourse.description}
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingCourse)}
        onClose={() => setDeletingCourse(null)}
        onConfirm={handleDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${deletingCourse?.name}"?`}
        confirmLabel="Delete"
        isLoading={saving}
      />
    </div>
  );
}
