import React from "react";
import { cn } from "@/lib/format";

export type BadgeVariant = "emerald" | "amber" | "rose" | "sky" | "slate" | "teal";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  emerald: "bg-emerald-50 text-[#006837] border-emerald-200/70",
  amber: "bg-amber-50 text-amber-700 border-amber-200/70",
  rose: "bg-rose-50 text-rose-700 border-rose-200/70",
  sky: "bg-sky-50 text-sky-700 border-sky-200/70",
  slate: "bg-slate-100 text-slate-600 border-slate-200/70",
  teal: "bg-teal-50 text-teal-700 border-teal-200/70",
};

export function Badge({
  variant = "emerald",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border",
        BADGE_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
