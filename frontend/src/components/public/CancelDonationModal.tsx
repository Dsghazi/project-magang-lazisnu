"use client";

import React, { useId, useRef, useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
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
        className="popup-backdrop-slow fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        {...backdropProps}
      >
<<<<<<< Updated upstream
        {/* Indikator geser untuk mobile bottom sheet */}
        <div className="sm:hidden flex justify-center pt-2.5">
          <span className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        {/* Header */}
        <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="cancel-donation-modal-title"
                className="font-heading font-extrabold text-base sm:text-lg text-slate-900 leading-snug"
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
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 pb-6 space-y-4">
          {/* Ringkasan Transaksi */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Kode Transaksi</span>
              <span className="font-mono font-bold text-[#006837] bg-emerald-50 px-2 py-0.5 rounded">
                {record.trxId}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Program</span>
              <strong className="text-slate-900 text-right max-w-[210px] truncate">
                {record.zisServiceName || record.campaignTitle}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/70">
              <span className="text-slate-600 font-semibold">Nominal Donasi</span>
              <strong className="font-heading text-sm text-rose-600">
                {formatRupiah(record.amount)}
              </strong>
            </div>
          </div>

          {/* Pilihan Alasan Singkat (Opsional) */}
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
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${
                      active
                        ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                        : "bg-white text-slate-600 border-slate-200 hover:border-rose-300 hover:text-rose-600"
                    }`}
                  >
                    {reason}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
=======
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="popup-card-living w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200/60 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-10 h-1 rounded-full bg-slate-200" />
          </div>

          <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-slate-100 shrink-0 bg-white">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3
                  id={titleId}
                  className="font-heading font-extrabold text-base sm:text-lg text-slate-900 leading-snug"
                >
                  Batalkan Transaksi Donasi?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Transaksi yang dibatalkan tidak akan diproses untuk pembayaran.
                </p>
              </div>
            </div>
>>>>>>> Stashed changes
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              aria-label="Tutup dialog konfirmasi"
              className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-5 py-4 pb-6 overflow-y-auto overscroll-contain flex-1 min-h-0 space-y-4">
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Kode Transaksi</span>
                <span className="font-mono font-bold text-nu-green bg-emerald-50 px-2 py-0.5 rounded">
                  {record.trxId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Program</span>
                <strong className="text-slate-900 text-right max-w-[210px] truncate">
                  {record.zisServiceName || record.campaignTitle}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/70">
                <span className="text-slate-600 font-semibold">Nominal Donasi</span>
                <strong className="font-heading text-sm text-rose-600">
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
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                          : "bg-white text-slate-600 border-slate-200 hover:border-rose-300 hover:text-rose-600"
                      }`}
                    >
                      {reason}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                data-autofocus=""
                className="py-3 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer transition"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmClick}
                className="py-3 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm shadow-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Ya, Batalkan Donasi</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
}
