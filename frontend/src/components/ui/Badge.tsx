import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center justify-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold w-fit whitespace-nowrap shrink-0 transition-colors",
  {
    variants: {
      variant: {
        emerald: "bg-emerald-50 text-nu-green border-emerald-200",
        amber: "bg-amber-50 text-amber-800 border-amber-200",
        rose: "bg-rose-50 text-rose-700 border-rose-200",
        sky: "bg-sky-50 text-sky-800 border-sky-200",
        slate: "bg-slate-100 text-slate-700 border-slate-200",
        teal: "bg-teal-50 text-teal-800 border-teal-200",
        outline: "bg-white text-slate-700 border-slate-300",
      },
    },
    defaultVariants: {
      variant: "emerald",
    },
  }
);

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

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
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)}>
      {children}
    </span>
  );
}
