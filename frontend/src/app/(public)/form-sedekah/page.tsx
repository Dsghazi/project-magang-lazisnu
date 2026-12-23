"use client";

import React, { Suspense, useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Calculator,
  CheckCircle2,
  CreditCard,
  HeartHandshake,
  Info,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
} from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { DonationAuthChoiceModal } from "@/components/public/DonationAuthChoiceModal";
import { DonorAvatar } from "@/components/public/DonorAvatar";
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
    normalized === "" ||
    normalized === "zakat" ||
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
          className="w-10 h-10 rounded-xl border border-slate-300 bg-slate-50 hover:bg-emerald-50 hover:border-nu-green text-slate-700 hover:text-nu-green flex items-center justify-center transition cursor-pointer"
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
            className="w-full h-10 border border-slate-300 bg-white rounded-lg px-3 pr-12 text-center text-sm font-bold tabular-nums text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400 pointer-events-none">
            {unit}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          aria-label={`Tambah ${label}`}
          className="w-10 h-10 rounded-xl border border-slate-300 bg-slate-50 hover:bg-emerald-50 hover:border-nu-green text-slate-700 hover:text-nu-green flex items-center justify-center transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

const emptySubscribe = () => () => {};

function FormSedekahContent() {
  const searchParams = useSearchParams();
  const initialJenis = parseJenisParam(searchParams.get("jenis"));
  const prayerTimeLabel = parseWaktuParam(searchParams.get("waktu"));
  const queryString = searchParams.toString();
  const currentRedirect = queryString
    ? `/form-sedekah?${queryString}`
    : "/form-sedekah";
  return (
    <FormSedekahInner
      key={`${initialJenis}-${prayerTimeLabel || ""}`}
      initialJenis={initialJenis}
      prayerTimeLabel={prayerTimeLabel}
      currentRedirect={currentRedirect}
    />
  );
}

