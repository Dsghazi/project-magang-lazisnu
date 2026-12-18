"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import { DonorRegisterForm } from "@/components/public/DonorRegisterForm";
import { usePublicData } from "@/context/PublicDataContext";
import { resolveSafeRedirect } from "@/lib/donorAuth";

function DaftarContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const safeRedirect = resolveSafeRedirect(rawRedirect, "/");

  const { donorAccount, donorAuthReady } = usePublicData();

  useEffect(() => {
    if (donorAuthReady && donorAccount) {
      router.replace(safeRedirect);
    }
  }, [donorAuthReady, donorAccount, router, safeRedirect]);

  const loginHref =
    rawRedirect && safeRedirect !== "/"
      ? `/masuk?redirect=${encodeURIComponent(safeRedirect)}`
      : "/masuk";

  return (
    <div className="flex-1 bg-slate-50/70 p-4 pb-32 space-y-4">
      <div className="flex items-center gap-2.5 pt-0.5">
        <Link
          href={safeRedirect}
          className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition shrink-0"
          aria-label="Kembali ke halaman sebelumnya"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight">
            Daftar Akun
          </h1>
          <p className="text-xs text-slate-500">Otomatis terbit nomor NPWZ</p>
        </div>
      </div>

      <div className="rounded-2xl bg-nu-green text-white p-4 flex items-start gap-3 shadow-xs">
        <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
          <BadgeCheck className="w-5 h-5 text-amber-300" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <p className="font-heading font-bold text-xs sm:text-sm">
            Akun Donatur NU Care-LAZISNU Jombang
          </p>
          <p className="text-[11px] text-emerald-100 leading-relaxed">
            Satu akun untuk menerbitkan Nomor Pokok Wajib Zakat (NPWZ) otomatis,
            memantau riwayat ZIS, serta mengunduh Bukti Setor Zakat (BSZ).
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5">
        <DonorRegisterForm
          onSuccess={() => router.replace(safeRedirect)}
          loginHref={loginHref}
        />
      </div>
    </div>
  );
}

export default function DaftarPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-xs text-slate-400">
          Memuat formulir pendaftaran donatur...
        </div>
      }
    >
      <DaftarContent />
    </Suspense>
  );
}
