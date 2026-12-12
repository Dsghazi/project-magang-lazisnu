"use client";

import React, { useMemo, useRef, useState } from "react";
import { Flame, MapPin, RotateCcw } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { Pagination } from "@/components/ui";
import { calcProgress, formatRupiah } from "@/lib/format";
import { buildLocationMapsUrl } from "@/lib/maps";

const ITEMS_PER_PAGE = 4;

type PublicStatusFilter = "all" | "active" | "urgent" | "ended";

export default function KampanyePage() {
  const {
    data,
    selectedCategory,
    setSelectedCategory,
    openCampaignDetail,
  } = usePublicData();

  const [statusFilter, setStatusFilter] = useState<PublicStatusFilter>("all");
  const [pageState, setPageState] = useState({ key: "Semua|all", page: 1 });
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
    <div ref={listTopRef} className="flex-1 p-4 space-y-4 scroll-mt-16">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-nu-green">
          Program Donasi Resmi PCNU Jombang
        </span>
        <h2 className="font-heading font-bold text-base text-slate-900">
          Daftar Program &amp; Kampanye Donasi
        </h2>
        <p className="text-xs text-slate-500">
          Pilih program kebaikan dan salurkan donasi Anda secara transparan.
        </p>
      </div>

      {/* Category Pills */}
      <div className="space-y-2">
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

        {/* Status Filter Pills */}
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
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? "bg-nu-green text-white border-nu-green shadow-xs"
                    : "bg-white text-slate-600 border-slate-200 hover:border-nu-green hover:text-nu-green"
                }`}
              >
                {item.id === "urgent" && (
                  <Flame className={`w-3 h-3 ${active ? "text-amber-300" : "text-cta-amber"}`} />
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
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-nu-green bg-emerald-50 hover:bg-emerald-100 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="text-center py-10 px-4 bg-white rounded-2xl border border-dashed border-slate-200 space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            Program donasi tidak ditemukan
          </p>
          <p className="text-xs text-slate-400">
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
              <RotateCcw className="w-3.5 h-3.5" />
              Tampilkan Semua Program
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {paginatedList.map((c) => {
              const pct = calcProgress(c.collected, c.target);
              return (
                <div
                  key={c.slug}
                  onClick={() => openCampaignDetail(c)}
                  className="campaign-card group bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden cursor-pointer"
                >
                  <div className="overflow-hidden bg-slate-200 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.image}
                      alt={c.title}
                      className="w-full h-36 object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    {c.urgent && (
                      <span className="absolute top-2.5 left-2.5 bg-cta-amber text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                        Mendesak
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-bold bg-emerald-50 text-nu-green px-2 py-0.5 rounded-full shrink-0">
                        {c.category}
                      </span>
                      <a
                        href={buildLocationMapsUrl(c.location)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title={`Buka lokasi ${c.location} di Google Maps`}
                        className="inline-flex items-center gap-1 text-slate-500 hover:text-nu-green hover:underline truncate transition"
                      >
                        <MapPin className="w-3 h-3 text-nu-green shrink-0" />
                        <span className="truncate">{c.location}</span>
                      </a>
                    </div>
                    <h3 className="font-heading font-bold text-sm text-slate-900 leading-snug">
                      {c.title}
                    </h3>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="progress-fill bg-nu-green h-full rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs">
                      <strong className="text-nu-green">{formatRupiah(c.collected)}</strong>
                      <span className="text-slate-500">
                        {c.days_left > 0 ? `${c.days_left} hari lagi` : "Program berakhir"}
                      </span>
                    </div>
                  </div>
                </div>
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
