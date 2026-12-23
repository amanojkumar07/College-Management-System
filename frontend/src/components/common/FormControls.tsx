import React from 'react';

interface BaseFieldProps {
  label: string;
  id: string;
  error?: string;
  required?: boolean;
  helperText?: string;
}

type FormInputProps = BaseFieldProps & React.InputHTMLAttributes<HTMLInputElement>;
type FormSelectProps = BaseFieldProps & React.SelectHTMLAttributes<HTMLSelectElement>;
type FormTextareaProps = BaseFieldProps &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const fieldBaseClass =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function FormInput({
  label,
  id,
  error,
  required,
  helperText,
  className = '',
  ...props
}: FormInputProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      <input
        id={id}
        className={`${fieldBaseClass} ${
          error
            ? 'border-rose-400 focus:border-rose-500'
            : 'border-slate-300 focus:border-indigo-500'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : (
        helperText && <p className="text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
}

export function FormSelect({
  label,
  id,
  error,
  required,
  helperText,
  className = '',
  children,
  ...props
}: FormSelectProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      <select
        id={id}
        className={`${fieldBaseClass} ${
          error
            ? 'border-rose-400 focus:border-rose-500'
            : 'border-slate-300 focus:border-indigo-500'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : (
        helperText && <p className="text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
}

export function FormTextarea({
  label,
  id,
  error,
  required,
  helperText,
  className = '',
  rows = 3,
  ...props
}: FormTextareaProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        className={`${fieldBaseClass} ${
          error
            ? 'border-rose-400 focus:border-rose-500'
            : 'border-slate-300 focus:border-indigo-500'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : (
        helperText && <p className="text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
}
