"use client";

import React from "react";
import Link from "next/link";
import { Images } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export default function KabarPage() {
  const { data } = usePublicData();

  return (
    <div className="flex-1 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-heading font-bold text-base text-slate-900">
            Kabar Penyaluran &amp; Berita NU
          </h2>
          <p className="text-xs text-slate-500">
            Laporan kegiatan amil dan penyaluran dana ZIS di Kabupaten Jombang
          </p>
        </div>
        <Link
          href="/galeri"
          className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-[#006837] px-2.5 py-1.5 rounded-xl shrink-0 hover:bg-emerald-100"
        >
          <Images className="w-3.5 h-3.5" />
          Galeri
        </Link>
      </div>

      <div className="space-y-3">
        {data.news.map((n) => (
          <Link
            key={n.slug}
            href={`/berita/${n.slug}`}
            className="block bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:border-emerald-200 transition"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={n.image}
              alt={n.title}
              className="w-full h-40 object-cover bg-slate-200"
              loading="lazy"
            />
            <div className="p-3.5">
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <span className="font-bold text-[#006837] bg-emerald-50 px-2 py-0.5 rounded">
                  {n.category}
                </span>
                <span>{n.date}</span>
              </div>
              <h3 className="font-heading font-bold text-sm text-slate-900 mt-1.5 leading-snug">
                {n.title}
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
