'use client';

import React, { useState } from 'react';
import { CheckCircle2, Server } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { FormInput, FormSelect } from '@/components/common/FormControls';
import { API_BASE_URL, USE_MOCK_DATA } from '@/lib/api-client';

export default function AdminSettingsPage() {
  const [institutionName, setInstitutionName] = useState(
    'CampusCore Institute of Technology'
  );
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Settings"
        description="Configure institutional display preferences and verify API integration readiness."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-2xs"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Academic Configuration
          </h2>
          <FormInput
            id="inst-name"
            label="Institution Name"
            value={institutionName}
            onChange={(e) => setInstitutionName(e.target.value)}
          />
          <FormSelect
            id="acad-year"
            label="Active Academic Year"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
          >
            <option value="2025-2026">2025-2026</option>
            <option value="2026-2027">2026-2027</option>
            <option value="2027-2028">2027-2028</option>
          </FormSelect>
          <div className="flex items-center gap-3 pt-2">
            <Button type="submit">Save Preferences</Button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                Preferences updated locally
              </span>
            )}
          </div>
        </form>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">
              API Integration Readiness
            </h2>
          </div>
          <div className="space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
            <p>
              <span className="font-medium text-slate-700">Base URL: </span>
              <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-xs">
                {API_BASE_URL}
              </code>
            </p>
            <p>
              <span className="font-medium text-slate-700">Data Mode: </span>
              <span className="font-semibold text-indigo-600">
                {USE_MOCK_DATA ? 'Mock Data (Development)' : 'Live Backend API'}
              </span>
            </p>
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Authentication and live REST endpoints can be connected via{' '}
            <code>NEXT_PUBLIC_API_BASE_URL</code> and{' '}
            <code>NEXT_PUBLIC_USE_MOCK_DATA=false</code> without modifying UI
            components.
          </p>
        </div>
      </div>
    </div>
  );
}
