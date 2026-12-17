"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
<<<<<<< Updated upstream
  CheckCircle2,
=======
  BadgeCheck,
  Camera,
>>>>>>> Stashed changes
  ChevronRight,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Phone,
  Receipt,
  ShieldCheck,
  Trash2,
  UserCog,
} from "lucide-react";
import { DonorAuthGuard } from "@/components/public/DonorAuthGuard";
import { DonorAvatar } from "@/components/public/DonorAvatar";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError, getStoredDonorToken } from "@/lib/api";
import { isDonationActiveForTotals } from "@/lib/donationStatus";
import { formatRupiah } from "@/lib/format";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const ID_MONTHS: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  mei: 4,
  may: 4,
  jun: 5,
  jul: 6,
  agu: 7,
  agt: 7,
  aug: 7,
  sep: 8,
  okt: 9,
  oct: 9,
  nov: 10,
  des: 11,
  dec: 11,
};

function isInCurrentMonth(dateText: string, now: Date): boolean {
  const trimmed = dateText.trim();
  if (!trimmed) return false;

  const isoAttempt = new Date(trimmed);
  if (!Number.isNaN(isoAttempt.getTime()) && /\d{4}-\d{2}/.test(trimmed)) {
    return (
      isoAttempt.getFullYear() === now.getFullYear() &&
      isoAttempt.getMonth() === now.getMonth()
    );
  }

  const parts = trimmed.toLowerCase().split(/\s+/);
  if (parts.length >= 3) {
    const monthKey = parts[1].slice(0, 3);
    const yearNum = Number(parts[2]);
    if (monthKey in ID_MONTHS && Number.isFinite(yearNum)) {
      return (
        yearNum === now.getFullYear() && ID_MONTHS[monthKey] === now.getMonth()
      );
    }
  }
  return false;
}

function AkunContent() {
  const { donorAccount, myDonations, setDonorSession, logoutDonor } =
    usePublicData();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deletingAvatar, setDeletingAvatar] = useState(false);

  const { currentMonthTotal, currentMonthLabel } = useMemo(() => {
    const now = new Date();
    const total = myDonations
      .filter((d) => isDonationActiveForTotals(d) && isInCurrentMonth(d.date, now))
      .reduce((acc, d) => acc + d.amount, 0);
    const label = now.toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
    return { currentMonthTotal: total, currentMonthLabel: label };
  }, [myDonations]);

  if (!donorAccount) return null;

  const savedCommitment = donorAccount.monthly_donation_amount || 0;
  const commitmentPct =
    savedCommitment > 0
      ? Math.min(100, Math.round((currentMonthTotal / savedCommitment) * 100))
      : 0;
  const activeAvatarSrc = previewUrl || donorAccount.avatar_url || null;
  const hasPhoto = Boolean(donorAccount.avatar_url);

  const handleSelectPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      showToast("Format foto harus JPG, JPEG, PNG, atau WEBP.", "error");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      showToast("Ukuran foto profil maksimal 2 MB.", "error");
      return;
    }
    if (!getStoredDonorToken()) {
      showToast("Sesi akun tidak ditemukan. Silakan masuk ulang.", "error");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setUploadingAvatar(true);

    try {
      const res = await api.uploadDonorAvatar(file);
      if (res.success && res.data?.donor) {
        setDonorSession(
          {
            ...donorAccount,
            ...res.data.donor,
            salutation: donorAccount.salutation ?? null,
          },
          "silent"
        );
        showToast("Foto profil berhasil diperbarui.", "success");
      }
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.message
          : "Gagal mengunggah foto profil. Silakan coba lagi.",
        "error"
      );
    } finally {
      setUploadingAvatar(false);
      setPreviewUrl(null);
      URL.revokeObjectURL(localPreview);
    }
  };

  const handleDeletePhoto = async () => {
    if (!hasPhoto || deletingAvatar || uploadingAvatar) return;
    if (!getStoredDonorToken()) {
      showToast("Sesi akun tidak ditemukan. Silakan masuk ulang.", "error");
      return;
    }

    setDeletingAvatar(true);
    try {
      const res = await api.deleteDonorAvatar();
      if (res.success && res.data?.donor) {
        setDonorSession(
          {
            ...donorAccount,
            ...res.data.donor,
            avatar_url: null,
            salutation: donorAccount.salutation ?? null,
          },
          "silent"
        );
        showToast("Foto profil berhasil dihapus.", "success");
      }
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : "Gagal menghapus foto profil.",
        "error"
      );
    } finally {
      setDeletingAvatar(false);
    }
  };

  return (
<<<<<<< Updated upstream
    <div className="flex-1 bg-slate-50/70 p-4 pb-32 space-y-4">
      {/* Header Navigation */}
=======
    <div className="flex-1 bg-slate-50/70 p-4 pb-28 space-y-4">
>>>>>>> Stashed changes
      <div className="flex items-center gap-2.5">
        <Link
          href="/"
          className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition shrink-0"
          aria-label="Kembali ke beranda"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
<<<<<<< Updated upstream
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            Pengaturan Akun • LAZISNU Jombang
          </span>
          <h2 className="font-heading font-extrabold text-lg text-slate-900 leading-tight">
            Profil &amp; Komitmen Saya
          </h2>
        </div>
      </div>

      {/* 1. Kartu Identitas Donatur & Progres Komitmen Bulan Berjalan */}
      <div className="living-emerald-surface text-white rounded-3xl p-4 sm:p-5 shadow-md ring-1 ring-white/15 space-y-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 font-heading font-extrabold text-lg flex items-center justify-center shrink-0 shadow-inner">
            {avatarInitial}
=======
          <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight">
            Pengaturan Profil
          </h1>
          <p className="text-xs text-slate-500">
            Akun Donatur NU Care-LAZISNU Jombang
          </p>
        </div>
      </div>

      {/* Header Foto Profil & Identitas */}
      <div className="living-emerald-surface text-white rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative shrink-0">
            <DonorAvatar
              name={donorAccount.name}
              src={activeAvatarSrc}
              sizeClass="w-[72px] h-[72px]"
              textClass="text-2xl"
              fallbackClass="bg-white/20 text-white"
              className="border-2 border-white/40 shadow-md"
            />
            {uploadingAvatar && (
              <div className="absolute inset-0 rounded-full bg-slate-950/55 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
            )}
            <button
              type="button"
              disabled={uploadingAvatar || deletingAvatar}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Ubah foto profil"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-900 border-2 border-nu-green flex items-center justify-center shadow-sm cursor-pointer transition disabled:opacity-60"
            >
              <Camera className="w-3.5 h-3.5" strokeWidth={2.4} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleSelectPhoto(e)}
              className="hidden"
            />
