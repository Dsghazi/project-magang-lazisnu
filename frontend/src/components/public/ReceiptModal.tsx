"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { formatRupiah } from "@/lib/format";

export function ReceiptModal() {
  const router = useRouter();
  const { receiptRecord, closeReceipt } = usePublicData();

  if (!receiptRecord) return null;

  const handleDone = () => {
    closeReceipt();
    router.push("/donasi-saya");
  };

  return (
    <div
      className="popup-backdrop-slow fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={closeReceipt}
    >
      <div
        className="popup-card-living w-full max-w-[420px] bg-white rounded-3xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-nu-green mx-auto flex items-center justify-center mb-2">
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
          className="w-full bg-nu-green hover:bg-nu-green-dark text-white font-bold text-sm py-3 rounded-xl transition cursor-pointer"
        >
          Selesai &amp; Lihat di Donasi Saya
        </button>
      </div>
    </div>
  );
}
