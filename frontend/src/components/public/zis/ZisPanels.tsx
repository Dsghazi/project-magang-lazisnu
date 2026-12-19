"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  HeartHandshake,
  Info,
  Minus,
  Plus,
  RotateCcw,
} from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { NominalRupiahInput } from "@/components/public/NominalRupiahInput";
import {
  formatNominalInput,
  formatRupiah,
  parseNominalInput,
} from "@/lib/format";

function StepperCounter({
  label,
  unit,
  value,
  onChange,
  min = 1,
}: {
  label: string;
  unit: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label={`Kurangi ${label}`}
          className="w-10 h-10 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50 hover:border-nu-green text-slate-700 hover:text-nu-green flex items-center justify-center transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" strokeWidth={1.9} />
        </button>
        <div className="flex-1 relative">
          <input
            type="number"
            min={min}
            value={value}
            onChange={(e) => {
              const num = Number.parseInt(e.target.value || "0", 10);
              onChange(Number.isNaN(num) ? min : Math.max(min, num));
            }}
            className="w-full h-10 border border-slate-300 bg-white rounded-lg px-3.5 pr-14 text-center text-sm font-bold tabular-nums text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
          />
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 pointer-events-none">
            {unit}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          aria-label={`Tambah ${label}`}
          className="w-10 h-10 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50 hover:border-nu-green text-slate-700 hover:text-nu-green flex items-center justify-center transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={1.9} />
        </button>
      </div>
    </div>
  );
}

export function ZakatFitrahPanel() {
  const { data, openCheckout } = usePublicData();
  const defaultPerPerson = data.zakat_config.fitrah_per_person || 45000;

  const [jiwa, setJiwa] = useState<number>(4);
  const [customPerPerson, setCustomPerPerson] = useState<string | null>(null);

  const perPersonInput = customPerPerson ?? formatNominalInput(defaultPerPerson);
  const perPerson = parseNominalInput(perPersonInput);
  const safeJiwa = Math.max(1, jiwa);
  const totalFitrah = safeJiwa * perPerson;
  const isCustomRate = customPerPerson !== null && perPerson !== defaultPerPerson;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-nu-green shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed space-y-1">
            <p>
              <strong className="text-slate-900">Zakat Fitrah PCNU Kab. Jombang</strong> wajib
              ditunaikan oleh setiap jiwa muslim sebelum shalat Idul Fitri, setara{" "}
              <strong>2,7–3 kg beras</strong> atau uang senilai{" "}
              <strong>{formatRupiah(defaultPerPerson)} / jiwa</strong>.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3.5 space-y-1.5">
          <p className="text-xs font-bold text-nu-green">
            Bacaan Niat Zakat Fitrah (Diri Sendiri &amp; Keluarga)
          </p>
          <p
            dir="rtl"
            className="font-arabic text-right text-lg text-slate-900"
          >
            نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ نَفْسِي وَعَنْ جَمِيعِ مَا يَلْزَمُنِي نَفَقَاتُهُمْ شَرْعًا فَرْضًا لِلّٰهِ تَعَالَى
          </p>
          <p className="text-[11px] italic text-slate-700 leading-relaxed">
            &ldquo;Nawaitu an ukhrija zakatal fithri &lsquo;an nafsi wa &lsquo;an jami&rsquo;i ma
            yalzamuni nafaqatuhum syar&rsquo;an fardhan lillahi ta&rsquo;ala.&rdquo;
          </p>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            <strong>Artinya:</strong> &ldquo;Aku niat mengeluarkan zakat fitrah untuk diriku dan
            seluruh orang yang nafkahnya menjadi tanggunganku secara syariat, fardu karena Allah
            Ta&rsquo;ala.&rdquo;
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3.5">
        <StepperCounter
          label="Jumlah Jiwa (Anggota Keluarga)"
          unit="Jiwa"
          value={safeJiwa}
          onChange={setJiwa}
        />

        <NominalRupiahInput
          label="Nominal Zakat Fitrah per Jiwa (Rp)"
          value={perPersonInput}
          onChange={setCustomPerPerson}
          error={perPerson < 10000 ? "Nominal per jiwa minimal Rp 10.000" : null}
          hint={
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>Standar Kab. Jombang: {formatRupiah(defaultPerPerson)} / jiwa</span>
              {isCustomRate && (
                <button
                  type="button"
                  onClick={() => setCustomPerPerson(null)}
                  className="inline-flex items-center gap-1 font-semibold text-nu-green hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Standar
                </button>
              )}
            </div>
          }
        />

        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
          <div className="flex items-center justify-between text-xs text-emerald-900">
            <span>Total Zakat Fitrah ({safeJiwa} Jiwa)</span>
            <span className="text-[10px] font-bold bg-nu-green text-white px-2 py-0.5 rounded-full">
              {safeJiwa} × {formatRupiah(perPerson)}
            </span>
          </div>
          <p className="font-heading text-2xl font-bold tabular-nums text-nu-green">
            {formatRupiah(totalFitrah)}
          </p>
        </div>

        <button
          type="button"
          disabled={totalFitrah < 10000}
          onClick={() =>
            openCheckout("zakat-fitrah-jombang", totalFitrah, {
              zisType: "zakat_fitrah",
              zisServiceName: "Zakat Fitrah",
              note: `${safeJiwa} jiwa × ${formatRupiah(perPerson)}`,
            })
          }
          className="w-full bg-cta-amber hover:bg-cta-amber-hover disabled:opacity-50 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <HeartHandshake className="w-4 h-4" />
          Tunaikan Zakat Fitrah
        </button>
      </div>
    </div>
  );
}

