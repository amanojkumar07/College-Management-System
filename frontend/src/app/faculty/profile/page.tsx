'use client';

import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/FeedbackStates';
import { facultyService } from '@/services/facultyService';
import type { FacultyMember } from '@/types';

export default function FacultyProfilePage() {
  const [profile, setProfile] = useState<FacultyMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await facultyService.getProfile();
      setProfile(data);
    } catch {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  if (loading) return <LoadingSkeleton rows={4} />;
  if (error || !profile) {
    return (
      <ErrorState
        message={error || 'Profile unavailable.'}
        onRetry={loadProfile}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Faculty academic details, contact information, and assigned courses."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-bold text-indigo-700">
              {profile.name
                .split(' ')
                .map((p) => p[0])
                .slice(0, 2)
                .join('')}
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              {profile.name}
            </h2>
            <p className="text-sm text-slate-500">{profile.designation}</p>
            <div className="mt-3">
              <StatusBadge label={profile.status} />
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-slate-400" />
              <span>{profile.email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-slate-400" />
              <span>{profile.phone}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              <span>{profile.officeRoom}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h3 className="text-base font-semibold text-slate-900">
              Academic Information
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
              <div className="rounded-lg bg-slate-50 p-3.5">
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Building2 className="h-3.5 w-3.5" />
                  Department
                </p>
                <p className="mt-1 font-medium text-slate-900">
                  {profile.departmentName}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3.5">
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Award className="h-3.5 w-3.5" />
                  Qualification
                </p>
                <p className="mt-1 font-medium text-slate-900">
                  {profile.qualification}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3.5">
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Joining Date
                </p>
                <p className="mt-1 font-medium text-slate-900">
                  {profile.joiningDate}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3.5">
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <BookOpen className="h-3.5 w-3.5" />
                  Faculty ID
                </p>
                <p className="mt-1 font-mono font-medium text-indigo-600">
                  {profile.id}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h3 className="text-base font-semibold text-slate-900">
              Assigned Courses
            </h3>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {profile.assignedCourses.map((course) => (
                <span
                  key={course}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700"
                >
                  {course}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
