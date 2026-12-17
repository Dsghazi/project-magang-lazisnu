"use client";

import React from "react";
import { CheckCircle2, QrCode } from "lucide-react";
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
  const isQris = Boolean(selected && (selected.id === "qris" || selected.qr_image));
  const qrSrc = selected?.qr_image || "/images/qris-lazisnu-jombang.svg";

  return (
    <div className="space-y-2.5">
      <div className="space-y-2">
        {methods.map((m) => {
          const active = selectedId === m.id;
          const qrisItem = m.id === "qris" || Boolean(m.qr_image);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelect(m.id)}
              className={`w-full flex items-center justify-between gap-2 p-3 rounded-xl border text-left transition cursor-pointer ${
                active
                  ? "border-nu-green bg-emerald-50"
                  : "border-slate-200 hover:border-emerald-200"
              }`}
            >
              <div className="min-w-0">
                <p className="font-bold text-xs text-slate-900 truncate">{m.name}</p>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                  {qrisItem
                    ? "Scan Foto QRIS resmi NU Care-LAZISNU Jombang"
                    : `No. Rekening: ${m.code}`}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-nu-green">
                  {m.badge}
                </span>
                {active && <CheckCircle2 className="w-4 h-4 text-nu-green" />}
              </div>
            </button>
          );
        })}
      </div>

      {isQris && (
        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center space-y-2">
          <p className="text-[11px] font-bold text-nu-green inline-flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5" />
            Foto QRIS Resmi NU Care-LAZISNU Jombang
          </p>
          <div className="bg-white rounded-xl p-2 inline-block border border-emerald-100 shadow-xs">
            <img
              src={qrSrc}
              alt="QRIS NU Care-LAZISNU Kabupaten Jombang"
              className="w-52 max-w-full h-auto mx-auto rounded-lg"
            />
          </div>
          <p className="text-[10px] text-slate-600 leading-relaxed">
            Scan QRIS di atas via GoPay, OVO, DANA, ShopeePay, atau Mobile Banking. Setelah transaksi dibuat, masukkan nominal tepat sesuai total pembayaran yang ditampilkan, termasuk 3 digit kode unik, lalu unggah bukti pembayaran.
          </p>
        </div>
      )}
    </div>
  );
}
