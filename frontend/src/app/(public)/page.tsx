"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HeartHandshake,
  ShieldAlert,
  Utensils,
  Wallet,
  Wheat,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { calcProgress, formatRupiah } from "@/lib/format";

export default function HomePage() {
  const router = useRouter();
  const {
    data,
    searchQuery,
    selectedCategory,
    setSelectedCategory,
    openCampaignDetail,
    aamiinLiked,
    toggleAamiin,
  } = usePublicData();

  const [carouselIdx, setCarouselIdx] = useState(0);

  // Auto-slide banner tiap 5 detik (sama seperti prototipe tim)
  useEffect(() => {
    if (data.banners.length <= 1) return;
    const timer = setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % data.banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [data.banners.length]);

  const urgentCampaigns = data.campaigns.filter((c) => c.urgent);

  const q = searchQuery.toLowerCase().trim();
  const filteredCampaigns = data.campaigns.filter((c) => {
    const matchCat =
      selectedCategory === "Semua" || c.category === selectedCategory;
    const matchQuery =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const handleBannerAction = (actionType: string, campaignSlug?: string | null) => {
    if (actionType === "kalkulator") {
      router.push("/kalkulator");
    } else if (campaignSlug) {
      openCampaignDetail(campaignSlug);
    }
  };

  return (
    <div className="flex-1">
      {/* Hero Carousel Banner */}
      <section className="bg-gradient-to-b from-[#006837] to-slate-50 pt-1 pb-3 px-4">
        <div className="relative overflow-hidden rounded-2xl shadow-md bg-emerald-900">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${carouselIdx * 100}%)` }}
          >
            {data.banners.map((b) => (
              <div
                key={b.id}
                className={`w-full shrink-0 bg-gradient-to-r ${b.bg_gradient} text-white p-4 flex flex-col justify-between min-h-[156px]`}
              >
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full mb-1.5">
                    {b.tag}
                  </span>
                  <h2 className="font-heading font-extrabold text-base leading-snug">
                    {b.title}
                  </h2>
                  <p className="text-xs text-emerald-100 mt-1 line-clamp-2">
                    {b.subtitle}
                  </p>
                </div>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => handleBannerAction(b.action_type, b.campaign_slug)}
                    className="bg-[#D97706] hover:bg-amber-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow transition cursor-pointer"
                  >
                    {b.cta_text} →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Carousel Dots */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
            {data.banners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setCarouselIdx(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === carouselIdx ? "w-5 bg-white" : "w-1.5 bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5 Ikon Layanan Cepat ZIS */}
      <section className="px-4 py-3 bg-white border-b border-slate-100">
        <div className="grid grid-cols-5 gap-1 text-center">
          <Link href="/kalkulator?type=penghasilan" className="quick-menu-btn group">
            <div className="quick-icon bg-emerald-50 text-[#006837] group-hover:bg-[#006837] group-hover:text-white">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-slate-700 leading-tight block mt-1.5">
              Zakat Maal
            </span>
          </Link>

          <Link href="/kalkulator?type=fitrah" className="quick-menu-btn group">
            <div className="quick-icon bg-teal-50 text-teal-700 group-hover:bg-teal-700 group-hover:text-white">
              <Wheat className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-slate-700 leading-tight block mt-1.5">
              Zakat Fitrah
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setSelectedCategory("Yatim & Dhuafa")}
            className="quick-menu-btn group cursor-pointer"
          >
            <div className="quick-icon bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-slate-700 leading-tight block mt-1.5">
              Santunan Yatim
            </span>
          </button>

          <Link href="/kalkulator?type=fidyah" className="quick-menu-btn group">
            <div className="quick-icon bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white">
              <Utensils className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-slate-700 leading-tight block mt-1.5">
              Bayar Fidyah
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setSelectedCategory("Bencana")}
            className="quick-menu-btn group cursor-pointer"
          >
            <div className="quick-icon bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-slate-700 leading-tight block mt-1.5">
              Tanggap Bencana
            </span>
          </button>
        </div>
      </section>

      {/* Program Mendesak (Horizontal Scroll ala Kitabisa) */}
      <section className="py-4 bg-white mt-2 border-y border-slate-100">
        <div className="px-4 flex items-center justify-between mb-3">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full mb-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping" /> Mendesak
            </span>
            <h2 className="font-heading font-bold text-base text-slate-900">
              Penggalangan Dana Darurat
            </h2>
          </div>
          <Link
            href="/kampanye"
            className="text-xs font-semibold text-[#006837] hover:underline"
          >
            Lihat semua
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto px-4 pb-2 no-scrollbar snap-x">
          {urgentCampaigns.map((c) => {
            const pct = calcProgress(c.collected, c.target);
            return (
              <div
                key={c.slug}
                onClick={() => openCampaignDetail(c)}
                className="campaign-card w-[245px] shrink-0 snap-start bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden cursor-pointer"
              >
                <div className="relative h-28 bg-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.image}
                    alt={c.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute top-2 left-2 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {c.days_left} hari lagi
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-[10px] font-semibold text-[#006837] flex items-center gap-1">
                    <span>NU Care-LAZISNU Jombang</span> ✓
                  </p>
                  <h3 className="font-heading font-bold text-xs text-slate-900 line-clamp-2 mt-0.5 min-h-[32px]">
                    {c.title}
                  </h3>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                    <div
                      className="progress-fill bg-[#006837] h-full rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-end mt-2">
                    <div>
                      <p className="text-[10px] text-slate-400">Terkumpul</p>
                      <p className="font-bold text-xs text-[#006837]">
                        {formatRupiah(c.collected)}
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {pct}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dampak & Transparansi Penyaluran Jombang */}
      <section className="mx-4 my-3 p-3.5 rounded-2xl bg-gradient-to-r from-[#0A4D2E] to-[#006837] text-white shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
            Jangkauan Manfaat Jombang
          </span>
          <span className="text-[10px] bg-white/15 px-2 py-0.5 rounded-full">
            {data.settings.legal_badge || "Terverifikasi Baznas & Kemenag"}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center divide-x divide-white/15">
          {data.statistics.slice(0, 3).map((stat) => (
            <div key={stat.id}>
              <p className="font-heading font-extrabold text-base">{stat.value}</p>
              <p className="text-[10px] text-emerald-100">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Filter Kategori + Daftar Program Pilihan */}
      <section className="py-4 bg-white border-t border-slate-100">
        <div className="px-4 mb-3">
          <h2 className="font-heading font-bold text-base text-slate-900">
            Pilih Program Kebaikan
          </h2>
          <p className="text-xs text-slate-500">
            Salurkan ZIS Anda tepat sasaran ke seluruh kecamatan di Jombang
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 no-scrollbar">
          {data.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cat-pill cursor-pointer ${
                selectedCategory === cat ? "active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Vertical Campaign Cards */}
        <div className="px-4 space-y-3">
          {filteredCampaigns.length === 0 ? (
            <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <p className="text-sm font-semibold text-slate-600">
                Program tidak ditemukan
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Coba kata kunci atau kategori lainnya
              </p>
            </div>
          ) : (
            filteredCampaigns.map((c) => {
              const pct = calcProgress(c.collected, c.target);
              return (
                <div
                  key={c.slug}
                  onClick={() => openCampaignDetail(c)}
                  className="campaign-card flex gap-3 bg-white p-2.5 rounded-2xl border border-slate-100 shadow-sm cursor-pointer"
                >
                  <div className="w-28 h-24 rounded-xl overflow-hidden bg-slate-200 shrink-0 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.image}
                      alt={c.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute bottom-1 left-1 bg-black/65 text-white text-[9px] px-1.5 py-0.5 rounded">
                      {c.category}
                    </span>
                  </div>
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <p className="text-[10px] text-slate-500 truncate">{c.location}</p>
                      <h3 className="font-heading font-bold text-xs text-slate-900 line-clamp-2 leading-snug mt-0.5">
                        {c.title}
                      </h3>
                    </div>
                    <div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="progress-fill bg-[#006837] h-full rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-1.5 text-[11px]">
                        <div>
                          <span className="text-slate-400 text-[10px]">Terkumpul </span>
                          <strong className="text-[#006837]">
                            {formatRupiah(c.collected)}
                          </strong>
                        </div>
                        <span className="text-slate-400 text-[10px]">
                          {c.days_left} hari
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Doa-Doa #OrangBaik (Interaktif Aamiin) */}
      <section className="py-4 px-4 bg-slate-50 border-t border-slate-200/70">
        <div className="mb-3">
          <h2 className="font-heading font-bold text-base text-slate-900">
            Doa-Doa #OrangBaik Jombang
          </h2>
          <p className="text-xs text-slate-500">
            Klik Aamiin untuk mengaminkan doa sesama donatur
          </p>
        </div>
        <div className="space-y-2.5">
          {data.prayers.map((p) => {
            const liked = Boolean(aamiinLiked[p.id]);
            const count = p.aamiin_count + (liked ? 1 : 0);
            return (
              <div
                key={p.id}
                className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 text-[#006837] font-bold text-xs flex items-center justify-center shrink-0">
                    {p.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-800 truncate">{p.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {p.time} • {p.campaign_title}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  &ldquo;{p.message}&rdquo;
                </p>
                <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {count} orang mengaminkan
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleAamiin(p.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full transition cursor-pointer ${
                      liked
                        ? "bg-[#006837] text-white"
                        : "bg-emerald-50 text-[#006837] hover:bg-emerald-100"
                    }`}
                  >
                    <span>🤲 Aamiin</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
