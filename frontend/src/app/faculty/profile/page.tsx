'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  Pencil,
  Phone,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { FormInput } from '@/components/common/FormControls';
import { ErrorState, LoadingSkeleton } from '@/components/common/FeedbackStates';
import { facultyService } from '@/services/facultyService';
import { isValidPhone } from '@/lib/validation';
import type { FacultyMember } from '@/types';

interface ProfileFormState {
  name: string;
  phone: string;
  officeRoom: string;
  qualification: string;
  avatarUrl: string;
}

export default function FacultyProfilePage() {
  const [profile, setProfile] = useState<FacultyMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState<ProfileFormState>({
    name: '',
    phone: '',
    officeRoom: '',
    qualification: '',
    avatarUrl: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await facultyService.getProfile();
      setProfile(data);
      setImgError(false);
    } catch {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const openEditModal = () => {
    if (!profile) return;
    setFormData({
      name: profile.name || '',
      phone: profile.phone || '',
      officeRoom: profile.officeRoom || '',
      qualification: profile.qualification || '',
      avatarUrl: profile.avatarUrl || '',
    });
    setFormErrors({});
    setSaveError(null);
    setEditOpen(true);
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Full name is required.';
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (!isValidPhone(formData.phone)) {
      errors.phone = 'Enter a valid 10-13 digit phone number.';
    }
    if (!formData.officeRoom.trim()) {
      errors.officeRoom = 'Office room is required.';
    }
    if (!formData.qualification.trim()) {
      errors.qualification = 'Qualification is required.';
    }
    if (formData.avatarUrl.trim()) {
      try {
        const parsed = new URL(formData.avatarUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errors.avatarUrl = 'Image URL must start with http:// or https://';
        }
      } catch {
        errors.avatarUrl = 'Enter a valid image URL.';
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !validate()) return;
    setSaving(true);
    setSaveError(null);
    try {
      const updated = await facultyService.updateProfile(
        {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          officeRoom: formData.officeRoom.trim(),
          qualification: formData.qualification.trim(),
          avatarUrl: formData.avatarUrl.trim() || undefined,
        },
        profile.id
      );
      setProfile((prev) => (prev ? { ...prev, ...updated } : updated));
      setImgError(false);
      setEditOpen(false);
      setSuccessMsg('Profile updated successfully.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch {
      setSaveError('Could not save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;
  if (error || !profile) {
    return (
      <ErrorState
        message={error || 'Profile unavailable.'}
        onRetry={loadProfile}
      />
    );
  }

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const showAvatarImage = Boolean(profile.avatarUrl && !imgError);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Faculty academic details, contact information, and assigned courses."
        actions={
          <Button
            leftIcon={<Pencil className="h-4 w-4" />}
            onClick={openEditModal}
          >
            Edit Profile
          </Button>
        }
      />

      {successMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex flex-col items-center text-center">
            {showAvatarImage ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                onError={() => setImgError(true)}
                className="h-20 w-20 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div
                aria-label={`${profile.name} avatar`}
                className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-bold text-indigo-700"
              >
                {initials}
              </div>
            )}
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              {profile.name}
            </h2>
            <p className="text-sm text-slate-500">{profile.designation}</p>
            <div className="mt-3">
              <StatusBadge label={profile.status} />
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
            <div className="flex items-center gap-2.5 min-w-0">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">{profile.email}</span>
            </div>
            <div className="flex items-center gap-2.5 min-w-0">
              <Phone className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">{profile.phone}</span>
            </div>
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">{profile.officeRoom}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2 min-w-0">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h3 className="text-base font-semibold text-slate-900">
              Academic Information
            </h3>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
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
            {profile.assignedCourses.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No courses assigned yet.
              </p>
            ) : (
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
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Faculty Profile"
        subtitle="Update your contact and academic display details."
        footer={
          <>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="faculty-profile-form" isLoading={saving}>
              Save Changes
            </Button>
          </>
        }
      >
        <form
          id="faculty-profile-form"
          onSubmit={handleSave}
          className="space-y-4"
        >
          {saveError && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}
          <FormInput
            id="fac-name"
            label="Full Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="fac-phone"
              label="Phone Number"
              required
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              error={formErrors.phone}
            />
            <FormInput
              id="fac-office"
              label="Office Room"
              required
              value={formData.officeRoom}
              onChange={(e) =>
                setFormData({ ...formData, officeRoom: e.target.value })
              }
              error={formErrors.officeRoom}
            />
          </div>
          <FormInput
            id="fac-qual"
            label="Qualification"
            required
            value={formData.qualification}
            onChange={(e) =>
              setFormData({ ...formData, qualification: e.target.value })
            }
            error={formErrors.qualification}
          />
          <FormInput
            id="fac-avatar"
            label="Profile Image URL (Optional)"
            type="url"
            placeholder="https://example.com/avatar.jpg"
            value={formData.avatarUrl}
            onChange={(e) =>
              setFormData({ ...formData, avatarUrl: e.target.value })
            }
            error={formErrors.avatarUrl}
            helperText="Leave blank to display your initials avatar."
          />
        </form>
      </Modal>
    </div>
  );
}
