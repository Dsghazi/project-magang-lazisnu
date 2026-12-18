"use client";

import React, { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2, X } from "lucide-react";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";
import { DonorAvatar } from "@/components/public/DonorAvatar";
import { usePublicData, type CheckoutOptions } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { NominalRupiahInput } from "@/components/public/NominalRupiahInput";
import { PaymentMethodSelector } from "@/components/public/PaymentMethodSelector";
import {
  formatNominalInput,
  formatRupiah,
  parseNominalInput,
} from "@/lib/format";
import type { CampaignItem, DonorSalutation } from "@/types";

const PRESET_AMOUNTS = [25000, 50000, 100000, 250000, 500000, 1000000];
const SALUTATIONS: DonorSalutation[] = ["Bapak", "Ibu", "Saudara", "Saudari"];

export function CheckoutModal() {
  const { checkoutCampaign, checkoutPresetAmount, checkoutOptions, donorAccount } = usePublicData();
  if (!checkoutCampaign) return null;

  return (
    <CheckoutModalInner
      key={`${checkoutCampaign.slug}-${checkoutPresetAmount}-${checkoutOptions?.zisType || "campaign"}-${checkoutOptions?.note || ""}-${donorAccount?.id || donorAccount?.phone || "guest"}`}
      checkoutCampaign={checkoutCampaign}
      initialAmount={checkoutPresetAmount >= 10000 ? checkoutPresetAmount : 50000}
      checkoutOptions={checkoutOptions}
    />
  );
}

