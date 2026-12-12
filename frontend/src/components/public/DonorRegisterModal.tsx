"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { Sparkles, X } from "lucide-react";
import { DonorRegisterForm } from "@/components/public/DonorRegisterForm";
import { usePublicData } from "@/context/PublicDataContext";

export function DonorRegisterModal() {
  const { donorRegisterOpen, closeDonorRegister, openDonorLogin } =
    usePublicData();

  useEffect(() => {
    if (!donorRegisterOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDonorRegister();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [donorRegisterOpen, closeDonorRegister]);

  if (!donorRegisterOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="donor-register-modal-title"
      className="popup-backdrop-slow fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={closeDonorRegister}
    >
      <div
        className="popup-card-living w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Indikator geser untuk mobile bottom sheet */}
        <div className="sm:hidden flex justify-center pt-2.5 shrink-0">
          <span className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        {/* Header Pop-Up Daftar */}
        <div className="px-5 sm:px-6 pt-4 pb-4 bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/60 flex items-start justify-between gap-3 border-b border-slate-100 shrink-0">
          <div className="flex items-start gap-3">
            <div className="popup-aura-amber shrink-0 mt-0.5">
              <div className="popup-icon-float w-11 h-11 rounded-2xl bg-white border border-amber-200/80 shadow-sm p-1 flex items-center justify-center overflow-hidden">
                <Image
                  src="/images/logo-lazisnu-jombang.webp"
                  alt="Logo NU Care-LAZISNU Kabupaten Jombang"
                  width={40}
                  height={40}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
            <div className="space-y-0.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-cta-amber-hover bg-amber-100/80 px-2 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" /> Sahabat ZIS Baru
              </span>
              <h3
                id="donor-register-modal-title"
                className="font-heading font-extrabold text-lg text-slate-900 leading-snug"
              >
                Daftar Akun Donatur
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Buat akun resmi untuk menyimpan riwayat ZIS &amp; komitmen sedekah rutin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDonorRegister}
            aria-label="Tutup pop-up daftar akun"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-4 pb-7 sm:pb-6 overflow-y-auto">
          <DonorRegisterForm
            onSuccess={closeDonorRegister}
            onSwitchToLogin={openDonorLogin}
          />
        </div>
      </div>
    </div>
  );
}
