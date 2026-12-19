'use client';

import React from 'react';
import { X } from 'lucide-react';

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = 'Select options...',
}: {
  options: Array<{ label: string; value: string }>;
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const available = options.filter((o) => !selected.includes(o.value));

  return (
    <div className="space-y-2">
      <select
        value=""
        onChange={(e) => {
          if (e.target.value && !selected.includes(e.target.value)) {
            onChange([...selected, e.target.value]);
          }
        }}
        className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
      >
        <option value="">{placeholder}</option>
        {available.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((val) => {
            const label = options.find((o) => o.value === val)?.label ?? val;
            return (
              <span
                key={val}
                className="inline-flex items-center gap-1 rounded-full bg-brand-light-blue px-2.5 py-1 text-xs font-medium text-brand-blue"
              >
                {label}
                <button
                  type="button"
                  onClick={() => onChange(selected.filter((item) => item !== val))}
                  aria-label={`Remove ${label}`}
                  className="hover:text-brand-navy"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
