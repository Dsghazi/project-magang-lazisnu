"use client";

import React from "react";
import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { formatRupiah } from "@/lib/format";

export default function DonasiSayaPage() {
  const { myDonations } = usePublicData();
  const totalAmount = myDonations.reduce((acc, item) => acc + item.amount, 0);

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="bg-gradient-to-br from-[#006837] to-[#0A4D2E] text-white rounded-2xl p-4 shadow-md">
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

      {/* Akses Akun Donatur (Integrasi Modul Anggota 3) */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm flex items-center justify-between gap-2">
        <div>
          <p className="font-heading font-bold text-xs text-slate-900">
            Sinkronkan Riwayat dengan Akun Donatur
          </p>
          <p className="text-[11px] text-slate-500">
            Masuk untuk mengakses BSZ dari perangkat lain
          </p>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <Link
            href="/donatur/login"
            className="inline-flex items-center gap-1 bg-emerald-50 text-[#006837] font-semibold text-[11px] px-2.5 py-1.5 rounded-lg hover:bg-emerald-100"
          >
            <LogIn className="w-3.5 h-3.5" /> Masuk
          </Link>
          <Link
            href="/donatur/register"
            className="inline-flex items-center gap-1 bg-[#006837] text-white font-semibold text-[11px] px-2.5 py-1.5 rounded-lg hover:bg-[#0A4D2E]"
          >
            <UserPlus className="w-3.5 h-3.5" /> Daftar
          </Link>
        </div>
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
            {myDonations.map((d) => (
              <div
                key={d.trxId}
                className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm space-y-1.5"
              >
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-bold text-[#006837] bg-emerald-50 px-2 py-0.5 rounded">
                    {d.trxId}
                  </span>
                  <span className="text-slate-400">{d.date}</span>
                </div>
                <p className="font-bold text-xs text-slate-900 line-clamp-1">
                  {d.campaignTitle}
                </p>
                <div className="flex justify-between items-center pt-1 text-xs">
                  <span className="text-slate-500">{d.donorName}</span>
                  <strong className="text-[#006837]">{formatRupiah(d.amount)}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
