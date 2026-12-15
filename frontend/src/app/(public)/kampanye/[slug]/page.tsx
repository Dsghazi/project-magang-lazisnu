"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  HeartHandshake,
  Loader2,
  MapPin,
  Share2,
  Users,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import {
  resolvePublicShareUrl,
  SocialShareBar,
  SocialShareModal,
} from "@/components/public/SocialShareSheet";
import { api } from "@/lib/api";
import { calcProgress, formatRupiah } from "@/lib/format";
import { buildLocationMapsUrl } from "@/lib/maps";
import type { CampaignItem } from "@/types";

export default function CampaignDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params.slug || "");
  const { data, openCheckout } = usePublicData();

  const cachedCampaign =
    data.campaigns.find((c) => c.slug === slug || c.id === slug) || null;
  const [remoteCampaign, setRemoteCampaign] = useState<CampaignItem | null>(null);
  const [resolvedSlug, setResolvedSlug] = useState<string | null>(null);
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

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
        <span>Memuat halaman program donasi...</span>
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
          <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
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
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-nu-green hover:bg-nu-green-dark text-white text-sm font-semibold transition"
          >
            Lihat Program Aktif
          </Link>
        </div>
      </div>
    );
  }

  const pct = calcProgress(campaign.collected, campaign.target);
  const storyText = (campaign.story || "").trim();
  const hasStory = storyText.length > 0;
  const isLongStory = storyText.length > 260;
  const showImageOverlay = campaign.show_overlay_text !== false;
  const recentDonors = campaign.recent_donors || [];

  const shareUrl = resolvePublicShareUrl(
    `/kampanye/${encodeURIComponent(campaign.slug)}`,
    data.settings.website_domain
  );
  const shareText = `Mari bantu program "${campaign.title}" bersama NU Care-LAZISNU Kabupaten Jombang:`;

  return (
    <div className="flex-1 pb-24 bg-white">
      <div className="sticky top-14 z-20 bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2">
        <Link
          href="/kampanye"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-nu-green transition shrink-0"
          aria-label="Kembali ke Program"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2.2} />
        </Link>
        <p className="font-heading font-semibold text-xs sm:text-sm text-slate-800 truncate flex-1">
          {campaign.title}
        </p>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          aria-label="Bagikan program"
          className="p-1.5 rounded-lg text-nu-green hover:bg-emerald-50 cursor-pointer transition shrink-0"
        >
          <Share2 className="w-4 h-4" strokeWidth={2.2} />
        </button>
      </div>

      <div className="bg-slate-100 relative aspect-[16/10] w-full overflow-hidden">
        {campaign.image ? (
          <img
            src={campaign.image}
            alt={campaign.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-nu-green-dark text-emerald-100 text-sm font-medium">
            NU Care-LAZISNU Kabupaten Jombang
          </div>
        )}
        {showImageOverlay && campaign.urgent && (
          <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-semibold px-2.5 py-0.5 rounded-full">
            Mendesak
          </span>
        )}
      </div>

      <section className="px-4 py-4 space-y-3 bg-white">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-nu-green bg-emerald-50 px-2.5 py-0.5 rounded-full">
            {campaign.category}
          </span>
          <a
            href={buildLocationMapsUrl(campaign.location)}
            target="_blank"
            rel="noopener noreferrer"
            title={`Buka lokasi ${campaign.location} di Google Maps`}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-nu-green hover:underline transition"
          >
            <MapPin className="w-3.5 h-3.5 text-nu-green shrink-0" strokeWidth={2.2} />
            <span>{campaign.location}</span>
            <ExternalLink className="w-3 h-3 opacity-70 shrink-0" />
          </a>
        </div>

        <h1 className="font-heading font-bold text-lg text-slate-900 leading-snug">
          {campaign.title}
        </h1>

        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="font-heading font-bold text-xl text-nu-green">
              {formatRupiah(campaign.collected)}
            </span>
            <span className="text-xs text-slate-500">
              terkumpul dari {formatRupiah(campaign.target)}
            </span>
          </div>

          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="progress-fill h-full rounded-full"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 pt-0.5">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-400" strokeWidth={2.2} />
              <strong className="text-slate-900">{campaign.donors_count}</strong> Donasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-400" strokeWidth={2.2} />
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
      </section>

      <div className="ktb-divider" />

      <section className="px-4 py-3.5 bg-white space-y-2.5">
        <p className="text-xs font-semibold text-slate-500">Penggalang Dana</p>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white border border-slate-200 p-1 flex items-center justify-center overflow-hidden shrink-0">
            <Image
              src="/images/logo-lazisnu-jombang.webp"
              alt="Logo NU Care-LAZISNU Kabupaten Jombang"
              width={40}
              height={40}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="font-heading font-semibold text-sm text-slate-900 flex items-center gap-1.5">
              <span className="truncate">NU Care-LAZISNU PCNU Jombang</span>
              <CheckCircle2 className="w-4 h-4 text-nu-green shrink-0" strokeWidth={2.3} />
            </p>
            <p className="text-xs text-slate-500">
              Lembaga Amil Zakat resmi terverifikasi
            </p>
          </div>
        </div>
      </section>

      {hasStory && (
        <>
          <div className="ktb-divider" />

          <section className="px-4 py-4 bg-white space-y-3">
            <h2 className="font-heading font-bold text-base text-slate-900">
              Cerita Penggalangan Dana
            </h2>

            <div
              className={`relative ${
                isLongStory && !storyExpanded ? "max-h-36 overflow-hidden" : ""
              }`}
            >
              <div className="text-sm text-slate-700 leading-7 whitespace-pre-line">
                {storyText}
              </div>
              {isLongStory && !storyExpanded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white to-transparent pointer-events-none"
                />
              )}
            </div>

            {isLongStory && (
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setStoryExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-nu-green hover:underline cursor-pointer"
                >
                  <span>
                    {storyExpanded ? "Sembunyikan cerita" : "Baca selengkapnya"}
                  </span>
                  {storyExpanded ? (
                    <ChevronUp className="w-4 h-4" strokeWidth={2.2} />
                  ) : (
                    <ChevronDown className="w-4 h-4" strokeWidth={2.2} />
                  )}
                </button>
              </div>
            )}
          </section>
        </>
      )}

      <div className="ktb-divider" />

      <section className="px-4 py-4 bg-white space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading font-bold text-base text-slate-900">
            Kabar Terbaru
          </h2>
          {campaign.updates.length > 0 && (
            <span className="text-xs text-slate-500">
              {campaign.updates.length} pembaruan
            </span>
          )}
        </div>

        {campaign.updates.length === 0 ? (
          <p className="text-sm text-slate-500 py-2">
            Belum ada kabar penyaluran terbaru.
          </p>
        ) : (
          <div className="space-y-3">
            {campaign.updates.map((u, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-nu-green">
                  <Calendar className="w-3.5 h-3.5" strokeWidth={2.2} />
                  {u.date}
                </span>
                <p className="font-heading text-sm font-bold text-slate-900 leading-snug">
                  {u.title}
                </p>
                {u.content && (
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {u.content}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="ktb-divider" />

      <section className="px-4 py-4 bg-white space-y-3">
        <h2 className="font-heading font-bold text-base text-slate-900">
          Donasi ({campaign.donors_count})
        </h2>

        {recentDonors.length === 0 ? (
          <p className="text-sm text-slate-500 py-2">
            Jadilah donatur pertama untuk program kebaikan ini.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentDonors.map((d) => (
              <div key={d.id} className="py-3 first:pt-1 last:pb-1 space-y-1.5">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-50 text-nu-green font-bold text-xs flex items-center justify-center shrink-0">
                    {d.name.trim().charAt(0).toUpperCase() || "H"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-slate-900 truncate">
                      {d.name}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Berdonasi sebesar{" "}
                      <strong className="text-slate-900">
                        {formatRupiah(d.amount)}
                      </strong>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{d.time}</p>
                  </div>
                </div>
                {d.prayer && (
                  <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2 leading-relaxed ml-12">
                    &ldquo;{d.prayer}&rdquo;
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="ktb-divider" />

      <section className="px-4 py-4 bg-white">
        <SocialShareBar
          title={campaign.title}
          text={shareText}
          url={shareUrl}
          heading="Bagikan Program Ini"
        />
      </section>

      <div className="fixed bottom-[57px] left-1/2 -translate-x-1/2 w-full max-w-[480px] z-20 bg-white border-t border-slate-200 px-4 py-2.5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="px-4 py-3 rounded-xl border border-nu-green text-nu-green font-semibold text-sm inline-flex items-center gap-1.5 hover:bg-emerald-50 cursor-pointer transition shrink-0"
        >
          <Share2 className="w-4 h-4" strokeWidth={2.2} />
          <span>Bagikan</span>
        </button>
        <button
          type="button"
          onClick={() => openCheckout(campaign)}
          className="flex-1 bg-cta-amber hover:bg-cta-amber-hover text-white font-bold text-sm py-3 rounded-xl inline-flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer"
        >
          <HeartHandshake className="w-4 h-4" strokeWidth={2.2} />
          <span>Donasi Sekarang</span>
        </button>
      </div>

      <SocialShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={campaign.title}
        text={shareText}
        url={shareUrl}
      />
    </div>
  );
}
