"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  IslamicDonation,
  Loader2,
  MapPin,
  Users,
} from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { api } from "@/lib/api";
import { calcProgress, formatRupiah } from "@/lib/format";
import { buildLocationMapsUrl } from "@/lib/maps";
import type { CampaignItem } from "@/types";

export default function CampaignStoryPage() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params.slug || "");
  const { data, openCheckout } = usePublicData();

  const cachedCampaign =
    data.campaigns.find((c) => c.slug === slug || c.id === slug) || null;
  const [remoteCampaign, setRemoteCampaign] = useState<CampaignItem | null>(null);
  const [resolvedSlug, setResolvedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    api
      .getPublicCampaign(slug)
      .then((res) => {
        if (!cancelled && res.success && res.data) {
          setRemoteCampaign(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setResolvedSlug(slug);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const campaign = remoteCampaign?.slug === slug ? remoteCampaign : cachedCampaign;
  const loading = Boolean(slug) && !campaign && resolvedSlug !== slug;

  if (loading) {
    return (
      <div className="flex-1 bg-white p-6 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-nu-green" />
        <span>Memuat cerita penggalangan dana...</span>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="flex-1 bg-white p-4 space-y-4">
        <Link
          href="/kampanye"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-nu-green hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Program</span>
        </Link>
        <div className="rounded-xl border border-slate-200 p-6 text-center space-y-3">
          <h1 className="font-heading font-bold text-lg text-slate-900">
            Program Donasi Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Program yang Anda cari mungkin telah selesai atau tautannya berubah.
          </p>
          <Link
            href="/kampanye"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-nu-green hover:bg-nu-green-dark text-white text-sm font-semibold transition-colors"
          >
            Lihat Program Aktif
          </Link>
        </div>
      </div>
    );
  }

  const campaignHref = `/kampanye/${encodeURIComponent(campaign.slug)}`;
  const pct = calcProgress(campaign.collected, campaign.target);
  const storyText = (campaign.story || "").trim();

  return (
    <div className="flex-1 pb-24 bg-white">
      <div className="sticky top-14 z-20 bg-white border-b border-slate-200 px-4 py-2.5 flex items-center gap-2.5">
        <Link
          href={campaignHref}
          className="inline-flex items-center justify-center p-1 -ml-1 rounded-lg text-slate-700 hover:text-nu-green hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke Detail Program"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="font-heading font-semibold text-sm text-slate-900 leading-tight truncate">
            Cerita Penggalangan Dana
          </p>
          <p className="text-[11px] text-slate-500 truncate">{campaign.title}</p>
        </div>
      </div>

      <article className="px-4 py-5 space-y-5">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-nu-green bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
              {campaign.category}
            </span>
            <a
              href={buildLocationMapsUrl(campaign.location)}
              target="_blank"
              rel="noopener noreferrer"
              title={`Buka lokasi ${campaign.location} di Google Maps`}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-nu-green hover:underline transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-nu-green shrink-0" />
              <span>{campaign.location}</span>
              <ExternalLink className="w-3 h-3 opacity-70 shrink-0" />
            </a>
          </div>

          <h1 className="font-editorial font-bold text-xl text-slate-900 leading-snug wrap-anywhere">
            {campaign.title}
          </h1>

          <div className="flex items-center gap-2.5 pt-0.5">
            <div className="w-8 h-8 rounded-full bg-white border border-slate-200 p-0.5 flex items-center justify-center overflow-hidden shrink-0">
              <Image
                src="/images/logo-lazisnu-jombang.webp"
                alt="Logo NU Care-LAZISNU Kabupaten Jombang"
                width={32}
                height={32}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-semibold text-xs text-slate-900 flex items-center gap-1">
                <span className="truncate">NU Care-LAZISNU PCNU Jombang</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-nu-green shrink-0" />
              </p>
              <p className="text-[11px] text-slate-500">Penggalang Dana Resmi Terverifikasi</p>
            </div>
          </div>

          {campaign.image && (
            <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10] w-full">
              <img
                src={campaign.image}
                alt={campaign.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </header>

        <div className="border-t border-slate-200 pt-4">
          {storyText ? (
            <div className="text-sm sm:text-[15px] text-slate-700 leading-8 whitespace-pre-line wrap-anywhere">
              {storyText}
            </div>
          ) : (
            <p className="text-sm text-slate-500 leading-relaxed">
              Cerita penggalangan dana belum tersedia untuk program ini.
            </p>
          )}
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <span className="font-heading font-bold tabular-nums text-base text-nu-green">
              {formatRupiah(campaign.collected)}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              dari target {formatRupiah(campaign.target)}
            </span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className="progress-fill h-full rounded-full"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600 pt-0.5">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-400" />
              <strong className="text-slate-900">{campaign.donors_count}</strong> Donasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-400" />
              {campaign.days_left > 0 ? (
                <>
                  <strong className="text-slate-900">{campaign.days_left}</strong> hari lagi
                </>
              ) : (
                <strong className="text-slate-900">Program selesai</strong>
              )}
            </span>
          </div>
        </div>
      </article>

      <div className="fixed bottom-[62px] left-1/2 -translate-x-1/2 w-full max-w-[480px] z-20 bg-white border-t border-slate-200 px-4 py-2.5 flex items-center gap-2.5">
        <Link
          href={campaignHref}
          className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold text-sm inline-flex items-center gap-1.5 hover:bg-slate-50 transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </Link>
        <button
          type="button"
          onClick={() => openCheckout(campaign)}
          className="flex-1 bg-cta-amber hover:bg-cta-amber-hover text-white font-semibold text-sm py-2.5 rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <IslamicDonation className="w-4 h-4" />
          <span>Donasi Sekarang</span>
        </button>
      </div>
    </div>
  );
}
