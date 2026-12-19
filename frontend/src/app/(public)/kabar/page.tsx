"use client";

import React from "react";
import Link from "next/link";
import { Images } from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";

export default function KabarPage() {
  const { data } = usePublicData();

  return (
    <div className="flex-1 bg-white p-4 space-y-4">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
        <div className="space-y-0.5">
          <h1 className="font-editorial font-bold text-xl text-slate-900 leading-snug">
            Kabar Penyaluran &amp; Berita
          </h1>
          <p className="text-xs text-slate-500">
            Laporan kegiatan amil dan penyaluran dana ZIS di Kabupaten Jombang
          </p>
        </div>
        <Link
          href="/galeri"
          className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white text-nu-green border border-emerald-200 px-3 py-1.5 rounded-lg shrink-0 hover:bg-emerald-50 transition-colors"
        >
          <Images className="w-4 h-4" strokeWidth={1.9} />
          <span>Galeri</span>
        </Link>
      </div>

      <div className="divide-y divide-slate-200">
        {data.news.map((n) => (
          <Link
            key={n.slug}
            href={`/berita/${n.slug}`}
            className="group block py-4 first:pt-0 space-y-2.5"
          >
            <div className="rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={n.image}
                alt={n.title}
                className="w-full h-44 object-cover"
                loading="lazy"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-nu-green bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  {n.category}
                </span>
                <span>{n.date}</span>
              </div>
              <h2 className="font-editorial font-bold text-base text-slate-900 group-hover:text-nu-green leading-snug transition-colors">
                {n.title}
              </h2>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-2">
                {n.summary}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
