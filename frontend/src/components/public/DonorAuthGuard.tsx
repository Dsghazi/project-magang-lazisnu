"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

/**
 * Melindungi rute privat akun donatur (/donasi-saya dan /donasi-saya/[trxId]).
 * - Menunggu inisialisasi sesi client-side (donorAuthReady) agar aman dari hydration mismatch.
 * - Mengarahkan tamu yang belum login ke halaman masuk akun donatur.
 * - Saat pengguna baru saja menekan Logout dari halaman terproteksi, redirect ke beranda (/) ditangani oleh logoutDonor.
 */
export function DonorAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { donorAccount, donorAuthReady, isLoggingOut } = usePublicData();

  useEffect(() => {
    if (!donorAuthReady || donorAccount || isLoggingOut) return;
    const target =
      pathname &&
      (pathname.startsWith("/donasi-saya") || pathname.startsWith("/akun"))
        ? pathname
        : "/donasi-saya";
    router.replace(`/donatur/login?redirect=${encodeURIComponent(target)}`);
  }, [donorAuthReady, donorAccount, isLoggingOut, pathname, router]);

  if (!donorAuthReady || !donorAccount) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center gap-2.5 text-xs text-slate-500 min-h-[260px]">
        <Loader2 className="w-5 h-5 animate-spin text-[#006837]" />
        <span>
          {isLoggingOut
            ? "Mengalihkan ke halaman utama..."
            : !donorAuthReady
            ? "Memeriksa sesi akun donatur..."
            : "Mengalihkan ke halaman masuk akun donatur..."}
        </span>
      </div>
    );
  }

  return <>{children}</>;
}
