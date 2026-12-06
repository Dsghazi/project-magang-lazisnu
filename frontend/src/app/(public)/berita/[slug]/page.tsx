"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export default function BeritaDetailPage() {
  const params = useParams<{ slug: string }>();
  const { data } = usePublicData();
  const article = data.news.find((n) => n.slug === params.slug) || data.news[0];

  return (
    <div className="flex-1 p-4 space-y-4">
      <Link
        href="/kabar"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006837] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Kabar Penyaluran
      </Link>

      <article className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-48 object-cover bg-slate-200"
        />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="font-bold text-[#006837] bg-emerald-50 px-2 py-0.5 rounded">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {article.date}
            </span>
          </div>
          <h1 className="font-heading font-extrabold text-base text-slate-900 leading-snug">
            {article.title}
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
            {article.content || article.summary}
          </p>
        </div>
      </article>
    </div>
  );
}
