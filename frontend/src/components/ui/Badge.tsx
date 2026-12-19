import React from "react";
import { cn } from "@/lib/format";

export type BadgeVariant = "emerald" | "amber" | "rose" | "sky" | "slate" | "teal";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  emerald: "bg-emerald-50 text-nu-green border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  sky: "bg-sky-50 text-sky-800 border-sky-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  teal: "bg-teal-50 text-teal-800 border-teal-200",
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
        "inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border",
        BADGE_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