export function ZakatMaalPanel() {
  const { data, openCheckout } = usePublicData();
  const cfg = data.zakat_config;

  const [mode, setMode] = useState<"harta" | "penghasilan">("harta");

  const [savingsInput, setSavingsInput] = useState<string>(() =>
    formatNominalInput(100000000)
  );
  const [goldAssetsInput, setGoldAssetsInput] = useState<string>(() =>
    formatNominalInput(50000000)
  );
  const [businessAssetsInput, setBusinessAssetsInput] = useState<string>(() =>
    formatNominalInput(0)
  );
  const [maalDebtInput, setMaalDebtInput] = useState<string>(() =>
    formatNominalInput(0)
  );

  const [incomeInput, setIncomeInput] = useState<string>(() =>
    formatNominalInput(12000000)
  );
  const [bonusInput, setBonusInput] = useState<string>(() =>
    formatNominalInput(0)
  );
  const [incomeDebtInput, setIncomeDebtInput] = useState<string>(() =>
    formatNominalInput(0)
  );

  const grossAmount =
    mode === "harta"
      ? parseNominalInput(savingsInput) +
        parseNominalInput(goldAssetsInput) +
        parseNominalInput(businessAssetsInput)
      : parseNominalInput(incomeInput) + parseNominalInput(bonusInput);

  const debtAmount =
    mode === "harta"
      ? parseNominalInput(maalDebtInput)
      : parseNominalInput(incomeDebtInput);

  const netAmount = Math.max(0, grossAmount - debtAmount);
  const nisabThreshold = mode === "harta" ? cfg.nisab_yearly : cfg.nisab_monthly;
  const isWajib = netAmount >= nisabThreshold;
  const rawZakat = Math.round(netAmount * 0.025);
  const checkoutAmount = isWajib ? rawZakat : Math.max(10000, rawZakat || 50000);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode("harta")}
            className={`py-2 px-2 rounded-lg transition cursor-pointer ${
              mode === "harta"
                ? "bg-white text-nu-green shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Zakat Maal (Harta/Emas)
          </button>
          <button
            type="button"
            onClick={() => setMode("penghasilan")}
            className={`py-2 px-2 rounded-lg transition cursor-pointer ${
              mode === "penghasilan"
                ? "bg-white text-nu-green shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Zakat Penghasilan
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-[11px] text-slate-600 space-y-1">
          <p>
            <strong className="text-slate-800">Ketentuan Nishab &amp; Haul:</strong>{" "}
            {mode === "harta" ? (
              <>
                Harta simpanan (tabungan, deposito, emas/perak, aset niaga) yang telah dimiliki
                selama <strong>1 tahun (haul)</strong> dan mencapai nishab{" "}
                <strong>85 gram emas</strong> ({formatRupiah(cfg.nisab_yearly)}) wajib zakat{" "}
                <strong>2,5%</strong>.
              </>
            ) : (
              <>
                Penghasilan bulanan yang mencapai batas nishab bulanan setara{" "}
                <strong>1/12 dari 85 gram emas</strong> ({formatRupiah(cfg.nisab_monthly)}
                /bulan) wajib zakat profesi sebesar <strong>2,5%</strong>.
              </>
            )}
          </p>
          <p className="text-[10px] text-slate-500">
            Acuan harga emas: {formatRupiah(cfg.gold_price_per_gram)} / gram
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
        {mode === "harta" ? (
          <>
            <NominalRupiahInput
              label="Tabungan, Deposito & Giro (Rp)"
              value={savingsInput}
              onChange={setSavingsInput}
            />
            <NominalRupiahInput
              label="Nilai Emas, Perak & Investasi (Rp)"
              value={goldAssetsInput}
              onChange={setGoldAssetsInput}
            />
            <NominalRupiahInput
              label="Aset Niaga / Harta Lainnya (Rp)"
              value={businessAssetsInput}
              onChange={setBusinessAssetsInput}
            />
            <NominalRupiahInput
              label="Hutang Jatuh Tempo Saat Ini (Pengurang)"
              value={maalDebtInput}
              onChange={setMaalDebtInput}
            />
          </>
        ) : (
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
            <NominalRupiahInput
              label="Hutang / Cicilan Jatuh Tempo Bulanan (Pengurang)"
              value={incomeDebtInput}
              onChange={setIncomeDebtInput}
            />
          </>
        )}

        <div
          className={`p-3.5 rounded-xl border space-y-2 ${
            isWajib
              ? "bg-emerald-50 border-emerald-200"
              : "bg-amber-50 border-amber-200"
          }`}
        >
          {mode === "penghasilan" && parseNominalInput(bonusInput) > 0 && (
            <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
              <span className="font-medium text-slate-700">Tambahan Bonus / Pendapatan Lain:</span>
              <strong className="text-emerald-700">
                + {formatRupiah(parseNominalInput(bonusInput))}
              </strong>
            </div>
          )}
          {debtAmount > 0 && (
            <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
              <span className="font-medium text-slate-700">Pengurang Hutang Jatuh Tempo:</span>
              <strong className="text-rose-600">- {formatRupiah(debtAmount)}</strong>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
            <span className="font-medium text-slate-700">Harta / Penghasilan Bersih:</span>
            <strong className="text-slate-900">{formatRupiah(netAmount)}</strong>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-700">Batas Nishab:</span>
            <span className="font-semibold text-slate-700">
              {formatRupiah(nisabThreshold)}
            </span>
          </div>

          <div className="pt-2 border-t border-black/10 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800">
              {isWajib ? "Kewajiban Zakat (2,5%):" : "Saran Infak / Sedekah:"}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isWajib ? "bg-nu-green text-white" : "bg-amber-500 text-white"
              }`}
            >
              {isWajib ? "Mencapai Nishab • Wajib Zakat" : "Belum Mencapai Nishab"}
            </span>
          </div>

          <p
            className={`font-heading text-2xl font-bold tabular-nums ${
              isWajib ? "text-nu-green" : "text-amber-700"
            }`}
          >
            {formatRupiah(checkoutAmount)}
          </p>

          <p className="text-[11px] text-slate-700 leading-relaxed">
            {isWajib
              ? `Alhamdulillah, harta bersih Anda telah memenuhi nishab. Anda wajib menunaikan zakat sebesar 2,5%.`
              : `Harta bersih Anda belum mencapai batas nishab (${formatRupiah(
                  nisabThreshold
                )}), sehingga belum wajib zakat maal. Anda tetap dapat menyalurkannya sebagai Infak/Sedekah.`}
          </p>
        </div>

        {isWajib ? (
          <button
            type="button"
            onClick={() =>
              openCheckout("zakat-fitrah-jombang", checkoutAmount, {
                zisType: "zakat_maal",
                zisServiceName: "Zakat Maal",
                note:
                  mode === "harta"
                    ? `Zakat Maal 2,5% dari harta bersih ${formatRupiah(netAmount)}`
                    : `Zakat Penghasilan 2,5% dari penghasilan bersih ${formatRupiah(netAmount)}`,
              })
            }
            className="w-full bg-cta-amber hover:bg-cta-amber-hover text-white font-bold text-sm py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <HeartHandshake className="w-4 h-4" />
            Tunaikan Zakat Maal
          </button>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() =>
                openCheckout("santunan-yatim-rutin", checkoutAmount, {
                  zisType: "sedekah",
                  zisServiceName: "Sedekah",
                  note: "Pengalihan Zakat Maal (Belum Nishab) menjadi Infak/Sedekah",
                })
              }
              className="w-full bg-nu-green hover:bg-nu-green-dark text-white font-bold text-sm py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4" />
              Alihkan ke Infak / Sedekah
            </button>
            <Link
              href="/zis/sedekah"
              className="block text-center text-xs font-semibold text-nu-green hover:underline"
            >
              Atau buka halaman khusus Sedekah
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

const SEDEKAH_PROGRAMS = [
  {
    id: "umum",
    label: "Sedekah Umum",
    desc: "Penyaluran fleksibel untuk program kemaslahatan umat PCNU Jombang",
    campaignSlug: "santunan-yatim-rutin",
  },
  {
    id: "yatim",
    label: "Sedekah Yatim & Dhuafa",
    desc: "Santunan biaya hidup & beasiswa pendidikan anak yatim dhuafa Jombang",
    campaignSlug: "idul-yatama-1448",
  },
  {
    id: "kemanusiaan",
    label: "Sedekah Kemanusiaan / Sosial",
    desc: "Aksi tanggap darurat, dapur umum, dan bantuan warga terdampak musibah",
    campaignSlug: "banjir-kesamben",
  },
] as const;

const SEDEKAH_QUICK_AMOUNTS = [25000, 50000, 100000, 250000, 500000, 1000000];

export function SedekahPanel() {
  const { openCheckout } = usePublicData();
  const [programId, setProgramId] = useState<(typeof SEDEKAH_PROGRAMS)[number]["id"]>("umum");
  const [amountInput, setAmountInput] = useState<string>(() =>
    formatNominalInput(50000)
  );

  const selectedProgram =
    SEDEKAH_PROGRAMS.find((p) => p.id === programId) || SEDEKAH_PROGRAMS[0];
  const amount = parseNominalInput(amountInput);
  const isValid = amount >= 10000;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
        <div>
          <h3 className="font-heading font-bold text-sm text-slate-900">
            Pilih Peruntukan Sedekah
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Salurkan sedekah terbaik Anda melalui NU Care-LAZISNU Kabupaten Jombang.
          </p>
        </div>

        <div className="space-y-2">
          {SEDEKAH_PROGRAMS.map((prog) => {
            const active = prog.id === programId;
            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => setProgramId(prog.id)}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                  active
                    ? "border-nu-green bg-emerald-50/80"
                    : "border-slate-200 hover:border-emerald-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      active ? "text-nu-green" : "text-slate-900"
                    }`}
                  >
                    {prog.label}
                  </span>
                  {active && <CheckCircle2 className="w-4 h-4 text-nu-green shrink-0" />}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{prog.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3.5">
        <div>
          <p className="text-xs font-semibold text-slate-700 mb-2">
            Pilih Nominal Cepat
          </p>
          <div className="grid grid-cols-2 min-[360px]:grid-cols-3 gap-2">
            {SEDEKAH_QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAmountInput(formatNominalInput(amt))}
                className={`py-2.5 px-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  amount === amt
                    ? "border-nu-green bg-emerald-50 text-nu-green"
                    : "border-slate-200 text-slate-700 hover:border-emerald-300"
                }`}
              >
                {formatRupiah(amt)}
              </button>
            ))}
          </div>
        </div>

        <NominalRupiahInput
          label="Nominal Sedekah Lainnya (Min. Rp 10.000)"
          value={amountInput}
          onChange={setAmountInput}
          error={!isValid ? "Nominal sedekah minimal Rp 10.000" : null}
        />

        <button
          type="button"
          disabled={!isValid}
          onClick={() =>
            openCheckout(selectedProgram.campaignSlug, amount, {
              zisType: "sedekah",
              zisServiceName: "Sedekah",
              note: selectedProgram.label,
            })
          }
          className="w-full bg-cta-amber hover:bg-cta-amber-hover disabled:opacity-50 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <HeartHandshake className="w-4 h-4" />
          Tunaikan Sedekah ({formatRupiah(amount)})
        </button>
      </div>
    </div>
  );
}

