"use client";

import React from "react";
import { usePublicData } from "@/context/PublicDataContext";
import { calcProgress, formatRupiah } from "@/lib/format";

export default function KampanyePage() {
  const {
    data,
    searchQuery,
    selectedCategory,
    setSelectedCategory,
    openCampaignDetail,
  } = usePublicData();

  const q = searchQuery.toLowerCase().trim();
  const list = data.campaigns.filter((c) => {
    const matchCat = selectedCategory === "Semua" || c.category === selectedCategory;
    const matchQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="flex-1 p-4 space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
          Modul Anggota 3 — Kampanye Donasi
        </span>
        <h2 className="font-heading font-bold text-base text-slate-900">
          Daftar Kampanye Donasi Jombang
        </h2>
        <p className="text-xs text-slate-500">
          Pilih program kebaikan dan salurkan donasi Anda secara transparan.
        </p>
      </div>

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

      <div className="space-y-3">
        {list.map((c) => {
          const pct = calcProgress(c.collected, c.target);
          return (
            <div
              key={c.slug}
              onClick={() => openCampaignDetail(c)}
              className="campaign-card group bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden cursor-pointer"
            >
              <div className="overflow-hidden bg-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.image}
                  alt={c.title}
                  className="w-full h-36 object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <div className="p-3.5 space-y-2">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold bg-emerald-50 text-[#006837] px-2 py-0.5 rounded-full">
                    {c.category}
                  </span>
                  <span className="text-slate-400">{c.location}</span>
                </div>
                <h3 className="font-heading font-bold text-sm text-slate-900 leading-snug">
                  {c.title}
                </h3>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="progress-fill bg-[#006837] h-full rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <strong className="text-[#006837]">{formatRupiah(c.collected)}</strong>
                  <span className="text-slate-500">{c.days_left} hari lagi</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
