"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  Loader2,
  MessageCircle,
  ReceiptText,
  Upload,
} from "lucide-react";
import { DonorAuthGuard } from "@/components/public/DonorAuthGuard";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import type { LocalDonationRecord } from "@/types";

function DonationDetailContent() {
  const params = useParams<{ trxId: string }>();
  const trxId = decodeURIComponent(params.trxId || "");

  const { data, myDonations, confirmDonationPayment } = usePublicData();
  const { showToast } = useToast();

  const localRecord = myDonations.find((d) => d.trxId === trxId) || null;
  const [remoteRecord, setRemoteRecord] = useState<LocalDonationRecord | null>(null);
  const [resolvedTrxId, setResolvedTrxId] = useState<string | null>(null);
  const loadingRemote = Boolean(trxId) && !localRecord && resolvedTrxId !== trxId;

  const [copiedKey, setCopiedKey] = useState<"code" | "amount" | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [proofNote, setProofNote] = useState<string>("");
  const [submittingProof, setSubmittingProof] = useState<boolean>(false);

  useEffect(() => {
    if (!trxId) return;
    let cancelled = false;
    api
      .getPublicDonation(trxId)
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
            donorName: res.data.donor_name,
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
          });
        }
      })
      .catch(() => {
        // Keep local fallback when API is offline or transaction is local-only
      })
      .finally(() => {
        if (!cancelled) setResolvedTrxId(trxId);
      });

    return () => {
      cancelled = true;
    };
  }, [trxId]);

  const record = remoteRecord || localRecord;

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
      const updated = await confirmDonationPayment(record.trxId, {
        proofFile,
        proofNote,
      });
      if (updated) {
        setRemoteRecord(updated);
      } else {
        setRemoteRecord({
          ...record,
          paymentProofNote: proofNote.trim() || record.paymentProofNote,
          paymentProofUrl:
            proofFile && !record.paymentProofUrl
              ? `local-file:${proofFile.name}`
              : record.paymentProofUrl,
          paymentConfirmedAt: new Date().toISOString(),
        });
      }
      showToast("Alhamdulillah, konfirmasi pembayaran berhasil dikirim!", "success");
      setProofFile(null);
      setProofPreview(null);
      setProofNote("");
    } finally {
      setSubmittingProof(false);
    }
  };

  if (!record && loadingRemote) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center text-xs text-slate-500 gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#006837]" />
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
            className="inline-block bg-[#006837] text-white text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            Kembali ke Donasi Saya
          </Link>
        </div>
      </div>
    );
  }

  const isProofConfirmed = Boolean(
    record.paymentConfirmedAt || record.paymentProofUrl || record.paymentProofNote
  );
  const waNumber = data.settings.whatsapp_number || "628986045000";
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

  return (
    <div className="flex-1 p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <Link
          href="/donasi-saya"
          className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          aria-label="Kembali ke Donasi Saya"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            Instruksi &amp; Konfirmasi Pembayaran
          </span>
          <h2 className="font-heading font-extrabold text-base text-slate-900 leading-tight">
            {record.trxId}
          </h2>
        </div>
      </div>

      {/* Status Card */}
      <div className="bg-gradient-to-br from-[#0A4D2E] to-[#006837] text-white rounded-2xl p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-emerald-100">
            {record.zisServiceName || record.campaignTitle}
          </span>
          <span
            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
              isProofConfirmed
                ? "bg-emerald-400/25 text-white border border-emerald-300/40"
                : "bg-amber-400 text-slate-900"
            }`}
          >
            {isProofConfirmed ? "Bukti Terkonfirmasi" : "Menunggu Konfirmasi Bukti"}
          </span>
        </div>
        <p className="font-heading text-2xl font-extrabold">
          {formatRupiah(record.amount)}
        </p>
        <p className="text-[11px] text-emerald-100">
          Silakan selesaikan pembayaran sesuai instruksi di bawah, lalu kirim konfirmasi bukti
          transfer.
        </p>
      </div>

      {/* 1. Instruksi Pembayaran */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
        <h3 className="font-heading font-bold text-sm text-slate-900">
          Detail Instruksi Pembayaran
        </h3>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5 text-xs">
          <div>
            <p className="text-[11px] text-slate-500">Metode / Rekening Tujuan</p>
            <p className="font-bold text-slate-900 mt-0.5">{record.methodName}</p>
            <p className="text-[11px] text-[#006837] font-semibold">
              a.n. NU Care-LAZISNU Kabupaten Jombang
            </p>
          </div>

          {(record.methodId === "qris" ||
            record.methodName.toLowerCase().includes("qris") ||
            Boolean(matchedMethod?.qr_image)) ? (
            <div className="pt-2 border-t border-slate-200 text-center space-y-2">
              <p className="text-[11px] font-semibold text-slate-600">
                Scan Foto QRIS Resmi di Bawah Ini
              </p>
              <div className="bg-white rounded-2xl p-2.5 inline-block border border-slate-200 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={matchedMethod?.qr_image || "/images/qris-lazisnu-jombang.svg"}
                  alt="Foto QRIS NU Care-LAZISNU Kabupaten Jombang"
                  className="w-56 max-w-full h-auto mx-auto rounded-lg"
                />
              </div>
              <div>
                <a
                  href={matchedMethod?.qr_image || "/images/qris-lazisnu-jombang.svg"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-[#006837] hover:underline"
                >
                  Buka / Simpan Foto QRIS →
                </a>
              </div>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-slate-500">Nomor Rekening Tujuan</p>
                <p className="font-mono font-extrabold text-sm text-slate-900 mt-0.5">
                  {paymentCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText(paymentCode, "code")}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50 text-[11px] font-bold text-slate-700 cursor-pointer"
              >
                {copiedKey === "code" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#006837]" /> Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Salin Rekening
                  </>
                )}
              </button>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] text-slate-500">Nominal Pembayaran</p>
              <p className="font-heading font-extrabold text-sm text-[#006837] mt-0.5">
                {formatRupiah(record.amount)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(String(record.amount), "amount")}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50 text-[11px] font-bold text-slate-700 cursor-pointer"
            >
              {copiedKey === "amount" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#006837]" /> Tersalin
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Salin Nominal
                </>
              )}
            </button>
          </div>
        </div>

        <a
          href={`https://wa.me/${waNumber}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-[#006837] text-[#006837] hover:bg-emerald-50 font-bold text-xs transition"
        >
          <MessageCircle className="w-4 h-4" />
          Hubungi Layanan Konfirmasi WhatsApp
        </a>
      </div>

      {/* 2. Konfirmasi Pembayaran (Unggah Bukti Transfer) */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-heading font-bold text-sm text-slate-900 flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4 text-[#006837]" />
            Konfirmasi Pembayaran
          </h3>
          {isProofConfirmed && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#006837] bg-emerald-50 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" /> Terkirim
            </span>
          )}
        </div>

        {isProofConfirmed && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1.5">
            <p className="font-bold text-[#006837]">
              Terima kasih, konfirmasi pembayaran Anda sudah kami terima.
            </p>
            {record.paymentProofNote && (
              <p className="text-slate-700">
                Catatan transfer: <strong>{record.paymentProofNote}</strong>
              </p>
            )}
            {record.paymentProofUrl &&
              !record.paymentProofUrl.startsWith("local-file:") && (
                <a
                  href={record.paymentProofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-semibold text-[#006837] underline"
                >
                  Lihat Bukti Transfer Terunggah →
                </a>
              )}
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
            <label className="flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-slate-300 hover:border-[#006837] rounded-xl p-4 text-center cursor-pointer bg-slate-50/70 transition">
              <Upload className="w-5 h-5 text-[#006837]" />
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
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
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#006837]"
            />
          </div>

          <button
            type="submit"
            disabled={submittingProof}
            className="w-full bg-[#D97706] hover:bg-amber-700 disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {submittingProof && <Loader2 className="w-4 h-4 animate-spin" />}
            {isProofConfirmed ? "Perbarui Bukti Pembayaran" : "Kirim Konfirmasi Pembayaran"}
          </button>
        </form>
      </div>

      {/* 3. Bukti Transaksi Digital (BSZ) */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
        <h3 className="font-heading font-bold text-sm text-slate-900 flex items-center gap-1.5">
          <ReceiptText className="w-4 h-4 text-[#006837]" />
          Bukti Transaksi Digital (BSZ)
        </h3>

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
          <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
            <span className="font-bold text-slate-700">Nominal Sah:</span>
            <strong className="text-base text-[#006837]">
              {formatRupiah(record.amount)}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DonationDetailPage() {
  return (
    <DonorAuthGuard>
      <DonationDetailContent />
    </DonorAuthGuard>
  );
}
