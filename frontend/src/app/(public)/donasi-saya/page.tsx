"use client";

import React from "react";
import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { DonorAuthGuard } from "@/components/public/DonorAuthGuard";
import { usePublicData } from "@/context/PublicDataContext";
import { formatRupiah } from "@/lib/format";

function DonasiSayaContent() {
  const { myDonations, donorAccount, logoutDonor } = usePublicData();
  const totalAmount = myDonations.reduce((acc, item) => acc + item.amount, 0);

  if (!donorAccount) return null;

  const avatarInitial = donorAccount.name?.trim().charAt(0).toUpperCase() || "D";

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="living-emerald-surface text-white rounded-2xl p-4 shadow-md ring-1 ring-white/15">
        <p className="text-xs text-emerald-100">Total Kebaikan Anda</p>
        <h2 className="font-heading text-2xl font-extrabold mt-0.5">
          {formatRupiah(totalAmount)}
        </h2>
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/15 text-xs">
          <div>
            <span className="text-emerald-200">Transaksi:</span>
            <strong className="ml-1">{myDonations.length} kali</strong>
          </div>
          <div>
            <span className="text-emerald-200">Status:</span>
            <strong className="ml-1 text-amber-300">Donatur Aktif</strong>
          </div>
        </div>
      </div>

      {/* Identitas Akun Donatur Terautentikasi */}
      <div className="bg-white rounded-2xl p-3.5 border border-emerald-100 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-[#006837] font-heading font-extrabold text-sm flex items-center justify-center shrink-0">
            {avatarInitial}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-heading font-bold text-xs text-slate-900 truncate">
                {donorAccount.name}
              </p>
              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#006837] bg-emerald-50 px-1.5 py-0.5 rounded-full shrink-0">
                <ShieldCheck className="w-2.5 h-2.5" />
                Terverifikasi
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">
              {donorAccount.email || donorAccount.phone}
            </p>
            {donorAccount.address && (
              <p className="text-[10px] text-slate-400 truncate">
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
              className="inline-block mt-3 bg-[#006837] hover:bg-[#0A4D2E] text-white text-xs font-bold px-4 py-2 rounded-full transition"
            >
              Pilih Program Donasi
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {myDonations.map((d) => {
              const confirmed = Boolean(
                d.paymentConfirmedAt || d.paymentProofUrl || d.paymentProofNote
              );
              return (
                <Link
                  key={d.trxId}
                  href={`/donasi-saya/${encodeURIComponent(d.trxId)}`}
                  className="campaign-card block bg-white p-3.5 rounded-2xl border border-slate-100 hover:border-emerald-200 shadow-sm space-y-1.5"
                >
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-[#006837] bg-emerald-50 px-2 py-0.5 rounded">
                      {d.trxId}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold ${
                          confirmed
                            ? "bg-emerald-100 text-[#006837]"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {confirmed ? "Terkonfirmasi" : "Instruksi Bayar"}
                      </span>
                      <span className="text-slate-400">{d.date}</span>
                    </div>
                  </div>
                  <p className="font-bold text-xs text-slate-900 line-clamp-1">
                    {d.zisServiceName || d.campaignTitle}
                  </p>
                  <div className="flex justify-between items-center pt-1 text-xs">
                    <span className="text-slate-500">
                      {d.donorSalutation && d.donorName !== "Hamba Allah"
                        ? `${d.donorSalutation} ${d.donorName}`
                        : d.donorName}
                    </span>
                    <strong className="text-[#006837]">{formatRupiah(d.amount)}</strong>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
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
