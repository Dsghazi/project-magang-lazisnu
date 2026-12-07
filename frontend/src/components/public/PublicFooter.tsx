"use client";

import React from "react";
import Link from "next/link";
import { MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export function PublicFooter() {
  const { data, isApiConnected } = usePublicData();
  const s = data.settings;

  const waHref = `https://wa.me/${s.whatsapp_number || "628986045000"}?text=${encodeURIComponent(
    "Assalamualaikum Admin LAZISNU Jombang, saya ingin konsultasi layanan ZIS"
  )}`;

  return (
    <footer className="mt-auto bg-white border-t border-slate-200/80 px-4 pt-5 pb-6 text-xs text-slate-600">
      {/* Brand Summary */}
      <div className="flex items-start gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-[#006837] text-white flex items-center justify-center font-heading font-extrabold text-xs shrink-0">
          NU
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

      {/* Address */}
      <p className="mt-3 text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-[#006837] shrink-0 mt-0.5" />
        <span>
          {s.office_address ||
            "Gedung PC. NU CARE, Jl. Gatot Subroto, Jelakombo, Kec. Jombang, Kab. Jombang, Jawa Timur 61481"}
        </span>
      </p>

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
          <p className="font-bold text-slate-800">Donasi</p>
          <ul className="space-y-1 text-slate-500">
            <li><Link href="/kampanye" className="hover:text-[#006837]">Kampanye</Link></li>
            <li><Link href="/program" className="hover:text-[#006837]">Program ZIS</Link></li>
            <li><Link href="/donatur/login" className="hover:text-[#006837]">Login Donatur</Link></li>
            <li><Link href="/donatur/register" className="hover:text-[#006837]">Daftar Donatur</Link></li>
          </ul>
        </div>
        <div className="space-y-1.5">
          <p className="font-bold text-slate-800">Lembaga</p>
          <ul className="space-y-1 text-slate-500">
            <li><Link href="/profil" className="hover:text-[#006837]">Profil & Visi</Link></li>
            <li><Link href="/galeri" className="hover:text-[#006837]">Galeri</Link></li>
            <li><Link href="/faq" className="hover:text-[#006837]">FAQ</Link></li>
            <li><Link href="/kontak" className="hover:text-[#006837]">Kontak</Link></li>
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
        <div className="flex items-center gap-2.5 text-[11px]">
          <Link href="/design-system" className="text-slate-400 hover:text-[#006837]">
            Design System
          </Link>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-[#006837]"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Portal Admin
          </Link>
        </div>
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
