"use client";

import React from "react";
import { CheckCircle2, QrCode } from "@/components/icons";
import type { PaymentMethodItem } from "@/types";

export function PaymentMethodSelector({
  methods,
  selectedId,
  onSelect,
}: {
  methods: PaymentMethodItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const selected = methods.find((m) => m.id === selectedId) || methods[0];
  const isQris = Boolean(selected && (selected.type === "qris" || selected.id === "qris_statis" || selected.id === "qris" || selected.qr_image));
  const qrSrc = selected?.qr_image || "";

  return ((
    <div className="space-y-2.5">
      <div className="space-y-2">
        {methods.map((m) => {
          const active = selectedId === m.id;
          const qrisItem = m.type === "qris" || m.id === "qris_statis" || m.id === "qris" || Boolean(m.qr_image);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelect(m.id)}
              className={`w-full flex items-center justify-between gap-2 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                active
                  ? "border-nu-green bg-emerald-50"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="min-w-0">
                <p className="font-semibold text-xs text-slate-900 truncate">{m.name}</p>
                <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                  {qrisItem
                    ? "Scan QRIS resmi NU Care-LAZISNU Jombang"
                    : `No. Rekening: ${m.code}`}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-nu-green">
                  {m.badge}
                </span>
                {active && <CheckCircle2 className="w-4 h-4 text-nu-green" strokeWidth={2} />}
              </div>
            </button>
          );
        })}
      </div>

      {isQris && (
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-2">
          <p className="text-[11px] font-semibold text-nu-green inline-flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5" strokeWidth={2} />
            QRIS Resmi NU Care-LAZISNU Jombang
          </p>
          <div className="bg-white rounded-lg p-2 inline-block border border-slate-200">
            <img
              src={qrSrc}
              alt="QRIS NU Care-LAZISNU Kabupaten Jombang"
              className="w-52 max-w-full h-auto mx-auto rounded"
            />
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Scan QRIS di atas melalui GoPay, OVO, DANA, ShopeePay, atau Mobile Banking. Setelah transaksi dibuat, masukkan nominal tepat sesuai total pembayaran termasuk infak operasional, lalu unggah bukti pembayaran.
          </p>
        </div>
      )}
    </div>
  );
}