>>>>>>> Stashed changes
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="font-heading font-extrabold text-sm sm:text-base truncate">
                {donorAccount.salutation
                  ? `${donorAccount.salutation} ${donorAccount.name}`
                  : donorAccount.name}
              </h2>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-400/20 text-amber-200 border border-amber-300/35 px-2 py-0.5 rounded-full shrink-0">
                <ShieldCheck className="w-3 h-3" />
                Donatur Aktif
              </span>
            </div>

            <div className="space-y-0.5 text-[11px] text-emerald-100">
              {donorAccount.email && (
                <p className="flex items-center gap-1.5 truncate">
                  <Mail className="w-3 h-3 shrink-0 opacity-80" />
                  <span className="truncate">{donorAccount.email}</span>
                </p>
              )}
              <p className="flex items-center gap-1.5 truncate">
                <Phone className="w-3 h-3 shrink-0 opacity-80" />
                <span className="truncate">{donorAccount.phone}</span>
              </p>
<<<<<<< Updated upstream
=======
              {donorAccount.npwz && (
                <Link
                  href="/npwz"
                  className="inline-flex items-center gap-1.5 pt-0.5 text-xs font-mono font-bold text-amber-200 hover:text-white underline-offset-2 hover:underline"
                >
                  <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{donorAccount.npwz}</span>
                </Link>
              )}
>>>>>>> Stashed changes
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              <button
                type="button"
                disabled={uploadingAvatar || deletingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/15 hover:bg-white/25 border border-white/25 text-white px-2.5 py-1 rounded-lg cursor-pointer transition disabled:opacity-60"
              >
                {uploadingAvatar ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Camera className="w-3 h-3" />
                )}
                <span>{hasPhoto ? "Ganti Foto" : "Ubah Foto"}</span>
              </button>
              {hasPhoto && (
                <button
                  type="button"
                  disabled={uploadingAvatar || deletingAvatar}
                  onClick={() => void handleDeletePhoto()}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/30 text-rose-100 px-2.5 py-1 rounded-lg cursor-pointer transition disabled:opacity-60"
                >
                  {deletingAvatar ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Trash2 className="w-3 h-3" />
                  )}
                  <span>Hapus</span>
                </button>
              )}
            </div>
          </div>
        </div>

