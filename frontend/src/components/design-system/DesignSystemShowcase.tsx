"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  LayoutGrid,
  MapPin,
  Palette,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Type,
  Undo2,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Modal,
  Pagination,
  ProgressBar,
  Select,
  Textarea,
} from "@/components/ui";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import {
  FONT_OPTIONS,
  isValidHexColor,
  RADIUS_OPTIONS,
  THEME_PRESETS,
  themesEqual,
  type FontChoice,
} from "@/lib/theme";

type ColorFieldKey =
  | "primaryColor"
  | "greenDark"
  | "greenDeep"
  | "greenLight"
  | "greenSoft"
  | "ctaAmber"
  | "ctaAmberHover"
  | "bgSurface"
  | "bgBackdrop";

interface ColorFieldMeta {
  key: ColorFieldKey;
  label: string;
  cssVar: string;
  usage: string;
}

const PRIMARY_COLOR_FIELDS: ColorFieldMeta[] = [
  {
    key: "primaryColor",
    label: "Warna Utama Brand",
    cssVar: "--nu-green",
    usage: "Header mobile, tombol utama, ikon aktif & progress bar donasi.",
  },
  {
    key: "greenDark",
    label: "Warna Gelap & Sidebar",
    cssVar: "--nu-green-dark",
    usage: "Latar sidebar admin, efek hover tombol utama & gradien banner.",
  },
  {
    key: "ctaAmber",
    label: "Warna Tombol Donasi (CTA)",
    cssVar: "--cta-amber",
    usage: "Tombol ajakan Donasi Sekarang, Tunaikan Zakat & aksen prioritas.",
  },
  {
    key: "bgSurface",
    label: "Warna Latar Halaman",
    cssVar: "--bg-surface",
    usage: "Latar belakang dasar aplikasi publik dan dashboard admin.",
  },
];

const ADVANCED_COLOR_FIELDS: ColorFieldMeta[] = [
  {
    key: "greenDeep",
    label: "Warna Kontras Gelap",
    cssVar: "--nu-green-deep",
    usage: "Header akun donatur & aksen kontras tinggi pada banner.",
  },
  {
    key: "greenLight",
    label: "Warna Aksen Progress",
    cssVar: "--nu-green-light",
    usage: "Gradien ujung progress bar & sorotan kartu layanan ZIS.",
  },
  {
    key: "greenSoft",
    label: "Warna Kartu ZIS Lembut",
    cssVar: "--nu-green-soft",
    usage: "Nuansa latar lembut kartu Zakat Fitrah, Maal, Sedekah & Fidyah.",
  },
  {
    key: "ctaAmberHover",
    label: "Warna Hover Tombol CTA",
    cssVar: "--cta-amber-hover",
    usage: "Warna tombol CTA saat disentuh & teks nominal pilihan.",
  },
  {
    key: "bgBackdrop",
    label: "Warna Latar Luar Desktop",
    cssVar: "--bg-backdrop",
    usage: "Area luar bingkai ponsel (480px) saat website dibuka di laptop/PC.",
  },
];

const DEMO_CATEGORIES = ["Semua", "Yatim & Dhuafa", "Zakat", "Bencana", "UMKM"];

