"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { DonorLoginForm } from "@/components/public/DonorLoginForm";
import { usePublicData } from "@/context/PublicDataContext";
import { resolveSafeRedirect } from "@/lib/donorAuth";

function MasukContent() {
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

  const registerHref =
    rawRedirect && safeRedirect !== "/"
      ? `/daftar?redirect=${encodeURIComponent(safeRedirect)}`
      : "/daftar";

  const protectedTargetLabel = rawRedirect?.startsWith("/akun")
    ? "Pengaturan Profil Akun"
    : rawRedirect?.startsWith("/donatur/profil")
    ? "Profil Akun Donatur"
    : rawRedirect?.startsWith("/donasi-saya")
    ? "Donasi Saya & BSZ"
    : null;

  return (
    <div className="flex-1 bg-slate-50/70 p-4 pb-28 space-y-4">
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
            Masuk Akun
          </h1>
          <p className="text-xs text-slate-500">
            Lihat riwayat donasi &amp; BSZ
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-nu-green text-white p-4 flex items-start gap-3 shadow-xs">
        <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-amber-300" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <p className="font-heading font-bold text-xs sm:text-sm">
            Akun Donatur NU Care-LAZISNU Jombang
          </p>
          <p className="text-[11px] text-emerald-100 leading-relaxed">
            Pantau riwayat zakat, infak, sedekah, Kartu NPWZ, serta unduh Bukti
            Setor Zakat (BSZ) resmi Anda.
          </p>
        </div>
      </div>

      {protectedTargetLabel && (
        <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-[11px] text-nu-green">
          <Lock className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Silakan masuk terlebih dahulu untuk mengakses{" "}
            <strong>{protectedTargetLabel}</strong>.
          </span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5">
        <DonorLoginForm
          onSuccess={() => router.replace(safeRedirect)}
          registerHref={registerHref}
        />
      </div>
    </div>
  );
}

export default function MasukPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-xs text-slate-400">
          Memuat halaman masuk akun donatur...
        </div>
      }
    >
      <MasukContent />
    </Suspense>
  );
}
