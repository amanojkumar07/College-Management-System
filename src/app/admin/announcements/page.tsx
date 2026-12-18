'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { FilterDropdown, SearchBar } from '@/components/common/SearchAndFilter';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  FormInput,
  FormSelect,
  FormTextarea,
} from '@/components/common/FormControls';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/common/FeedbackStates';
import { adminService } from '@/services/adminService';
import type {
  Announcement,
  AnnouncementCategory,
  AnnouncementPriority,
  PublishStatus,
} from '@/types';

const CATEGORIES: AnnouncementCategory[] = [
  'General',
  'Academic',
  'Examination',
  'Events',
  'Important',
];

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Announcement | null>(null);
  const [deletingItem, setDeletingItem] = useState<Announcement | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'General' as AnnouncementCategory,
    priority: 'Medium' as AnnouncementPriority,
    status: 'Draft' as PublishStatus,
    date: new Date().toISOString().slice(0, 10),
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAnnouncements();
      setAnnouncements(data);
    } catch {
      setError('Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return announcements.filter((a) => {
      const q = search.toLowerCase();
      const matchesSearch =
        a.title.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q);
      const matchesCat = !categoryFilter || a.category === categoryFilter;
      const matchesStatus = !statusFilter || a.status === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [announcements, search, categoryFilter, statusFilter]);

  const openAdd = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      content: '',
      category: 'General',
      priority: 'Medium',
      status: 'Draft',
      date: new Date().toISOString().slice(0, 10),
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (item: Announcement) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      content: item.content,
      category: item.category,
      priority: item.priority,
      status: item.status,
      date: item.date,
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.title.trim()) errors.title = 'Title is required.';
    if (!formData.content.trim()) errors.content = 'Content is required.';
    if (!formData.date) errors.date = 'Date is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        content: formData.content.trim(),
        author: 'Admin Office',
        authorRole: 'Admin' as const,
      };
      if (editingItem) {
        const updated = await adminService.updateAnnouncement(
          editingItem.id,
          payload
        );
        setAnnouncements((prev) =>
          prev.map((a) => (a.id === editingItem.id ? { ...a, ...updated } : a))
        );
      } else {
        const created = await adminService.createAnnouncement(payload);
        setAnnouncements((prev) => [created, ...prev]);
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setSaving(true);
    try {
      await adminService.deleteAnnouncement(deletingItem.id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== deletingItem.id));
      setDeletingItem(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements Management"
        description="Create, schedule, and publish campus notices with priority and category tags."
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openAdd}>
            Create Announcement
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search announcements..."
          className="sm:w-80"
        />
        <FilterDropdown
          label="Categories"
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={CATEGORIES.map((c) => ({ label: c, value: c }))}
          className="sm:w-44"
        />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'Published', value: 'Published' },
            { label: 'Draft', value: 'Draft' },
          ]}
          className="sm:w-40"
        />
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No announcements found"
          description="Create a new announcement or adjust your filters."
        />
      ) : (
        <div className="grid gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={item.status} />
                    <StatusBadge label={item.category} />
                    <StatusBadge label={item.priority} />
                    <span className="text-xs text-slate-400">{item.date}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {item.content}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(item)}
                    leftIcon={<Pencil className="h-3.5 w-3.5" />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    onClick={() => setDeletingItem(item)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingItem ? 'Edit Announcement' : 'Create Announcement'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="ann-form" isLoading={saving}>
              {editingItem ? 'Save Changes' : 'Save Announcement'}
            </Button>
          </>
        }
      >
        <form id="ann-form" onSubmit={handleSave} className="space-y-4">
          <FormInput
            id="ann-title"
            label="Announcement Title"
            required
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            error={formErrors.title}
            placeholder="e.g., Mid-Semester Examination Schedule"
          />
          <div className="grid gap-4 sm:grid-cols-4">
            <FormSelect
              id="ann-cat"
              label="Category"
              value={formData.category}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  category: e.target.value as AnnouncementCategory,
                })
              }
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </FormSelect>
            <FormSelect
              id="ann-priority"
              label="Priority"
              value={formData.priority}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  priority: e.target.value as AnnouncementPriority,
                })
              }
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </FormSelect>
            <FormSelect
              id="ann-status"
              label="Publication Status"
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as PublishStatus,
                })
              }
            >
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
            </FormSelect>
            <FormInput
              id="ann-date"
              label="Date"
              type="date"
              required
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              error={formErrors.date}
            />
          </div>
          <FormTextarea
            id="ann-content"
            label="Message Content"
            rows={4}
            required
            value={formData.content}
            onChange={(e) =>
              setFormData({ ...formData, content: e.target.value })
            }
            error={formErrors.content}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleDelete}
        title="Delete Announcement"
        message={`Delete "${deletingItem?.title}"?`}
        confirmLabel="Delete"
        isLoading={saving}
      />
    </div>
  );
}
