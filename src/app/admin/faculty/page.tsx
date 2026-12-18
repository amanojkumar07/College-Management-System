'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Mail, MapPin, Phone } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, type Column } from '@/components/common/DataTable';
import { FilterDropdown, SearchBar } from '@/components/common/SearchAndFilter';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { ErrorState, LoadingSkeleton } from '@/components/common/FeedbackStates';
import { adminService } from '@/services/adminService';
import type { Department, FacultyMember } from '@/types';

const PAGE_SIZE = 5;

export default function AdminFacultyPage() {
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewingFaculty, setViewingFaculty] = useState<FacultyMember | null>(
    null
  );

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [fac, depts] = await Promise.all([
        adminService.getFaculty(),
        adminService.getDepartments(),
      ]);
      setFaculty(fac);
      setDepartments(depts);
    } catch {
      setError('Failed to load faculty directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return faculty.filter((f) => {
      const q = search.toLowerCase();
      const matchesSearch =
        f.name.toLowerCase().includes(q) ||
        f.email.toLowerCase().includes(q) ||
        f.designation.toLowerCase().includes(q);
      const matchesDept = !deptFilter || f.departmentId === deptFilter;
      const matchesStatus = !statusFilter || f.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [faculty, search, deptFilter, statusFilter]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const columns: Column<FacultyMember>[] = [
    {
      key: 'name',
      header: 'Faculty Member',
      render: (f) => (
        <div>
          <p className="font-medium text-slate-900">{f.name}</p>
          <p className="text-xs text-slate-500">
            {f.designation} • {f.id}
          </p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (f) => f.departmentName,
    },
    {
      key: 'courses',
      header: 'Assigned Courses',
      render: (f) => (
        <div className="flex flex-wrap gap-1">
          {f.assignedCourses.map((c) => (
            <span
              key={c}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
            >
              {c}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (f) => <StatusBadge label={f.status} />,
    },
    {
      key: 'actions',
      header: 'Profile',
      className: 'text-right',
      render: (f) => (
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Eye className="h-4 w-4" />}
          onClick={() => setViewingFaculty(f)}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Overview"
        description="Inspect faculty profiles, department assignments, and course allocations."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setCurrentPage(1);
          }}
          placeholder="Search faculty by name, email, or title..."
          className="sm:w-80"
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
          label="Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setCurrentPage(1);
          }}
          options={[
            { label: 'Active', value: 'Active' },
            { label: 'On Leave', value: 'On Leave' },
            { label: 'Inactive', value: 'Inactive' },
          ]}
          className="sm:w-40"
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
          keyExtractor={(f) => f.id}
          pagination={{
            currentPage,
            totalItems: filtered.length,
            pageSize: PAGE_SIZE,
            onPageChange: setCurrentPage,
          }}
        />
      )}

      <Modal
        isOpen={Boolean(viewingFaculty)}
        onClose={() => setViewingFaculty(null)}
        title={viewingFaculty?.name || 'Faculty Profile'}
        subtitle={
          viewingFaculty
            ? `${viewingFaculty.designation} • ${viewingFaculty.departmentName}`
            : ''
        }
        footer={
          <Button variant="outline" onClick={() => setViewingFaculty(null)}>
            Close
          </Button>
        }
      >
        {viewingFaculty && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-slate-500">Current Status</span>
              <StatusBadge label={viewingFaculty.status} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>{viewingFaculty.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>{viewingFaculty.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span>Office: {viewingFaculty.officeRoom}</span>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">
                Qualification &amp; Joining
              </p>
              <p className="mt-1 text-slate-800">
                {viewingFaculty.qualification} • Joined{' '}
                {viewingFaculty.joiningDate}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">
                Assigned Courses
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {viewingFaculty.assignedCourses.map((course) => (
                  <span
                    key={course}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                  >
                    {course}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
