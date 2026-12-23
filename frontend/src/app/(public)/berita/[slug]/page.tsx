"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, Share2 } from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import {
  resolvePublicShareUrl,
  SocialShareModal,
} from "@/components/public/SocialShareSheet";

export default function BeritaDetailPage() {
  const params = useParams<{ slug: string }>();
  const { data } = usePublicData();
  const [shareOpen, setShareOpen] = useState(false);
  const article = data.news.find((n) => n.slug === params.slug) || data.news[0];

  if (!article) {
    return (
      <div className="flex-1 bg-white p-4 space-y-4">
        <Link
          href="/kabar"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-nu-green hover:underline"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.9} />
          <span>Kembali ke Kabar</span>
        </Link>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center space-y-1.5">
          <p className="font-heading font-semibold text-sm text-slate-800">
            Artikel kabar tidak ditemukan
          </p>
          <p className="text-xs text-slate-500">
            Silakan kembali ke halaman Kabar untuk melihat daftar berita terbaru.
          </p>
        </div>
      </div>
    );
  }

  const shareUrl = resolvePublicShareUrl(
    `/berita/${encodeURIComponent(article.slug)}`,
    data.settings.website_domain
  );
  const shareText = `${article.title} - Kabar NU Care-LAZISNU Kabupaten Jombang:`;

  return (
    <div className="flex-1 bg-white p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <Link
          href="/kabar"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-nu-green hover:underline"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.9} />
          <span>Kembali ke Kabar</span>
        </Link>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer transition-colors shrink-0"
        >
          <Share2 className="w-3.5 h-3.5 text-nu-green" strokeWidth={1.9} />
          <span>Bagikan</span>
        </button>
      </div>

      <article className="space-y-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-nu-green bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-nu-green" strokeWidth={1.9} />
              {article.date}
            </span>
          </div>
          <h1 className="font-editorial font-bold text-xl sm:text-2xl text-slate-900 leading-snug wrap-anywhere">
            {article.title}
          </h1>
        </div>

        <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
          <img
            src={article.image}
            alt={article.title}
            className="w-full h-52 object-cover"
          />
        </div>

        <div className="text-sm text-slate-700 leading-7 whitespace-pre-line wrap-anywhere">
          {article.content || article.summary}
        </div>
      </article>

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