export function FidyahPanel() {
  const { data, openCheckout } = usePublicData();
  const defaultPerDay = data.zakat_config.fidyah_per_day || 35000;

  const [days, setDays] = useState<number>(7);
  const [customPerDay, setCustomPerDay] = useState<string | null>(null);

  const perDayInput = customPerDay ?? formatNominalInput(defaultPerDay);
  const perDay = parseNominalInput(perDayInput);
  const safeDays = Math.max(1, days);
  const totalFidyah = safeDays * perDay;
  const isCustomRate = customPerDay !== null && perDay !== defaultPerDay;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-nu-green shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed space-y-1.5">
            <p>
              <strong className="text-slate-900">Ketentuan Fidyah:</strong> Wajib bagi umat
              Islam yang tidak mampu berpuasa Ramadhan secara permanen atau karena uzur syar&rsquo;i
              (lansia renta, sakit menahun, ibu hamil/menyusui yang mengkhawatirkan kondisi bayi).
            </p>
            <p>
              Takarannya adalah memberi makan{" "}
              <strong>1 orang fakir miskin (1 porsi makan layak / 1 mud)</strong> untuk setiap
              hari puasa yang ditinggalkan.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3.5">
        <StepperCounter
          label="Jumlah Hari Puasa yang Ditinggalkan"
          unit="Hari"
          value={safeDays}
          onChange={setDays}
        />

        <NominalRupiahInput
          label="Biaya Makan 1 Hari (Rp)"
          value={perDayInput}
          onChange={setCustomPerDay}
          error={perDay < 10000 ? "Biaya makan per hari minimal Rp 10.000" : null}
          hint={
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>Standar Kab. Jombang: {formatRupiah(defaultPerDay)} / hari</span>
              {isCustomRate && (
                <button
                  type="button"
                  onClick={() => setCustomPerDay(null)}
                  className="inline-flex items-center gap-1 font-semibold text-nu-green hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Standar
                </button>
              )}
            </div>
          }
        />

        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
          <div className="flex items-center justify-between text-xs text-emerald-900">
            <span>Total Fidyah ({safeDays} Hari)</span>
            <span className="text-[10px] font-bold bg-nu-green text-white px-2 py-0.5 rounded-full">
              {safeDays} × {formatRupiah(perDay)}
            </span>
          </div>
          <p className="font-heading text-2xl font-bold tabular-nums text-nu-green">
            {formatRupiah(totalFidyah)}
          </p>
        </div>

        <button
          type="button"
          disabled={totalFidyah < 10000}
          onClick={() =>
            openCheckout("zakat-fitrah-jombang", totalFidyah, {
              zisType: "fidyah",
              zisServiceName: "Fidyah",
              note: `${safeDays} hari × ${formatRupiah(perDay)}`,
            })
          }
          className="w-full bg-cta-amber hover:bg-cta-amber-hover disabled:opacity-50 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <HeartHandshake className="w-4 h-4" />
          Tunaikan Fidyah
        </button>
      </div>
    </div>
  );
}
