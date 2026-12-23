"use client";

import React, { useId, useRef } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, X } from "@/components/icons";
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
        className="modal-backdrop fixed inset-0 z-50 bg-slate-950/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        {...backdropProps}
      >
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="modal-panel w-full sm:max-w-[420px] bg-white rounded-t-2xl sm:rounded-xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-9 h-1 rounded-full bg-slate-300" />
          </div>

          <div className="relative p-5 overflow-y-auto overscroll-contain space-y-4">
            <button
              type="button"
              onClick={closeReceipt}
              aria-label="Tutup bukti donasi"
              className="no-print absolute right-4 top-4 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>

            <div className="text-center pt-1">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-nu-green mx-auto flex items-center justify-center mb-2">
                <CheckCircle2 className="w-6 h-6" strokeWidth={1.9} />
              </div>
              <h3
                id={titleId}
                className="font-heading font-bold text-base text-slate-900"
              >
                Transaksi Donasi Dicatat
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Bukti Setor Zakat / Infak Digital NU Care-LAZISNU Jombang
              </p>
            </div>

            <div className="bg-slate-50 rounded-lg p-3.5 border border-dashed border-slate-300 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">Nomor BSZ:</span>
                <strong className="font-mono text-slate-800 text-right min-w-0 wrap-anywhere">
                  {receiptRecord.trxId}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">Tanggal:</span>
                <span className="text-slate-800 text-right">{receiptRecord.date}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">Muzakki / Donatur:</span>
                <strong className="text-slate-800 text-right min-w-0 wrap-anywhere">
                  {receiptRecord.donorName}
                </strong>
              </div>
              {receiptRecord.donorNpwz && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Nomor NPWZ:</span>
                  <strong className="font-mono text-nu-green text-right min-w-0 wrap-anywhere">
                    {receiptRecord.donorNpwz}
                  </strong>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">Program:</span>
                <span className="text-slate-800 text-right max-w-[200px] min-w-0 wrap-anywhere">
                  {receiptRecord.campaignTitle}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">Metode:</span>
                <span className="text-slate-800 text-right max-w-[200px] min-w-0 wrap-anywhere">
                  {receiptRecord.methodName}
                </span>
              </div>
              {Number(receiptRecord.uniqueCode || 0) > 0 && (
                <div className="flex justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                  <span>Infak Operasional:</span>
                  <span className="font-semibold text-emerald-700">+ Rp {receiptRecord.uniqueCode}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                <span className="font-semibold text-slate-700">Total Transfer:</span>
                <strong className="text-base tabular-nums text-nu-green">
                  {formatRupiah(receiptRecord.amount)}
                </strong>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDone}
              data-autofocus=""
              className="w-full bg-nu-green hover:bg-nu-green-dark text-white font-semibold text-sm py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Selesai &amp; Lihat di Donasi Saya
            </button>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
}
