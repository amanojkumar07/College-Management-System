import React from 'react';

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'indigo';

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  warning: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  danger: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  info: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
};

const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  active: 'success',
  published: 'success',
  present: 'success',
  pass: 'success',
  pending: 'warning',
  'on leave': 'warning',
  draft: 'warning',
  medium: 'info',
  high: 'warning',
  urgent: 'danger',
  inactive: 'neutral',
  graduated: 'indigo',
  suspended: 'danger',
  absent: 'danger',
  fail: 'danger',
  low: 'neutral',
  general: 'neutral',
  academic: 'indigo',
  examination: 'danger',
  events: 'info',
  important: 'warning',
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  const resolvedTone = tone || STATUS_TONE_MAP[label.toLowerCase()] || 'neutral';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE_CLASSES[resolvedTone]}`}
    >
      {label}
    </span>
  );
}