function FormSedekahInner({
  initialJenis,
  prayerTimeLabel,
  currentRedirect,
}: {
  initialJenis: JenisZis;
  prayerTimeLabel: string | null;
  currentRedirect: string;
}) {
  const router = useRouter();
  const {
    data,
    donorAccount,
    donorAuthReady,
    guestCheckoutChosen,
    chooseGuestCheckout,
    submitDonation,
  } = usePublicData();
  const { showToast } = useToast();
  const cfg = data.zakat_config;

  const jenisSelectId = useId();
  const sapaanSelectId = useId();

  const defaultFitrahRate = cfg.fitrah_per_person || 45000;
  const defaultFidyahRate = cfg.fidyah_per_day || 35000;

  const [jenis, setJenis] = useState<JenisZis>(initialJenis);

  const [jiwa, setJiwa] = useState<number>(1);
  const [customFitrahRate, setCustomFitrahRate] = useState<string | null>(null);
  const fitrahRateInput = customFitrahRate ?? formatNominalInput(defaultFitrahRate);
  const fitrahRate = parseNominalInput(fitrahRateInput);

  const [maalMode, setMaalMode] = useState<"harta" | "penghasilan" | "manual">("harta");
  const [maalSavings, setMaalSavings] = useState<string>(() => formatNominalInput(100000000));
  const [maalGold, setMaalGold] = useState<string>(() => formatNominalInput(50000000));
  const [maalDebt, setMaalDebt] = useState<string>(() => formatNominalInput(0));
  const [profesiSalary, setProfesiSalary] = useState<string>(() => formatNominalInput(12000000));
  const [profesiBonus, setProfesiBonus] = useState<string>(() => formatNominalInput(0));
  const [profesiDebt, setProfesiDebt] = useState<string>(() => formatNominalInput(0));

  const [days, setDays] = useState<number>(1);
  const [customFidyahRate, setCustomFidyahRate] = useState<string | null>(null);
  const fidyahRateInput = customFidyahRate ?? formatNominalInput(defaultFidyahRate);
  const fidyahRate = parseNominalInput(fidyahRateInput);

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

  const [salutation, setSalutation] = useState<DonorSalutation>(
    () => donorAccount?.salutation || "Bapak"
  );
  const [donorName, setDonorName] = useState<string>(() => donorAccount?.name || "");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [whatsapp, setWhatsapp] = useState<string>(() => donorAccount?.phone || "");
  const [donorEmail, setDonorEmail] = useState<string>(() =>
    donorAccount?.email &&
    !donorAccount.email.endsWith("@donatur.lazisnujombang.local")
      ? donorAccount.email
      : ""
  );
  const [prayer, setPrayer] = useState<string>("");
  const [methodId, setMethodId] = useState<string>(
    data.payment_methods[0]?.id || "qris"
  );
  const [submitting, setSubmitting] = useState<boolean>(false);

  const accountEmail =
    donorAccount?.email &&
    !donorAccount.email.endsWith("@donatur.lazisnujombang.local")
      ? donorAccount.email
      : "";
  const showAuthChoice = donorAuthReady && !donorAccount && !guestCheckoutChosen;

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const stableRedirect = isHydrated ? currentRedirect : "/form-sedekah";
  const loginHref = `/masuk?redirect=${encodeURIComponent(stableRedirect)}`;
  const registerHref = `/daftar?redirect=${encodeURIComponent(stableRedirect)}`;

  const activeMeta =
    JENIS_OPTIONS.find((item) => item.value === jenis) || JENIS_OPTIONS[2];
  const displayServiceLabel =
    jenis === "sedekah" && prayerTimeLabel
      ? `Sedekah ${prayerTimeLabel}`
      : activeMeta.label;
  const parsedAmount = parseNominalInput(nominalInput);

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

    const effectiveSalutation = donorAccount?.salutation || salutation;
    const effectiveName = donorAccount ? donorAccount.name : donorName;
    const effectivePhone = donorAccount ? donorAccount.phone : whatsapp;
    const effectiveEmail = donorAccount ? accountEmail : donorEmail.trim();

    if (!donorAccount && !isAnonymous && !effectiveName.trim()) {
      showToast("Mohon isi Nama Lengkap atau centang Hamba Allah", "error");
      return;
    }

    if (!donorAccount && !effectivePhone.trim()) {
      showToast("Mohon isi Nomor HP / WhatsApp untuk notifikasi & kwitansi", "error");
      return;
    }

    if (
      !donorAccount &&
      effectiveEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effectiveEmail)
    ) {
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
        donorSalutation: effectiveSalutation,
        donorName: effectiveName,
        isAnonymous,
        whatsapp: effectivePhone.trim(),
        donorEmail: effectiveEmail || undefined,
        prayer: finalPrayer,
        zisType: activeMeta.zisType,
        zisServiceName: displayServiceLabel,
        skipReceiptModal: true,
      });

      showToast(
        `Alhamdulillah, transaksi ${displayServiceLabel} berhasil dibuat.`,
        "success"
      );
      const accessQuery = record.accessKey
        ? `?access_key=${encodeURIComponent(record.accessKey)}`
        : "";
      router.push(`/donasi-saya/${encodeURIComponent(record.trxId)}${accessQuery}`);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Transaksi gagal disimpan. Silakan coba kembali.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-surface p-4 space-y-4">
      <div className="flex items-center gap-2.5">
        <Link
          href="/"
          className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
          aria-label="Kembali ke beranda"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.9} />
        </Link>
        <div>
          <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight">
            Tunaikan {displayServiceLabel}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            NU Care-LAZISNU Kab. Jombang
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200 flex items-start gap-3">
        <ZisBagIcon variant={activeMeta.bagVariant} className="w-11 h-11 shrink-0" />
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-1.5">
            <h2 className="font-heading text-sm font-bold text-slate-900 leading-snug">
              {displayServiceLabel}
            </h2>
            <CheckCircle2 className="w-3.5 h-3.5 text-nu-green shrink-0" strokeWidth={2} />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {activeMeta.subtitle}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
          <div>
            <label
              htmlFor={jenisSelectId}
              className="block text-xs font-bold text-slate-800 mb-1.5"
            >
              Jenis Zakat / Sedekah
            </label>
            <select
              id={jenisSelectId}
              suppressHydrationWarning
              value={jenis}
              onChange={(e) => handleJenisChange(e.target.value as JenisZis)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-nu-green bg-white focus:outline-none focus:border-nu-green"
            >
              {JENIS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {JENIS_OPTIONS.map((opt) => {
              const active = opt.value === jenis;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleJenisChange(opt.value)}
                  className={`py-2 px-2 rounded-lg transition cursor-pointer ${
                    active
                      ? "bg-white text-nu-green shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3.5">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-nu-green" />
            <h4 className="font-heading font-bold text-sm text-slate-900">
              {jenis === "sedekah"
                ? "Pilihan Nominal Sedekah"
                : `Hitung & Niat ${activeMeta.label}`}
            </h4>
          </div>

          {jenis === "zakat fitrah" && (
            <div className="space-y-3">
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3 space-y-1.5">
                <p className="text-[11px] font-bold text-nu-green">
                  Niat Zakat Fitrah (Diri Sendiri &amp; Keluarga)
                </p>
                <p
                  dir="rtl"
                  className="font-arabic text-right text-lg text-slate-900"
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
                        className="inline-flex items-center gap-1 font-semibold text-nu-green hover:underline cursor-pointer"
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
                <p className="text-[11px] font-bold text-nu-green">
                  Niat Zakat Maal &amp; Ketentuan Nishab
                </p>
                <p
                  dir="rtl"
                  className="font-arabic text-right text-lg text-slate-900"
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
                        ? "bg-white text-nu-green shadow-sm"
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
                  {maalMode === "penghasilan" && parseNominalInput(profesiBonus) > 0 && (
                    <div className="flex justify-between tabular-nums">
                      <span>Tambahan Bonus / Pendapatan Lain:</span>
                      <strong className="text-emerald-700">
                        + {formatRupiah(parseNominalInput(profesiBonus))}
                      </strong>
                    </div>
                  )}
                  {maalSubDebt > 0 && (
                    <div className="flex justify-between tabular-nums">
                      <span>Pengurang Hutang Jatuh Tempo:</span>
                      <strong className="text-rose-600">
                        - {formatRupiah(maalSubDebt)}
                      </strong>
                    </div>
                  )}
                  <div className="flex justify-between tabular-nums">
                    <span>Harta / Penghasilan Bersih:</span>
                    <strong>{formatRupiah(maalNet)}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Kadar Zakat 2,5%:</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        maalWajib
                          ? "bg-nu-green text-white"
                          : "bg-amber-500 text-white"
                      }`}
                    >
                      {maalWajib ? "Mencapai Nishab" : "Belum Nishab (Infak)"}
                    </span>
                  </div>
                  <p className="font-heading font-bold tabular-nums text-base text-nu-green">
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
                        ? "border-nu-green bg-emerald-50 text-nu-green"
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
                  <Info className="w-4 h-4 text-nu-green shrink-0 mt-0.5" />
                  <div className="text-[11px] text-slate-700 space-y-1">
                    <p className="font-bold text-nu-green">
                      Niat &amp; Ketentuan Fidyah Puasa
                    </p>
                    <p
                      dir="rtl"
                      className="font-arabic text-right text-lg text-slate-900"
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
                        className="inline-flex items-center gap-1 font-semibold text-nu-green hover:underline cursor-pointer"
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

        <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-heading font-bold text-sm text-slate-900">
              Nominal &amp; Data Muzakki / Donatur
            </h4>
            {donorAccount && (
              <Link
                href="/akun/edit"
                className="text-xs font-semibold text-nu-green hover:underline"
              >
                Ubah profil
              </Link>
            )}
          </div>

          <NominalRupiahInput
            label={`Nominal ${activeMeta.label} (Min. Rp 10.000)`}
            value={nominalInput}
            onChange={setNominalInput}
            error={parsedAmount < 10000 ? "Nominal donasi minimal Rp 10.000" : null}
          />

          {donorAccount ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <DonorAvatar
                  name={donorAccount.name}
                  src={donorAccount.avatar_url}
                  sizeClass="w-10 h-10"
                  textClass="text-xs"
                  fallbackClass="bg-nu-green text-white"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {donorAccount.salutation
                      ? `${donorAccount.salutation} ${donorAccount.name}`
                      : donorAccount.name}
                  </p>
                  <p className="text-[11px] text-slate-600 tabular-nums">
                    {donorAccount.phone}
                  </p>
                  {accountEmail && (
                    <p className="text-[11px] text-slate-600 truncate">
                      {accountEmail}
                    </p>
                  )}
                  {donorAccount.npwz && (
                    <p className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-nu-green mt-0.5">
                      <BadgeCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} />
                      <span>{donorAccount.npwz}</span>
                    </p>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-slate-600">
                Data muzakki diambil otomatis dari akun donatur Anda.
              </p>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded accent-nu-green"
                />
                <span>
                  Sembunyikan nama saya (<strong>Hamba Allah</strong>)
                </span>
              </label>
            </div>
          ) : (
            <>
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                <span>Anda berdonasi tanpa login.</span>
                <div className="flex items-center gap-2.5 font-semibold text-nu-green">
                  <Link href={loginHref} className="hover:underline">
                    Masuk
                  </Link>
                  <span className="text-slate-300">|</span>
                  <Link href={registerHref} className="hover:underline">
                    Daftar
                  </Link>
                </div>
              </div>

              <div>
                <label
                  htmlFor={sapaanSelectId}
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Sapaan
                </label>
                <select
                  id={sapaanSelectId}
                  suppressHydrationWarning
                  value={salutation}
                  onChange={(e) => setSalutation(e.target.value as DonorSalutation)}
                  className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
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
                  Nama Lengkap <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  suppressHydrationWarning
                  placeholder="Masukkan nama lengkap Anda"
                  value={donorName}
                  disabled={isAnonymous}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15 disabled:bg-slate-100 disabled:text-slate-400"
                />
                <label className="inline-flex items-center gap-2 mt-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    suppressHydrationWarning
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded accent-nu-green"
                  />
                  <span>
                    Sembunyikan nama saya (<strong>Hamba Allah</strong>)
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor HP / WhatsApp <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="tel"
                    suppressHydrationWarning
                    placeholder="081234567890"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alamat Email <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <input
                    type="email"
                    suppressHydrationWarning
                    placeholder="email@contoh.com"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Doa / Keterangan (Opsional)
            </label>
            <textarea
              rows={2}
              suppressHydrationWarning
              value={prayer}
              onChange={(e) => setPrayer(e.target.value)}
              placeholder="Tuliskan doa, niat khusus, atau keterangan..."
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-nu-green"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5">
          <h4 className="font-heading font-bold text-sm text-slate-900 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-nu-green" />
            Metode Pembayaran Resmi LAZISNU Jombang
          </h4>

          <PaymentMethodSelector
            methods={data.payment_methods}
            selectedId={methodId}
            onSelect={setMethodId}
          />
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="text-emerald-900 font-semibold">
              Nominal {displayServiceLabel}:
            </span>
            <strong className="font-heading text-xl font-bold tabular-nums text-nu-green">
              {formatRupiah(parsedAmount)}
            </strong>
          </div>
          <p className="text-xs text-emerald-900/90 leading-relaxed">
            Tambahan <strong>infak operasional 3 digit</strong> akan ditambahkan otomatis pada
            halaman instruksi pembayaran agar transaksi Anda mudah diverifikasi.
          </p>

          <button
            type="submit"
            disabled={submitting || parsedAmount < 10000}
            className="w-full bg-cta-amber hover:bg-cta-amber-hover disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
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

      <DonationAuthChoiceModal
        open={showAuthChoice}
        onClose={chooseGuestCheckout}
        onContinueAsGuest={chooseGuestCheckout}
        redirectPath={currentRedirect}
        serviceLabel={displayServiceLabel}
      />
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
