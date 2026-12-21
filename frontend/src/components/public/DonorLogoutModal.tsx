"use client";

import React, { useId, useRef } from "react";
import { LogOut, X } from "@/components/icons";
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
        className="modal-backdrop fixed inset-0 z-50 bg-slate-950/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        {...backdropProps}
      >
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="modal-panel w-full sm:max-w-sm bg-white rounded-t-2xl sm:rounded-xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-9 h-1 rounded-full bg-slate-300" />
          </div>

          <div className="p-5 pb-6 sm:pb-5 overflow-y-auto overscroll-contain space-y-4 relative">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                  <LogOut className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <h3
                  id={titleId}
                  className="font-heading font-bold text-base text-slate-900"
                >
                  Keluar dari Akun Donatur?
                </h3>
              </div>
              <button
                type="button"
                onClick={closeDonorLogoutConfirm}
                aria-label="Tutup konfirmasi keluar"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer transition-colors shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Anda dapat masuk kembali kapan saja untuk melihat riwayat ZIS dan
              mengunduh Bukti Setor Zakat (BSZ).
            </p>

            {donorAccount && (
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-left">
                <div className="w-9 h-9 rounded-full bg-nu-green text-white font-heading font-semibold text-xs flex items-center justify-center shrink-0">
                  {donorInitial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-xs text-slate-900 truncate">
                    {donorAccount.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {donorAccount.email || donorAccount.phone}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={closeDonorLogoutConfirm}
                data-autofocus=""
                className="py-2.5 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDonorLogout}
                className="py-2.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.9} />
                <span>Ya, Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
}
