"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "@/components/icons";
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
  const router = useRouter();
  const { data, openCheckout } = usePublicData();
  const cfg = data.zakat_config;

  const [tab, setTab] = useState<ZakatTab>(initialTab);
  const [incomeInput, setIncomeInput] = useState<string>(() => formatNominalInput(12000000));
  const [bonusInput, setBonusInput] = useState<string>(() => formatNominalInput(0));
  const [wealthInput, setWealthInput] = useState<string>(() => formatNominalInput(150000000));
  const [debtInput, setDebtInput] = useState<string>(() => formatNominalInput(0));
  const [jiwa, setJiwa] = useState<number>(4);
  const [days, setDays] = useState<number>(7);
  const [fidyahRate, setFidyahRate] = useState<number>(cfg.fidyah_per_day);

  const income = parseNominalInput(incomeInput);
  const bonus = parseNominalInput(bonusInput);
  const wealth = parseNominalInput(wealthInput);
  const debt = parseNominalInput(debtInput);
  const incomeNisab = cfg.nisab_income_monthly ?? cfg.nisab_monthly;
  const maalNisab = cfg.nisab_maal_yearly ?? cfg.nisab_yearly;
  const zakatRate = (cfg.zakat_rate_percent ?? 2.5) / 100;
  const fidyahOptions = cfg.fidyah_options?.length ? cfg.fidyah_options : [cfg.fidyah_per_day];

  useEffect(() => {
    setFidyahRate(cfg.fidyah_per_day);
  }, [cfg.fidyah_per_day]);

  let total = 0;
  let badgeText = "Wajib Zakat";
  let badgeColor = "bg-nu-green text-white";
  let note = "";

  if (tab === "penghasilan") {
    const sum = Math.max(0, income) + Math.max(0, bonus);
    if (sum >= incomeNisab) {
      total = Math.round(sum * zakatRate);
      badgeText = `Wajib Zakat (${cfg.zakat_rate_percent ?? 2.5}%)`;
      note = `Penghasilan mencapai nisab bulanan ${formatRupiah(incomeNisab)}. Perhitungan menggunakan pendapatan bruto.`;
    } else {
      total = 0;
      badgeText = "Belum Mencapai Nisab";
      badgeColor = "bg-cta-amber text-white";
      note = `Penghasilan masih di bawah nisab bulanan ${formatRupiah(incomeNisab)}. Belum ada kewajiban zakat penghasilan pada simulasi bulanan ini; sedekah tetap sukarela.`;
    }
  } else if (tab === "maal") {
    const net = Math.max(0, wealth - debt);
    if (net >= maalNisab) {
      total = Math.round(net * zakatRate);
      badgeText = `Wajib Zakat Maal (${cfg.zakat_rate_percent ?? 2.5}%)`;
      note = `Harta bersih mencapai nisab 85 gram emas (${formatRupiah(maalNisab)}) dan telah memenuhi haul satu tahun Hijriah.`;
    } else {
      total = 0;
      badgeText = "Belum Mencapai Nisab";
      badgeColor = "bg-cta-amber text-white";
      note = `Harta bersih di bawah nisab 85 gram emas (${formatRupiah(maalNisab)}). Belum ada kewajiban zakat maal pada simulasi ini.`;
    }
  } else if (tab === "fitrah") {
    const safeJiwa = Math.max(1, jiwa);
    total = safeJiwa * cfg.fitrah_per_person;
    badgeText = `Wajib (${safeJiwa} Jiwa)`;
    note = `${safeJiwa} jiwa × ${formatRupiah(cfg.fitrah_per_person)} per jiwa.`;
  } else {
    const safeDays = Math.max(1, days);
    total = safeDays * fidyahRate;
    badgeText = `Fidyah (${safeDays} Hari)`;
    note = `${safeDays} hari × ${formatRupiah(fidyahRate)} per hari.`;
  }

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  };

  return (
    <div className="flex-1 bg-surface p-4 space-y-4">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-nu-green hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
          aria-label="Kembali ke halaman sebelumnya"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>
        <div className="min-w-0">
          <h1 className="font-heading font-bold text-base text-slate-900 leading-tight truncate">
            Kalkulator Zakat &amp; Fidyah
          </h1>
          <p className="text-[11px] text-slate-500 truncate">
            Hitung kewajiban zakat sesuai standar nisab Kab. Jombang
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200">
        <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-lg text-xs font-semibold">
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
              className={`py-2 rounded-md transition-colors cursor-pointer ${
                tab === id
                  ? "bg-white text-nu-green border border-slate-200"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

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
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-semibold tabular-nums bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
              />
              <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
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
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-semibold tabular-nums bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
              />
              <label className="block text-xs font-semibold text-slate-700 mt-3 mb-1">
                Pilihan Nominal Fidyah per Hari
              </label>
              <select
                value={fidyahRate}
                onChange={(e) => setFidyahRate(Number(e.target.value))}
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-semibold bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
              >
                {fidyahOptions.map((amount) => (
                  <option key={amount} value={amount}>{formatRupiah(amount)} / hari</option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                {cfg.fidyah_note || "Pilihan tarif fidyah LAZISNU PCNU Jombang."}
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200">
          {((tab === "penghasilan" && bonus > 0) || (tab === "maal" && debt > 0)) && (
            <div className="mb-2.5 pb-2 border-b border-emerald-200/80 space-y-1 text-xs tabular-nums">
              {tab === "penghasilan" && bonus > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-emerald-900/80">Tambahan Bonus / Pendapatan Lain</span>
                  <strong className="text-emerald-700">+ {formatRupiah(bonus)}</strong>
                </div>
              )}
              {tab === "maal" && debt > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-emerald-900/80">Pengurang Hutang Jatuh Tempo</span>
                  <strong className="text-rose-600">- {formatRupiah(debt)}</strong>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-emerald-900">
              Total Kewajiban Zakat/Fidyah:
            </span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${badgeColor}`}>
              {badgeText}
            </span>
          </div>
          <p className="font-heading text-2xl font-bold tabular-nums text-nu-green mt-1">
            {formatRupiah(total)}
          </p>
          <p className="text-[11px] text-emerald-900/90 mt-1">{note}</p>

          <button
            type="button"
            disabled={total <= 0}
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
            className="mt-3 w-full bg-cta-amber hover:bg-cta-amber-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            Tunaikan Sekarang
          </button>

          <div className="mt-3 pt-2.5 border-t border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-emerald-900 font-medium">Layanan ZIS Lengkap:</span>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/zis/zakat-fitrah" className="font-semibold text-nu-green hover:underline">
                Fitrah
              </Link>
              <Link href="/zis/zakat-maal" className="font-semibold text-nu-green hover:underline">
                Maal
              </Link>
              <Link href="/zis/sedekah" className="font-semibold text-nu-green hover:underline">
                Sedekah
              </Link>
              <Link href="/zis/fidyah" className="font-semibold text-nu-green hover:underline">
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
    <Suspense fallback={<div className="p-4 text-xs text-slate-500">Memuat kalkulator zakat...</div>}>
      <KalkulatorContent />
    </Suspense>
  );
}
