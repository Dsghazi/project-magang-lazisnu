"use client";

import React, { useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BadgeCheck, CreditCard, Loader2, X } from "@/components/icons";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";
import { DonationAuthChoiceModal } from "@/components/public/DonationAuthChoiceModal";
import { DonorAvatar } from "@/components/public/DonorAvatar";
import { usePublicData, type CheckoutOptions } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";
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
const emptySubscribe = () => () => {};

export function CheckoutModal() {
  const {
    checkoutCampaign,
    checkoutPresetAmount,
    checkoutOptions,
    donorAccount,
    donorAuthReady,
    guestCheckoutChosen,
    chooseGuestCheckout,
    closeCheckout,
  } = usePublicData();

  if (!checkoutCampaign) return null;

  if (donorAuthReady && !donorAccount && !guestCheckoutChosen) {
    return (
      <DonationAuthChoiceModal
        open
        onClose={closeCheckout}
        onContinueAsGuest={chooseGuestCheckout}
        onNavigateAuth={closeCheckout}
        serviceLabel={checkoutOptions?.zisServiceName || checkoutCampaign.title}
      />
    );
  }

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
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const [amountInput, setAmountInput] = useState<string>(() =>
    formatNominalInput(initialAmount)
  );
  const [salutation, setSalutation] = useState<DonorSalutation>(
    () => donorAccount?.salutation || "Bapak"
  );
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

  const pathname = usePathname() || "/";
  const clientSearch = useSyncExternalStore(
    emptySubscribe,
    () => window.location.search,
    () => ""
  );
  const currentRedirect = `${pathname}${clientSearch}`;
  const loginHref =
    currentRedirect && currentRedirect !== "/"
      ? `/masuk?redirect=${encodeURIComponent(currentRedirect)}`
      : "/masuk";
  const registerHref =
    currentRedirect && currentRedirect !== "/"
      ? `/daftar?redirect=${encodeURIComponent(currentRedirect)}`
      : "/daftar";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (amount < 10000) {
      showToast("Nominal minimal Rp 10.000", "error");
      return;
    }

    const effectiveName = donorAccount ? donorAccount.name : donorName;
    const effectivePhone = donorAccount ? donorAccount.phone : whatsapp;
    const effectiveEmail = donorAccount
      ? donorAccount.email &&
        !donorAccount.email.endsWith("@donatur.lazisnujombang.local")
        ? donorAccount.email
        : ""
      : donorEmail;

    if (!donorAccount && !isAnonymous && !effectiveName.trim()) {
      showToast("Mohon isi nama lengkap atau centang Hamba Allah", "error");
      return;
    }

    if (!donorAccount && !effectivePhone.trim()) {
      showToast("Mohon isi nomor HP / WhatsApp untuk bukti setor", "error");
      return;
    }

    if (
      !donorAccount &&
      effectiveEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effectiveEmail.trim())
    ) {
      showToast("Format alamat email tidak valid", "error");
      return;
    }

    setSubmitting(true);
    try {
      const record = await submitDonation({
        campaign: checkoutCampaign,
        amount,
        methodId,
        donorSalutation: donorAccount?.salutation || salutation,
        donorName: effectiveName,
        isAnonymous,
        whatsapp: effectivePhone.trim(),
        donorEmail: effectiveEmail.trim() || undefined,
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
        className="modal-backdrop fixed inset-0 z-50 bg-slate-950/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        {...backdropProps}
      >
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="modal-panel w-full max-w-[480px] bg-white rounded-t-2xl sm:rounded-xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-9 h-1 rounded-full bg-slate-300" />
          </div>

          <div className="px-4 py-3.5 border-b border-slate-200 flex items-start justify-between gap-3 bg-white shrink-0">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-nu-green">
                Isi Data Donasi
              </p>
              <h3
                id={titleId}
                className="font-heading font-semibold text-sm text-slate-900 leading-snug line-clamp-2"
              >
                {serviceLabel}
              </h3>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={closeCheckout}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shrink-0"
              aria-label="Tutup formulir"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 overflow-y-auto overscroll-contain flex-1 min-h-0 space-y-4"
          >
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-start justify-between gap-2 text-xs">
                <div>
                  <p className="font-heading font-semibold text-sm text-slate-900">
                    {serviceLabel}
                  </p>
                  {checkoutOptions?.note && (
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {checkoutOptions.note}
                    </p>
                  )}
                </div>
                <span className="text-right font-heading font-bold tabular-nums text-base text-nu-green shrink-0">
                  {formatRupiah(amount)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmountInput(formatNominalInput(amt))}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
                      amount === amt
                        ? "border-nu-green bg-nu-green text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-nu-green"
                    }`}
                  >
                    {formatRupiah(amt)}
                  </button>
                ))}
              </div>

              <NominalRupiahInput
                label="Nominal ZIS / Donasi (Min. Rp 10.000)"
                value={amountInput}
                onChange={setAmountInput}
                error={amount < 10000 ? "Nominal minimal Rp 10.000" : null}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading font-semibold text-xs text-slate-700">
                  Data Muzakki / Donatur
                </h4>
                {donorAccount && (
                  <Link
                    href="/akun/edit"
                    onClick={closeCheckout}
                    className="text-[11px] font-semibold text-nu-green hover:underline"
                  >
                    Ubah profil
                  </Link>
                )}
              </div>

              {donorAccount ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <DonorAvatar
                      name={donorAccount.name}
                      src={donorAccount.avatar_url}
                      sizeClass="w-9 h-9"
                      textClass="text-xs"
                      fallbackClass="bg-nu-green text-white"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {donorAccount.salutation
                          ? `${donorAccount.salutation} ${donorAccount.name}`
                          : donorAccount.name}
                      </p>
                      <p className="text-[11px] text-slate-600 tabular-nums">
                        {donorAccount.phone}
                      </p>
                      {donorEmail && (
                        <p className="text-[11px] text-slate-600 truncate">
                          {donorEmail}
                        </p>
                      )}
                      {donorAccount.npwz && (
                        <p className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-nu-green mt-0.5">
                          <BadgeCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} />
                          <span>{donorAccount.npwz}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Data muzakki diambil otomatis dari akun donatur Anda.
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
                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                    <span>Anda berdonasi tanpa login.</span>
                    <div className="flex items-center gap-2.5 font-semibold text-nu-green">
                      <Link href={loginHref} onClick={closeCheckout} className="hover:underline">
                        Masuk
                      </Link>
                      <span className="text-slate-300">|</span>
                      <Link href={registerHref} onClick={closeCheckout} className="hover:underline">
                        Daftar
                      </Link>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Sapaan</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {SALUTATIONS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSalutation(item)}
                          className={`py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                            salutation === item
                              ? "border-nu-green bg-emerald-50 text-nu-green"
                              : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"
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
                      className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15 disabled:bg-slate-100 disabled:text-slate-400"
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
                        Nomor HP / WhatsApp <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="tel"
                        placeholder="081234567890"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Alamat Email <span className="font-normal text-slate-400">(opsional)</span>
                      </label>
                      <input
                        type="email"
                        placeholder="email@contoh.com"
                        value={donorEmail}
                        onChange={(e) => setDonorEmail(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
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
                  className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-xs bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
                />
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-heading font-semibold text-xs text-slate-700 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-nu-green" strokeWidth={1.9} />
                Metode Pembayaran Resmi
              </h4>
              <PaymentMethodSelector
                methods={data.payment_methods}
                selectedId={methodId}
                onSelect={setMethodId}
              />
            </div>

            <div className="pt-2 border-t border-slate-200 sticky bottom-0 bg-white pb-1 space-y-2">
              <p className="text-[11px] text-slate-500 text-center leading-snug">
                Nominal akan ditambahkan <strong>infak operasional 3 digit</strong> otomatis untuk
                mempermudah verifikasi transfer Anda.
              </p>
              <button
                type="submit"
                disabled={submitting || amount < 10000}
                className="w-full bg-cta-amber hover:bg-cta-amber-hover disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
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
