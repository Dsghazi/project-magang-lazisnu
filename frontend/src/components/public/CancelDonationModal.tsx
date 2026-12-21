"use client";

import React, { useId, useRef, useState } from "react";
import { AlertTriangle, Loader2, X } from "@/components/icons";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";
import { formatRupiah } from "@/lib/format";
import type { LocalDonationRecord } from "@/types";

const CANCEL_REASONS = [
  "Salah nominal / program",
  "Ingin ganti metode pembayaran",
  "Tidak jadi berdonasi",
];

interface CancelDonationModalProps {
  record: LocalDonationRecord | null;
  onClose: () => void;
  onConfirm: (record: LocalDonationRecord, reason?: string) => Promise<void>;
}

export function CancelDonationModal({
  record,
  onClose,
  onConfirm,
}: CancelDonationModalProps) {
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const isOpen = Boolean(record);

  useDialogBehavior(isOpen, {
    onClose,
    panelRef,
    closeDisabled: submitting,
  });
  const backdropProps = useBackdropDismiss(onClose, submitting);

  if (!record) return null;

  const handleConfirmClick = async () => {
    setSubmitting(true);
    try {
      await onConfirm(record, selectedReason || undefined);
      setSelectedReason("");
      onClose();
    } finally {
      setSubmitting(false);
    }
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
          className="modal-panel w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-9 h-1 rounded-full bg-slate-300" />
          </div>

          <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-slate-200 shrink-0 bg-white">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" strokeWidth={1.9} />
              </div>
              <div className="min-w-0">
                <h3
                  id={titleId}
                  className="font-heading font-bold text-base text-slate-900 leading-snug"
                >
                  Batalkan Transaksi Donasi?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Transaksi yang dibatalkan tidak akan diproses untuk pembayaran.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              aria-label="Tutup dialog konfirmasi"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>

          <div className="px-5 py-4 pb-6 overflow-y-auto overscroll-contain flex-1 min-h-0 space-y-4">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Kode Transaksi</span>
                <span className="font-mono font-semibold text-nu-green bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  {record.trxId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Program</span>
                <strong className="text-slate-900 text-right max-w-[210px] truncate">
                  {record.zisServiceName || record.campaignTitle}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200">
                <span className="text-slate-600 font-semibold">Nominal Donasi</span>
                <strong className="font-heading tabular-nums text-sm text-rose-600">
                  {formatRupiah(record.amount)}
                </strong>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                Alasan Pembatalan{" "}
                <span className="font-normal text-slate-400">(opsional)</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CANCEL_REASONS.map((reason) => {
                  const active = selectedReason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      disabled={submitting}
                      onClick={() =>
                        setSelectedReason((prev) => (prev === reason ? "" : reason))
                      }
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-600 border-slate-300 hover:border-rose-300 hover:text-rose-600"
                      }`}
                    >
                      {reason}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                data-autofocus=""
                className="py-2.5 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 font-semibold text-xs cursor-pointer transition-colors"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmClick}
                className="py-2.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Ya, Batalkan</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
}
