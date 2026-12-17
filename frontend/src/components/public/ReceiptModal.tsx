"use client";

import React, { useId, useRef } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";
import { formatRupiah } from "@/lib/format";

export function ReceiptModal() {
  const router = useRouter();
  const { receiptRecord, closeReceipt } = usePublicData();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const isOpen = Boolean(receiptRecord);

  useDialogBehavior(isOpen, {
    onClose: closeReceipt,
    panelRef,
  });
  const backdropProps = useBackdropDismiss(closeReceipt);

  if (!receiptRecord) return null;

  const handleDone = () => {
    closeReceipt();
    router.push("/donasi-saya");
  };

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
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#006837] mx-auto flex items-center justify-center mb-2">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="font-heading font-extrabold text-lg text-slate-900">
            Alhamdulillah, Donasi Diterima!
          </h3>
          <p className="text-xs text-slate-500">
            Bukti Setor Zakat / Infak Digital NU Care-LAZISNU Jombang
          </p>
        </div>

        <div className="bg-slate-50 rounded-2xl p-3.5 border border-dashed border-slate-300 space-y-2 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Nomor BSZ:</span>
            <strong className="text-slate-800">{receiptRecord.trxId}</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Tanggal:</span>
            <span className="text-slate-800">{receiptRecord.date}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Muzakki / Donatur:</span>
            <strong className="text-slate-800">{receiptRecord.donorName}</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Program:</span>
            <span className="text-slate-800 text-right max-w-[200px]">
              {receiptRecord.campaignTitle}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Metode:</span>
            <span className="text-slate-800 text-right max-w-[200px]">
              {receiptRecord.methodName}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
            <span className="font-bold text-slate-700">Nominal Sah:</span>
            <strong className="text-base text-[#006837]">
              {formatRupiah(receiptRecord.amount)}
            </strong>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDone}
          className="w-full bg-[#006837] hover:bg-[#0A4D2E] text-white font-bold text-sm py-3 rounded-xl transition cursor-pointer"
=======
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="popup-card-living w-full sm:max-w-[420px] bg-white rounded-t-3xl sm:rounded-3xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200/60 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
>>>>>>> Stashed changes
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-10 h-1 rounded-full bg-slate-200" />
          </div>

          <div className="relative p-5 overflow-y-auto overscroll-contain space-y-4">
            <button
              type="button"
              onClick={closeReceipt}
              aria-label="Tutup bukti donasi"
              className="no-print absolute right-4 top-4 p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 cursor-pointer transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center pt-1">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-nu-green mx-auto flex items-center justify-center mb-2">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3
                id={titleId}
                className="font-heading font-extrabold text-lg text-slate-900"
              >
                Alhamdulillah, Donasi Diterima!
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Bukti Setor Zakat / Infak Digital NU Care-LAZISNU Jombang
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-3.5 border border-dashed border-slate-300 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Nomor BSZ:</span>
                <strong className="font-mono text-slate-800">{receiptRecord.trxId}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Tanggal:</span>
                <span className="text-slate-800">{receiptRecord.date}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Muzakki / Donatur:</span>
                <strong className="text-slate-800 text-right">{receiptRecord.donorName}</strong>
              </div>
              {receiptRecord.donorNpwz && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Nomor NPWZ:</span>
                  <strong className="font-mono text-nu-green">{receiptRecord.donorNpwz}</strong>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Program:</span>
                <span className="text-slate-800 text-right max-w-[200px]">
                  {receiptRecord.campaignTitle}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Metode:</span>
                <span className="text-slate-800 text-right max-w-[200px]">
                  {receiptRecord.methodName}
                </span>
              </div>
              {Number(receiptRecord.uniqueCode || 0) > 0 && (
                <div className="flex justify-between gap-2 text-[11px] text-slate-500">
                  <span>Kode Unik Verifikasi:</span>
                  <span>+ Rp {receiptRecord.uniqueCode}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                <span className="font-bold text-slate-700">Total Transfer:</span>
                <strong className="text-base text-nu-green">
                  {formatRupiah(receiptRecord.amount)}
                </strong>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDone}
              data-autofocus=""
              className="w-full bg-nu-green hover:bg-nu-green-dark text-white font-bold text-sm py-3 rounded-xl transition cursor-pointer"
            >
              Selesai &amp; Lihat di Donasi Saya
            </button>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
}
