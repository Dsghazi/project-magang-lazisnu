"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, LogOut, ShieldCheck, Trash2, XCircle } from "@/components/icons";
import { CancelDonationModal } from "@/components/public/CancelDonationModal";
import { DonorAuthGuard } from "@/components/public/DonorAuthGuard";
import { usePublicData } from "@/context/PublicDataContext";
import {
  getDonationUiStatus,
  isDonationActiveForTotals,
} from "@/lib/donationStatus";
import { formatRupiah } from "@/lib/format";
import type { LocalDonationRecord } from "@/types";

function DonasiSayaContent() {
  const router = useRouter();
  const {
    myDonations,
    donorAccount,
    donorStats,
    logoutDonor,
    cancelDonation,
    removeDonationHistory,
  } = usePublicData();
  const [cancelTarget, setCancelTarget] = useState<LocalDonationRecord | null>(null);

  const activeDonations = myDonations.filter(isDonationActiveForTotals);
  const totalAmount =
    donorStats?.total_verified_amount ??
    activeDonations.reduce((acc, item) => acc + item.amount, 0);
  const verifiedTransactionCount =
    donorStats?.verified_transactions ?? activeDonations.length;

  if (!donorAccount) return null;

  const avatarInitial = donorAccount.name?.trim().charAt(0).toUpperCase() || "D";

  return (
    <div className="flex-1 bg-surface p-4 pb-28 space-y-4">
      <div className="nu-header-surface text-white rounded-xl p-4 border border-nu-green-dark">
        <p className="text-xs text-emerald-100">Total Donasi &amp; Zakat Anda</p>
        <h2 className="font-heading text-2xl font-bold tabular-nums mt-0.5">
          {formatRupiah(totalAmount)}
        </h2>
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/15 text-xs tabular-nums">
          <div>
            <span className="text-emerald-200">Transaksi:</span>
            <strong className="ml-1">{verifiedTransactionCount} kali</strong>
          </div>
          <div>
            <span className="text-emerald-200">Status:</span>
            <strong className="ml-1 text-amber-300">Donatur Aktif</strong>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-3.5 border border-slate-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 text-nu-green font-heading font-bold text-sm flex items-center justify-center shrink-0">
            {avatarInitial}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-heading font-bold text-xs text-slate-900 truncate">
                {donorAccount.name}
              </p>
              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-nu-green bg-emerald-50 px-1.5 py-0.5 rounded-full shrink-0">
                <ShieldCheck className="w-2.5 h-2.5" />
                Terverifikasi
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {donorAccount.email || donorAccount.phone}
            </p>
            {donorAccount.npwz && (
              <Link
                href="/npwz"
                className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-nu-green hover:underline mt-0.5"
              >
                <BadgeCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={2.3} />
                <span>{donorAccount.npwz}</span>
              </Link>
            )}
            {donorAccount.address && (
              <p className="text-[11px] text-slate-400 truncate">
                {donorAccount.address}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={logoutDonor}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg cursor-pointer shrink-0 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar
        </button>
      </div>

      <div>
        <h3 className="font-heading font-bold text-sm text-slate-900 mb-2.5">
          Riwayat Donasi &amp; Bukti Setor Zakat (BSZ)
        </h3>

        {myDonations.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-slate-100">
            <p className="font-heading font-bold text-sm text-slate-700">
              Belum ada riwayat donasi
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Mulai kebaikan pertama Anda untuk warga Jombang hari ini.
            </p>
            <Link
              href="/"
              className="inline-block mt-3 bg-nu-green hover:bg-nu-green-dark text-white text-xs font-bold px-4 py-2 rounded-full transition"
            >
              Pilih Program Donasi
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {myDonations.map((d) => {
              const uiStatus = getDonationUiStatus(d);
              const detailHref = `/donasi-saya/${encodeURIComponent(d.trxId)}`;

              return (
                <div
                  key={d.trxId}
                  role="button"
                  tabIndex={0}
                  onClick={() => router.push(detailHref)}
                  onKeyDown={(e) => {
                    if (
                      e.target === e.currentTarget &&
                      (e.key === "Enter" || e.key === " ")
                    ) {
                      e.preventDefault();
                      router.push(detailHref);
                    }
                  }}
                  className={`campaign-card block bg-white p-3.5 rounded-xl border space-y-2 cursor-pointer ${
                    uiStatus === "cancelled"
                      ? "border-slate-200 bg-slate-50"
                      : "border-slate-200 hover:border-nu-green"
                  }`}
                >
                  <div className="flex justify-between items-center gap-2 text-[10px]">
                    <span
                      className={`font-bold px-2 py-0.5 rounded min-w-0 truncate ${
                        uiStatus === "cancelled"
                          ? "text-slate-500 bg-slate-100"
                          : "text-nu-green bg-emerald-50"
                      }`}
                    >
                      {d.trxId}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold ${
                          uiStatus === "confirmed"
                            ? "bg-emerald-100 text-nu-green"
                            : uiStatus === "cancelled"
                            ? "bg-rose-50 text-rose-600 border border-rose-200/70"
                            : uiStatus === "rejected"
                            ? "bg-slate-100 text-slate-500"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {uiStatus === "confirmed"
                          ? "Terkonfirmasi"
                          : uiStatus === "cancelled"
                          ? "Dibatalkan"
                          : uiStatus === "rejected"
                          ? "Ditolak"
                          : "Menunggu Pembayaran"}
                      </span>
                      <span className="text-slate-400">{d.date}</span>
                    </div>
                  </div>

                  <p
                    className={`font-bold text-xs line-clamp-1 ${
                      uiStatus === "cancelled" ? "text-slate-500" : "text-slate-900"
                    }`}
                  >
                    {d.zisServiceName || d.campaignTitle}
                  </p>

                  <div className="flex justify-between items-center gap-2 text-xs">
                    <span className="text-slate-500 min-w-0 truncate">
                      {d.donorSalutation && d.donorName !== "Hamba Allah"
                        ? `${d.donorSalutation} ${d.donorName}`
                        : d.donorName}
                    </span>
                    <strong
                      className={`tabular-nums shrink-0 ${
                        uiStatus === "cancelled"
                          ? "text-slate-400 line-through"
                          : "text-nu-green"
                      }`}
                    >
                      {formatRupiah(d.amount)}
                    </strong>
                  </div>

                  {uiStatus === "pending" && (
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-nu-green">
                        Lanjutkan pembayaran
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCancelTarget(d);
                        }}
                        className="inline-flex items-center gap-1 border border-rose-200 bg-rose-50/70 text-rose-600 hover:bg-rose-100 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Batalkan
                      </button>
                    </div>
                  )}

                  {uiStatus === "cancelled" && (
                    <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400 truncate">
                        {d.cancelReason
                          ? `Alasan: ${d.cancelReason}`
                          : "Transaksi dibatalkan"}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeDonationHistory(d.trxId);
                        }}
                        className="inline-flex items-center gap-1 border border-slate-200 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus Riwayat
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CancelDonationModal
        record={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={async (record, reason) => {
          await cancelDonation(record.trxId, reason);
        }}
      />
    </div>
  );
}

export default function DonasiSayaPage() {
  return (
    <DonorAuthGuard>
      <DonasiSayaContent />
    </DonorAuthGuard>
  );
}
