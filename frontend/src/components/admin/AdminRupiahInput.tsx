"use client";

import React, { useId } from "react";
import { formatNominalInput, parseNominalInput } from "@/lib/format";

/**
 * Rupiah input for Admin forms:
 * - Displays dot-separated thousands ("1.000.000") while typing
 * - Emits pure integer `number` values via `onChangeNumber`
 */
export function AdminRupiahInput({
  label,
  value,
  onChangeNumber,
  hint,
  error,
  disabled = false,
}: {
  label: string;
  value: number | string;
  onChangeNumber: (nextValue: number) => void;
  hint?: string;
  error?: string;
  disabled?: boolean;
}) {
  const inputId = useId();
  const formatted = formatNominalInput(value);

  return (
    <div className="space-y-1">
      <label
        htmlFor={inputId}
        className="block text-xs font-semibold text-slate-700"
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
          disabled={disabled}
          value={formatted}
          placeholder="0"
          onChange={(e) => {
            const cleaned = formatNominalInput(e.target.value);
            onChangeNumber(parseNominalInput(cleaned));
          }}
          className={`w-full rounded-xl border bg-white pl-9 pr-3.5 py-2.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-500 ${
            error
              ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
              : "border-slate-200 focus:border-[#006837] focus:ring-emerald-600/15"
          }`}
        />
      </div>
      {error && <p className="text-[11px] font-medium text-rose-600">{error}</p>}
      {!error && hint && <p className="text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}
