"use client";

import React, { useId, useRef } from "react";
import { LogOut, ShieldCheck, X } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";

export function DonorLogoutModal() {
  const {
    donorAccount,
    donorLogoutConfirmOpen,
    closeDonorLogoutConfirm,
    confirmDonorLogout,
  } = usePublicData();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useDialogBehavior(donorLogoutConfirmOpen, {
    onClose: closeDonorLogoutConfirm,
    panelRef,
  });
  const backdropProps = useBackdropDismiss(closeDonorLogoutConfirm);

  if (!donorLogoutConfirmOpen) return null;

  const donorInitial = donorAccount?.name?.trim().charAt(0).toUpperCase() || "D";

  return (
    <DialogPortal>
      <div
        data-dialog-root=""
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="popup-backdrop-slow fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        {...backdropProps}
      >
<<<<<<< Updated upstream
        {/* Indikator geser mobile */}
        <div className="sm:hidden flex justify-center pt-2.5">
          <span className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        <div className="p-5 sm:p-6 pb-7 sm:pb-6 text-center space-y-4 relative">
          <button
            type="button"
            onClick={closeDonorLogoutConfirm}
            aria-label="Tutup konfirmasi keluar"
            className="absolute right-4 top-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="pt-1 flex justify-center">
            <div className="popup-aura-rose">
              <div className="popup-icon-float w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-50 to-rose-100 border border-rose-200/80 text-rose-600 flex items-center justify-center shadow-sm">
                <LogOut className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <h3
              id="donor-logout-modal-title"
              className="font-heading font-extrabold text-lg text-slate-900"
            >
              Keluar dari Akun Donatur?
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Anda dapat masuk kembali kapan saja untuk melihat riwayat ZIS dan
              mengunduh Bukti Setor Zakat (BSZ).
            </p>
          </div>

          {donorAccount && (
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-left">
              <div className="w-9 h-9 rounded-full bg-[#006837] text-white font-heading font-extrabold text-xs flex items-center justify-center shrink-0">
                {donorInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-heading font-bold text-xs text-slate-900 truncate">
                  {donorAccount.name}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {donorAccount.email || donorAccount.phone}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[9.5px] font-bold text-[#006837] bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full shrink-0">
                <ShieldCheck className="w-3 h-3" /> Aktif
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
=======
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="popup-card-living w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-3xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200/60 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-10 h-1 rounded-full bg-slate-200" />
          </div>

          <div className="p-5 sm:p-6 pb-7 sm:pb-6 overflow-y-auto overscroll-contain text-center space-y-4 relative">
>>>>>>> Stashed changes
            <button
              type="button"
              onClick={closeDonorLogoutConfirm}
              aria-label="Tutup konfirmasi keluar"
              className="absolute right-4 top-4 p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 cursor-pointer transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="pt-1 flex justify-center">
              <div className="popup-aura-rose">
                <div className="popup-icon-float w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-50 to-rose-100 border border-rose-200/80 text-rose-600 flex items-center justify-center shadow-sm">
                  <LogOut className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <h3
                id={titleId}
                className="font-heading font-extrabold text-lg text-slate-900"
              >
                Keluar dari Akun Donatur?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Anda dapat masuk kembali kapan saja untuk melihat riwayat ZIS dan
                mengunduh Bukti Setor Zakat (BSZ).
              </p>
            </div>

            {donorAccount && (
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-left">
                <div className="w-9 h-9 rounded-full bg-nu-green text-white font-heading font-extrabold text-xs flex items-center justify-center shrink-0">
                  {donorInitial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-heading font-bold text-xs text-slate-900 truncate">
                    {donorAccount.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {donorAccount.email || donorAccount.phone}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[9.5px] font-bold text-nu-green bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full shrink-0">
                  <ShieldCheck className="w-3 h-3" /> Aktif
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={closeDonorLogoutConfirm}
                data-autofocus=""
                className="py-3 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer transition"
              >
                Tetap Masuk
              </button>
              <button
                type="button"
                onClick={confirmDonorLogout}
                className="py-3 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-600/20 inline-flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
              >
                <LogOut className="w-4 h-4" />
                <span>Ya, Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
}