<<<<<<< Updated upstream
        {/* Progres Komitmen Bulan Berjalan */}
=======
        {/* Ringkasan Progres Komitmen Bulanan */}
>>>>>>> Stashed changes
        <div className="rounded-2xl bg-white/12 border border-white/15 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold text-emerald-100">
              Komitmen Bulan {currentMonthLabel}
            </span>
            {savedCommitment > 0 ? (
              <span className="font-extrabold text-amber-300">
                {commitmentPct}%
              </span>
            ) : (
              <span className="text-[10px] bg-white/15 px-2 py-0.5 rounded-full text-emerald-100">
                Belum diatur
              </span>
            )}
          </div>

          <div className="w-full h-2 rounded-full bg-black/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all duration-700"
              style={{ width: `${savedCommitment > 0 ? commitmentPct : 0}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
            <span className="text-emerald-100">
              Terkumpul bulan ini:{" "}
              <strong className="text-white">
                {formatRupiah(currentMonthTotal)}
              </strong>
            </span>
            {savedCommitment > 0 && (
              <span className="text-emerald-200">
                Target:{" "}
                <strong className="text-white">
                  {formatRupiah(savedCommitment)}
                </strong>
              </span>
            )}
          </div>
        </div>
      </div>

<<<<<<< Updated upstream
      {/* 2. Form Edit Profil & Komitmen Bulanan */}
      <form
        onSubmit={handleProfileSave}
        className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-heading font-bold text-sm text-slate-900">
              Edit Profil &amp; Komitmen Bulanan
            </h3>
            <p className="text-[11px] text-slate-500">
              Perubahan langsung tersimpan ke akun donatur Anda
            </p>
          </div>
          <CheckCircle2 className="w-4 h-4 text-[#006837] shrink-0" />
        </div>

        {/* Sapaan */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Sapaan
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {SALUTATIONS.map((item) => {
              const active = salutation === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSalutation(item)}
                  className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                    active
                      ? "bg-[#006837] text-white border-[#006837] shadow-xs"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Nama Lengkap */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Nama Lengkap
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Lengkap Anda"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
        </div>

        {/* Nomor WhatsApp */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Nomor WhatsApp
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="tel"
              inputMode="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
        </div>

        {/* Alamat Rumah */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Alamat Rumah
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Jl. / Dusun / Desa / Kecamatan, Kab. Jombang"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition resize-none"
            />
          </div>
        </div>

        {/* Komitmen Donasi Bulanan */}
        <div className="rounded-2xl bg-emerald-50/60 border border-emerald-100 p-3.5 space-y-2.5">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-[#006837] shrink-0" />
            <label className="block text-xs font-bold text-slate-800">
              Komitmen Donasi Bulanan
            </label>
          </div>

          <div className="grid grid-cols-2 min-[380px]:grid-cols-4 gap-1.5">
            {MONTHLY_PRESETS.map((preset) => {
              const active = parsedMonthly === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                    active
                      ? "bg-[#006837] text-white border-[#006837] shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-[#006837]"
                  }`}
                >
                  Rp {preset.toLocaleString("id-ID")}
                </button>
              );
            })}
          </div>

          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 pointer-events-none">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={monthlyInput}
              onChange={(e) => setMonthlyInput(formatNominalInput(e.target.value))}
              placeholder="Nominal komitmen bulanan (opsional)"
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="w-full py-3.5 rounded-xl bg-[#006837] hover:bg-[#0A4D2E] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-emerald-900/15 inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99]"
        >
          <Save className="w-4 h-4" />
          <span>{savingProfile ? "Menyimpan..." : "Simpan Perubahan Profil"}</span>
        </button>
      </form>

      {/* 3. Keamanan (Ganti Kata Sandi) */}
      <form
        onSubmit={handlePasswordSave}
        className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <KeyRound className="w-4 h-4 text-[#006837] shrink-0" />
          <div>
            <h3 className="font-heading font-bold text-sm text-slate-900">
              Keamanan Akun
            </h3>
            <p className="text-[11px] text-slate-500">
              Perbarui kata sandi akun donatur Anda
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Kata Sandi Saat Ini
          </label>
          <div className="relative">
            <input
              type={showCurrentPw ? "text" : "password"}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan kata sandi saat ini..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-3.5 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPw((p) => !p)}
              aria-label="Toggle kata sandi saat ini"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Kata Sandi Baru
          </label>
          <div className="relative">
            <input
              type={showNewPw ? "text" : "password"}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-3.5 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowNewPw((p) => !p)}
              aria-label="Toggle kata sandi baru"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Konfirmasi Kata Sandi Baru
          </label>
          <div className="relative">
            <input
              type={showConfirmPw ? "text" : "password"}
              autoComplete="new-password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-3.5 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPw((p) => !p)}
              aria-label="Toggle konfirmasi kata sandi baru"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={savingPassword}
          className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition"
        >
          <KeyRound className="w-4 h-4" />
          <span>{savingPassword ? "Memperbarui..." : "Perbarui Kata Sandi"}</span>
        </button>
      </form>

      {/* 4. Aksi Cepat */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-3 space-y-2">
        <Link
          href="/donasi-saya"
          className="w-full px-3.5 py-3 rounded-2xl bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-100 flex items-center gap-3 transition"
        >
          <div className="w-9 h-9 rounded-xl bg-[#006837] text-white flex items-center justify-center shrink-0">
            <Receipt className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-heading font-bold text-xs text-slate-900">
              Riwayat Donasi &amp; BSZ
            </p>
            <p className="text-[11px] text-slate-500">
              Lihat seluruh transaksi &amp; unduh Bukti Setor Zakat
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#006837] shrink-0" />
        </Link>

        <button
          type="button"
          onClick={logoutDonor}
          className="w-full px-3.5 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100/80 border border-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Akun</span>
        </button>
=======
      {/* Daftar Menu Pengaturan Akun */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Pengaturan Akun
        </p>
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
          <Link
            href="/akun/edit"
            className="w-full px-4 py-3.5 hover:bg-slate-50/80 flex items-center gap-3.5 transition"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-nu-green flex items-center justify-center shrink-0">
              <UserCog className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-heading font-bold text-sm text-slate-900">
                Edit Profil &amp; Komitmen Bulanan
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Foto profil, data diri, alamat &amp; target sedekah bulanan
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <Link
            href="/akun/keamanan"
            className="w-full px-4 py-3.5 hover:bg-slate-50/80 flex items-center gap-3.5 transition"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-heading font-bold text-sm text-slate-900">
                Keamanan Akun
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Ubah kata sandi &amp; informasi keamanan akun donatur
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>
        </div>
>>>>>>> Stashed changes
      </div>

      {/* Menu Layanan & Riwayat */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Layanan Donatur
        </p>
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
          <Link
            href="/npwz"
            className="w-full px-4 py-3.5 hover:bg-amber-50/40 flex items-center gap-3.5 transition"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 text-cta-amber-hover flex items-center justify-center shrink-0">
              <BadgeCheck className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-heading font-bold text-sm text-slate-900">
                Kartu NPWZ Digital Saya
              </p>
              <p className="text-xs text-slate-500 truncate mt-0.5">
                {donorAccount.npwz || "Lihat & cetak Nomor Pokok Wajib Zakat resmi"}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <Link
            href="/donasi-saya"
            className="w-full px-4 py-3.5 hover:bg-emerald-50/40 flex items-center gap-3.5 transition"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-nu-green flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-heading font-bold text-sm text-slate-900">
                Riwayat Donasi &amp; BSZ
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Pantau seluruh transaksi &amp; unduh Bukti Setor Zakat
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>
        </div>
      </div>

      {/* Tombol Keluar Akun */}
      <button
        type="button"
        onClick={logoutDonor}
        className="w-full px-4 py-3.5 rounded-2xl bg-white hover:bg-rose-50 border border-rose-200/80 text-rose-600 font-bold text-sm flex items-center justify-center gap-2 shadow-xs cursor-pointer transition"
      >
        <LogOut className="w-4 h-4" />
        <span>Keluar Akun</span>
      </button>
    </div>
  );
}

export default function AkunPage() {
  return (
    <DonorAuthGuard>
      <AkunContent />
    </DonorAuthGuard>
  );
}
