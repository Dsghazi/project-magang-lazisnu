"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LogIn, UserCheck, UserPlus } from "@/components/icons";
import { Modal } from "@/components/ui";
import { resolveSafeRedirect } from "@/lib/donorAuth";

export interface DonationAuthChoiceModalProps {
  open: boolean;
  onClose: () => void;
  onContinueAsGuest: () => void;
  onNavigateAuth?: () => void;
  redirectPath?: string;
  serviceLabel?: string;
}

export function DonationAuthChoiceModal({
  open,
  onClose,
  onContinueAsGuest,
  onNavigateAuth,
  redirectPath,
  serviceLabel,
}: DonationAuthChoiceModalProps) {
  const router = useRouter();

  const getCurrentRedirect = (): string => {
    if (redirectPath) {
      return resolveSafeRedirect(redirectPath, "/");
    }
    if (typeof window !== "undefined") {
      const current = `${window.location.pathname}${window.location.search}`;
      return resolveSafeRedirect(current, "/");
    }
    return "/";
  };

  const handleGoToAuth = (target: "/masuk" | "/daftar") => {
    const safeRedirect = getCurrentRedirect();
    const href =
      safeRedirect && safeRedirect !== "/"
        ? `${target}?redirect=${encodeURIComponent(safeRedirect)}`
        : target;
    onNavigateAuth?.();
    router.push(href);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pilih Cara Berdonasi"
      subtitle={serviceLabel || "NU Care-LAZISNU Kabupaten Jombang"}
      maxWidthClass="max-w-[440px]"
    >
      <div className="space-y-4">
        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
          Masuk atau daftar akun donatur agar data Anda terisi otomatis, riwayat transaksi
          tersimpan rapi, serta Bukti Setor Zakat (BSZ) dan Kartu NPWZ dapat diakses kapan saja.
        </p>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => handleGoToAuth("/masuk")}
            className="w-full p-3.5 rounded-lg bg-nu-green hover:bg-nu-green-dark text-white text-left flex items-center gap-3 cursor-pointer transition-colors"
          >
            <LogIn className="w-5 h-5 shrink-0" strokeWidth={1.9} />
            <div className="min-w-0 flex-1">
              <p className="font-heading font-semibold text-sm leading-tight">
                Masuk Akun Donatur
              </p>
              <p className="text-[11px] text-emerald-100 mt-0.5">
                Sudah punya akun? Data donatur otomatis terisi
              </p>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0 opacity-90" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={() => handleGoToAuth("/daftar")}
            className="w-full p-3.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-nu-green text-left flex items-center gap-3 cursor-pointer transition-colors"
          >
            <UserPlus className="w-5 h-5 shrink-0" strokeWidth={1.9} />
            <div className="min-w-0 flex-1">
              <p className="font-heading font-semibold text-sm leading-tight">
                Daftar Akun Baru
              </p>
              <p className="text-[11px] text-emerald-900/80 mt-0.5">
                Gratis &amp; otomatis menerbitkan nomor NPWZ resmi
              </p>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.9} />
          </button>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-2.5 text-[11px] text-slate-400">atau</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueAsGuest}
            className="w-full p-3.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-left flex items-center gap-3 cursor-pointer transition-colors"
          >
            <UserCheck className="w-5 h-5 text-slate-500 shrink-0" strokeWidth={1.9} />
            <div className="min-w-0 flex-1">
              <p className="font-heading font-semibold text-sm leading-tight">
                Donasi Tanpa Login
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Lanjutkan langsung dengan mengisi data singkat
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.9} />
          </button>
        </div>
      </div>
    </Modal>
  );
}
