"use client";

import React, { Suspense, useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "@/components/icons";
import { DonorRegisterForm } from "@/components/public/DonorRegisterForm";
import { usePublicData } from "@/context/PublicDataContext";
import { resolveSafeRedirect } from "@/lib/donorAuth";

const emptySubscribe = () => () => {};

function DaftarContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const rawRedirect = isHydrated ? searchParams.get("redirect") : null;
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
    <div className="flex-1 bg-surface p-4 pb-32 space-y-4">
      <div className="flex items-center gap-2.5">
        <Link
          href={safeRedirect}
          className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke halaman sebelumnya"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.9} />
        </Link>
        <div className="min-w-0">
          <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight">
            Daftar Akun Donatur
          </h1>
          <p className="text-xs text-slate-500">Otomatis menerbitkan nomor NPWZ resmi</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-3 pb-3.5 border-b border-slate-200">
          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-center justify-center shrink-0">
            <Image
              src="/images/logo-lazisnu-jombang.webp"
              alt="Logo NU Care-LAZISNU Kabupaten Jombang"
              width={36}
              height={36}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="font-heading font-semibold text-sm text-slate-900">
              Pendaftaran Muzakki &amp; Donatur
            </p>
            <p className="text-xs text-slate-500">
              Rekap ZIS, Kartu NPWZ digital, dan Bukti Setor Zakat (BSZ) dalam satu akun.
            </p>
          </div>
        </div>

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
        <div className="p-4 text-xs text-slate-500">
          Memuat formulir pendaftaran donatur...
        </div>
      }
    >
      <DaftarContent />
    </Suspense>
  );
}
