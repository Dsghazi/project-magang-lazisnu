"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { usePublicData } from "@/context/PublicDataContext";
import { NominalRupiahInput } from "@/components/public/NominalRupiahInput";
import {
  formatNominalInput,
  formatRupiah,
  parseNominalInput,
} from "@/lib/format";

type ZakatTab = "penghasilan" | "maal" | "fitrah" | "fidyah";

function parseTab(raw: string | null): ZakatTab {
  if (raw === "penghasilan" || raw === "maal" || raw === "fitrah" || raw === "fidyah") {
    return raw;
  }
  return "penghasilan";
}

function KalkulatorContent() {
  const searchParams = useSearchParams();
  const initialTab = parseTab(searchParams.get("type"));
  return <KalkulatorForm key={initialTab} initialTab={initialTab} />;
}

function KalkulatorForm({ initialTab }: { initialTab: ZakatTab }) {
  const { data, openCheckout } = usePublicData();
  const cfg = data.zakat_config;

  const [tab, setTab] = useState<ZakatTab>(initialTab);
  const [incomeInput, setIncomeInput] = useState<string>(() => formatNominalInput(12000000));
  const [bonusInput, setBonusInput] = useState<string>(() => formatNominalInput(0));
  const [wealthInput, setWealthInput] = useState<string>(() => formatNominalInput(150000000));
  const [debtInput, setDebtInput] = useState<string>(() => formatNominalInput(0));
  const [jiwa, setJiwa] = useState<number>(4);
  const [days, setDays] = useState<number>(7);

  const income = parseNominalInput(incomeInput);
  const bonus = parseNominalInput(bonusInput);
  const wealth = parseNominalInput(wealthInput);
  const debt = parseNominalInput(debtInput);

  // Calculate result dynamically based on active tab & live zakat settings
  let total = 0;
  let badgeText = "Wajib Zakat";
  let badgeColor = "bg-emerald-600 text-white";
  let note = "";

  if (tab === "penghasilan") {
    const sum = Math.max(0, income) + Math.max(0, bonus);
    if (sum >= cfg.nisab_monthly) {
      total = Math.round(sum * 0.025);
      badgeText = "Wajib Zakat (2,5%)";
      note = `Penghasilan melebihi nisab bulanan (${formatRupiah(cfg.nisab_monthly)}).`;
    } else {
      total = Math.max(10000, Math.round(sum * 0.025));
      badgeText = "Belum Nisab (Dialihkan ke Infak)";
      badgeColor = "bg-amber-500 text-white";
      note = `Di bawah nisab (${formatRupiah(cfg.nisab_monthly)}/bln), tetap dapat ditunaikan sebagai Infak/Sedekah.`;
    }
  } else if (tab === "maal") {
    const net = Math.max(0, wealth - debt);
    if (net >= cfg.nisab_yearly) {
      total = Math.round(net * 0.025);
      badgeText = "Wajib Zakat Maal";
      note = `Harta bersih mencapai nisab 85 gr emas (${formatRupiah(cfg.nisab_yearly)}).`;
    } else {
      total = 25000;
      badgeText = "Belum Nisab (Infak)";
      badgeColor = "bg-amber-500 text-white";
      note = `Harta bersih di bawah nisab tahunan (${formatRupiah(cfg.nisab_yearly)}).`;
    }
  } else if (tab === "fitrah") {
    const safeJiwa = Math.max(1, jiwa);
    total = safeJiwa * cfg.fitrah_per_person;
    badgeText = `Wajib (${safeJiwa} Jiwa)`;
    note = `${safeJiwa} jiwa × ${formatRupiah(cfg.fitrah_per_person)} per jiwa.`;
  } else {
    const safeDays = Math.max(1, days);
    total = safeDays * cfg.fidyah_per_day;
    badgeText = `Wajib (${safeDays} Hari)`;
    note = `${safeDays} hari × ${formatRupiah(cfg.fidyah_per_day)} per hari.`;
  }

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <h2 className="font-heading font-bold text-base text-slate-900">
          Kalkulator Zakat &amp; Fidyah
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Hitung kewajiban zakat Anda sesuai standar nisab Kabupaten Jombang
        </p>

        {/* Sub-tabs */}
        <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl mt-3 text-xs font-semibold">
          {(
            [
              ["penghasilan", "Penghasilan"],
              ["maal", "Maal"],
              ["fitrah", "Fitrah"],
              ["fidyah", "Fidyah"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`py-2 rounded-lg transition cursor-pointer ${
                tab === id
                  ? "bg-white text-[#006837] shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Dynamic Form */}
        <div className="mt-4 space-y-3">
          {tab === "penghasilan" && (
            <>
              <NominalRupiahInput
                label="Penghasilan Rutin per Bulan (Rp)"
                value={incomeInput}
                onChange={setIncomeInput}
              />
              <NominalRupiahInput
                label="Bonus / Pendapatan Lain per Bulan (Rp)"
                value={bonusInput}
                onChange={setBonusInput}
              />
            </>
          )}

          {tab === "maal" && (
            <>
              <NominalRupiahInput
                label="Total Tabungan, Deposito & Emas Tersimpan 1 Tahun (Rp)"
                value={wealthInput}
                onChange={setWealthInput}
              />
              <NominalRupiahInput
                label="Hutang Jatuh Tempo Saat Ini (Rp)"
                value={debtInput}
                onChange={setDebtInput}
              />
            </>
          )}

          {tab === "fitrah" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jumlah Anggota Keluarga (Jiwa)
              </label>
              <input
                type="number"
                min={1}
                value={jiwa}
                onChange={(e) => setJiwa(Number(e.target.value))}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-[#006837]"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Ketetapan Zakat Fitrah Kab. Jombang:{" "}
                <strong>{formatRupiah(cfg.fitrah_per_person)}</strong> / jiwa (setara 2,7 kg beras).
              </p>
            </div>
          )}

          {tab === "fidyah" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jumlah Hari Puasa yang Ditinggalkan
              </label>
              <input
                type="number"
                min={1}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-[#006837]"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Standar Fidyah Kab. Jombang:{" "}
                <strong>{formatRupiah(cfg.fidyah_per_day)}</strong> / hari.
              </p>
            </div>
          )}
        </div>

        {/* Result Box */}
        <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-emerald-900">
              Total Kewajiban Zakat/Fidyah:
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeColor}`}>
              {badgeText}
            </span>
          </div>
          <p className="font-heading text-2xl font-extrabold text-[#006837] mt-1">
            {formatRupiah(total)}
          </p>
          <p className="text-[11px] text-emerald-800 mt-1">{note}</p>

          <button
            type="button"
            onClick={() =>
              openCheckout("zakat-fitrah-jombang", total, {
                zisType:
                  tab === "fitrah"
                    ? "zakat_fitrah"
                    : tab === "fidyah"
                    ? "fidyah"
                    : "zakat_maal",
                zisServiceName:
                  tab === "fitrah"
                    ? "Zakat Fitrah"
                    : tab === "fidyah"
                    ? "Fidyah"
                    : "Zakat Maal",
                note: note,
              })
            }
            className="mt-3 w-full bg-[#D97706] hover:bg-amber-700 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition active:scale-[0.98] cursor-pointer"
          >
            Tunaikan Sekarang
          </button>

          <div className="mt-3 pt-2.5 border-t border-emerald-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-emerald-900 font-medium">Layanan ZIS Lengkap:</span>
            <div className="flex flex-wrap gap-2">
              <Link href="/zis/zakat-fitrah" className="font-bold text-[#006837] hover:underline">
                Fitrah
              </Link>
              <Link href="/zis/zakat-maal" className="font-bold text-[#006837] hover:underline">
                Maal
              </Link>
              <Link href="/zis/sedekah" className="font-bold text-[#006837] hover:underline">
                Sedekah
              </Link>
              <Link href="/zis/fidyah" className="font-bold text-[#006837] hover:underline">
                Fidyah
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function KalkulatorPage() {
  return (
    <Suspense fallback={<div className="p-4 text-xs text-slate-400">Memuat kalkulator zakat...</div>}>
      <KalkulatorContent />
    </Suspense>
  );
}