function ColorTokenField({
  meta,
  value,
  onChangeColor,
}: {
  meta: ColorFieldMeta;
  value: string;
  onChangeColor: (nextHex: string) => void;
}) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(value);
  const displayValue = focused ? draft : value;

  const handleTextChange = (raw: string) => {
    setDraft(raw);
    const trimmed = raw.trim();
    const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
    if (isValidHexColor(normalized)) {
      onChangeColor(normalized.toLowerCase());
    }
  };

  const handleBlur = () => {
    const trimmed = draft.trim();
    const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
    if (isValidHexColor(normalized)) {
      const clean = normalized.toLowerCase();
      setDraft(clean);
      onChangeColor(clean);
    } else {
      setDraft(value);
    }
    setFocused(false);
  };

  return (
    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-heading font-bold text-xs text-slate-900">{meta.label}</p>
          <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{meta.usage}</p>
        </div>
        <span className="text-[10px] font-mono font-semibold text-slate-400 shrink-0">
          {meta.cssVar}
        </span>
      </div>

      <div className="flex items-center gap-2.5 pt-0.5">
        <label className="relative w-10 h-10 rounded-xl border border-slate-300 shadow-xs overflow-hidden shrink-0 cursor-pointer">
          <input
            type="color"
            value={isValidHexColor(value) ? value : "#006837"}
            onChange={(e) => {
              const next = e.target.value.toLowerCase();
              setDraft(next);
              onChangeColor(next);
            }}
            aria-label={`Pilih warna ${meta.label}`}
            className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
          />
          <span
            className="block w-full h-full"
            style={{ backgroundColor: value }}
          />
        </label>

        <input
          type="text"
          value={displayValue}
          onFocus={() => {
            setDraft(value);
            setFocused(true);
          }}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          maxLength={7}
          placeholder="#006837"
          aria-label={`Kode hex ${meta.label}`}
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs uppercase text-slate-800 focus:outline-none focus:border-nu-green"
        />
      </div>
    </div>
  );
}

