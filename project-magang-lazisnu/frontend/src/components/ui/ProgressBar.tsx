import React from "react";
import { cn } from "@/lib/format";

export function ProgressBar({
  value,
  size = "sm",
  colorClass = "bg-[#006837]",
  className,
}: {
  value: number;
  size?: "xs" | "sm" | "md";
  colorClass?: string;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  const height = size === "xs" ? "h-1.5" : size === "md" ? "h-2.5" : "h-2";

  return (
    <div className={cn("w-full bg-slate-100 rounded-full overflow-hidden", height, className)}>
      <div
        className={cn("progress-fill h-full rounded-full", colorClass)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
