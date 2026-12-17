"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { buildOfficeMapsUrl, DEFAULT_OFFICE_ADDRESS } from "@/lib/maps";

export function PublicFooter() {
  const { data, isApiConnected } = usePublicData();
  const s = data.settings;

  const officeAddress = s.office_address || DEFAULT_OFFICE_ADDRESS;
  const officeMapsHref = buildOfficeMapsUrl(officeAddress, s.office_maps_url);

  const waHref = `https://wa.me/${s.whatsapp_number || "628986045000"}?text=${encodeURIComponent(
    "Assalamualaikum Admin LAZISNU Jombang, saya ingin konsultasi layanan ZIS"
  )}`;

  return (
    <footer className="mt-auto bg-white border-t border-slate-200/80 px-4 pt-5 pb-6 text-xs text-slate-600">
      {/* Brand Summary */}
      <div className="flex items-start gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-white border border-emerald-100 shadow-xs p-0.5 flex items-center justify-center overflow-hidden shrink-0">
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
          <p className="text-[11px] text-[#006837] font-semibold mt-0.5">
            {s.legal_badge || "Terverifikasi Baznas & Kemenag"}
          </p>
        </div>
      </div>

      {/* Address (Klik langsung menuju Google Maps) */}
      <a
        href={officeMapsHref}
        target="_blank"
        rel="noopener noreferrer"
        title="Buka lokasi kantor di Google Maps"
        className="group mt-3 text-[11px] text-slate-500 hover:text-[#006837] leading-relaxed flex items-start gap-1.5 transition"
      >
        <MapPin className="w-3.5 h-3.5 text-[#006837] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
        <span className="group-hover:underline">
          {officeAddress}
          <ExternalLink className="w-3 h-3 inline-block ml-1 opacity-60 group-hover:opacity-100 align-text-top" />
        </span>
      </a>

      {/* Quick Links Grid (All 4 Team Modules Connected) */}
      <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100 text-[11px]">
        <div className="space-y-1.5">
          <p className="font-bold text-slate-800">Layanan ZIS</p>
          <ul className="space-y-1 text-slate-500">
            <li><Link href="/form-sedekah?jenis=zakat%20fitrah" className="hover:text-[#006837]">Zakat Fitrah</Link></li>
            <li><Link href="/form-sedekah?jenis=zakat%20maal" className="hover:text-[#006837]">Zakat Maal</Link></li>
            <li><Link href="/form-sedekah?jenis=sedekah" className="hover:text-[#006837]">Sedekah</Link></li>
            <li><Link href="/form-sedekah?jenis=fidyah" className="hover:text-[#006837]">Fidyah</Link></li>
          </ul>
        </div>
        <div className="space-y-1.5">
<<<<<<< Updated upstream
          <p className="font-bold text-slate-800">Donasi</p>
          <ul className="space-y-1 text-slate-500">
            <li><Link href="/kampanye" className="hover:text-[#006837]">Kampanye</Link></li>
            <li><Link href="/program" className="hover:text-[#006837]">Program ZIS</Link></li>
            <li><Link href="/donatur/login" className="hover:text-[#006837]">Login Donatur</Link></li>
            <li><Link href="/donatur/register" className="hover:text-[#006837]">Daftar Donatur</Link></li>
=======
          <p className="font-semibold text-slate-900">Donasi &amp; NPWZ</p>
          <ul className="space-y-1.5 text-slate-600">
            <li><Link href="/kampanye" className="hover:text-nu-green">Program</Link></li>
            <li><Link href="/npwz" className="hover:text-nu-green">Kartu NPWZ</Link></li>
            <li><Link href="/masuk" className="hover:text-nu-green">Masuk Donatur</Link></li>
            <li><Link href="/daftar" className="hover:text-nu-green">Daftar Donatur</Link></li>
>>>>>>> Stashed changes
          </ul>
        </div>
        <div className="space-y-1.5">
          <p className="font-bold text-slate-800">Lembaga</p>
          <ul className="space-y-1 text-slate-500">
            <li><Link href="/profil" className="hover:text-[#006837]">Profil & Visi</Link></li>
            <li><Link href="/galeri" className="hover:text-[#006837]">Galeri</Link></li>
            <li><Link href="/faq" className="hover:text-[#006837]">FAQ</Link></li>
            <li><Link href="/kontak" className="hover:text-[#006837]">Kontak &amp; Tanggapan</Link></li>
          </ul>
        </div>
      </div>

      {/* Action & System Links */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#006837] bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-full transition"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>WA {s.whatsapp_display || "+62 898-6045-000"}</span>
        </a>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
        <span>© 2026 PCNU LAZISNU Kab. Jombang</span>
        <span className="inline-flex items-center gap-1">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isApiConnected ? "bg-emerald-500" : "bg-amber-400"
            }`}
          />
          {isApiConnected ? "API Terhubung" : "Mode Pratinjau"}
        </span>
      </div>
    </footer>
  );
}
