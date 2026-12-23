"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "@/components/icons";
import { cn } from "@/lib/format";

const BASE_INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15 disabled:bg-slate-50 disabled:text-slate-500";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  showPasswordToggle?: boolean;
}

export function Input({
  label,
  hint,
  error,
  showPasswordToggle = true,
  className,
  id,
  type,
  ...props
}: InputProps) {
  const inputId = id || props.name;
  const isPassword = type === "password" && showPasswordToggle;
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          type={isPassword ? (visible ? "text" : "password") : type}
          suppressHydrationWarning
          className={cn(
            BASE_INPUT_CLASS,
            isPassword && "pr-11",
            error && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15",
            className
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            title={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {visible ? (
              <EyeOff className="w-4 h-4" strokeWidth={1.9} />
            ) : (
              <Eye className="w-4 h-4" strokeWidth={1.9} />
            )}
          </button>
        )}
      </div>
      {error ? (
        <p className="text-[11px] font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Textarea({ label, hint, error, className, id, ...props }: TextareaProps) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        suppressHydrationWarning
        className={cn(
          BASE_INPUT_CLASS,
          error && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-[11px] font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Select({ label, hint, error, className, id, children, ...props }: SelectProps) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}
      <select
        id={inputId}
        suppressHydrationWarning
        className={cn(
          BASE_INPUT_CLASS,
          error && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="text-[11px] font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
