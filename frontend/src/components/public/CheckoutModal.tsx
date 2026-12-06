"use client";

import React, { useState } from "react";
import { Loader2, X } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { formatRupiah } from "@/lib/format";
import type { CampaignItem } from "@/types";

const PRESET_AMOUNTS = [25000, 50000, 100000, 250000, 500000, 1000000];

export function CheckoutModal() {
  const { checkoutCampaign, checkoutPresetAmount } = usePublicData();
  if (!checkoutCampaign) return null;

  return (
    <CheckoutModalInner
      key={`${checkoutCampaign.slug}-${checkoutPresetAmount}`}
      checkoutCampaign={checkoutCampaign}
      initialAmount={checkoutPresetAmount >= 10000 ? checkoutPresetAmount : 50000}
    />
  );
}

function CheckoutModalInner({
  checkoutCampaign,
  initialAmount,
}: {
  checkoutCampaign: CampaignItem;
  initialAmount: number;
}) {
  const { data, closeCheckout, submitDonation } = usePublicData();
  const { showToast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [amount, setAmount] = useState<number>(initialAmount);
  const [methodId, setMethodId] = useState<string>(data.payment_methods[0]?.id || "qris");
  const [donorName, setDonorName] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [whatsapp, setWhatsapp] = useState<string>("");
  const [prayer, setPrayer] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  const selectedMethod =
    data.payment_methods.find((m) => m.id === methodId) || data.payment_methods[0];

  const stepTitle =
    step === 1
      ? "Pilih Nominal Donasi"
      : step === 2
      ? "Metode Pembayaran Instan"
      : "Lengkapi Data & Doa";

  const goStep2 = () => {
    if (amount < 10000) {
      showToast("Minimal donasi Rp 10.000", "error");
      return;
    }
    setStep(2);
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await submitDonation({
        campaign: checkoutCampaign,
        amount,
        methodId,
        donorName,
        isAnonymous,
        whatsapp,
        prayer,
      });
      setPrayer("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center"
      onClick={closeCheckout}
    >
      <div
        className="w-full max-w-[480px] bg-white rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#006837] uppercase tracking-wider">
              Langkah {step} dari 3
            </span>
            <h3 className="font-heading font-bold text-sm text-slate-900">{stepTitle}</h3>
          </div>
          <button
            type="button"
            onClick={closeCheckout}
            className="p-1.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
            aria-label="Tutup checkout"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-4">
          {step === 1 && (
            <>
              <p className="text-xs text-slate-500">
                Program: <strong className="text-slate-800">{checkoutCampaign.title}</strong>
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmount(amt)}
                    className={`py-3 px-3 rounded-xl border text-left font-bold text-xs transition cursor-pointer ${
                      amount === amt
                        ? "border-[#006837] bg-emerald-50 text-[#006837]"
                        : "border-slate-200 text-slate-700 hover:border-emerald-300"
                    }`}
                  >
                    {formatRupiah(amt)}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Atau Masukkan Nominal Lain (Min. Rp 10.000)
                </label>
                <input
                  type="number"
                  value={amount}
                  min={10000}
                  step={5000}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#006837]"
                />
              </div>

              <button
                type="button"
                onClick={goStep2}
                className="w-full bg-[#D97706] hover:bg-amber-700 text-white font-bold text-sm py-3 rounded-xl shadow transition cursor-pointer"
              >
                Lanjut Pilih Pembayaran →
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="space-y-2">
                {data.payment_methods.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethodId(m.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition cursor-pointer ${
                      methodId === m.id
                        ? "border-[#006837] bg-emerald-50"
                        : "border-slate-200 hover:border-emerald-200"
                    }`}
                  >
                    <div>
                      <p className="font-bold text-xs text-slate-900">{m.name}</p>
                      <p className="text-[10px] text-slate-500">
                        Verifikasi otomatis tanpa unggah struk
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#006837] shrink-0">
                      {m.badge}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex-1 bg-[#D97706] hover:bg-amber-700 text-white font-bold text-sm py-3 rounded-xl shadow cursor-pointer"
                >
                  Lanjut Isi Data Donatur →
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center text-xs">
                <span className="text-emerald-900">
                  Total Donasi ({selectedMethod?.badge}):
                </span>
                <strong className="text-base font-extrabold text-[#006837]">
                  {formatRupiah(amount)}
                </strong>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    placeholder="Masukkan nama Anda"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#006837]"
                  />
                  <label className="inline-flex items-center gap-2 mt-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded accent-[#006837]"
                    />
                    <span>
                      Sembunyikan nama saya (Tampilkan sebagai <strong>Hamba Allah</strong>)
                    </span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor WhatsApp (Untuk Bukti Setor Zakat)
                  </label>
                  <input
                    type="tel"
                    placeholder="Contoh: 081234567890"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#006837]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tulis Doa atau Dukungan (Opsional)
                  </label>
                  <textarea
                    rows={2}
                    value={prayer}
                    onChange={(e) => setPrayer(e.target.value)}
                    placeholder="Semoga berkah dan bermanfaat bagi penerima di Jombang..."
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#006837]"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={submitting}
                  className="px-4 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={submitting}
                  className="flex-1 bg-[#006837] hover:bg-[#0A4D2E] text-white font-bold text-sm py-3 rounded-xl shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Konfirmasi &amp; Bayar Sekarang
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
