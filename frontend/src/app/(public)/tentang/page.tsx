"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  ChevronRight,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Smartphone,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export default function TentangPage() {
  const { data } = usePublicData();
  const s = data.settings;

  const waHref = `https://wa.me/${s.whatsapp_number || "628986045000"}?text=${encodeURIComponent(
    "Assalamualaikum Admin LAZISNU Jombang, saya ingin konsultasi ZIS"
  )}`;

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#006837] text-white flex items-center justify-center font-heading font-extrabold text-lg shrink-0">
            NU
          </div>
          <div>
            <h2 className="font-heading font-bold text-base text-slate-900">
              {s.site_name || "NU Care-LAZISNU Jombang"}
            </h2>
            <p className="text-xs text-slate-500">
              Pengurus Cabang Nahdlatul Ulama Kab. Jombang
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Lembaga Amil Zakat, Infak, dan Shadaqah Nahdlatul Ulama (NU Care-LAZISNU) PCNU
          Kabupaten Jombang berkhidmat menghimpun dan menyalurkan dana ZIS secara amanah,
          transparan, dan profesional untuk kemaslahatan umat di 21 kecamatan se-Jombang.
        </p>

        <div className="pt-2 border-t border-slate-100 space-y-2.5 text-xs">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#006837] shrink-0 mt-0.5" />
            <span className="text-slate-700">
              {s.office_address ||
                "Gedung PC. NU CARE (eks Kantor PCNU Jombang), Jl. Gatot Subroto, Jelakombo, Kec. Jombang, Kab. Jombang, Jawa Timur 61481"}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#006837] shrink-0" />
            <span className="text-slate-700">
              Layanan WhatsApp: {s.whatsapp_display || "+62 898-6045-000"}
            </span>
          </div>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 w-full flex items-center justify-center gap-2 bg-[#006837] hover:bg-[#0A4D2E] text-white font-semibold text-xs py-3 rounded-xl transition"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Hubungi Admin via WhatsApp</span>
        </a>
      </div>

      {/* Menu Informasi Lembaga (Modul Anggota 4) */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100 overflow-hidden">
        <Link
          href="/profil"
          className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#006837] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-xs text-slate-900">
                Profil, Visi-Misi &amp; Struktur Organisasi
              </p>
              <p className="text-[11px] text-slate-500">
                Kenali pengurus dan legalitas PCNU Jombang
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          href="/faq"
          className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-xs text-slate-900">
                Pertanyaan Umum (FAQ)
              </p>
              <p className="text-[11px] text-slate-500">
                Informasi zakat, BSZ, dan penyaluran dana
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          href="/kontak"
          className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-xs text-slate-900">
                Kontak &amp; Formulir Pesan
              </p>
              <p className="text-[11px] text-slate-500">
                Kirim pesan atau jadwalkan jemput zakat
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </Link>
      </div>

      {/* Panduan Pasang di Android (Rekonstruksi dari zip) */}
      <div
        id="pasang-app"
        className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2"
      >
        <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
          <Smartphone className="w-4 h-4" />
          <span>Cara Pasang Seperti Aplikasi di HP Android</span>
        </div>
        <ol className="list-decimal list-inside text-xs text-amber-900 space-y-1">
          <li>
            Buka situs ini menggunakan browser <strong>Google Chrome</strong> di Android.
          </li>
          <li>
            Ketuk ikon <strong>titik tiga (⋮)</strong> di pojok kanan atas browser.
          </li>
          <li>
            Pilih menu <strong>&ldquo;Tambahkan ke Layar Utama&rdquo; (Add to Home screen)</strong>.
          </li>
          <li>
            Ikon <strong>LAZISNU Jombang</strong> akan muncul di layar utama seperti aplikasi native.
          </li>
        </ol>
      </div>
    </div>
  );
}
