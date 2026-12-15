"use client";

import React from "react";
import Link from "next/link";
import { Images } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export default function KabarPage() {
  const { data } = usePublicData();

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-0.5">
          <h1 className="font-heading font-bold text-lg text-slate-900 leading-snug">
            Kabar Penyaluran &amp; Berita NU
          </h1>
          <p className="text-sm text-slate-600">
            Laporan kegiatan amil dan penyaluran dana ZIS di Kabupaten Jombang
          </p>
        </div>
        <Link
          href="/galeri"
          className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-nu-green border border-emerald-200 px-3 py-2 rounded-xl shrink-0 hover:bg-emerald-100 transition"
        >
          <Images className="w-4 h-4" strokeWidth={2.3} />
          <span>Galeri</span>
        </Link>
      </div>

      <div className="space-y-3.5">
        {data.news.map((n) => (
          <Link
            key={n.slug}
            href={`/berita/${n.slug}`}
            className="campaign-card block bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs"
          >
            <img
              src={n.image}
              alt={n.title}
              className="w-full h-44 object-cover bg-slate-200"
              loading="lazy"
            />
            <div className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-bold text-nu-green bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  {n.category}
                </span>
                <span>{n.date}</span>
              </div>
              <h2 className="font-heading font-bold text-[15px] text-slate-900 leading-snug">
                {n.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                {n.summary}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
