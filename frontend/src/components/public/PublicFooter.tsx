"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin, MessageCircle, Share2 } from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import {
  resolvePublicShareUrl,
  SocialShareModal,
} from "@/components/public/SocialShareSheet";
import { buildOfficeMapsUrl, DEFAULT_OFFICE_ADDRESS } from "@/lib/maps";

export function PublicFooter() {
  const { data } = usePublicData();
  const [shareOpen, setShareOpen] = useState(false);
  const s = data.settings;

  const officeAddress = s.office_address || DEFAULT_OFFICE_ADDRESS;
  const officeMapsHref = buildOfficeMapsUrl(officeAddress, s.office_maps_url);

  const waHref = `https://wa.me/${s.whatsapp_number || "628986045000"}?text=${encodeURIComponent(
    "Assalamualaikum Admin LAZISNU Jombang, saya ingin konsultasi layanan ZIS"
  )}`;

  const siteShareUrl = resolvePublicShareUrl("/", s.website_domain);
  const siteShareText =
    "Salurkan Zakat, Infak, Sedekah & Fidyah melalui NU Care-LAZISNU Kabupaten Jombang:";

  return (
    <footer className="no-print mt-auto bg-slate-50 border-t border-slate-200 px-4 py-6 text-xs text-slate-600">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center overflow-hidden shrink-0">
          <Image
            src="/images/logo-lazisnu-jombang.webp"
            alt="Logo NU Care-LAZISNU Kabupaten Jombang"
            width={40}
            height={40}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="font-heading font-bold text-sm text-slate-900 leading-tight">
            {s.site_name || "NU Care-LAZISNU Jombang"}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {s.legal_badge || "Terverifikasi Baznas & Kemenag RI"}
          </p>
        </div>
      </div>

      <a
        href={officeMapsHref}
        target="_blank"
        rel="noopener noreferrer"
        title="Buka lokasi kantor di Google Maps"
        className="group mt-3 text-xs text-slate-600 hover:text-nu-green leading-relaxed flex items-start gap-2 transition-colors"
      >
        <MapPin className="w-4 h-4 text-nu-green shrink-0 mt-0.5" strokeWidth={1.9} />
        <span className="group-hover:underline">
          {officeAddress}
          <ExternalLink className="w-3 h-3 inline-block ml-1 opacity-70 align-text-top" />
        </span>
      </a>

      <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-slate-200 text-xs">
        <div className="space-y-1.5">
          <p className="font-semibold text-slate-900">Layanan ZIS</p>
          <ul className="space-y-1.5 text-slate-600">
            <li><Link href="/form-sedekah?jenis=zakat%20fitrah" className="hover:text-nu-green">Zakat Fitrah</Link></li>
            <li><Link href="/form-sedekah?jenis=zakat%20maal" className="hover:text-nu-green">Zakat Maal</Link></li>
            <li><Link href="/form-sedekah?jenis=sedekah" className="hover:text-nu-green">Sedekah</Link></li>
            <li><Link href="/form-sedekah?jenis=fidyah" className="hover:text-nu-green">Fidyah</Link></li>
          </ul>
        </div>
        <div className="space-y-1.5">
          <p className="font-semibold text-slate-900">Donasi &amp; NPWZ</p>
          <ul className="space-y-1.5 text-slate-600">
            <li><Link href="/kampanye" className="hover:text-nu-green">Program</Link></li>
            <li><Link href="/npwz" className="hover:text-nu-green">Kartu NPWZ</Link></li>
            <li><Link href="/masuk" className="hover:text-nu-green">Masuk Donatur</Link></li>
            <li><Link href="/daftar" className="hover:text-nu-green">Daftar Donatur</Link></li>
          </ul>
        </div>
        <div className="space-y-1.5">
          <p className="font-semibold text-slate-900">Lembaga</p>
          <ul className="space-y-1.5 text-slate-600">
            <li><Link href="/profil" className="hover:text-nu-green">Profil &amp; Visi</Link></li>
            <li><Link href="/galeri" className="hover:text-nu-green">Galeri</Link></li>
            <li><Link href="/faq" className="hover:text-nu-green">Bantuan (FAQ)</Link></li>
            <li><Link href="/kontak" className="hover:text-nu-green">Kontak</Link></li>
          </ul>
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-nu-green bg-white hover:bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.9} />
          <span>WA {s.whatsapp_display || "+62 898-6045-000"}</span>
        </a>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" strokeWidth={1.9} />
          <span>Bagikan</span>
        </button>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500">
        <span>© 2026 NU Care-LAZISNU PCNU Kab. Jombang</span>
      </div>

      <SocialShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={s.site_name || "NU Care-LAZISNU Kabupaten Jombang"}
        text={siteShareText}
        url={siteShareUrl}
      />
    </footer>
  );
}
