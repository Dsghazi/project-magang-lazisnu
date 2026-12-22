"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Flame, RotateCcw } from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { Pagination } from "@/components/ui";
import { calcProgress, formatRupiah } from "@/lib/format";

const ITEMS_PER_PAGE = 6;

type PublicStatusFilter = "all" | "active" | "urgent" | "ended";

function parseStatusParam(raw: string | null): PublicStatusFilter {
  if (raw === "active" || raw === "urgent" || raw === "ended") {
    return raw;
  }
  return "all";
}

function KampanyeContent() {
  const searchParams = useSearchParams();
  const initialStatus = parseStatusParam(searchParams.get("status"));
  return <KampanyeInner key={initialStatus} initialStatus={initialStatus} />;
}

function KampanyeInner({ initialStatus }: { initialStatus: PublicStatusFilter }) {
  const { data, selectedCategory, setSelectedCategory } = usePublicData();

  const [statusFilter, setStatusFilter] = useState<PublicStatusFilter>(initialStatus);
  const [pageState, setPageState] = useState({ key: `Semua|${initialStatus}`, page: 1 });
  const listTopRef = useRef<HTMLDivElement>(null);

  const filterKey = `${selectedCategory}|${statusFilter}`;
  const rawPage = pageState.key === filterKey ? pageState.page : 1;

  const list = useMemo(() => {
    return data.campaigns.filter((c) => {
      if (selectedCategory !== "Semua" && c.category !== selectedCategory) {
        return false;
      }
      if (statusFilter === "active") return c.days_left > 0;
      if (statusFilter === "urgent") return Boolean(c.urgent);
      if (statusFilter === "ended") return c.days_left <= 0;
      return true;
    });
  }, [data.campaigns, selectedCategory, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(list.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(rawPage, totalPages);
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return list.slice(start, start + ITEMS_PER_PAGE);
  }, [list, currentPage]);

  const handlePageChange = (page: number) => {
    setPageState({ key: filterKey, page });
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hasActiveFilter = selectedCategory !== "Semua" || statusFilter !== "all";

  return (
    <div ref={listTopRef} className="flex-1 bg-white p-4 space-y-4 scroll-mt-14">
      <div className="space-y-1">
        <h1 className="font-heading font-bold text-lg text-slate-900 leading-snug">
          Program Kebaikan
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Pilih program kebaikan dan salurkan donasi Anda secara transparan.
        </p>
      </div>

      <div className="space-y-2.5">
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {data.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cat-pill cursor-pointer ${selectedCategory === cat ? "active" : ""}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "Semua Status" },
              { id: "active", label: "Aktif" },
              { id: "urgent", label: "Mendesak" },
              { id: "ended", label: "Berakhir" },
            ] as const
          ).map((item) => {
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-emerald-50 text-nu-green border-nu-green font-semibold"
                    : "bg-white text-slate-600 border-slate-200 hover:border-nu-green hover:text-nu-green"
                }`}
              >
                {item.id === "urgent" && (
                  <Flame
                    className={`w-3.5 h-3.5 ${active ? "text-nu-green" : "text-cta-amber"}`}
                    strokeWidth={2.2}
                  />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("Semua");
                setStatusFilter("all");
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-nu-green bg-emerald-50 hover:bg-emerald-100 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.2} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="text-center py-10 px-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
          <p className="text-sm font-semibold text-slate-800">
            Program donasi tidak ditemukan
          </p>
          <p className="text-xs text-slate-500">
            Coba pilih kategori atau status program lainnya.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("Semua");
                setStatusFilter("all");
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-nu-green hover:underline cursor-pointer pt-1"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.2} />
              Tampilkan Semua Program
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="divide-y divide-slate-100">
            {paginatedList.map((c) => {
              const pct = calcProgress(c.collected, c.target);
              return (
                <Link
                  key={c.slug}
                  href={`/kampanye/${encodeURIComponent(c.slug)}`}
                  className="group flex gap-3 py-3.5 first:pt-1"
                >
                  <div className="w-[120px] h-[86px] rounded-lg overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={c.image}
                      alt={c.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 max-w-full">
                        <span className="truncate">NU Care-LAZISNU Jombang</span>
                        <CheckCircle2 className="w-3 h-3 text-nu-green shrink-0" strokeWidth={2.4} />
                      </p>
                      <h2 className="font-heading font-semibold text-sm text-slate-900 group-hover:text-nu-green line-clamp-2 leading-snug mt-0.5 transition">
                        {c.title}
                      </h2>
                    </div>
                    <div className="space-y-1.5">
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="progress-fill h-full rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <p className="text-[11px] text-slate-500">Terkumpul</p>
                          <p className="text-[13px] font-bold tabular-nums text-slate-900">
                            {formatRupiah(c.collected)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-slate-500">Sisa hari</p>
                          <p className="text-[13px] font-semibold tabular-nums text-slate-700">
                            {c.days_left > 0 ? c.days_left : "Selesai"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={list.length}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel="program donasi"
            compact
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}

export default function KampanyePage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 bg-white p-4 text-xs text-slate-500">
          Memuat daftar program donasi...
        </div>
      }
    >
      <KampanyeContent />
    </Suspense>
  );
}
