"use client";

import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "@/components/icons";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap font-semibold transition-all duration-150 select-none cursor-pointer disabled:pointer-events-none disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nu-green/35 focus-visible:ring-offset-1 active:scale-[0.99]",
  {
    variants: {
      variant: {
        primary:
          "bg-nu-green text-white border border-nu-green hover:bg-nu-green-dark hover:border-nu-green-dark shadow-xs",
        amber:
          "bg-cta-amber text-white border border-cta-amber hover:bg-cta-amber-hover hover:border-cta-amber-hover shadow-xs",
        secondary:
          "bg-emerald-50 text-nu-green border border-emerald-200 hover:bg-emerald-100/80 shadow-xs",
        outline:
          "bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 hover:border-slate-400 shadow-xs",
        ghost:
          "bg-transparent text-slate-700 border border-transparent hover:bg-slate-100 hover:text-slate-900",
        danger:
          "bg-rose-600 text-white border border-rose-600 hover:bg-rose-700 hover:border-rose-700 shadow-xs",
      },
      size: {
        xs: "h-7 text-[11px] px-2.5 rounded-md gap-1.5",
        sm: "h-8 text-xs px-3 rounded-lg gap-1.5",
        md: "h-10 text-sm px-4 rounded-lg gap-2",
        lg: "h-11 text-sm px-5 rounded-lg gap-2",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  fullWidth?: boolean;
}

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
      data-slot="button"
      disabled={disabled || loading}
      className={cn(
        buttonVariants({ variant, size }),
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
