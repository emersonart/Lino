import React from 'react';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'email' | 'tel' | 'url';
  disabled?: boolean;
}

export const TextField: React.FC<TextFieldProps> = ({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled = false,
}) => (
  <label className="flex flex-col gap-1 min-w-0">
    <span className="font-label text-label-sm font-medium text-text-secondary">
      {label}
    </span>
    <input
      type={type}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full min-h-[40px] px-3 py-2 bg-surface text-on-surface border border-outline rounded font-body text-body-md placeholder:text-text-secondary/60 focus:border-outline-strong focus:outline-none disabled:bg-surface-muted disabled:text-text-secondary transition-colors duration-100"
    />
  </label>
);

interface TextAreaFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export const TextAreaField: React.FC<TextAreaFieldProps> = ({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}) => (
  <label className="flex flex-col gap-1 min-w-0">
    <span className="font-label text-label-sm font-medium text-text-secondary">
      {label}
    </span>
    <textarea
      value={value}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 bg-surface text-on-surface border border-outline rounded font-body text-body-md placeholder:text-text-secondary/60 focus:border-outline-strong focus:outline-none transition-colors duration-100 resize-y"
    />
  </label>
);
