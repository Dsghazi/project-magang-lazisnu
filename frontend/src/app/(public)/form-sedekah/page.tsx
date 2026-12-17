"use client";

import React, { Suspense, useId, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  CreditCard,
  HeartHandshake,
  Info,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { NominalRupiahInput } from "@/components/public/NominalRupiahInput";
import { PaymentMethodSelector } from "@/components/public/PaymentMethodSelector";
import { ZisBagIcon, type ZisBagVariant } from "@/components/public/ZisBagIcon";
import {
  formatNominalInput,
  formatRupiah,
  parseNominalInput,
} from "@/lib/format";
import type { DonorSalutation, ZisServiceType } from "@/types";

type JenisZis = "zakat fitrah" | "zakat maal" | "sedekah" | "fidyah";

const JENIS_OPTIONS: {
  value: JenisZis;
  label: string;
  bagVariant: ZisBagVariant;
  zisType: ZisServiceType;
  campaignSlug: string;
  subtitle: string;
}[] = [
  {
    value: "zakat fitrah",
    label: "Zakat Fitrah",
    bagVariant: "zakat-fitrah",
    zisType: "zakat_fitrah",
    campaignSlug: "zakat-fitrah-jombang",
    subtitle: "Kewajiban zakat jiwa Ramadhan setara 2,7–3 kg beras untuk fakir miskin.",
  },
  {
    value: "zakat maal",
    label: "Zakat Maal",
    bagVariant: "zakat-maal",
    zisType: "zakat_maal",
    campaignSlug: "zakat-fitrah-jombang",
    subtitle: "Zakat harta simpanan, tabungan, emas, aset niaga, dan penghasilan (2,5%).",
  },
  {
    value: "sedekah",
    label: "Sedekah",
    bagVariant: "sedekah",
    zisType: "sedekah",
    campaignSlug: "santunan-yatim-rutin",
    subtitle: "Sedekah terbaik untuk yatim, dhuafa, pendidikan, dan kemanusiaan Jombang.",
  },
  {
    value: "fidyah",
    label: "Fidyah",
    bagVariant: "fidyah",
    zisType: "fidyah",
    campaignSlug: "zakat-fitrah-jombang",
    subtitle: "Tebusan puasa dengan memberi makan fakir miskin bagi yang uzur syar'i.",
  },
];

const SEDEKAH_QUICK_AMOUNTS = [25000, 50000, 100000, 250000, 500000, 1000000];
const SALUTATIONS: DonorSalutation[] = ["Bapak", "Ibu", "Saudara", "Saudari"];

const WAKTU_SHOLAT_LABELS: Record<string, string> = {
  subuh: "Subuh",
  dzuhur: "Dzuhur",
  ashar: "Ashar",
  maghrib: "Maghrib",
  isya: "Isya",
};

function parseWaktuParam(raw: string | null): string | null {
  const normalized = (raw || "").trim().toLowerCase();
  return WAKTU_SHOLAT_LABELS[normalized] ?? null;
}

function parseJenisParam(raw: string | null): JenisZis {
  const normalized = (raw || "")
    .trim()
    .toLowerCase()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ");

  if (normalized === "zakat fitrah" || normalized === "fitrah") {
    return "zakat fitrah";
  }
  if (
    normalized === "zakat maal" ||
    normalized === "maal" ||
    normalized === "zakat penghasilan"
  ) {
    return "zakat maal";
  }
  if (normalized === "fidyah") {
    return "fidyah";
  }
  return "sedekah";
}

function StepperInput({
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
          className="w-10 h-10 rounded-xl border border-slate-300 bg-slate-50 hover:bg-emerald-50 hover:border-[#006837] text-slate-700 hover:text-[#006837] flex items-center justify-center transition cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <div className="flex-1 relative">
          <input
            type="number"
            min={min}
            value={value}
            onChange={(e) => {
              const parsed = Number.parseInt(e.target.value || "0", 10);
              onChange(Number.isNaN(parsed) ? min : Math.max(min, parsed));
            }}
            className="w-full h-10 border border-slate-300 rounded-xl px-3 pr-12 text-center text-sm font-extrabold text-slate-900 focus:outline-none focus:border-[#006837]"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400 pointer-events-none">
            {unit}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          aria-label={`Tambah ${label}`}
          className="w-10 h-10 rounded-xl border border-slate-300 bg-slate-50 hover:bg-emerald-50 hover:border-[#006837] text-slate-700 hover:text-[#006837] flex items-center justify-center transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function FormSedekahContent() {
  const searchParams = useSearchParams();
  const initialJenis = parseJenisParam(searchParams.get("jenis"));
  const prayerTimeLabel = parseWaktuParam(searchParams.get("waktu"));
  return (
    <FormSedekahInner
      key={`${initialJenis}-${prayerTimeLabel || ""}`}
      initialJenis={initialJenis}
      prayerTimeLabel={prayerTimeLabel}
    />
  );
}

function FormSedekahInner({
  initialJenis,
  prayerTimeLabel,
}: {
  initialJenis: JenisZis;
  prayerTimeLabel: string | null;
}) {
  const router = useRouter();
  const { data, submitDonation } = usePublicData();
  const { showToast } = useToast();
  const cfg = data.zakat_config;

  const jenisSelectId = useId();
  const sapaanSelectId = useId();

  const defaultFitrahRate = cfg.fitrah_per_person || 45000;
  const defaultFidyahRate = cfg.fidyah_per_day || 35000;

  const [jenis, setJenis] = useState<JenisZis>(initialJenis);

  // Helper calculator state — Zakat Fitrah
  const [jiwa, setJiwa] = useState<number>(1);
  const [customFitrahRate, setCustomFitrahRate] = useState<string | null>(null);
  const fitrahRateInput = customFitrahRate ?? formatNominalInput(defaultFitrahRate);
  const fitrahRate = parseNominalInput(fitrahRateInput);

  // Helper calculator state — Zakat Maal
  const [maalMode, setMaalMode] = useState<"harta" | "penghasilan" | "manual">("harta");
  const [maalSavings, setMaalSavings] = useState<string>(() => formatNominalInput(100000000));
  const [maalGold, setMaalGold] = useState<string>(() => formatNominalInput(50000000));
  const [maalDebt, setMaalDebt] = useState<string>(() => formatNominalInput(0));
  const [profesiSalary, setProfesiSalary] = useState<string>(() => formatNominalInput(12000000));
  const [profesiBonus, setProfesiBonus] = useState<string>(() => formatNominalInput(0));
  const [profesiDebt, setProfesiDebt] = useState<string>(() => formatNominalInput(0));

  // Helper calculator state — Fidyah
  const [days, setDays] = useState<number>(1);
  const [customFidyahRate, setCustomFidyahRate] = useState<string | null>(null);
  const fidyahRateInput = customFidyahRate ?? formatNominalInput(defaultFidyahRate);
  const fidyahRate = parseNominalInput(fidyahRateInput);

  // Final Donation Amount (dot-formatted string)
  const getDefaultNominalForJenis = (targetJenis: JenisZis): string => {
    if (targetJenis === "zakat fitrah") {
      return formatNominalInput(Math.max(1, jiwa) * fitrahRate);
    }
    if (targetJenis === "zakat maal") {
      if (maalMode === "harta") {
        const net = Math.max(
          0,
          parseNominalInput(maalSavings) +
            parseNominalInput(maalGold) -
            parseNominalInput(maalDebt)
        );
        return formatNominalInput(Math.max(10000, Math.round(net * 0.025)));
      }
      if (maalMode === "penghasilan") {
        const net = Math.max(
          0,
          parseNominalInput(profesiSalary) +
            parseNominalInput(profesiBonus) -
            parseNominalInput(profesiDebt)
        );
        return formatNominalInput(Math.max(10000, Math.round(net * 0.025)));
      }
      return formatNominalInput(300000);
    }
    if (targetJenis === "fidyah") {
      return formatNominalInput(Math.max(1, days) * fidyahRate);
    }
    return formatNominalInput(50000);
  };

  const [nominalInput, setNominalInput] = useState<string>(() =>
    getDefaultNominalForJenis(initialJenis)
  );

  // Muzakki / Donor fields
  const [salutation, setSalutation] = useState<DonorSalutation>("Bapak");
  const [donorName, setDonorName] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [whatsapp, setWhatsapp] = useState<string>("");
  const [donorEmail, setDonorEmail] = useState<string>("");
  const [prayer, setPrayer] = useState<string>("");
  const [methodId, setMethodId] = useState<string>(
    data.payment_methods[0]?.id || "qris"
  );
  const [submitting, setSubmitting] = useState<boolean>(false);

  const activeMeta =
    JENIS_OPTIONS.find((item) => item.value === jenis) || JENIS_OPTIONS[2];
  const displayServiceLabel =
    jenis === "sedekah" && prayerTimeLabel
      ? `Sedekah ${prayerTimeLabel}`
      : activeMeta.label;
  const parsedAmount = parseNominalInput(nominalInput);

  // Maal derived values
  const maalGross =
    maalMode === "harta"
      ? parseNominalInput(maalSavings) + parseNominalInput(maalGold)
      : parseNominalInput(profesiSalary) + parseNominalInput(profesiBonus);
  const maalSubDebt =
    maalMode === "harta"
      ? parseNominalInput(maalDebt)
      : parseNominalInput(profesiDebt);
  const maalNet = Math.max(0, maalGross - maalSubDebt);
  const maalNishab = maalMode === "harta" ? cfg.nisab_yearly : cfg.nisab_monthly;
  const maalWajib = maalNet >= maalNishab;
  const maalCalculated = Math.round(maalNet * 0.025);

  const handleJenisChange = (nextJenis: JenisZis) => {
    setJenis(nextJenis);
    setNominalInput(getDefaultNominalForJenis(nextJenis));
  };

  const updateFitrahJiwa = (nextJiwa: number) => {
    const safe = Math.max(1, nextJiwa);
    setJiwa(safe);
    setNominalInput(formatNominalInput(safe * fitrahRate));
  };

  const updateFitrahRate = (nextFormatted: string) => {
    setCustomFitrahRate(nextFormatted);
    const rate = parseNominalInput(nextFormatted);
    setNominalInput(formatNominalInput(Math.max(1, jiwa) * rate));
  };

  const resetFitrahRate = () => {
    setCustomFitrahRate(null);
    setNominalInput(formatNominalInput(Math.max(1, jiwa) * defaultFitrahRate));
  };

  const updateFidyahDays = (nextDays: number) => {
    const safe = Math.max(1, nextDays);
    setDays(safe);
    setNominalInput(formatNominalInput(safe * fidyahRate));
  };

  const updateFidyahRate = (nextFormatted: string) => {
    setCustomFidyahRate(nextFormatted);
    const rate = parseNominalInput(nextFormatted);
    setNominalInput(formatNominalInput(Math.max(1, days) * rate));
  };

  const resetFidyahRate = () => {
    setCustomFidyahRate(null);
    setNominalInput(formatNominalInput(Math.max(1, days) * defaultFidyahRate));
  };

  const syncMaalNominal = (
    nextMode: "harta" | "penghasilan" | "manual",
    sVal: string,
    gVal: string,
    dVal: string,
    pSal: string,
    pBon: string,
    pDeb: string
  ) => {
    if (nextMode === "manual") return;
    const net =
      nextMode === "harta"
        ? Math.max(
            0,
            parseNominalInput(sVal) + parseNominalInput(gVal) - parseNominalInput(dVal)
          )
        : Math.max(
            0,
            parseNominalInput(pSal) + parseNominalInput(pBon) - parseNominalInput(pDeb)
          );
    const zakat = Math.round(net * 0.025);
    setNominalInput(formatNominalInput(Math.max(10000, zakat)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (parsedAmount < 10000) {
      showToast("Nominal ZIS / Sedekah minimal Rp 10.000", "error");
      return;
    }

    if (!isAnonymous && !donorName.trim()) {
      showToast("Mohon isi Nama Lengkap atau centang Hamba Allah", "error");
      return;
    }

    if (!whatsapp.trim()) {
      showToast("Mohon isi Nomor HP / WhatsApp untuk notifikasi & kwitansi", "error");
      return;
    }

    const emailTrimmed = donorEmail.trim();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      showToast("Mohon isi Alamat Email yang valid", "error");
      return;
    }

    const targetCampaign =
      data.campaigns.find((c) => c.slug === activeMeta.campaignSlug) ||
      data.campaigns[0];

    if (!targetCampaign) {
      showToast("Program ZIS belum tersedia", "error");
      return;
    }

    const autoNote =
      jenis === "zakat fitrah"
        ? `Zakat Fitrah (${jiwa} jiwa × ${formatRupiah(fitrahRate)})`
        : jenis === "fidyah"
        ? `Fidyah (${days} hari × ${formatRupiah(fidyahRate)})`
        : jenis === "zakat maal" && maalMode !== "manual"
        ? `Zakat Maal (${maalMode === "harta" ? "Harta" : "Penghasilan"} bersih ${formatRupiah(maalNet)})`
        : "";

    const finalPrayer = prayer.trim() || autoNote;

    setSubmitting(true);
    try {
      const record = await submitDonation({
        campaign: targetCampaign,
        amount: parsedAmount,
        methodId,
        donorSalutation: salutation,
        donorName,
        isAnonymous,
        whatsapp: whatsapp.trim(),
        donorEmail: emailTrimmed,
        prayer: finalPrayer,
        zisType: activeMeta.zisType,
        zisServiceName: displayServiceLabel,
        skipReceiptModal: true,
      });

      showToast(
        `Alhamdulillah, transaksi ${displayServiceLabel} berhasil dibuat.`,
        "success"
      );
      router.push(`/donasi-saya/${encodeURIComponent(record.trxId)}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 p-4 space-y-4">
      {/* Header Navigation */}
      <div className="flex items-center gap-2.5">
        <Link
          href="/"
          className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          aria-label="Kembali ke beranda"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
<<<<<<< Updated upstream
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            ZAKAT, INFAQ, SEDEKAH (ZIS) • NU CARE-LAZISNU JOMBANG
          </span>
          <h2 className="font-heading font-extrabold text-base text-slate-900 leading-tight">
            Formulir Tunaikan {activeMeta.label}
          </h2>
=======
          <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight">
            Tunaikan {displayServiceLabel}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            NU Care-LAZISNU Kab. Jombang
          </p>
>>>>>>> Stashed changes
        </div>
      </div>

      {/* Hero Service Card */}
      <div className="bg-gradient-to-br from-[#0A4D2E] to-[#006837] text-white rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
        <div className="shrink-0 bg-white/95 rounded-2xl p-1.5 shadow-sm">
          <ZisBagIcon variant={activeMeta.bagVariant} className="w-12 h-12" />
        </div>
        <div className="min-w-0 space-y-1">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white/15 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" /> Resmi PCNU Kabupaten Jombang
          </span>
<<<<<<< Updated upstream
          <h3 className="font-heading text-base font-extrabold leading-snug">
            {activeMeta.label}
=======
          <h3 className="font-heading text-base font-bold leading-snug">
            {displayServiceLabel}
>>>>>>> Stashed changes
          </h3>
          <p className="text-[11px] text-emerald-100 leading-relaxed">
            {activeMeta.subtitle}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 1. Pilihan Jenis Zakat / Sedekah */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
          <div>
            <label
              htmlFor={jenisSelectId}
              className="block text-xs font-bold text-slate-800 mb-1.5"
            >
              Jenis Zakat / Sedekah
            </label>
            <select
              id={jenisSelectId}
              value={jenis}
              onChange={(e) => handleJenisChange(e.target.value as JenisZis)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#006837] bg-white focus:outline-none focus:border-[#006837]"
            >
              {JENIS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
            {JENIS_OPTIONS.map((opt) => {
              const active = opt.value === jenis;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleJenisChange(opt.value)}
                  className={`py-2 px-1 rounded-lg transition truncate cursor-pointer ${
                    active
                      ? "bg-white text-[#006837] shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Blok Bantu Hitung Dinamis & Niat */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3.5">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#006837]" />
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-700">
              {jenis === "sedekah"
                ? "Pilihan Nominal Cepat Sedekah"
                : `Bantu Hitung & Niat ${activeMeta.label}`}
            </h4>
          </div>

          {jenis === "zakat fitrah" && (
            <div className="space-y-3">
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3 space-y-1.5">
                <p className="text-[11px] font-bold text-[#006837]">
                  Niat Zakat Fitrah (Diri Sendiri &amp; Keluarga)
                </p>
                <p
                  dir="rtl"
                  className="text-right font-semibold text-sm leading-loose text-slate-900"
                >
                  نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ نَفْسِي وَعَنْ جَمِيعِ مَا يَلْزَمُنِي نَفَقَاتُهُمْ شَرْعًا فَرْضًا لِلّٰهِ تَعَالَى
                </p>
                <p className="text-[11px] italic text-slate-700">
                  &ldquo;
                  {data.settings.zis_niat_fitrah ||
                    "Nawaitu an ukhrija zakatal fithri ‘an nafsi wa ‘an jami’i ma yalzamuni nafaqatuhum syar’an fardhan lillahi ta’ala."}
                  &rdquo;
                </p>
                <p className="text-[11px] text-slate-600">
                  <strong>Artinya:</strong> Aku niat mengeluarkan zakat fitrah untuk diriku dan
                  seluruh tanggunganku secara syariat, fardu karena Allah Ta&rsquo;ala.
                </p>
              </div>

              <StepperInput
                label="Jumlah Jiwa (Anggota Keluarga)"
                unit="Jiwa"
                value={jiwa}
                onChange={updateFitrahJiwa}
              />

              <NominalRupiahInput
                label="Nominal Zakat Fitrah per Jiwa (Rp)"
                value={fitrahRateInput}
                onChange={updateFitrahRate}
                error={fitrahRate < 10000 ? "Minimal Rp 10.000 per jiwa" : null}
                hint={
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Standar Kab. Jombang: {formatRupiah(defaultFitrahRate)}/jiwa</span>
                    {customFitrahRate !== null && fitrahRate !== defaultFitrahRate && (
                      <button
                        type="button"
                        onClick={resetFitrahRate}
                        className="inline-flex items-center gap-1 font-semibold text-[#006837] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> Reset
                      </button>
                    )}
                  </div>
                }
              />
            </div>
          )}

          {jenis === "zakat maal" && (
            <div className="space-y-3">
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3 space-y-1.5">
                <p className="text-[11px] font-bold text-[#006837]">
                  Niat Zakat Maal &amp; Ketentuan Nishab
                </p>
                <p
                  dir="rtl"
                  className="text-right font-semibold text-sm leading-loose text-slate-900"
                >
                  نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ مَالِي فَرْضًا لِلّٰهِ تَعَالَى
                </p>
                <p className="text-[11px] italic text-slate-700">
                  &ldquo;
                  {data.settings.zis_niat_maal ||
                    "Nawaitu an ukhrija zakata mali fardhan lillahi ta’ala."}
                  &rdquo;
                </p>
                <p className="text-[11px] text-slate-600">
                  Nishab 85 gram emas = <strong>{formatRupiah(cfg.nisab_yearly)}/tahun</strong>{" "}
                  atau <strong>{formatRupiah(cfg.nisab_monthly)}/bulan</strong> (kadar 2,5%).
                </p>
              </div>

              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
                {(
                  [
                    ["harta", "Harta/Emas"],
                    ["penghasilan", "Penghasilan"],
                    ["manual", "Input Langsung"],
                  ] as const
                ).map(([mId, mLabel]) => (
                  <button
                    key={mId}
                    type="button"
                    onClick={() => {
                      setMaalMode(mId);
                      syncMaalNominal(
                        mId,
                        maalSavings,
                        maalGold,
                        maalDebt,
                        profesiSalary,
                        profesiBonus,
                        profesiDebt
                      );
                    }}
                    className={`py-2 px-1 rounded-lg transition cursor-pointer ${
                      maalMode === mId
                        ? "bg-white text-[#006837] shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {mLabel}
                  </button>
                ))}
              </div>

              {maalMode === "harta" && (
                <div className="space-y-2.5">
                  <NominalRupiahInput
                    label="Tabungan, Deposito & Giro (Rp)"
                    value={maalSavings}
                    onChange={(val) => {
                      setMaalSavings(val);
                      syncMaalNominal("harta", val, maalGold, maalDebt, profesiSalary, profesiBonus, profesiDebt);
                    }}
                  />
                  <NominalRupiahInput
                    label="Nilai Emas, Perak & Aset Niaga (Rp)"
                    value={maalGold}
                    onChange={(val) => {
                      setMaalGold(val);
                      syncMaalNominal("harta", maalSavings, val, maalDebt, profesiSalary, profesiBonus, profesiDebt);
                    }}
                  />
                  <NominalRupiahInput
                    label="Hutang Jatuh Tempo Saat Ini (Pengurang)"
                    value={maalDebt}
                    onChange={(val) => {
                      setMaalDebt(val);
                      syncMaalNominal("harta", maalSavings, maalGold, val, profesiSalary, profesiBonus, profesiDebt);
                    }}
                  />
                </div>
              )}

              {maalMode === "penghasilan" && (
                <div className="space-y-2.5">
                  <NominalRupiahInput
                    label="Penghasilan Rutin per Bulan (Rp)"
                    value={profesiSalary}
                    onChange={(val) => {
                      setProfesiSalary(val);
                      syncMaalNominal("penghasilan", maalSavings, maalGold, maalDebt, val, profesiBonus, profesiDebt);
                    }}
                  />
                  <NominalRupiahInput
                    label="Bonus / Pendapatan Lain per Bulan (Rp)"
                    value={profesiBonus}
                    onChange={(val) => {
                      setProfesiBonus(val);
                      syncMaalNominal("penghasilan", maalSavings, maalGold, maalDebt, profesiSalary, val, profesiDebt);
                    }}
                  />
                  <NominalRupiahInput
                    label="Hutang / Cicilan Jatuh Tempo Bulanan (Pengurang)"
                    value={profesiDebt}
                    onChange={(val) => {
                      setProfesiDebt(val);
                      syncMaalNominal("penghasilan", maalSavings, maalGold, maalDebt, profesiSalary, profesiBonus, val);
                    }}
                  />
                </div>
              )}

              {maalMode !== "manual" && (
                <div
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    maalWajib
                      ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                      : "bg-amber-50 border-amber-200 text-amber-950"
                  }`}
                >
                  <div className="flex justify-between">
                    <span>Harta / Penghasilan Bersih:</span>
                    <strong>{formatRupiah(maalNet)}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Kadar Zakat 2,5%:</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        maalWajib
                          ? "bg-[#006837] text-white"
                          : "bg-amber-500 text-white"
                      }`}
                    >
                      {maalWajib ? "Mencapai Nishab" : "Belum Nishab (Infak)"}
                    </span>
                  </div>
                  <p className="font-heading font-extrabold text-base text-[#006837]">
                    {formatRupiah(maalCalculated)}
                  </p>
                </div>
              )}
            </div>
          )}

          {jenis === "sedekah" && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-600">
                Pilih nominal sedekah cepat atau masukkan nominal lainnya di bawah:
              </p>
              <div className="grid grid-cols-2 min-[360px]:grid-cols-3 gap-2">
                {SEDEKAH_QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setNominalInput(formatNominalInput(amt))}
                    className={`py-2.5 px-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                      parsedAmount === amt
                        ? "border-[#006837] bg-emerald-50 text-[#006837]"
                        : "border-slate-200 text-slate-700 hover:border-emerald-300"
                    }`}
                  >
                    {formatRupiah(amt)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {jenis === "fidyah" && (
            <div className="space-y-3">
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3 space-y-1.5">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-[#006837] shrink-0 mt-0.5" />
                  <div className="text-[11px] text-slate-700 space-y-1">
                    <p className="font-bold text-[#006837]">
                      Niat &amp; Ketentuan Fidyah Puasa
                    </p>
                    <p
                      dir="rtl"
                      className="text-right font-semibold text-sm leading-loose text-slate-900"
                    >
                      نَوَيْتُ أَنْ أُخْرِجَ هٰذِهِ الْفِدْيَةَ عَنْ إِفْطَارِ صَوْمِ رَمَضَانَ فَرْضًا لِلّٰهِ تَعَالَى
                    </p>
                    <p>
                      {data.settings.zis_niat_fidyah ||
                        "Memberi makan 1 orang fakir miskin per hari puasa yang ditinggalkan (uzur syar'i seperti lansia renta, sakit menahun, atau ibu hamil/menyusui)."}
                    </p>
                  </div>
                </div>
              </div>

              <StepperInput
                label="Jumlah Hari Puasa yang Ditinggalkan"
                unit="Hari"
                value={days}
                onChange={updateFidyahDays}
              />

              <NominalRupiahInput
                label="Biaya Makan per Hari (Rp)"
                value={fidyahRateInput}
                onChange={updateFidyahRate}
                error={fidyahRate < 10000 ? "Minimal Rp 10.000 per hari" : null}
                hint={
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Standar Kab. Jombang: {formatRupiah(defaultFidyahRate)}/hari</span>
                    {customFidyahRate !== null && fidyahRate !== defaultFidyahRate && (
                      <button
                        type="button"
                        onClick={resetFidyahRate}
                        className="inline-flex items-center gap-1 font-semibold text-[#006837] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> Reset
                      </button>
                    )}
                  </div>
                }
              />
            </div>
          )}
        </div>

        {/* 3. Formulir Data Muzakki / Donatur & Nominal Akhir */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3.5">
          <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-500">
            Nominal &amp; Data Muzakki / Donatur
          </h4>

          <NominalRupiahInput
            label={`Nominal ${activeMeta.label} (Rp) — Min. Rp 10.000`}
            value={nominalInput}
            onChange={setNominalInput}
            error={parsedAmount < 10000 ? "Nominal donasi minimal Rp 10.000" : null}
          />

          <div>
            <label
              htmlFor={sapaanSelectId}
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Sapaan
            </label>
            <select
              id={sapaanSelectId}
              value={salutation}
              onChange={(e) => setSalutation(e.target.value as DonorSalutation)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#006837]"
            >
              {SALUTATIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Lengkap <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Masukkan nama lengkap Anda"
              value={donorName}
              disabled={isAnonymous}
              onChange={(e) => setDonorName(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#006837] disabled:bg-slate-100 disabled:text-slate-400"
            />
            <label className="inline-flex items-center gap-2 mt-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded accent-[#006837]"
              />
              <span>
                Sembunyikan nama saya (<strong>Hamba Allah</strong>)
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor HP / WhatsApp <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                placeholder="081234567890"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#006837]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alamat Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                placeholder="email@contoh.com"
                value={donorEmail}
                onChange={(e) => setDonorEmail(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#006837]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Doa / Keterangan (Opsional)
            </label>
            <textarea
              rows={2}
              value={prayer}
              onChange={(e) => setPrayer(e.target.value)}
              placeholder="Tuliskan doa, niat khusus, atau keterangan..."
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#006837]"
            />
          </div>
        </div>

        {/* 4. Metode Pembayaran */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2.5">
          <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-[#006837]" />
            Nomor Rekening &amp; QRIS Resmi LAZISNU Jombang
          </h4>

          <PaymentMethodSelector
            methods={data.payment_methods}
            selectedId={methodId}
            onSelect={setMethodId}
          />
        </div>

        {/* 5. Ringkasan & Tombol Tunaikan Sekarang */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
<<<<<<< Updated upstream
          <div className="flex items-center justify-between text-xs">
            <span className="text-emerald-900 font-medium">
              Total {activeMeta.label}:
=======
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="text-emerald-900 font-semibold">
              Nominal {displayServiceLabel}:
>>>>>>> Stashed changes
            </span>
            <strong className="font-heading text-xl font-extrabold text-[#006837]">
              {formatRupiah(parsedAmount)}
            </strong>
          </div>

          <button
            type="submit"
            disabled={submitting || parsedAmount < 10000}
            className="w-full bg-[#D97706] hover:bg-amber-700 disabled:opacity-60 text-white font-bold text-sm py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99]"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <HeartHandshake className="w-4 h-4" />
            )}
            Tunaikan Sekarang
          </button>
        </div>
      </form>
    </div>
  );
}

export default function FormSedekahPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-xs text-slate-400">
          Memuat formulir Zakat, Infaq &amp; Sedekah...
        </div>
      }
    >
      <FormSedekahContent />
    </Suspense>
  );
}
