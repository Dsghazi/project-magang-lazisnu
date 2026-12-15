"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, Share2 } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import {
  resolvePublicShareUrl,
  SocialShareBar,
  SocialShareModal,
} from "@/components/public/SocialShareSheet";

export default function BeritaDetailPage() {
  const params = useParams<{ slug: string }>();
  const { data } = usePublicData();
  const [shareOpen, setShareOpen] = useState(false);
  const article = data.news.find((n) => n.slug === params.slug) || data.news[0];

  const shareUrl = resolvePublicShareUrl(
    `/berita/${encodeURIComponent(article.slug)}`,
    data.settings.website_domain
  );
  const shareText = `${article.title} - Kabar NU Care-LAZISNU Kabupaten Jombang:`;

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/kabar"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-nu-green hover:underline"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2.4} />
          <span>Kembali ke Kabar</span>
        </Link>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-nu-green text-xs font-bold cursor-pointer transition"
        >
          <Share2 className="w-4 h-4" strokeWidth={2.3} />
          <span>Bagikan</span>
        </button>
      </div>

      <article className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-52 object-cover bg-slate-200"
        />
        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-bold text-nu-green bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-nu-green" strokeWidth={2.2} />
              {article.date}
            </span>
          </div>
          <h1 className="font-heading font-bold text-lg sm:text-xl text-slate-900 leading-snug">
            {article.title}
          </h1>
          <div className="text-sm text-slate-700 leading-7 whitespace-pre-line">
            {article.content || article.summary}
          </div>
        </div>
      </article>

      <SocialShareBar
        title={article.title}
        text={shareText}
        url={shareUrl}
        heading="Bagikan Kabar Ini"
      />

      <SocialShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={article.title}
        text={shareText}
        url={shareUrl}
      />
    </div>
  );
}
