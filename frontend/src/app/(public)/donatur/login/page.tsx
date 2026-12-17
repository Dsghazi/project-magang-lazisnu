"use client";

import React, { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
<<<<<<< Updated upstream
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { DonorLoginForm } from "@/components/public/DonorLoginForm";
import { usePublicData } from "@/context/PublicDataContext";
=======
>>>>>>> Stashed changes
import { resolveSafeRedirect } from "@/lib/donorAuth";

function LegacyLoginRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const safeRedirect = resolveSafeRedirect(rawRedirect, "/");

  useEffect(() => {
    const target =
      rawRedirect && safeRedirect !== "/"
        ? `/masuk?redirect=${encodeURIComponent(safeRedirect)}`
        : "/masuk";
    router.replace(target);
  }, [rawRedirect, router, safeRedirect]);

  return (
<<<<<<< Updated upstream
    <div className="flex-1 p-4 pb-28 space-y-4">
      <div className="flex items-center gap-2.5">
        <Link
          href="/"
          className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
          aria-label="Kembali ke beranda"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            Portal Donatur Resmi
          </p>
          <p className="text-xs text-slate-500 truncate">
            NU Care-LAZISNU Kabupaten Jombang
          </p>
        </div>
      </div>

      <div className="max-w-md mx-auto bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm space-y-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#006837] bg-emerald-50 px-2.5 py-0.5 rounded-full">
            <ShieldCheck className="w-3 h-3" /> Akun Donatur
          </span>
          <h2 className="font-heading font-extrabold text-xl text-slate-900">
            Masuk Akun Donatur
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Pantau riwayat ZIS dan unduh Bukti Setor Zakat (BSZ) Anda.
          </p>
        </div>

        {(rawRedirect?.startsWith("/donasi-saya") || rawRedirect?.startsWith("/akun")) && (
          <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-[11px] text-[#006837]">
            <Lock className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Silakan masuk terlebih dahulu untuk mengakses{" "}
              <strong>
                {rawRedirect.startsWith("/akun")
                  ? "Profil & Pengaturan Akun"
                  : "Donasi Saya & BSZ"}
              </strong>
              .
            </span>
          </div>
        )}

        <DonorLoginForm
          onSuccess={() => router.replace(safeRedirect)}
          registerHref={registerHref}
        />
      </div>
=======
    <div className="p-4 text-xs text-slate-400">
      Mengalihkan ke halaman Masuk Akun...
>>>>>>> Stashed changes
    </div>
  );
}

export default function DonaturLoginRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-xs text-slate-400">
          Mengalihkan ke halaman Masuk Akun...
        </div>
      }
    >
      <LegacyLoginRedirect />
    </Suspense>
  );
}
