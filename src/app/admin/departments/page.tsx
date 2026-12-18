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
import type { Department, EntityStatus } from '@/types';

const PAGE_SIZE = 5;

const INITIAL_FORM = {
  name: '',
  code: '',
  hod: '',
  description: '',
  status: 'Active' as EntityStatus,
};

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [viewingDept, setViewingDept] = useState<Department | null>(null);
  const [deletingDept, setDeletingDept] = useState<Department | null>(null);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getDepartments();
      setDepartments(data);
    } catch {
      setError('Failed to fetch departments. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const filtered = useMemo(() => {
    return departments.filter((dept) => {
      const q = search.toLowerCase();
      const matchesSearch =
        dept.name.toLowerCase().includes(q) ||
        dept.code.toLowerCase().includes(q) ||
        dept.hod.toLowerCase().includes(q) ||
        dept.id.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || dept.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [departments, search, statusFilter]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const openAddModal = () => {
    setEditingDept(null);
    setFormData(INITIAL_FORM);
    setFormErrors({});
    setFormModalOpen(true);
  };

  const openEditModal = (dept: Department) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      code: dept.code,
      hod: dept.hod,
      description: dept.description,
      status: dept.status,
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Department name is required.';
    if (!formData.code.trim()) errors.code = 'Department code is required.';
    if (!formData.hod.trim()) errors.hod = 'Head of Department is required.';
    if (!formData.description.trim())
      errors.description = 'Description is required.';

    const duplicateCode = departments.some(
      (d) =>
        d.code.toLowerCase() === formData.code.trim().toLowerCase() &&
        d.id !== editingDept?.id
    );
    if (duplicateCode) {
      errors.code = 'A department with this code already exists.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editingDept) {
        const updated = await adminService.updateDepartment(
          editingDept.id,
          formData
        );
        setDepartments((prev) =>
          prev.map((d) => (d.id === editingDept.id ? { ...d, ...updated } : d))
        );
      } else {
        const created = await adminService.createDepartment({
          ...formData,
          facultyCount: 0,
          studentCount: 0,
        });
        setDepartments((prev) => [created, ...prev]);
      }
      setFormModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingDept) return;
    setSaving(true);
    try {
      await adminService.deleteDepartment(deletingDept.id);
      setDepartments((prev) => prev.filter((d) => d.id !== deletingDept.id));
      setDeletingDept(null);
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<Department>[] = [
    {
      key: 'code',
      header: 'Code',
      render: (d) => (
        <div>
          <span className="font-semibold text-indigo-600">{d.code}</span>
          <p className="text-xs text-slate-400">{d.id}</p>
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Department Name',
      render: (d) => <span className="font-medium text-slate-900">{d.name}</span>,
    },
    {
      key: 'hod',
      header: 'Head of Department',
      render: (d) => d.hod,
    },
    {
      key: 'status',
      header: 'Status',
      render: (d) => <StatusBadge label={d.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (d) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setViewingDept(d)}
            aria-label={`View ${d.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openEditModal(d)}
            aria-label={`Edit ${d.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingDept(d)}
            aria-label={`Delete ${d.name}`}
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
        title="Department Management"
        description="Create, update, and organize academic departments and heads of department."
        actions={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openAddModal}
          >
            Add Department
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
          placeholder="Search by department name, code, or HOD..."
          className="sm:w-80"
        />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setCurrentPage(1);
          }}
          options={[
            { label: 'Active', value: 'Active' },
            { label: 'Inactive', value: 'Inactive' },
          ]}
          className="sm:w-44"
        />
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDepartments} />
      ) : (
        <DataTable
          data={paginated}
          columns={columns}
          keyExtractor={(d) => d.id}
          pagination={{
            currentPage,
            totalItems: filtered.length,
            pageSize: PAGE_SIZE,
            onPageChange: setCurrentPage,
          }}
        />
      )}

      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingDept ? 'Edit Department' : 'Add New Department'}
        subtitle="Enter department details below."
        footer={
          <>
            <Button variant="outline" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="dept-form" isLoading={saving}>
              {editingDept ? 'Save Changes' : 'Create Department'}
            </Button>
          </>
        }
      >
        <form id="dept-form" onSubmit={handleSave} className="space-y-4">
          <FormInput
            id="dept-name"
            label="Department Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder="e.g., Computer Science & Engineering"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="dept-code"
              label="Department Code"
              required
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value.toUpperCase() })
              }
              error={formErrors.code}
              placeholder="e.g., CSE"
            />
            <FormSelect
              id="dept-status"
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
          <FormInput
            id="dept-hod"
            label="Head of Department"
            required
            value={formData.hod}
            onChange={(e) => setFormData({ ...formData, hod: e.target.value })}
            error={formErrors.hod}
            placeholder="e.g., Dr. Arvind Mehta"
          />
          <FormTextarea
            id="dept-desc"
            label="Description"
            required
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            error={formErrors.description}
            placeholder="Brief academic focus and scope..."
          />
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingDept)}
        onClose={() => setViewingDept(null)}
        title={viewingDept?.name || 'Department Details'}
        subtitle={viewingDept ? `${viewingDept.id} • ${viewingDept.code}` : ''}
        footer={
          <Button variant="outline" onClick={() => setViewingDept(null)}>
            Close
          </Button>
        }
      >
        {viewingDept && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-slate-500">Status</span>
              <StatusBadge label={viewingDept.status} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">
                Head of Department
              </p>
              <p className="mt-1 font-medium text-slate-900">
                {viewingDept.hod}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">
                Description
              </p>
              <p className="mt-1 leading-relaxed text-slate-700">
                {viewingDept.description}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="text-xs text-slate-500">Faculty Members</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {viewingDept.facultyCount ?? 0}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="text-xs text-slate-500">Enrolled Students</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {viewingDept.studentCount ?? 0}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingDept)}
        onClose={() => setDeletingDept(null)}
        onConfirm={handleDelete}
        title="Delete Department"
        message={`Are you sure you want to delete "${deletingDept?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={saving}
      />
    </div>
  );
}
