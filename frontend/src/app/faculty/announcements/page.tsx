'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Megaphone } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterDropdown, SearchBar } from '@/components/common/SearchAndFilter';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/common/FeedbackStates';
import { facultyService } from '@/services/facultyService';
import type { Announcement, AnnouncementCategory } from '@/types';

const CATEGORIES: AnnouncementCategory[] = [
  'General',
  'Academic',
  'Examination',
  'Events',
  'Important',
];

export default function FacultyAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await facultyService.getAnnouncements();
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
      return matchesSearch && matchesCat;
    });
  }, [announcements, search, categoryFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements"
        description="Official academic notices, examination updates, and campus events."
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
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No announcements found"
          description="No published announcements match your filter."
          icon={<Megaphone className="h-6 w-6" />}
        />
      ) : (
        <div className="grid gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-5 shadow-2xs ${
                item.priority === 'Urgent' || item.priority === 'High'
                  ? 'border-amber-200 bg-amber-50/30'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label={item.category} />
                <StatusBadge label={item.priority} />
                <span className="text-xs text-slate-400">
                  Published {item.date} • By {item.author}
                </span>
              </div>
              <h2 className="mt-2.5 text-base font-semibold text-slate-900">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {item.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