function CheckoutModalInner({
  checkoutCampaign,
  initialAmount,
  checkoutOptions,
}: {
  checkoutCampaign: CampaignItem;
  initialAmount: number;
  checkoutOptions: CheckoutOptions | null;
}) {
  const router = useRouter();
  const { data, donorAccount, closeCheckout, submitDonation } = usePublicData();
  const { showToast } = useToast();

  const [amountInput, setAmountInput] = useState<string>(() =>
    formatNominalInput(initialAmount)
  );
  const [salutation, setSalutation] = useState<DonorSalutation>("Bapak");
  const [donorName, setDonorName] = useState<string>(() => donorAccount?.name || "");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [whatsapp, setWhatsapp] = useState<string>(() => donorAccount?.phone || "");
  const [donorEmail, setDonorEmail] = useState<string>(() =>
    donorAccount?.email && !donorAccount.email.endsWith("@donatur.lazisnujombang.local")
      ? donorAccount.email
      : ""
  );
  const [prayer, setPrayer] = useState<string>(checkoutOptions?.note || "");
  const [methodId, setMethodId] = useState<string>(
    data.payment_methods[0]?.id || "qris"
  );
  const [submitting, setSubmitting] = useState<boolean>(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useDialogBehavior(true, {
    onClose: closeCheckout,
    panelRef,
    closeDisabled: submitting,
  });
  const backdropProps = useBackdropDismiss(closeCheckout, submitting);

  const amount = parseNominalInput(amountInput);
  const selectedMethod =
    data.payment_methods.find((m) => m.id === methodId) || data.payment_methods[0];
  const serviceLabel = checkoutOptions?.zisServiceName || checkoutCampaign.title;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (amount < 10000) {
      showToast("Nominal minimal Rp 10.000", "error");
      return;
    }

    if (!isAnonymous && !donorName.trim()) {
      showToast("Mohon isi nama lengkap atau centang Hamba Allah", "error");
      return;
    }

    if (!donorAccount && !whatsapp.trim()) {
      showToast("Mohon isi nomor HP / WhatsApp untuk bukti setor", "error");
      return;
    }

    if (!donorAccount && donorEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail.trim())) {
      showToast("Format alamat email tidak valid", "error");
      return;
    }

    setSubmitting(true);
    try {
      const record = await submitDonation({
        campaign: checkoutCampaign,
        amount,
        methodId,
        donorSalutation: salutation,
        donorName,
        isAnonymous,
        whatsapp: whatsapp.trim(),
        donorEmail: donorEmail.trim() || undefined,
        prayer: prayer.trim(),
        zisType: checkoutOptions?.zisType,
        zisServiceName: checkoutOptions?.zisServiceName,
        skipReceiptModal: true,
      });

      showToast("Transaksi ZIS berhasil dibuat. Silakan lanjutkan pembayaran.", "success");
      const accessQuery = record.accessKey
        ? `?access_key=${encodeURIComponent(record.accessKey)}`
        : "";
      router.push(`/donasi-saya/${encodeURIComponent(record.trxId)}${accessQuery}`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Transaksi gagal disimpan. Silakan coba kembali.",
        "error"
      );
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
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="popup-card-living w-full max-w-[480px] bg-white rounded-t-3xl sm:rounded-3xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200/60 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-10 h-1 rounded-full bg-slate-200" />
          </div>

          <div className="px-4 py-3.5 border-b border-slate-100 flex items-start justify-between gap-3 bg-white shrink-0">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-nu-green">
                Isi Data Donasi
              </p>
              <h3
                id={titleId}
                className="font-heading font-bold text-sm text-slate-900 leading-snug line-clamp-2"
              >
                {serviceLabel}
              </h3>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={closeCheckout}
              className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition shrink-0"
              aria-label="Tutup formulir"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 overflow-y-auto overscroll-contain flex-1 min-h-0 space-y-4"
          >
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-2.5">
            <div className="flex items-start justify-between gap-2 text-xs">
              <div>
                <p className="font-heading font-bold text-sm text-slate-900">
                  {serviceLabel}
                </p>
                {checkoutOptions?.note && (
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    {checkoutOptions.note}
                  </p>
                )}
              </div>
              <span className="text-right font-heading font-extrabold text-base text-nu-green shrink-0">
                {formatRupiah(amount)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmountInput(formatNominalInput(amt))}
                  className={`py-1.5 px-2 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
                    amount === amt
                      ? "border-nu-green bg-nu-green text-white"
                      : "border-emerald-200 bg-white text-slate-700 hover:border-nu-green"
                  }`}
                >
                  {formatRupiah(amt)}
                </button>
              ))}
            </div>

            <NominalRupiahInput
              label="Nominal ZIS / Donasi (Dapat Diedit, Min. Rp 10.000)"
              value={amountInput}
              onChange={setAmountInput}
              error={amount < 10000 ? "Nominal minimal Rp 10.000" : null}
            />
          </div>

          <div className="space-y-3">
            <h4 className="font-heading font-bold text-xs text-slate-700">
              Data Muzakki / Donatur
            </h4>

            {donorAccount ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <DonorAvatar
                    name={donorAccount.name}
                    src={donorAccount.avatar_url}
                    sizeClass="w-9 h-9"
                    textClass="text-xs"
                    fallbackClass="bg-emerald-100 text-nu-green"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">{donorAccount.name}</p>
                    <p className="text-[11px] text-slate-600">{donorAccount.phone}</p>
                    {donorEmail && <p className="text-[11px] text-slate-600 truncate">{donorEmail}</p>}
                  </div>
                  <span className="ml-auto text-[10px] font-bold text-nu-green bg-white rounded-full px-2 py-1">
                    Akun aktif
                  </span>
                </div>
                <p className="text-[11px] text-emerald-900">
                  Data donatur diambil otomatis dari profil akun Anda.
                </p>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded accent-nu-green"
                  />
                  <span>Sembunyikan nama saya (<strong>Hamba Allah</strong>)</span>
                </label>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Sapaan</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SALUTATIONS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSalutation(item)}
                        className={`py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          salutation === item
                            ? "border-nu-green bg-emerald-50 text-nu-green"
                            : "border-slate-200 text-slate-600 hover:border-emerald-200"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    placeholder="Masukkan nama lengkap Anda"
                    value={donorName}
                    disabled={isAnonymous}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-nu-green disabled:bg-slate-100 disabled:text-slate-400"
                  />
                  <label className="inline-flex items-center gap-2 mt-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded accent-nu-green"
                    />
                    <span>Sembunyikan nama saya (<strong>Hamba Allah</strong>)</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nomor HP / WhatsApp <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="081234567890"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-nu-green"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Email</label>
                    <input
                      type="email"
                      placeholder="email@contoh.com"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-nu-green"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Doa / Keterangan (Opsional)
              </label>
              <textarea
                rows={2}
                value={prayer}
                onChange={(e) => setPrayer(e.target.value)}
                placeholder="Tulis niat, doa, atau keterangan penunaian ZIS..."
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-nu-green"
              />
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-heading font-bold text-xs text-slate-700 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-nu-green" />
              Metode Pembayaran Resmi
            </h4>
            <PaymentMethodSelector
              methods={data.payment_methods}
              selectedId={methodId}
              onSelect={setMethodId}
            />
          </div>

          <div className="pt-1 sticky bottom-0 bg-white pb-1 space-y-2">
            <p className="text-[11px] text-slate-500 text-center leading-snug">
              Nominal akan ditambahkan <strong>kode unik 3 digit</strong> otomatis untuk
              mempermudah verifikasi transfer Anda.
            </p>
            <button
              type="submit"
              disabled={submitting || amount < 10000}
              className="w-full bg-cta-amber hover:bg-cta-amber-hover disabled:opacity-60 text-white font-bold text-sm py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Lanjut Pembayaran ({selectedMethod?.badge})
            </button>
          </div>
          </form>
        </div>
      </div>
    </DialogPortal>
  );
}
