"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Smartphone,
} from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { usePwaInstall } from "@/components/public/PwaInstallProvider";
import { buildOfficeMapsUrl, DEFAULT_OFFICE_ADDRESS } from "@/lib/maps";

export default function TentangPage() {
  const { data } = usePublicData();
  const { canInstall, isInstalled, isIos, triggerInstall } = usePwaInstall();
  const s = data.settings;

  const officeAddress = s.office_address || DEFAULT_OFFICE_ADDRESS;
  const officeMapsHref = buildOfficeMapsUrl(officeAddress, s.office_maps_url);

  const waHref = `https://wa.me/${s.whatsapp_number || "628986045000"}?text=${encodeURIComponent(
    "Assalamualaikum Admin LAZISNU Jombang, saya ingin konsultasi ZIS"
  )}`;

  return (
    <div className="flex-1 bg-surface p-4 space-y-4">
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 space-y-3.5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-center justify-center overflow-hidden shrink-0">
            <Image
              src="/images/logo-lazisnu-jombang.webp"
              alt="Logo NU Care-LAZISNU Kabupaten Jombang"
              width={48}
              height={48}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="font-editorial font-bold text-lg text-slate-900 leading-tight">
              {s.site_name || "NU Care-LAZISNU Jombang"}
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Pengurus Cabang Nahdlatul Ulama Kab. Jombang
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          Lembaga Amil Zakat, Infak, dan Shadaqah Nahdlatul Ulama (NU Care-LAZISNU) PCNU
          Kabupaten Jombang berkhidmat menghimpun dan menyalurkan dana ZIS secara amanah,
          transparan, dan profesional untuk kemaslahatan umat di 21 kecamatan se-Jombang.
        </p>

        <div className="pt-2.5 border-t border-slate-200 space-y-2 text-xs sm:text-[13px]">
          <a
            href={officeMapsHref}
            target="_blank"
            rel="noopener noreferrer"
            title="Buka lokasi kantor di Google Maps"
            className="group flex items-start gap-2.5 text-slate-700 hover:text-nu-green transition-colors"
          >
            <MapPin className="w-4 h-4 text-nu-green shrink-0 mt-0.5" strokeWidth={1.9} />
            <span className="group-hover:underline leading-relaxed">
              {officeAddress}
              <ExternalLink className="w-3 h-3 inline-block ml-1 opacity-70 align-text-top" />
            </span>
          </a>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-nu-green shrink-0" strokeWidth={1.9} />
            <span className="text-slate-700">
              Layanan WhatsApp: {s.whatsapp_display || "+62 898-6045-000"}
            </span>
          </div>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 w-full flex items-center justify-center gap-2 bg-nu-green hover:bg-nu-green-dark text-white font-semibold text-sm py-2.5 rounded-lg transition-colors"
        >
          <MessageCircle className="w-4 h-4" strokeWidth={1.9} />
          <span>Hubungi Admin via WhatsApp</span>
        </a>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200 overflow-hidden">
        <Link
          href="/npwz"
          className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <BadgeCheck className="w-5 h-5 text-nu-green shrink-0" strokeWidth={1.9} />
            <div className="min-w-0">
              <p className="font-heading font-semibold text-sm text-slate-900">
                Layanan &amp; Kartu NPWZ
              </p>
              <p className="text-xs text-slate-500">
                Nomor Pokok Wajib Zakat &amp; verifikasi keanggotaan muzakki
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.9} />
        </Link>

        <Link
          href="/profil"
          className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Building2 className="w-5 h-5 text-nu-green shrink-0" strokeWidth={1.9} />
            <div className="min-w-0">
              <p className="font-heading font-semibold text-sm text-slate-900">
                Profil, Visi-Misi &amp; Struktur Organisasi
              </p>
              <p className="text-xs text-slate-500">
                Susunan pengurus dan legalitas PCNU Jombang
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.9} />
        </Link>

        <Link
          href="/faq"
          className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <HelpCircle className="w-5 h-5 text-nu-green shrink-0" strokeWidth={1.9} />
            <div className="min-w-0">
              <p className="font-heading font-semibold text-sm text-slate-900">
                Pertanyaan Umum (FAQ)
              </p>
              <p className="text-xs text-slate-500">
                Informasi zakat, BSZ, NPWZ, dan penyaluran dana
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.9} />
        </Link>

        <Link
          href="/kontak"
          className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Mail className="w-5 h-5 text-nu-green shrink-0" strokeWidth={1.9} />
            <div className="min-w-0">
              <p className="font-heading font-semibold text-sm text-slate-900">
                Kontak &amp; Tanggapan
              </p>
              <p className="text-xs text-slate-500">
                Kirim pesan, jadwalkan jemput zakat &amp; lihat tanggapan admin
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.9} />
        </Link>
      </div>

      <div
        id="pasang-app"
        className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-900 font-heading font-semibold text-sm">
            <Smartphone className="w-4 h-4 text-nu-green" strokeWidth={1.9} />
            <span>Pasang Pintasan di Layar Utama HP</span>
          </div>
          {isInstalled && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-emerald-50 border border-emerald-200 text-nu-green px-2 py-0.5 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.9} /> Terpasang
            </span>
          )}
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Tambahkan pintasan LAZISNU Jombang ke layar utama ponsel agar lebih mudah mengakses layanan ZIS, jadwal sholat Jombang, dan Kartu NPWZ.
        </p>

        {canInstall && !isInstalled && (
          <button
            type="button"
            onClick={() => void triggerInstall()}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-nu-green hover:bg-nu-green-dark text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" strokeWidth={1.9} />
            <span>Pasang di Layar Utama</span>
          </button>
        )}

        {!isInstalled && (
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1.5 leading-relaxed">
            {isIos ? (
              <>
                <li>Buka situs ini di browser <strong>Safari</strong> pada iPhone/iPad.</li>
                <li>Ketuk ikon <strong>Bagikan (Share)</strong> di bagian bawah layar.</li>
                <li>Pilih <strong>&ldquo;Tambahkan ke Layar Utama&rdquo;</strong>.</li>
                <li>Ketuk <strong>Tambah</strong> agar ikon LAZISNU Jombang muncul di layar utama.</li>
              </>
            ) : (
              <>
                <li>Buka situs ini menggunakan browser <strong>Google Chrome</strong> di Android.</li>
                <li>Ketuk tombol <strong>Pasang</strong> di atas atau ketuk ikon <strong>titik tiga (⋮)</strong> di pojok kanan atas.</li>
                <li>Pilih menu <strong>&ldquo;Tambahkan ke Layar Utama&rdquo;</strong>.</li>
                <li>Ikon <strong>LAZISNU Jombang</strong> akan tampil di layar utama ponsel Anda.</li>
              </>
            )}
          </ol>
        )}
      </div>

      <p className="text-[11px] text-slate-400 text-center px-2 pt-1">
        Sebagian ikon bertema Islami menggunakan{" "}
        <a
          href="https://www.flaticon.com/free-icons/islamic"
          title="islamic icons"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-nu-green transition-colors"
        >
          Islamic icons oleh Flaticon
        </a>
        .
      </p>
    </div>
  );
}
