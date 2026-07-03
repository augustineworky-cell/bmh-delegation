'use client';

import { ChevronDown } from 'lucide-react';

export default function FieldSelect({ label, value, onChange, children, disabled }) {
  return (
    <div className="mb-3">
      {label && (
        <label className="block text-[11px] text-textDim font-semibold mb-1.5 uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="w-full appearance-none rounded-lg pl-3.5 pr-10 py-3 text-[15px] disabled:opacity-50"
        >
          {children}
        </select>
        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-textDim"
        />
      </div>
    </div>
  );
}
