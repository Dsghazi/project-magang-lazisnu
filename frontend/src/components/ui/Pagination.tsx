"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { cn } from "@/lib/format";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  compact?: boolean;
  className?: string;
}

function buildPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  itemLabel = "data",
  compact = false,
  className,
}: PaginationProps) {
  if (totalItems <= 0) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, currentPage), safeTotalPages);
  const startItem = (safePage - 1) * itemsPerPage + 1;
  const endItem = Math.min(totalItems, safePage * itemsPerPage);
  const pages = buildPageNumbers(safePage, safeTotalPages);

  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 pt-2",
        !compact && "sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <p
        className={cn(
          "text-slate-500 tabular-nums",
          compact ? "text-[11px] text-center" : "text-xs text-center sm:text-left"
        )}
      >
        Menampilkan{" "}
        <span className="font-semibold text-slate-700">
          {startItem}-{endItem}
        </span>{" "}
        dari <span className="font-semibold text-slate-700">{totalItems}</span> {itemLabel}
        <span className="text-slate-400">
          {" "}
          (Hal. {safePage}/{safeTotalPages})
        </span>
      </p>

      <nav
        aria-label="Navigasi halaman"
        className="flex items-center justify-center gap-1"
      >
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Halaman sebelumnya"
          className={cn(
            "inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-nu-green hover:text-nu-green disabled:opacity-40 disabled:pointer-events-none cursor-pointer",
            compact ? "h-8 px-2 text-xs gap-0.5" : "h-8.5 px-2.5 text-xs gap-1 font-medium"
          )}
        >
          <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2} />
          {!compact && <span className="hidden sm:inline">Sebelumnya</span>}
        </button>

        {pages.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-xs text-slate-400 select-none"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === safePage ? "page" : undefined}
              className={cn(
                "inline-flex items-center justify-center rounded-lg font-semibold tabular-nums transition-colors cursor-pointer",
                compact ? "min-w-8 h-8 px-2 text-xs" : "min-w-8.5 h-8.5 px-2.5 text-xs",
                item === safePage
                  ? "bg-nu-green text-white border border-nu-green"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-nu-green hover:text-nu-green"
              )}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= safeTotalPages}
          aria-label="Halaman berikutnya"
          className={cn(
            "inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-nu-green hover:text-nu-green disabled:opacity-40 disabled:pointer-events-none cursor-pointer",
            compact ? "h-8 px-2 text-xs gap-0.5" : "h-8.5 px-2.5 text-xs gap-1 font-medium"
          )}
        >
          {!compact && <span className="hidden sm:inline">Berikutnya</span>}
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </nav>
    </div>
  );
}
