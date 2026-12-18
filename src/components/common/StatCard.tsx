import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    positive?: boolean;
  };
  accentClass?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  accentClass = 'bg-indigo-50 text-indigo-600',
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {(subtitle || trend) && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              {trend && (
                <span
                  className={`font-semibold ${
                    trend.positive ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {trend.value}
                </span>
              )}
              {subtitle && <span className="text-slate-500">{subtitle}</span>}
            </div>
          )}
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accentClass}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