export function DesignSystemShowcase() {
  const { showToast } = useToast();
  const {
    theme,
    loading,
    saving,
    isDirty,
    previewTheme,
    resetPreview,
    saveTheme,
    resetToDefault,
  } = useTheme();

  const [activeTab, setActiveTab] = useState<"customizer" | "catalog">("customizer");
  const [showAdvancedColors, setShowAdvancedColors] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // UI Catalog interactive demo states
  const [modalOpen, setModalOpen] = useState(false);
  const [demoCategory, setDemoCategory] = useState("Semua");
  const [demoPage, setDemoPage] = useState(1);
  const [demoLoading, setDemoLoading] = useState(false);
  const demoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Batalkan pratinjau yang belum disimpan jika admin berpindah menu & bersihkan timer demo
  useEffect(() => {
    return () => {
      resetPreview();
      if (demoTimerRef.current) {
        clearTimeout(demoTimerRef.current);
      }
    };
  }, [resetPreview]);

  const handleSave = async () => {
    try {
      await saveTheme();
      showToast(
        "Pengaturan tampilan berhasil disimpan & diterapkan ke seluruh website!",
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan tampilan.",
        "error"
      );
    }
  };

  const handleConfirmReset = async () => {
    try {
      await resetToDefault();
      setConfirmResetOpen(false);
      showToast("Tampilan website dikembalikan ke standar resmi Hijau NU.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mereset tampilan website.",
        "error"
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 living-emerald-surface text-white rounded-3xl p-5 sm:p-6 shadow-md">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
            <Palette className="w-3.5 h-3.5" />
            <span>Pengaturan Tampilan &amp; Design System LAZISNU</span>
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold">
            Sesuaikan Identitas Visual Website Anda
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl leading-relaxed">
            Atur warna utama, tombol donasi, preset tema, jenis huruf, dan gaya sudut kartu langsung
            dari Dashboard Admin. Perubahan langsung terasa di Website Publik maupun Portal Admin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={saving || loading}
            onClick={() => setConfirmResetOpen(true)}
          >
            <RotateCcw className="w-4 h-4" />
            Reset Default NU
          </Button>
          <Button
            type="button"
            variant="amber"
            size="sm"
            loading={saving}
            disabled={loading}
            onClick={handleSave}
          >
            <Save className="w-4 h-4" />
            Simpan &amp; Terapkan
          </Button>
          <Link href="/" target="_blank">
            <Button type="button" variant="outline" size="sm">
              <ExternalLink className="w-4 h-4" />
              Buka Website Publik
            </Button>
          </Link>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("customizer")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              activeTab === "customizer"
                ? "bg-nu-green text-white border-nu-green shadow-xs"
                : "bg-white text-slate-600 border-slate-200 hover:border-nu-green hover:text-nu-green"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Pengaturan Tampilan Website
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("catalog")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              activeTab === "catalog"
                ? "bg-nu-green text-white border-nu-green shadow-xs"
                : "bg-white text-slate-600 border-slate-200 hover:border-nu-green hover:text-nu-green"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Katalog Komponen UI
          </button>
        </div>

        {loading && (
          <span className="text-xs text-slate-500 animate-pulse">
            Memuat pengaturan tampilan dari server...
          </span>
        )}
      </div>

      {/* Unsaved Live Preview Alert */}
      {isDirty && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-900">
            <Eye className="w-4 h-4 text-cta-amber shrink-0" />
            <div>
              <p className="font-heading font-bold">
                Mode Pratinjau Langsung (Belum Disimpan)
              </p>
              <p className="text-[11px] text-amber-800">
                Perubahan warna, font, atau sudut sedang diterapkan sementara. Klik{" "}
                <strong>Simpan Sekarang</strong> agar tersimpan permanen untuk seluruh pengunjung.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="xs"
              variant="outline"
              disabled={saving}
              onClick={() => {
                resetPreview();
                showToast("Pratinjau dibatalkan, kembali ke tema tersimpan.", "info");
              }}
            >
              <Undo2 className="w-3.5 h-3.5" />
              Batalkan
            </Button>
            <Button type="button" size="xs" variant="amber" loading={saving} onClick={handleSave}>
              <Save className="w-3.5 h-3.5" />
              Simpan Sekarang
            </Button>
          </div>
        </div>
      )}

      {activeTab === "customizer" ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Pengaturan yang Mudah Diatur Pengurus */}
          <div className="xl:col-span-7 space-y-5">
            {/* 1. Preset Tema Instan */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cta-amber" />
                  1. Pilih Tema Siap Pakai (1 Klik)
                </CardTitle>
                <CardDescription>
                  Pilih nuansa tampilan instan sesuai momen (misalnya Ramadhan Emas atau Hijau NU
                  Resmi), lalu sesuaikan lagi detailnya di bawah jika perlu.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {THEME_PRESETS.map((preset) => {
                  const isActive = themesEqual(theme, preset.config);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => previewTheme(preset.config)}
                      className={`text-left p-3.5 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-2.5 ${
                        isActive
                          ? "border-nu-green bg-emerald-50/70 ring-2 ring-nu-green/20"
                          : "border-slate-200 bg-white hover:border-nu-green/60 hover:bg-slate-50/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-heading font-bold text-xs text-slate-900">
                            {preset.name}
                          </p>
                          <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                            {preset.description}
                          </p>
                        </div>
                        {isActive && (
                          <span className="w-5 h-5 rounded-full bg-nu-green text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 pt-1">
                        {[
                          preset.config.primaryColor,
                          preset.config.greenDark,
                          preset.config.greenLight,
                          preset.config.ctaAmber,
                          preset.config.bgSurface,
                        ].map((hex, idx) => (
                          <span
                            key={`${preset.id}-${idx}`}
                            className="w-5 h-5 rounded-full border border-slate-300/80 shadow-2xs"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                        <span className="ml-auto text-[10px] font-semibold text-slate-500">
                          {preset.config.fontHeading}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* 2. Warna Utama Website */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-nu-green" />
                  2. Warna Utama Website
                </CardTitle>
                <CardDescription>
                  Klik kotak warna untuk memilih langsung secara visual, atau ketik kode warna
                  hex (misalnya #006837).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PRIMARY_COLOR_FIELDS.map((field) => (
                    <ColorTokenField
                      key={field.key}
                      meta={field}
                      value={theme[field.key]}
                      onChangeColor={(nextHex) => previewTheme({ [field.key]: nextHex })}
                    />
                  ))}
                </div>

                {/* Warna Lanjutan (Accordion) */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedColors((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-nu-green hover:underline cursor-pointer"
                  >
                    {showAdvancedColors ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                    <span>
                      {showAdvancedColors
                        ? "Sembunyikan Warna Lanjutan (5 Token)"
                        : "Tampilkan Warna Lanjutan (Gradien, Kartu ZIS & Latar Desktop)"}
                    </span>
                  </button>

                  {showAdvancedColors && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                      {ADVANCED_COLOR_FIELDS.map((field) => (
                        <ColorTokenField
                          key={field.key}
                          meta={field}
                          value={theme[field.key]}
                          onChangeColor={(nextHex) => previewTheme({ [field.key]: nextHex })}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 3. Tipografi & Gaya Sudut Kartu */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-nu-green" />
                  3. Jenis Huruf &amp; Gaya Sudut Komponen
                </CardTitle>
                <CardDescription>
                  Atur jenis font untuk judul/paragraf serta seberapa membulat sudut kartu dan
                  tombol di seluruh halaman.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Jenis Huruf Judul"
                    value={theme.fontHeading}
                    onChange={(e) =>
                      previewTheme({ fontHeading: e.target.value as FontChoice })
                    }
                    hint="Dipakai pada judul kampanye, header & angka statistik."
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label} — {f.note}
                      </option>
                    ))}
                  </Select>

                  <Select
                    label="Jenis Huruf Isi"
                    value={theme.fontBody}
                    onChange={(e) =>
                      previewTheme({ fontBody: e.target.value as FontChoice })
                    }
                    hint="Dipakai pada paragraf deskripsi, form & tabel admin."
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label} — {f.note}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700">
                    Gaya Sudut Kartu &amp; Tombol (Border Radius)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {RADIUS_OPTIONS.map((opt) => {
                      const active = theme.radiusScale === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => previewTheme({ radiusScale: opt.value })}
                          className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                            active
                              ? "border-nu-green bg-emerald-50 text-slate-900 ring-2 ring-nu-green/20"
                              : "border-slate-200 bg-white text-slate-600 hover:border-nu-green/60"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-heading font-bold text-xs">{opt.label}</span>
                            <span
                              className={`w-6 h-4 border-2 ${
                                active ? "border-nu-green bg-nu-green/15" : "border-slate-400"
                              } ${
                                opt.value === "compact"
                                  ? "rounded-sm"
                                  : opt.value === "rounded"
                                    ? "rounded-full"
                                    : "rounded-md"
                              }`}
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">{opt.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Kolom Kanan: Pratinjau Langsung Website Publik */}
          <div className="xl:col-span-5 xl:sticky xl:top-20 space-y-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between gap-2 text-sm">
                  <span className="inline-flex items-center gap-2">
                    <Eye className="w-4 h-4 text-nu-green" />
                    Pratinjau Langsung Website Publik
                  </span>
                  <Badge variant={isDirty ? "amber" : "emerald"}>
                    {isDirty ? "Pratinjau" : "Aktif"}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Simulasi tampilan layar HP website LAZISNU Jombang secara real-time.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                {/* Mini Mobile Shell Preview */}
                <div className="p-3 rounded-2xl public-shell-backdrop border border-slate-200">
                  <div className="mx-auto max-w-[360px] rounded-2xl bg-surface shadow-lg border border-slate-200/80 overflow-hidden">
                    {/* Mini Navbar */}
                    <div className="living-emerald-surface text-white px-3.5 py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-heading font-bold text-xs leading-tight">
                          NU Care-LAZISNU
                        </p>
                        <p className="text-[10px] text-emerald-100">Kabupaten Jombang</p>
                      </div>
                      <span className="text-[10px] font-bold bg-white/20 px-2.5 py-1 rounded-full border border-white/25">
                        AKUN
                      </span>
                    </div>

                    <div className="p-3 space-y-3">
                      {/* Mini Hero Banner */}
                      <div className="rounded-2xl bg-gradient-to-r from-nu-green-dark via-nu-green to-emerald-600 text-white p-3.5 space-y-2 shadow-sm">
                        <span className="inline-block text-[9px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                          Program Unggulan
                        </span>
                        <h4 className="font-heading font-extrabold text-sm leading-snug">
                          Berbagi Bahagia Idul Yatama 1448 H
                        </h4>
                        <button
                          type="button"
                          className="cta-glow-btn bg-cta-amber hover:bg-cta-amber-hover text-white text-[11px] font-bold px-3.5 py-1.5 rounded-full shadow-sm"
                        >
                          Donasi Sekarang →
                        </button>
                      </div>

                      {/* Mini ZIS Cards */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="zis-card rounded-xl p-2.5">
                          <p className="font-heading font-bold text-[11px] text-slate-900">
                            Zakat Fitrah
                          </p>
                          <p className="text-[10px] text-nu-green font-semibold mt-0.5">
                            Rp 45.000 / jiwa
                          </p>
                        </div>
                        <div className="zis-card rounded-xl p-2.5">
                          <p className="font-heading font-bold text-[11px] text-slate-900">
                            Zakat Maal
                          </p>
                          <p className="text-[10px] text-nu-green font-semibold mt-0.5">
                            2,5% Harta
                          </p>
                        </div>
                      </div>

                      {/* Mini Campaign Card + Progress */}
                      <div className="bg-white rounded-2xl border border-slate-100 p-3 space-y-2 shadow-xs">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold bg-emerald-50 text-nu-green px-2 py-0.5 rounded-full">
                            Yatim &amp; Dhuafa
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-slate-500">
                            <MapPin className="w-3 h-3 text-nu-green" />
                            Kab. Jombang
                          </span>
                        </div>
                        <p className="font-heading font-bold text-xs text-slate-900 leading-snug">
                          Santunan Pendidikan 1.000 Yatim &amp; Dhuafa Jombang
                        </p>
                        <ProgressBar value={68} size="xs" />
                        <div className="flex items-center justify-between text-[11px]">
                          <strong className="text-nu-green">Rp 68.000.000</strong>
                          <span className="text-slate-400 text-[10px]">18 hari lagi</span>
                        </div>
                      </div>

                      {/* Mini Pagination Preview */}
                      <div className="flex items-center justify-center gap-1 pt-0.5">
                        <span className="w-6 h-6 rounded-lg bg-nu-green text-white text-[10px] font-bold flex items-center justify-center">
                          1
                        </span>
                        <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-600 text-[10px] font-bold flex items-center justify-center">
                          2
                        </span>
                        <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-600 text-[10px] font-bold flex items-center justify-center">
                          3
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* Tab 2: Katalog Komponen UI & Ringkasan Token */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>1. Tombol (Button)</CardTitle>
                <CardDescription>
                  Otomatis mengikuti warna utama, tombol CTA, dan gaya sudut yang sedang aktif.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="primary">Primary NU</Button>
                  <Button variant="amber">CTA Donasi</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                </div>
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button size="xs">Extra Small</Button>
                    <Button size="sm">Small</Button>
                    <Button size="md">Medium</Button>
                    <Button size="lg" variant="amber">
                      Large CTA
                    </Button>
                    <Button
                      size="sm"
                      loading={demoLoading}
                      onClick={() => {
                        if (demoLoading) return;
                        setDemoLoading(true);
                        demoTimerRef.current = setTimeout(() => {
                          setDemoLoading(false);
                          showToast("Simulasi tombol loading selesai!", "success");
                        }, 1800);
                      }}
                    >
                      {demoLoading ? "Menyimpan..." : "Uji Loading"}
                    </Button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Klik tombol &ldquo;Uji Loading&rdquo; untuk melihat contoh animasi saat tombol sedang memproses data.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>2. Badge, Progress Bar &amp; Interaksi</CardTitle>
                <CardDescription>
                  Komponen status verifikasi, progres penggalangan dana, modal &amp; toast.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="emerald">
                    <CheckCircle2 className="w-3 h-3" /> Aktif / Terverifikasi
                  </Badge>
                  <Badge variant="amber">Menunggu Verifikasi</Badge>
                  <Badge variant="rose">Mendesak</Badge>
                  <Badge variant="sky">Selesai</Badge>
                  <Badge variant="teal">Zakat Fitrah</Badge>
                  <Badge variant="slate">Draft / Tidak Aktif</Badge>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-nu-green">Rp 64.500.000 terkumpul</span>
                    <span className="text-slate-500">65%</span>
                  </div>
                  <ProgressBar value={65} size="md" />
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      showToast("Notifikasi sukses dari Design System LAZISNU!", "success")
                    }
                  >
                    <Sparkles className="w-4 h-4" /> Uji Toast Sukses
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
                    Uji Modal Dialog
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>3. Filter Kategori &amp; Paginasi Bernomor</CardTitle>
              <CardDescription>
                Komponen standar untuk daftar Program Donasi Publik dan Admin.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {DEMO_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setDemoCategory(cat);
                      setDemoPage(1);
                    }}
                    className={`cat-pill cursor-pointer ${demoCategory === cat ? "active" : ""}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <Pagination
                  currentPage={demoPage}
                  totalPages={5}
                  totalItems={28}
                  itemsPerPage={6}
                  itemLabel={`program (${demoCategory})`}
                  onPageChange={setDemoPage}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>4. Form Input, Select &amp; Textarea</CardTitle>
              <CardDescription>
                Standar field form yang digunakan pada Checkout Donasi dan Dashboard Admin.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nama Lengkap Muzakki"
                placeholder="Contoh: H. Ahmad Fauzi"
                hint="Ditampilkan pada Bukti Setor Zakat (BSZ)"
              />
              <Select label="Kategori Program">
                <option>Yatim &amp; Dhuafa</option>
                <option>Zakat</option>
                <option>Bencana</option>
                <option>UMKM</option>
              </Select>
              <Input
                label="Contoh Validasi Error"
                defaultValue="5000"
                error="Nominal minimal donasi adalah Rp 10.000"
              />
              <Textarea
                label="Doa atau Dukungan"
                rows={2}
                placeholder="Semoga berkah dan bermanfaat bagi penerima di Jombang..."
              />
            </CardContent>
          </Card>

          {/* Ringkasan Token CSS Aktif */}
          <Card>
            <CardHeader>
              <CardTitle>5. Ringkasan Token Variabel CSS Aktif</CardTitle>
              <CardDescription>
                Referensi teknis variabel `:root` yang aktif di website saat ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[...PRIMARY_COLOR_FIELDS, ...ADVANCED_COLOR_FIELDS].map((f) => (
                <div
                  key={f.key}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <span
                    className="w-7 h-7 rounded-lg border border-slate-200 shrink-0"
                    style={{ backgroundColor: theme[f.key] }}
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">{f.label}</p>
                    <p className="font-mono text-[11px] text-nu-green truncate">
                      {f.cssVar}: {theme[f.key]}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Contoh Modal Reusable"
        subtitle="Design System LAZISNU"
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          Komponen Modal otomatis menyesuaikan tampilan bottom-sheet di layar HP dan centered dialog
          di tablet maupun desktop.
        </p>
        <div className="mt-4 flex justify-end">
          <Button size="sm" onClick={() => setModalOpen(false)}>
            Mengerti
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleConfirmReset}
        loading={saving}
        variant="primary"
        title="Kembalikan ke Tema Standar Hijau NU?"
        description="Seluruh warna, font, dan gaya sudut website akan dikembalikan ke warna resmi Hijau NU Care-LAZISNU Jombang (#006837) dan langsung diterapkan."
        confirmLabel="Ya, Reset Default"
      />
    </div>
  );
}
