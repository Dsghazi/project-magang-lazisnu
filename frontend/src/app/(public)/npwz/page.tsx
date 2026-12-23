"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  LogIn,
  Printer,
  Receipt,
  Search,
  Share2,
  ShieldCheck,
  UserPlus,
} from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import {
  resolvePublicShareUrl,
  SocialShareModal,
} from "@/components/public/SocialShareSheet";
import { api, getStoredDonorToken } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import type { NpwzVerificationResult } from "@/types";

export default function NpwzPage() {
  const {
    data,
    donorAccount,
    donorStats,
    myDonations,
    setDonorSession,
  } = usePublicData();
  const { showToast } = useToast();

  const [copiedNpwz, setCopiedNpwz] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const [verifyInput, setVerifyInput] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<NpwzVerificationResult | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const verifiedDonations = myDonations.filter((d) => d.status === "verified");
  const totalVerified =
    donorStats?.total_verified_amount ??
    verifiedDonations.reduce((acc, item) => acc + item.amount, 0);
  const verifiedCount = donorStats?.verified_transactions ?? verifiedDonations.length;

  const handleCopyNpwz = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedNpwz(true);
      showToast("Nomor NPWZ berhasil disalin.", "success");
      setTimeout(() => setCopiedNpwz(false), 2000);
    } catch {
      showToast("Tidak dapat menyalin nomor NPWZ otomatis.", "error");
    }
  };

  const handleIssueNpwz = async () => {
    if (!getStoredDonorToken()) {
      showToast("Silakan masuk ulang akun donatur untuk menerbitkan NPWZ resmi.", "error");
      return;
    }
    setIssuing(true);
    try {
      const res = await api.issueDonorNpwz();
      if (res.success && res.data?.donor) {
        setDonorSession(res.data.donor, "silent");
        showToast("Nomor Pokok Wajib Zakat (NPWZ) Anda berhasil diterbitkan.", "success");
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menerbitkan NPWZ.",
        "error"
      );
    } finally {
      setIssuing(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = verifyInput.trim().toUpperCase();
    if (!cleaned) {
      setVerifyError("Masukkan nomor NPWZ terlebih dahulu.");
      return;
    }

    setVerifying(true);
    setVerifyError(null);
    setVerifyResult(null);
    try {
      const res = await api.verifyNpwz(cleaned);
      if (res.success && res.data) {
        setVerifyResult(res.data);
      }
    } catch (err) {
      setVerifyError(
        err instanceof Error
          ? err.message
          : "Nomor NPWZ tidak ditemukan dalam data muzakki resmi."
      );
    } finally {
      setVerifying(false);
    }
  };

  const shareUrl = resolvePublicShareUrl("/npwz", data.settings.website_domain);
  const shareText =
    "Daftarkan Nomor Pokok Wajib Zakat (NPWZ) Anda secara gratis di NU Care-LAZISNU Kabupaten Jombang untuk kemudahan rekap zakat & Bukti Setor Zakat (BSZ):";

  return (
    <div className="flex-1 bg-surface p-4 pb-24 space-y-4">
      <div className="no-print flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/"
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0 transition-colors"
            aria-label="Kembali ke beranda"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.9} />
          </Link>
          <div className="min-w-0">
            <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight truncate">
              Nomor Pokok Wajib Zakat (NPWZ)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Kartu identitas &amp; cek keanggotaan muzakki
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="p-2 rounded-lg bg-white border border-slate-200 text-nu-green hover:bg-emerald-50 cursor-pointer shrink-0 transition-colors"
          aria-label="Bagikan halaman NPWZ"
        >
          <Share2 className="w-4 h-4" strokeWidth={1.9} />
        </button>
      </div>

      {donorAccount ? (
        <div className="space-y-4">
          <div className="bg-nu-green text-white rounded-xl p-5 space-y-4 border border-nu-green-dark">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
                  <Image
                    src="/images/logo-lazisnu-jombang.webp"
                    alt="Logo NU Care-LAZISNU Jombang"
                    width={40}
                    height={40}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-emerald-100">
                    Kartu Identitas Muzakki Resmi
                  </p>
                  <p className="font-heading font-bold text-sm truncate">
                    NU Care-LAZISNU Kab. Jombang
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-400 text-slate-950 px-2.5 py-1 rounded-full shrink-0">
                <BadgeCheck className="w-3.5 h-3.5" strokeWidth={2.5} />
                Aktif
              </span>
            </div>

            {donorAccount.npwz ? (
              <div className="rounded-2xl bg-white/12 border border-white/20 p-3.5 space-y-1.5">
                <span className="text-[11px] font-semibold text-emerald-100">
                  Nomor Pokok Wajib Zakat (NPWZ)
                </span>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono font-bold tabular-nums text-base sm:text-lg tracking-wide text-white min-w-0 wrap-anywhere">
                    {donorAccount.npwz}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyNpwz(donorAccount.npwz || "")}
                    className="no-print inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white text-nu-green text-xs font-bold hover:bg-emerald-50 cursor-pointer shrink-0 transition"
                  >
                    {copiedNpwz ? (
                      <>
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={2.3} />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-white/12 border border-white/20 p-3.5 space-y-2.5">
                <p className="text-xs text-emerald-50">
                  Akun donatur Anda belum memiliki nomor NPWZ tercetak. Terbitkan sekarang secara otomatis.
                </p>
                <button
                  type="button"
                  disabled={issuing}
                  onClick={handleIssueNpwz}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cta-amber hover:bg-cta-amber-hover text-white text-xs font-bold cursor-pointer transition"
                >
                  {issuing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Terbitkan NPWZ Sekarang
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs pt-1">
              <div>
                <p className="text-emerald-200 text-[11px]">Nama Muzakki</p>
                <p className="font-heading font-bold text-sm truncate mt-0.5">
                  {donorAccount.name}
                </p>
              </div>
              <div>
                <p className="text-emerald-200 text-[11px]">Kontak Terdaftar</p>
                <p className="font-semibold text-sm truncate mt-0.5">
                  {donorAccount.phone}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-white/20 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-white/10 p-2.5">
                <p className="text-emerald-100 text-[11px]">Zakat &amp; Donasi Sah</p>
                <p className="font-heading font-bold tabular-nums text-sm mt-0.5">
                  {formatRupiah(totalVerified)}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-2.5">
                <p className="text-emerald-100 text-[11px]">BSZ Terverifikasi</p>
                <p className="font-heading font-bold tabular-nums text-sm mt-0.5">
                  {verifiedCount} dokumen
                </p>
              </div>
            </div>

            <div className="no-print flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white text-nu-green hover:bg-emerald-50 font-bold text-xs cursor-pointer transition"
              >
                <Printer className="w-4 h-4" strokeWidth={2.3} />
                <span>Cetak / Simpan PDF</span>
              </button>
              <Link
                href="/donasi-saya"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-xs transition"
              >
                <Receipt className="w-4 h-4" strokeWidth={2.3} />
                <span>Lihat BSZ Saya</span>
              </Link>
            </div>
          </div>

          <div className="no-print bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
            <h2 className="font-heading font-bold text-sm text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-nu-green" strokeWidth={2.3} />
              Manfaat NPWZ &amp; Bukti Setor Zakat (BSZ)
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              Sesuai UU No. 23 Tahun 2011 dan peraturan perpajakan RI, zakat yang disalurkan melalui
              lembaga amil zakat resmi disertai <strong>NPWZ</strong> dan <strong>BSZ</strong> dapat
              dilampirkan sebagai pengurang Penghasilan Kena Pajak (PKP) pada pelaporan SPT Tahunan.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-nu-green flex items-center justify-center shrink-0">
              <BadgeCheck className="w-6 h-6" strokeWidth={2.3} />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading font-bold text-base text-slate-900 leading-snug">
                Miliki Nomor Pokok Wajib Zakat (NPWZ) Resmi
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                NPWZ adalah identitas resmi muzakki di NU Care-LAZISNU Kabupaten Jombang yang
                terhubung otomatis dengan riwayat zakat dan Bukti Setor Zakat (BSZ) digital Anda.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <p className="font-bold text-nu-green">1. Terbit Otomatis</p>
              <p className="text-slate-600 leading-relaxed">
                Langsung aktif begitu Anda mendaftar akun donatur tanpa biaya.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <p className="font-bold text-nu-green">2. Tercatat di BSZ</p>
              <p className="text-slate-600 leading-relaxed">
                Setiap Bukti Setor Zakat mencantumkan NPWZ resmi Anda.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <p className="font-bold text-nu-green">3. Pengurang Pajak</p>
              <p className="text-slate-600 leading-relaxed">
                Rekap zakat tahunan siap dilampirkan pada pelaporan SPT.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Link
              href="/daftar?redirect=%2Fnpwz"
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-nu-green hover:bg-nu-green-dark text-white font-bold text-sm transition"
            >
              <UserPlus className="w-4 h-4" strokeWidth={2.4} />
              <span>Daftar &amp; Dapatkan NPWZ</span>
            </Link>
            <Link
              href="/masuk?redirect=%2Fnpwz"
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 border-nu-green text-nu-green hover:bg-emerald-50 font-bold text-sm transition"
            >
              <LogIn className="w-4 h-4" strokeWidth={2.4} />
              <span>Masuk Akun Donatur</span>
            </Link>
          </div>
        </div>
      )}

      <div className="no-print bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-nu-green flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" strokeWidth={2.3} />
          </div>
          <div>
            <h2 className="font-heading font-bold text-sm sm:text-base text-slate-900">
              Cek &amp; Verifikasi Keaslian NPWZ
            </h2>
            <p className="text-xs text-slate-500">
              Pastikan nomor NPWZ tercatat resmi di NU Care-LAZISNU Kab. Jombang
            </p>
          </div>
        </div>

        <form onSubmit={handleVerifySubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={verifyInput}
              onChange={(e) => setVerifyInput(e.target.value)}
              placeholder="Contoh: NPWZ-3517-2026-000001"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 focus:bg-white pl-10 pr-3 py-2.5 text-xs sm:text-sm font-mono uppercase text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:border-nu-green"
            />
          </div>
          <button
            type="submit"
            disabled={verifying}
            className="px-4 py-2.5 rounded-xl bg-nu-green hover:bg-nu-green-dark disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition"
          >
            {verifying && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Cek</span>
          </button>
        </form>

        {verifyError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 wrap-anywhere">
            {verifyError}
          </div>
        )}

        {verifyResult && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-nu-green text-sm">
                <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                NPWZ Terdaftar &amp; Valid
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-nu-green text-white font-bold text-[11px]">
                {verifyResult.is_active ? "Aktif" : "Nonaktif"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 text-slate-700">
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">Nomor NPWZ</p>
                <p className="font-mono font-bold text-slate-900 wrap-anywhere">{verifyResult.npwz}</p>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">Nama Muzakki</p>
                <p className="font-bold text-slate-900 wrap-anywhere">{verifyResult.masked_name}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Terdaftar Sejak</p>
                <p className="font-semibold text-slate-800">
                  {verifyResult.registered_at || verifyResult.registered_year || "-"}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Transaksi Sah</p>
                <p className="font-semibold text-slate-800">
                  {verifyResult.verified_transactions} transaksi
                </p>
              </div>
            </div>
            <p className="text-[11px] text-emerald-900 pt-1 border-t border-emerald-200/80">
              Diterbitkan oleh: <strong>{verifyResult.institution}</strong>
            </p>
          </div>
        )}
      </div>

      <SocialShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Layanan NPWZ - NU Care-LAZISNU Kabupaten Jombang"
        text={shareText}
        url={shareUrl}
      />
    </div>
  );
}
