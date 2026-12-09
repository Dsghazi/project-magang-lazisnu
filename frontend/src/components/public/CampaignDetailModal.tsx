"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowLeft, CheckCircle2, ExternalLink, MapPin, Share2 } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { calcProgress, formatRupiah } from "@/lib/format";
import { buildLocationMapsUrl } from "@/lib/maps";

export function CampaignDetailModal() {
  const { detailCampaign, closeCampaignDetail, openCheckout, data } = usePublicData();
  const [subTab, setSubTab] = useState<"cerita" | "kabar" | "donatur">("cerita");

  if (!detailCampaign) return null;

  const pct = calcProgress(detailCampaign.collected, detailCampaign.target);

  const handleShareWhatsApp = () => {
    const domain = data.settings.website_domain || "https://lazisnujombang.org";
    const text = encodeURIComponent(
      `Assalamualaikum, mari dukung program "${detailCampaign.title}" bersama NU Care-LAZISNU Kabupaten Jombang. Salurkan donasi terbaik Anda melalui tautan resmi ${domain}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/50 flex justify-center"
      onClick={closeCampaignDetail}
    >
      <div
        className="w-full max-w-[480px] bg-white h-full flex flex-col overflow-hidden animate-slide-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Detail Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-100 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={closeCampaignDetail}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-700 cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-heading font-bold text-sm text-slate-800 truncate max-w-[240px]">
            {detailCampaign.title}
          </span>
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="p-1.5 rounded-full hover:bg-emerald-50 text-[#006837] cursor-pointer"
            title="Bagikan ke WhatsApp"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto pb-24">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={detailCampaign.image}
            alt={detailCampaign.title}
            className="w-full h-52 object-cover bg-slate-200"
          />

          <div className="p-4 space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-block text-[10px] font-bold bg-emerald-50 text-[#006837] px-2.5 py-0.5 rounded-full">
                  {detailCampaign.badge}
                </span>
                <a
                  href={buildLocationMapsUrl(detailCampaign.location)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Buka lokasi ${detailCampaign.location} di Google Maps`}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-[#006837] px-2.5 py-0.5 rounded-full transition"
                >
                  <MapPin className="w-3 h-3 text-[#006837] shrink-0" />
                  <span>{detailCampaign.location}</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-70 shrink-0" />
                </a>
              </div>
              <h2 className="font-heading font-extrabold text-base text-slate-900 mt-1.5 leading-snug">
                {detailCampaign.title}
              </h2>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex justify-between items-baseline gap-2">
                <span className="font-heading font-extrabold text-lg text-[#006837]">
                  {formatRupiah(detailCampaign.collected)}
                </span>
                <span className="text-xs text-slate-500">
                  dari target {formatRupiah(detailCampaign.target)}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
                <div
                  className="progress-fill bg-[#006837] h-full rounded-full"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-600 mt-2">
                <span>
                  <strong>{detailCampaign.donors_count}</strong> Donatur
                </span>
                <span>
                  <strong>{detailCampaign.days_left}</strong> hari lagi
                </span>
              </div>
            </div>

            {/* Lembaga Penggalang Terverifikasi */}
            <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-white border border-emerald-100 shadow-xs p-0.5 flex items-center justify-center overflow-hidden shrink-0">
                <Image
                  src="/images/logo-lazisnu-jombang.webp"
                  alt="Logo NU Care-LAZISNU Kabupaten Jombang"
                  width={40}
                  height={40}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="font-bold text-xs text-slate-900 flex items-center gap-1">
                  NU Care-LAZISNU PCNU Jombang
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#006837]" />
                </p>
                <p className="text-[11px] text-slate-500">
                  Lembaga Amil Zakat Resmi Terverifikasi
                </p>
              </div>
            </div>

            {/* Sub-tabs Cerita / Kabar / Donatur */}
            <div className="grid grid-cols-3 border-b border-slate-200 text-xs font-bold text-center">
              <button
                type="button"
                onClick={() => setSubTab("cerita")}
                className={`py-2.5 border-b-2 transition cursor-pointer ${
                  subTab === "cerita"
                    ? "border-[#006837] text-[#006837]"
                    : "border-transparent text-slate-400"
                }`}
              >
                Cerita
              </button>
              <button
                type="button"
                onClick={() => setSubTab("kabar")}
                className={`py-2.5 border-b-2 transition cursor-pointer ${
                  subTab === "kabar"
                    ? "border-[#006837] text-[#006837]"
                    : "border-transparent text-slate-400"
                }`}
              >
                Kabar ({detailCampaign.updates.length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab("donatur")}
                className={`py-2.5 border-b-2 transition cursor-pointer ${
                  subTab === "donatur"
                    ? "border-[#006837] text-[#006837]"
                    : "border-transparent text-slate-400"
                }`}
              >
                Donatur ({detailCampaign.donors_count})
              </button>
            </div>

            {subTab === "cerita" && (
              <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
                <p>{detailCampaign.story}</p>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-900">
                  <strong>Komitmen Transparansi:</strong> Seluruh dana dihimpun dan disalurkan oleh
                  NU Care-LAZISNU PCNU Kabupaten Jombang dengan laporan audit terbuka.
                </div>
              </div>
            )}

            {subTab === "kabar" && (
              <div className="space-y-3">
                {detailCampaign.updates.map((u, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-[#006837]">{u.date}</span>
                    <p className="text-xs font-semibold text-slate-800 mt-0.5">{u.title}</p>
                  </div>
                ))}
              </div>
            )}

            {subTab === "donatur" && (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-slate-50 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-slate-800">Hamba Allah</p>
                    <p className="text-[10px] text-slate-400">Baru saja</p>
                  </div>
                  <strong className="text-[#006837]">Rp 100.000</strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-slate-800">M. Syafi&apos;i (Peterongan)</p>
                    <p className="text-[10px] text-slate-400">1 jam lalu</p>
                  </div>
                  <strong className="text-[#006837]">Rp 250.000</strong>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Bottom Donate CTA */}
        <div className="absolute bottom-0 inset-x-0 bg-white border-t border-slate-200 p-3 flex gap-2.5">
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="px-3.5 py-3 rounded-xl border border-emerald-600 text-[#006837] font-semibold text-xs flex items-center gap-1.5 hover:bg-emerald-50 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Bagikan</span>
          </button>
          <button
            type="button"
            onClick={() => openCheckout(detailCampaign)}
            className="flex-1 bg-[#D97706] hover:bg-amber-700 text-white font-bold text-sm py-3 rounded-xl shadow-md transition active:scale-[0.98] cursor-pointer"
          >
            Donasi Sekarang
          </button>
        </div>
      </div>
    </div>
  );
}
