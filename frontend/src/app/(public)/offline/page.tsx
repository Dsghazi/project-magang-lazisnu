"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { RefreshCw, WifiOff } from "@/components/icons";

export default function OfflinePage() {
  return (
    <div className="flex-1 bg-surface p-6 flex items-center justify-center">
      <div className="w-full bg-white rounded-xl border border-slate-200 p-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-lg bg-slate-50 border border-slate-200 mx-auto p-1.5 flex items-center justify-center">
          <Image
            src="/images/logo-lazisnu-jombang.webp"
            alt="Logo NU Care-LAZISNU Kabupaten Jombang"
            width={48}
            height={48}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md">
          <WifiOff className="w-3.5 h-3.5" strokeWidth={1.9} />
          <span>Sedang Offline</span>
        </div>
        <div className="space-y-1.5">
          <h1 className="font-heading font-bold text-lg text-slate-900">
            Koneksi Internet Terputus
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Periksa jaringan seluler atau Wi-Fi Anda untuk memuat program donasi,
            transaksi ZIS, dan layanan NPWZ terbaru.
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-nu-green hover:bg-nu-green-dark text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            <RefreshCw className="w-4 h-4" strokeWidth={1.9} />
            <span>Coba Muat Ulang</span>
          </button>
          <Link
            href="/"
            className="w-full py-2.5 px-4 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
