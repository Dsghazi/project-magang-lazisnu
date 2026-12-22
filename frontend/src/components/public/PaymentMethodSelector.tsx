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
  const selected = methods.find((method) => method.id === selectedId) || methods[0];
  const isQris = Boolean(selected && (
    selected.type === "qris" ||
    selected.id === "qris_statis" ||
    selected.id === "qris" ||
    selected.qr_image
  ));

  return (
    <div className="space-y-2.5">
      <div className="space-y-2">
        {methods.map((method) => {
          const active = selectedId === method.id;
          const unavailable = method.is_configured === false;
          const qris = method.type === "qris" || method.id === "qris_statis" || method.id === "qris" || Boolean(method.qr_image);
          return (
            <button
              key={method.id}
              type="button"
              disabled={unavailable}
              onClick={() => onSelect(method.id)}
              className={`w-full flex items-center justify-between gap-2 p-3 rounded-lg border text-left transition-colors ${
                active
                  ? "border-nu-green bg-emerald-50"
                  : unavailable
                  ? "border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed"
                  : "border-slate-200 bg-white hover:border-slate-300 cursor-pointer"
              }`}
            >
              <div className="min-w-0">
                <p className="font-semibold text-xs text-slate-900 truncate">{method.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {unavailable
                    ? "Belum dilengkapi admin"
                    : qris
                    ? "QRIS statis resmi LAZISNU Jombang"
                    : `${method.accounts?.length || 0} rekening tujuan tersedia`}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-nu-green">
                  {method.badge}
                </span>
                {active && <CheckCircle2 className="w-4 h-4 text-nu-green" strokeWidth={2} />}
              </div>
            </button>
          );
        })}
      </div>

      {selected && isQris && selected.qr_image && (
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-2">
          <p className="text-[11px] font-semibold text-nu-green inline-flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5" strokeWidth={2} />
            QRIS Statis Resmi NU Care-LAZISNU Jombang
          </p>
          <div className="bg-white rounded-lg p-2 inline-block border border-slate-200">
            <img
              src={selected.qr_image}
              alt="QRIS NU Care-LAZISNU Kabupaten Jombang"
              className="w-52 max-w-full h-auto mx-auto rounded"
            />
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Scan QRIS di atas. Masukkan nominal tepat sesuai total pembayaran termasuk kode unik, lalu unggah bukti pembayaran.
          </p>
        </div>
      )}

      {selected && !isQris && selected.accounts && selected.accounts.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
          {selected.accounts.map((account) => (
            <div key={account.id} className="bg-white border border-slate-200 rounded-lg p-2.5 text-left">
              <p className="text-xs font-bold text-slate-900">{account.bank}</p>
              <p className="font-mono text-sm font-bold text-nu-green tabular-nums">{account.code}</p>
              <p className="text-[10px] text-slate-500">a.n. {account.holder}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
