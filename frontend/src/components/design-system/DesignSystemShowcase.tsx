"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  MapPin,
  Palette,
  RotateCcw,
  Save,
  Type,
  Undo2,
} from "@/components/icons";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  ProgressBar,
  Select,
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
    usage: "Latar sidebar admin, efek hover tombol utama & banner.",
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
    usage: "Latar belakang dasar aplikasi publik dan panel pengelola.",
  },
];

const ADVANCED_COLOR_FIELDS: ColorFieldMeta[] = [
  {
    key: "greenDeep",
    label: "Warna Kontras Gelap",
    cssVar: "--nu-green-deep",
    usage: "Aksen kontras tinggi pada header & elemen gelap.",
  },
  {
    key: "greenLight",
    label: "Warna Aksen Hijau",
    cssVar: "--nu-green-light",
    usage: "Aksen sorotan sekunder & indikator progres.",
  },
  {
    key: "greenSoft",
    label: "Warna Latar Lembut",
    cssVar: "--nu-green-soft",
    usage: "Latar tipis pada kartu layanan ZIS dan status aktif.",
  },
  {
    key: "ctaAmberHover",
    label: "Warna Hover Tombol CTA",
    cssVar: "--cta-amber-hover",
    usage: "Warna tombol CTA saat disentuh & teks sorotan nominal.",
  },
  {
    key: "bgBackdrop",
    label: "Warna Latar Luar Desktop",
    cssVar: "--bg-backdrop",
    usage: "Area luar bingkai ponsel (480px) saat dibuka di laptop/PC.",
  },
];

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
    <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-heading font-semibold text-xs text-slate-900">{meta.label}</p>
          <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{meta.usage}</p>
        </div>
        <span className="text-[10px] font-mono text-slate-400 shrink-0">
          {meta.cssVar}
        </span>
      </div>

      <div className="flex items-center gap-2.5 pt-0.5">
        <label className="relative w-9 h-9 rounded-lg border border-slate-300 overflow-hidden shrink-0 cursor-pointer">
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
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs uppercase text-slate-800 focus:outline-none focus:border-nu-green"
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

  const [showAdvancedColors, setShowAdvancedColors] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    return () => {
      resetPreview();
    };
  }, [resetPreview]);

  const handleSave = async () => {
    try {
      await saveTheme();
      showToast(
        "Pengaturan tampilan berhasil disimpan dan diterapkan.",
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
      <div className="pb-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-editorial text-xl sm:text-2xl font-bold text-slate-900">
            Pengaturan Tampilan Website
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            Atur warna identitas, pilihan tema, jenis huruf, dan gaya sudut antarmuka untuk
            portal publik maupun panel pengelola.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving || loading}
            onClick={() => setConfirmResetOpen(true)}
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.9} />
            Reset Standar NU
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            loading={saving}
            disabled={loading}
            onClick={handleSave}
          >
            <Save className="w-4 h-4" strokeWidth={1.9} />
            Simpan Tampilan
          </Button>
          <Link href="/" target="_blank">
            <Button type="button" variant="secondary" size="sm">
              <ExternalLink className="w-4 h-4" strokeWidth={1.9} />
              Lihat Portal Publik
            </Button>
          </Link>
        </div>
      </div>

      {loading && (
        <p className="text-xs text-slate-500">
          Memuat pengaturan tampilan dari server...
        </p>
      )}

      {isDirty && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-900">
            <Eye className="w-4 h-4 text-cta-amber shrink-0" strokeWidth={1.9} />
            <div>
              <p className="font-heading font-semibold">
                Pratinjau Aktif (Belum Disimpan)
              </p>
              <p className="text-[11px] text-amber-800">
                Perubahan sedang diterapkan sementara. Klik <strong>Simpan</strong> agar berlaku permanen untuk seluruh pengunjung.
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
              <Undo2 className="w-3.5 h-3.5" strokeWidth={1.9} />
              Batalkan
            </Button>
            <Button type="button" size="xs" variant="amber" loading={saving} onClick={handleSave}>
              <Save className="w-3.5 h-3.5" strokeWidth={1.9} />
              Simpan
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-nu-green" strokeWidth={1.9} />
                1. Preset Tema
              </CardTitle>
              <CardDescription>
                Pilih kombinasi warna dan huruf standar lembaga, lalu sesuaikan detailnya di bawah bila diperlukan.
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
                    className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                      isActive
                        ? "border-nu-green bg-emerald-50"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-heading font-semibold text-xs text-slate-900">
                          {preset.name}
                        </p>
                        <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                          {preset.description}
                        </p>
                      </div>
                      {isActive && (
                        <span className="w-5 h-5 rounded-full bg-nu-green text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" strokeWidth={2.2} />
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
                          className="w-4 h-4 rounded-full border border-slate-300"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <span className="ml-auto text-[10px] font-medium text-slate-500">
                        {preset.config.fontHeading}
                      </span>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-nu-green" strokeWidth={1.9} />
                2. Warna Utama Website
              </CardTitle>
              <CardDescription>
                Klik kotak warna untuk memilih secara visual, atau ketik kode warna hex (contoh: #006837).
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

              <div className="pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAdvancedColors((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-nu-green hover:underline cursor-pointer"
                >
                  {showAdvancedColors ? (
                    <ChevronUp className="w-4 h-4" strokeWidth={1.9} />
                  ) : (
                    <ChevronDown className="w-4 h-4" strokeWidth={1.9} />
                  )}
                  <span>
                    {showAdvancedColors
                      ? "Sembunyikan Warna Lanjutan"
                      : "Tampilkan Warna Lanjutan (5 Pengaturan)"}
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

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Type className="w-4 h-4 text-nu-green" strokeWidth={1.9} />
                3. Tipografi &amp; Gaya Sudut
              </CardTitle>
              <CardDescription>
                Atur jenis huruf untuk judul dan isi halaman serta ketegasan sudut kartu dan tombol.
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
                  hint="Dipakai pada judul bagian, header & angka statistik."
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label} - {f.note}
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
                      {f.label} - {f.note}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-700">
                  Gaya Sudut Kartu &amp; Tombol
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {RADIUS_OPTIONS.map((opt) => {
                    const active = theme.radiusScale === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => previewTheme({ radiusScale: opt.value })}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? "border-nu-green bg-emerald-50 text-slate-900"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading font-semibold text-xs">{opt.label}</span>
                          <span
                            className={`w-6 h-4 border-2 ${
                              active ? "border-nu-green bg-nu-green/15" : "border-slate-400"
                            } ${
                              opt.value === "compact"
                                ? "rounded-xs"
                                : opt.value === "rounded"
                                  ? "rounded-lg"
                                  : "rounded-sm"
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

        <div className="xl:col-span-5 xl:sticky xl:top-20 space-y-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between gap-2 text-sm">
                <span className="inline-flex items-center gap-2">
                  <Eye className="w-4 h-4 text-nu-green" strokeWidth={1.9} />
                  Pratinjau Portal Publik
                </span>
                <Badge variant={isDirty ? "amber" : "emerald"}>
                  {isDirty ? "Pratinjau" : "Aktif"}
                </Badge>
              </CardTitle>
              <CardDescription>
                Simulasi tampilan layar ponsel portal LAZISNU Jombang.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="p-3 rounded-lg public-shell-backdrop border border-slate-200">
                <div className="mx-auto max-w-[360px] rounded-xl bg-white border border-slate-200 overflow-hidden">
                  <div className="nu-header-surface text-white px-3.5 py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-heading font-semibold text-xs leading-tight">
                        NU Care-LAZISNU
                      </p>
                      <p className="text-[10px] text-emerald-100">Kabupaten Jombang</p>
                    </div>
                    <span className="text-[10px] font-semibold bg-white/15 px-2.5 py-1 rounded-md border border-white/25">
                      Masuk
                    </span>
                  </div>

                  <div className="p-3 space-y-3">
                    <div className="rounded-lg bg-nu-green-dark text-white p-3.5 space-y-2">
                      <span className="inline-block text-[10px] font-medium bg-white/15 px-2 py-0.5 rounded">
                        Program Unggulan
                      </span>
                      <h4 className="font-editorial font-bold text-sm leading-snug">
                        Berbagi Bahagia Idul Yatama 1448 H
                      </h4>
                      <span className="inline-block bg-cta-amber text-white text-[11px] font-semibold px-3 py-1 rounded-md">
                        Donasi Sekarang
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="zis-card rounded-lg p-2.5">
                        <p className="font-heading font-semibold text-[11px] text-slate-900">
                          Zakat Fitrah
                        </p>
                        <p className="text-[10px] text-nu-green font-semibold tabular-nums mt-0.5">
                          Rp 45.000 / jiwa
                        </p>
                      </div>
                      <div className="zis-card rounded-lg p-2.5">
                        <p className="font-heading font-semibold text-[11px] text-slate-900">
                          Zakat Maal
                        </p>
                        <p className="text-[10px] text-nu-green font-semibold tabular-nums mt-0.5">
                          2,5% Harta
                        </p>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-2">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-medium bg-emerald-50 border border-emerald-200 text-nu-green px-2 py-0.5 rounded">
                          Yatim &amp; Dhuafa
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-slate-500">
                          <MapPin className="w-3 h-3 text-nu-green" strokeWidth={1.9} />
                          Kab. Jombang
                        </span>
                      </div>
                      <p className="font-heading font-semibold text-xs text-slate-900 leading-snug">
                        Santunan Pendidikan 1.000 Yatim &amp; Dhuafa Jombang
                      </p>
                      <ProgressBar value={68} size="xs" />
                      <div className="flex items-center justify-between text-[11px] tabular-nums">
                        <strong className="text-nu-green">Rp 68.000.000</strong>
                        <span className="text-slate-500 text-[10px]">18 hari lagi</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleConfirmReset}
        title="Kembalikan Tampilan Standar NU?"
        description="Seluruh pengaturan warna, jenis huruf, dan gaya sudut akan dikembalikan ke standar resmi NU Care-LAZISNU Kabupaten Jombang."
        confirmLabel="Ya, Reset Standar"
        variant="primary"
        loading={saving}
      />
    </div>
  );
}
