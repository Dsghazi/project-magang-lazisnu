"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { ShieldCheck, X } from "lucide-react";
import { DonorLoginForm } from "@/components/public/DonorLoginForm";
import { usePublicData } from "@/context/PublicDataContext";

export function DonorLoginModal() {
  const { donorLoginOpen, closeDonorLogin, openDonorRegister } = usePublicData();

  useEffect(() => {
    if (!donorLoginOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDonorLogin();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [donorLoginOpen, closeDonorLogin]);

  if (!donorLoginOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="donor-login-modal-title"
      className="popup-backdrop-slow fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={closeDonorLogin}
    >
      <div
        className="popup-card-living w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Indikator geser untuk mobile bottom sheet */}
        <div className="sm:hidden flex justify-center pt-2.5">
          <span className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        {/* Header Modal Hidup */}
        <div className="px-5 sm:px-6 pt-4 pb-4 bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/40 flex items-start justify-between gap-3 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="popup-aura-emerald shrink-0 mt-0.5">
              <div className="popup-icon-float w-11 h-11 rounded-2xl bg-white border border-emerald-100 shadow-sm p-1 flex items-center justify-center overflow-hidden">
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
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#006837] bg-emerald-100/70 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3" /> Portal Donatur
              </span>
              <h3
                id="donor-login-modal-title"
                className="font-heading font-extrabold text-lg text-slate-900 leading-snug"
              >
                Masuk Akun Donatur
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pantau riwayat ZIS dan unduh Bukti Setor Zakat (BSZ) Anda
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDonorLogin}
            aria-label="Tutup pop-up masuk akun"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-5 pb-7 sm:pb-6">
          <DonorLoginForm
            onSuccess={closeDonorLogin}
            onSwitchToRegister={openDonorRegister}
          />
        </div>
      </div>
    </div>
  );
}
