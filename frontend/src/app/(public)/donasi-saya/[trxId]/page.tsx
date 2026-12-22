"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  Loader2,
  MessageCircle,
  ReceiptText,
  Share2,
  Trash2,
  Upload,
  XCircle,
} from "@/components/icons";
import { CancelDonationModal } from "@/components/public/CancelDonationModal";
import {
  resolvePublicShareUrl,
  SocialShareModal,
} from "@/components/public/SocialShareSheet";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { getDonationUiStatus } from "@/lib/donationStatus";
import { formatRupiah, normalizeStorageUrl } from "@/lib/format";
import type { LocalDonationRecord } from "@/types";

function DonationDetailContent() {
  const router = useRouter();
  const params = useParams<{ trxId: string }>();
  const trxId = decodeURIComponent(params.trxId || "");

  const {
    data,
    donorAccount,
    myDonations,
    confirmDonationPayment,
    cancelDonation,
    removeDonationHistory,
  } = usePublicData();
  const { showToast } = useToast();

  const localRecord = myDonations.find((d) => d.trxId === trxId) || null;
  const [remoteRecord, setRemoteRecord] = useState<LocalDonationRecord | null>(null);
  const [donationAccessKey, setDonationAccessKey] = useState<string | null>(null);
  const [resolvedTrxId, setResolvedTrxId] = useState<string | null>(null);
  const loadingRemote = Boolean(trxId) && !localRecord && resolvedTrxId !== trxId;

  const [copiedKey, setCopiedKey] = useState<"code" | "amount" | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [proofNote, setProofNote] = useState<string>("");
  const [submittingProof, setSubmittingProof] = useState<boolean>(false);
  const [cancelModalOpen, setCancelModalOpen] = useState<boolean>(false);
  const [shareOpen, setShareOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!trxId) return;
    let cancelled = false;
    const accessKey = new URLSearchParams(window.location.search).get("access_key");
    Promise.resolve().then(() => {
      if (!cancelled) {
        setDonationAccessKey(accessKey);
      }
    });
    api
      .getPublicDonation(trxId, accessKey || undefined)
      .then((res) => {
        if (!cancelled && res.success && res.data) {
          setRemoteRecord({
            trxId: res.data.trx_id,
            date: res.data.date,
            campaignTitle: res.data.campaign_title,
            campaignSlug: res.data.campaign_slug,
            zisType: res.data.zis_type ?? null,
            zisServiceName: res.data.zis_service_name ?? null,
            donorSalutation: res.data.donor_salutation ?? null,
            amount: res.data.amount,
            baseAmount: res.data.base_amount ?? res.data.amount,
            uniqueCode: res.data.unique_code ?? 0,
            donorName: res.data.donor_name,
            donorNpwz: res.data.donor_npwz ?? null,
            donorEmail: res.data.donor_email ?? null,
            methodId: res.data.method_id,
            methodName: res.data.method_name,
            methodCode: res.data.method_code,
            whatsapp: res.data.whatsapp,
            prayer: res.data.prayer,
            status: res.data.status,
            paymentProofUrl: res.data.payment_proof_url ?? null,
            paymentProofNote: res.data.payment_proof_note ?? null,
            paymentConfirmedAt: res.data.payment_confirmed_at ?? null,
            verifiedByAdmin: res.data.status === "verified",
            cancelReason: res.data.cancel_reason ?? null,
            cancelledAt: res.data.cancelled_at ?? null,
          });
        }
      })
      .catch(() => {
      })
      .finally(() => {
        if (!cancelled) setResolvedTrxId(trxId);
      });

    return () => {
      cancelled = true;
    };
  }, [trxId]);

  const record =
    localRecord && localRecord.status === "cancelled"
      ? localRecord
      : remoteRecord || localRecord;

  const matchedMethod =
    data.payment_methods.find(
      (m) => m.id === record?.methodId || m.name === record?.methodName
    ) || data.payment_methods[0];
  const paymentCode = record?.methodCode || matchedMethod?.code || "QRIS-LAZISNU-JBG";

  const copyText = async (text: string, key: "code" | "amount") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast("Berhasil disalin ke clipboard", "success");
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast("Tidak dapat menyalin otomatis", "error");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setProofFile(file);
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setProofPreview(String(reader.result || ""));
      reader.readAsDataURL(file);
    } else {
      setProofPreview(null);
    }
  };

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!record) return;

    if (!proofFile && !proofNote.trim()) {
      showToast("Mohon unggah bukti transfer atau isi catatan konfirmasi", "error");
      return;
    }

    setSubmittingProof(true);
    try {
      await confirmDonationPayment(record.trxId, {
        proofFile,
        proofNote,
        accessKey: donationAccessKey,
      });

      const latest = await api.getPublicDonation(record.trxId, donationAccessKey || undefined);
      setRemoteRecord({
        trxId: latest.data.trx_id,
        date: latest.data.date,
        campaignTitle: latest.data.campaign_title,
        campaignSlug: latest.data.campaign_slug,
        zisType: latest.data.zis_type ?? null,
        zisServiceName: latest.data.zis_service_name ?? null,
        donorSalutation: latest.data.donor_salutation ?? null,
        amount: latest.data.amount,
        baseAmount: latest.data.base_amount ?? latest.data.amount,
        uniqueCode: latest.data.unique_code ?? 0,
        donorName: latest.data.donor_name,
        donorNpwz: latest.data.donor_npwz ?? null,
        donorEmail: latest.data.donor_email ?? null,
        methodId: latest.data.method_id,
        methodName: latest.data.method_name,
        methodCode: latest.data.method_code,
        whatsapp: latest.data.whatsapp,
        prayer: latest.data.prayer,
        status: latest.data.status,
        paymentProofUrl: latest.data.payment_proof_url ?? null,
        paymentProofNote: latest.data.payment_proof_note ?? null,
        paymentConfirmedAt: latest.data.payment_confirmed_at ?? null,
        verifiedByAdmin: latest.data.status === "verified",
        cancelReason: latest.data.cancel_reason ?? null,
        cancelledAt: latest.data.cancelled_at ?? null,
      });
      showToast("Alhamdulillah, konfirmasi pembayaran berhasil dikirim!", "success");
      setProofFile(null);
      setProofPreview(null);
      setProofNote("");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Konfirmasi gagal disimpan ke server.",
        "error"
      );
    } finally {
      setSubmittingProof(false);
    }
  };

  if (!record && loadingRemote) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center text-xs text-slate-500 gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-nu-green" />
        Memuat detail transaksi ZIS...
      </div>
    );
  }

  if (!record) {
    return (
      <div className="flex-1 p-4 space-y-4">
        <div className="bg-white rounded-2xl p-6 text-center border border-slate-100 space-y-3">
          <p className="font-heading font-bold text-sm text-slate-800">
            Transaksi {trxId} tidak ditemukan
          </p>
          <p className="text-xs text-slate-500">
            Periksa kembali nomor transaksi atau lihat daftar transaksi di halaman Donasi Saya.
          </p>
          <Link
            href="/donasi-saya"
            className="inline-block bg-nu-green text-white text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            Kembali ke Donasi Saya
          </Link>
        </div>
      </div>
    );
  }

  const uiStatus = getDonationUiStatus(record);
  const isCancelled = uiStatus === "cancelled";
  const isPending = uiStatus === "pending";
  const isProofConfirmed = uiStatus === "confirmed";
  const waNumber = (data.confirmation_contact?.whatsapp_number || data.settings.whatsapp_number || "628986045000").replace(/[^\\d]/g, "");
  const waText = encodeURIComponent(
    `Assalamualaikum Admin NU Care-LAZISNU Jombang, saya ingin mengonfirmasi pembayaran ${
      record.zisServiceName || record.campaignTitle
    } dengan No. BSZ ${record.trxId} sebesar ${formatRupiah(record.amount)} atas nama ${
      record.donorName
    }.`
  );

  const displayDonor =
    record.donorName === "Hamba Allah" || !record.donorSalutation
      ? record.donorName
      : `${record.donorSalutation} ${record.donorName}`;

  const uniqueCode = Number(record.uniqueCode || 0);
  const isQrisPayment =
    record.methodId === "qris" ||
    record.methodName.toLowerCase().includes("qris") ||
    Boolean(matchedMethod?.qr_image);
  const baseAmount =
    record.baseAmount && record.baseAmount > 0
      ? record.baseAmount
      : Math.max(0, record.amount - uniqueCode);
  const displayNpwz = record.donorNpwz || donorAccount?.npwz || null;
  const formattedTotalStr = formatRupiah(record.amount);
  const hasHighlightedDigits = uniqueCode > 0 && formattedTotalStr.length > 3;
  const totalPrefix = hasHighlightedDigits ? formattedTotalStr.slice(0, -3) : formattedTotalStr;
  const totalSuffix = hasHighlightedDigits ? formattedTotalStr.slice(-3) : "";

  const shareUrl = resolvePublicShareUrl(
    record.campaignSlug ? `/kampanye/${encodeURIComponent(record.campaignSlug)}` : "/",
    data.settings.website_domain
  );
  const shareText = `Alhamdulillah saya baru saja berpartisipasi dalam "${record.zisServiceName || record.campaignTitle}" melalui NU Care-LAZISNU Kabupaten Jombang. Mari ikut menebar kebaikan bersama:`;

  return (
    <div className="flex-1 bg-surface p-4 pb-28 space-y-4">
      <div className="flex items-center gap-2.5">
        <Link
          href="/donasi-saya"
          className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          aria-label="Kembali ke Donasi Saya"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.9} />
        </Link>
        <div>
          <p className="text-xs font-medium text-slate-500">
            {isCancelled ? "Detail Transaksi" : "Instruksi Pembayaran"}
          </p>
          <h2 className="font-heading font-bold text-lg text-slate-900 leading-tight">
            {record.trxId}
          </h2>
        </div>
      </div>

      {isPending && (
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950">
          <Clock className="w-4 h-4 text-cta-amber shrink-0" strokeWidth={2.2} />
          <span>
            Selesaikan pembayaran dalam <strong>24 jam</strong> agar donasi segera diverifikasi.
          </span>
        </div>
      )}

      <div
        className={`text-white rounded-xl p-4 sm:p-5 border space-y-2 ${
          isCancelled ? "bg-slate-700 border-slate-800" : "bg-nu-green border-nu-green-dark"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-emerald-100">
            {record.zisServiceName || record.campaignTitle}
          </span>
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
              isCancelled
                ? "bg-rose-500/25 text-rose-100 border border-rose-300/40"
                : isProofConfirmed
                ? "bg-emerald-400/25 text-white border border-emerald-300/40"
                : "bg-amber-400 text-slate-900"
            }`}
          >
            {isCancelled
              ? "Dibatalkan"
              : isProofConfirmed
              ? "Bukti Terkonfirmasi"
              : "Menunggu Konfirmasi Bukti"}
          </span>
        </div>
        <p
          className={`font-heading text-2xl sm:text-3xl font-bold tabular-nums tracking-tight ${
            isCancelled ? "line-through opacity-75" : ""
          }`}
        >
          {hasHighlightedDigits ? (
            <>
              {totalPrefix}
              <span className="bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded-lg ml-0.5">
                {totalSuffix}
              </span>
            </>
          ) : (
            formattedTotalStr
          )}
        </p>
        {uniqueCode > 0 && !isCancelled && (
          <p className="text-xs font-medium text-emerald-100">
            Termasuk infak operasional <strong className="text-emerald-200 tabular-nums">+ Rp {uniqueCode}</strong> untuk mempermudah verifikasi transaksi Anda.
          </p>
        )}
        <p className="text-xs text-emerald-100 leading-relaxed">
          {isCancelled
            ? record.cancelReason
              ? `Transaksi dibatalkan (${record.cancelReason}). Tidak ada pembayaran yang perlu diselesaikan.`
              : "Transaksi ini telah dibatalkan. Tidak ada tagihan pembayaran yang perlu diselesaikan."
            : isQrisPayment
              ? "Scan QRIS, lalu masukkan nominal pembayaran persis seperti total di atas (termasuk infak operasional), kemudian kirim bukti pembayaran."
              : "Silakan transfer tepat sesuai nominal di atas (termasuk infak operasional), lalu kirim bukti pembayaran."}
        </p>
      </div>

      {isCancelled ? (
        <div className="bg-white rounded-2xl p-4 border border-rose-100 shadow-sm space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <Ban className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm text-slate-900">
                Transaksi Donasi Dibatalkan
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Anda dapat membuat transaksi donasi baru kapan saja atau menghapus
                riwayat transaksi yang sudah dibatalkan ini.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <Link
              href="/"
              className="w-full py-2.5 px-3 rounded-xl bg-nu-green hover:bg-nu-green-dark text-white font-bold text-xs text-center transition"
            >
              Buat Donasi Baru
            </Link>
            {donorAccount && (
              <button
                type="button"
                onClick={() => {
                  removeDonationHistory(record.trxId);
                  router.replace("/donasi-saya");
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-700 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Riwayat
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
            <h3 className="font-heading font-bold text-sm text-slate-900">
              Detail Instruksi Pembayaran
            </h3>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5 text-xs">
              <div>
                <p className="text-[11px] text-slate-500">Metode / Rekening Tujuan</p>
                <p className="font-bold text-slate-900 mt-0.5">{record.methodName}</p>
                <p className="text-[11px] text-nu-green font-semibold">
                  a.n. NU Care-LAZISNU Kabupaten Jombang
                </p>
              </div>

              {(record.methodId === "qris_statis" ||
                record.methodId === "qris" ||
                record.methodName.toLowerCase().includes("qris") ||
                Boolean(matchedMethod?.qr_image)) ? (
                matchedMethod?.qr_image ? (
                  <div className="pt-2 border-t border-slate-200 text-center space-y-2">
                    <p className="text-[11px] font-semibold text-slate-600">
                      Scan Foto QRIS Statis Resmi
                    </p>
                    <div className="bg-white rounded-2xl p-2.5 inline-block border border-slate-200 shadow-xs">
                      <img
                        src={matchedMethod.qr_image}
                        alt="Foto QRIS NU Care-LAZISNU Kabupaten Jombang"
                        className="w-56 max-w-full h-auto mx-auto rounded-lg"
                      />
                    </div>
                    {uniqueCode > 0 && (
                      <p className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-950 leading-relaxed">
                        Setelah memindai QRIS, masukkan nominal <strong>{formatRupiah(record.amount)}</strong> secara tepat pada aplikasi pembayaran. Jangan mengubah 3 digit terakhir ({totalSuffix}).
                      </p>
                    )}
                    <a href={matchedMethod.qr_image} target="_blank" rel="noopener noreferrer" className="text-[11px] font-bold text-nu-green hover:underline">
                      Buka / Simpan Foto QRIS
                    </a>
                  </div>
                ) : (
                  <p className="pt-2 border-t border-amber-200 text-[11px] text-amber-800">
                    Foto QRIS resmi belum tersedia pada pengaturan saat ini. Hubungi layanan konfirmasi sebelum melakukan pembayaran.
                  </p>
                )
              ) : matchedMethod?.accounts && matchedMethod.accounts.length > 0 ? (
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <p className="text-[11px] text-slate-500">Pilih salah satu rekening tujuan berikut:</p>
                  {matchedMethod.accounts.map((account) => (
                    <div key={account.id} className="rounded-lg border border-slate-200 bg-white p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900">{account.bank}</p>
                        <p className="font-mono font-bold tabular-nums text-sm text-nu-green">{account.code}</p>
                        <p className="text-[10px] text-slate-500">a.n. {account.holder}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(account.code, "code")}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50 text-[11px] font-bold text-slate-700 cursor-pointer shrink-0"
                      >
                        {copiedKey === "code" ? <><Check className="w-3.5 h-3.5 text-nu-green" /> Tersalin</> : <><Copy className="w-3.5 h-3.5" /> Salin</>}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-slate-500">Nomor Rekening Tujuan</p>
                    <p className="font-mono font-bold tabular-nums text-sm text-slate-900 mt-0.5">{paymentCode}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(paymentCode, "code")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50 text-[11px] font-bold text-slate-700 cursor-pointer"
                  >
                    {copiedKey === "code" ? <><Check className="w-3.5 h-3.5 text-nu-green" /> Tersalin</> : <><Copy className="w-3.5 h-3.5" /> Salin Rekening</>}
                  </button>
                </div>
              )}

              <div className="pt-2.5 border-t border-slate-200 space-y-2">
                {uniqueCode > 0 && (
                  <div className="space-y-1 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span>Nominal Donasi</span>
                      <span className="font-semibold text-slate-800">{formatRupiah(baseAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Infak Operasional</span>
                      <span className="font-bold tabular-nums text-emerald-700">+ Rp {uniqueCode}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div>
                    <p className="text-[11px] text-slate-500">Total Pembayaran (Tepat)</p>
                    <p className="font-heading font-bold tabular-nums text-base text-nu-green mt-0.5">
                      {hasHighlightedDigits ? (
                        <>
                          {totalPrefix}
                          <span className="bg-amber-200 text-slate-950 px-1 rounded">
                            {totalSuffix}
                          </span>
                        </>
                      ) : (
                        formattedTotalStr
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(String(record.amount), "amount")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    {copiedKey === "amount" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-nu-green" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Salin Nominal
                      </>
                    )}
                  </button>
                </div>

                {uniqueCode > 0 && (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-950 leading-relaxed">
                    <strong>Penting:</strong> Mohon transfer tepat hingga 3 digit terakhir (
                    <strong>{totalSuffix}</strong>) agar verifikasi lebih cepat. Tambahan infak operasional
                    tersebut turut disalurkan untuk mendukung operasional dan program kebaikan lembaga.
                  </div>
                )}
              </div>
            </div>

            <a
              href={`https://wa.me/${waNumber}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-nu-green text-nu-green hover:bg-emerald-50 font-bold text-xs transition"
            >
              <MessageCircle className="w-4 h-4" />
              Hubungi Layanan Konfirmasi WhatsApp
            </a>

            {isPending && donorAccount && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-600 hover:bg-rose-100 font-bold text-xs cursor-pointer transition"
              >
                <XCircle className="w-4 h-4" />
                Batalkan Donasi
              </button>
            )}
          </div>

          <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-heading font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-nu-green" />
                Konfirmasi Pembayaran
              </h3>
              {isProofConfirmed && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-nu-green bg-emerald-50 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" /> Terkirim
                </span>
              )}
            </div>

            {isProofConfirmed && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1.5">
                <p className="font-bold text-nu-green">
                  Terima kasih, konfirmasi pembayaran Anda sudah kami terima.
                </p>
                {record.paymentProofNote && (
                  <p className="text-slate-700">
                    Catatan transfer: <strong>{record.paymentProofNote}</strong>
                  </p>
                )}
                {record.paymentProofUrl &&
                  !record.paymentProofUrl.startsWith("local-file:") && (() => {
                    const resolvedProofUrl = normalizeStorageUrl(record.paymentProofUrl);
                    return (
                      <div className="space-y-1.5">
                        {/\.(jpg|jpeg|png|webp)$/i.test(resolvedProofUrl) && (
                          <img
                            src={resolvedProofUrl}
                            alt="Bukti transfer terunggah"
                            className="max-h-52 rounded-xl border border-emerald-200 object-contain bg-white"
                          />
                        )}
                        <a
                          href={resolvedProofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block font-semibold text-nu-green underline"
                        >
                          Lihat Bukti Transfer Terunggah
                        </a>
                      </div>
                    );
                  })()}
                {record.paymentProofUrl &&
                  record.paymentProofUrl.startsWith("local-file:") && (
                    <p className="text-[11px] text-slate-600">
                      Berkas terlampir: {record.paymentProofUrl.replace("local-file:", "")}
                    </p>
                  )}
              </div>
            )}

            <form onSubmit={handleConfirmSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unggah Bukti Transfer (JPG, PNG, WEBP, atau PDF)
                </label>
                <label className="flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-slate-300 hover:border-nu-green rounded-xl p-4 text-center cursor-pointer bg-slate-50/70 transition">
                  <Upload className="w-5 h-5 text-nu-green" />
                  <span className="text-xs font-semibold text-slate-700">
                    {proofFile ? proofFile.name : "Pilih file struk / tangkapan layar transfer"}
                  </span>
                  <span className="text-[10px] text-slate-400">Maksimal ukuran file 5 MB</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                {proofPreview && (
                  <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 max-h-48">
                    <img
                      src={proofPreview}
                      alt="Pratinjau bukti transfer"
                      className="w-full h-full object-contain bg-slate-100"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Pengirim / Catatan Transfer
                </label>
                <input
                  type="text"
                  value={proofNote}
                  onChange={(e) => setProofNote(e.target.value)}
                  placeholder="Contoh: Transfer via BSI Mobile a.n. Ahmad Fauzi"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-nu-green"
                />
              </div>

              <button
                type="submit"
                disabled={submittingProof}
                className="w-full bg-cta-amber hover:bg-cta-amber-hover disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {submittingProof && <Loader2 className="w-4 h-4 animate-spin" />}
                {isProofConfirmed ? "Perbarui Bukti Pembayaran" : "Kirim Konfirmasi Pembayaran"}
              </button>
            </form>
          </div>
        </>
      )}

      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-heading font-bold text-sm text-slate-900 flex items-center gap-1.5">
            <ReceiptText className="w-4 h-4 text-nu-green" />
            Bukti Transaksi Digital (BSZ)
          </h3>
          {isCancelled && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600">
              Dibatalkan
            </span>
          )}
        </div>

        <div className="bg-slate-50 rounded-2xl p-3.5 border border-dashed border-slate-300 space-y-2 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Nomor BSZ:</span>
            <strong className="text-slate-900">{record.trxId}</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Tanggal:</span>
            <span className="text-slate-800">{record.date}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Kategori ZIS / Program:</span>
            <strong className="text-slate-800 text-right max-w-[200px]">
              {record.zisServiceName || record.campaignTitle}
            </strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Muzakki / Donatur:</span>
            <strong className="text-slate-800 text-right">{displayDonor}</strong>
          </div>
          {displayNpwz && (
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Nomor NPWZ:</span>
              <strong className="font-mono text-nu-green text-right">{displayNpwz}</strong>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">WhatsApp:</span>
            <span className="text-slate-800">{record.whatsapp}</span>
          </div>
          {record.donorEmail && (
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Email:</span>
              <span className="text-slate-800">{record.donorEmail}</span>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Metode Pembayaran:</span>
            <span className="text-slate-800 text-right max-w-[200px]">
              {record.methodName}
            </span>
          </div>
          {record.prayer && (
            <div className="pt-1 border-t border-slate-200/80">
              <span className="text-slate-500 block">Doa / Keterangan:</span>
              <p className="text-slate-700 italic mt-0.5">&ldquo;{record.prayer}&rdquo;</p>
            </div>
          )}
          {uniqueCode > 0 && (
            <div className="flex justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
              <span>Rincian (Pokok + Infak Operasional):</span>
              <span>
                {formatRupiah(baseAmount)}{" "}
                <span className="font-semibold text-emerald-700">+ Rp {uniqueCode}</span>
              </span>
            </div>
          )}
          <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
            <span className="font-bold text-slate-700">
              {isCancelled ? "Nominal Transaksi:" : "Total Nominal Sah:"}
            </span>
            <strong
              className={`text-base ${
                isCancelled ? "text-slate-400 line-through" : "text-nu-green"
              }`}
            >
              {formatRupiah(record.amount)}
            </strong>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-nu-green font-bold text-xs cursor-pointer transition"
        >
          <Share2 className="w-4 h-4" strokeWidth={2.3} />
          <span>Bagikan Program Ini ke Media Sosial</span>
        </button>
      </div>

      <SocialShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={record.zisServiceName || record.campaignTitle}
        text={shareText}
        url={shareUrl}
      />

      <CancelDonationModal
        record={cancelModalOpen && donorAccount ? record : null}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={async (rec, reason) => {
          const updated = await cancelDonation(rec.trxId, reason);
          if (updated) {
            setRemoteRecord(updated);
          } else {
            setRemoteRecord({
              ...rec,
              status: "cancelled",
              cancelReason: reason?.trim() || null,
              cancelledAt: new Date().toISOString(),
            });
          }
        }}
      />
    </div>
  );
}

export default function DonationDetailPage() {
  return <DonationDetailContent />;
}
