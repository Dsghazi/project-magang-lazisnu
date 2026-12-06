"use client";

import React, { useState } from "react";
import { Camera, Film } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export default function GaleriPage() {
  const { data } = usePublicData();
  const [tab, setTab] = useState<"photo" | "video">("photo");

  const photos = data.campaigns.map((c) => ({
    id: c.slug,
    title: c.title,
    category: c.category,
    image: c.image,
  }));

  return (
    <div className="flex-1 p-4 space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
          Modul Anggota 4 — Publikasi
        </span>
        <h2 className="font-heading font-bold text-base text-slate-900">
          Galeri Foto &amp; Video Penyaluran
        </h2>
        <p className="text-xs text-slate-500">
          Dokumentasi aksi sosial dan penyaluran ZIS NU Care-LAZISNU Kabupaten Jombang.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab("photo")}
          className={`py-2 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer ${
            tab === "photo" ? "bg-white text-[#006837] shadow-sm" : "text-slate-500"
          }`}
        >
          <Camera className="w-3.5 h-3.5" /> Galeri Foto
        </button>
        <button
          type="button"
          onClick={() => setTab("video")}
          className={`py-2 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer ${
            tab === "video" ? "bg-white text-[#006837] shadow-sm" : "text-slate-500"
          }`}
        >
          <Film className="w-3.5 h-3.5" /> Galeri Video
        </button>
      </div>

      {tab === "photo" ? (
        <div className="grid grid-cols-2 gap-2.5">
          {photos.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.title} className="w-full h-28 object-cover" />
              <div className="p-2.5">
                <span className="text-[9px] font-bold text-[#006837] bg-emerald-50 px-1.5 py-0.5 rounded">
                  {item.category}
                </span>
                <p className="text-[11px] font-bold text-slate-800 line-clamp-2 mt-1">
                  {item.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-6 text-center border border-dashed border-slate-200">
          <Film className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="font-heading font-bold text-xs text-slate-700">
            Galeri Video Siap Diisi oleh Anggota 4
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Hubungkan ke tabel `galleries` (type = video) dan YouTube embed PCNU Jombang.
          </p>
        </div>
      )}
    </div>
  );
}
