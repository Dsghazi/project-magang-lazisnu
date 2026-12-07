"use client";

import React, { useId } from "react";
import { formatNominalInput } from "@/lib/format";

/** Reusable dot-formatted Indonesian Rupiah numeric text input. */
export function NominalRupiahInput({
  label,
  value,
  onChange,
  placeholder = "0",
  hint,
  error,
}: {
  label: string;
  value: string;
  onChange: (formatted: string) => void;
  placeholder?: string;
  hint?: React.ReactNode;
  error?: string | null;
}) {
  const inputId = useId();
  return (
    <div>
      <label
        htmlFor={inputId}
        className="block text-xs font-semibold text-slate-700 mb-1"
      >
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
          Rp
        </span>
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(formatNominalInput(e.target.value))}
          onBlur={() => {
            if (!value) onChange("0");
          }}
          className={`w-full border rounded-xl pl-9 pr-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none ${
            error
              ? "border-rose-400 focus:border-rose-500 bg-rose-50/30"
              : "border-slate-300 focus:border-[#006837]"
          }`}
        />
      </div>
      {error && <p className="text-[11px] font-medium text-rose-600 mt-1">{error}</p>}
      {hint && <div className="mt-1">{hint}</div>}
    </div>
  );
}
