"use client";

import React from "react";
import { Loader2 } from "@/components/icons";
import { cn } from "@/lib/format";

export type ButtonVariant =
  | "primary"
  | "amber"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";

export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-nu-green hover:bg-nu-green-dark text-white border border-transparent",
  amber:
    "bg-cta-amber hover:bg-cta-amber-hover text-white border border-transparent",
  secondary:
    "bg-emerald-50 hover:bg-emerald-100 text-nu-green border border-emerald-200",
  outline:
    "bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 hover:border-slate-400",
  ghost:
    "bg-transparent hover:bg-slate-100 text-slate-600 border border-transparent",
  danger: "bg-rose-600 hover:bg-rose-700 text-white border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "text-[11px] px-2.5 py-1.5 rounded-md gap-1.5",
  sm: "text-xs px-3 py-2 rounded-lg gap-1.5",
  md: "text-sm px-4 py-2.5 rounded-lg gap-2",
  lg: "text-sm px-5 py-3 rounded-lg gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-colors duration-150 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
