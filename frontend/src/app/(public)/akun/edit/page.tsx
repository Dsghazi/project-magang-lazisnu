"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  HeartHandshake,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
  User,
} from "lucide-react";
import { DonorAuthGuard } from "@/components/public/DonorAuthGuard";
import { DonorAvatar } from "@/components/public/DonorAvatar";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError, getStoredDonorToken } from "@/lib/api";
import { formatNominalInput, parseNominalInput } from "@/lib/format";
import type { DonorProfile, DonorSalutation } from "@/types";

const SALUTATIONS: DonorSalutation[] = ["Bapak", "Ibu", "Saudara", "Saudari"];
const MONTHLY_PRESETS = [25000, 50000, 100000, 250000];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

function EditProfilForm({ donorAccount }: { donorAccount: DonorProfile }) {
  const { setDonorSession, updateDonorProfile, refreshDonorProfile } =
    usePublicData();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deletingAvatar, setDeletingAvatar] = useState(false);

  const [salutation, setSalutation] = useState<DonorSalutation>(
    donorAccount.salutation || "Bapak"
  );
  const [name, setName] = useState(donorAccount.name || "");
  const [email, setEmail] = useState(
    donorAccount.email &&
      !donorAccount.email.endsWith("@donatur.lazisnujombang.local")
      ? donorAccount.email
      : ""
  );
  const [phone, setPhone] = useState(donorAccount.phone || "");
  const [address, setAddress] = useState(donorAccount.address || "");
  const [commitmentEnabled, setCommitmentEnabled] = useState(
    Boolean(donorAccount.monthly_donation_amount && donorAccount.monthly_donation_amount > 0)
  );
  const [monthlyInput, setMonthlyInput] = useState(
    donorAccount.monthly_donation_amount && donorAccount.monthly_donation_amount > 0
      ? formatNominalInput(String(donorAccount.monthly_donation_amount))
      : ""
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const parsedMonthly =
    commitmentEnabled && monthlyInput ? parseNominalInput(monthlyInput) : 0;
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
            salutation,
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
            salutation,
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

  const handlePresetClick = (preset: number) => {
    setCommitmentEnabled(true);
    if (parsedMonthly === preset) {
      setMonthlyInput("");
    } else {
      setMonthlyInput(formatNominalInput(String(preset)));
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      showToast("Nama lengkap tidak boleh kosong.", "error");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      showToast("Mohon isi alamat email yang valid.", "error");
      return;
    }
    if (!trimmedPhone || trimmedPhone.replace(/\D/g, "").length < 9) {
      showToast("Mohon isi Nomor WhatsApp yang valid.", "error");
      return;
    }

    const monthlyAmount =
      commitmentEnabled && parsedMonthly > 0 ? parsedMonthly : null;

    setSavingProfile(true);
    try {
      if (getStoredDonorToken()) {
        const res = await api.updateDonorProfile({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          address: address.trim() || null,
          monthly_donation_amount: monthlyAmount,
        });
        if (res.success && res.data?.donor) {
          setDonorSession(
            {
              ...donorAccount,
              ...res.data.donor,
              salutation,
            },
            "silent"
          );
          void refreshDonorProfile();
        }
      } else {
        updateDonorProfile({
          salutation,
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          address: address.trim() || null,
          monthly_donation_amount: monthlyAmount,
        });
      }
      showToast("Profil & komitmen donasi berhasil disimpan!", "success");
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.message
          : "Gagal menyimpan perubahan profil. Silakan coba lagi.",
        "error"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-50/70 p-4 pb-32 space-y-4">
      <div className="flex items-center gap-2.5">
        <Link
          href="/akun"
          className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition shrink-0"
          aria-label="Kembali ke Pengaturan Profil"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight">
            Edit Profil &amp; Komitmen
          </h1>
          <p className="text-xs text-slate-500">
            Perbarui foto, data diri, dan komitmen bulanan
          </p>
        </div>
      </div>

      {/* Kartu Foto Profil */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 flex items-center gap-4">
        <div className="relative shrink-0">
          <DonorAvatar
            name={name || donorAccount.name}
            src={activeAvatarSrc}
            sizeClass="w-16 h-16"
            textClass="text-xl"
            fallbackClass="bg-emerald-100 text-nu-green"
            className="border-2 border-emerald-200"
          />
          {uploadingAvatar && (
            <div className="absolute inset-0 rounded-full bg-slate-950/50 flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-white animate-spin" />
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleSelectPhoto(e)}
            className="hidden"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <p className="font-heading font-bold text-sm text-slate-900">
              Foto Profil Donatur
            </p>
            <p className="text-[11px] text-slate-500">
              Format JPG, PNG, atau WEBP (maks. 2 MB)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploadingAvatar || deletingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-nu-green text-xs font-bold cursor-pointer transition disabled:opacity-60"
            >
              {uploadingAvatar ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
              <span>{hasPhoto ? "Ganti Foto" : "Unggah Foto"}</span>
            </button>
            {hasPhoto && (
              <button
                type="button"
                disabled={uploadingAvatar || deletingAvatar}
                onClick={() => void handleDeletePhoto()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-bold cursor-pointer transition disabled:opacity-60"
              >
                {deletingAvatar ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Hapus</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Form Data Diri & Komitmen Bulanan */}
      <form
        onSubmit={(e) => void handleProfileSave(e)}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-heading font-bold text-sm text-slate-900">
              Informasi Data Diri
            </h2>
            <p className="text-[11px] text-slate-500">
              Digunakan untuk otomatis mengisi formulir ZIS &amp; BSZ
            </p>
          </div>
          <CheckCircle2 className="w-4 h-4 text-nu-green shrink-0" />
        </div>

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
                      ? "bg-nu-green text-white border-nu-green shadow-xs"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Nama Lengkap <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Lengkap Anda"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Alamat Email <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Nomor WhatsApp <span className="text-rose-500">*</span>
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Alamat Rumah <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Jl. / Dusun / Desa / Kecamatan, Kab. Jombang"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-emerald-600/15 transition resize-none"
            />
          </div>
        </div>

        {/* Pengaturan Komitmen Bulanan */}
        <div className="rounded-2xl bg-emerald-50/60 border border-emerald-100 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <HeartHandshake className="w-4 h-4 text-nu-green shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Komitmen Donasi Bulanan
                </p>
                <p className="text-[11px] text-slate-500">
                  Target pengingat sedekah rutin tiap bulan
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={commitmentEnabled}
              onClick={() => {
                const next = !commitmentEnabled;
                setCommitmentEnabled(next);
                if (!next) {
                  setMonthlyInput("");
                } else if (!monthlyInput) {
                  setMonthlyInput(formatNominalInput("50000"));
                }
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                commitmentEnabled ? "bg-nu-green" : "bg-slate-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                  commitmentEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {commitmentEnabled && (
            <div className="space-y-2.5 pt-1">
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
                          ? "bg-nu-green text-white border-nu-green shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-nu-green"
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
                  placeholder="Nominal komitmen bulanan"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-emerald-600/15 transition"
                />
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="w-full py-3.5 rounded-xl bg-nu-green hover:bg-nu-green-dark disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-emerald-900/15 inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99]"
        >
          {savingProfile ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{savingProfile ? "Menyimpan..." : "Simpan Perubahan Profil"}</span>
        </button>
      </form>
    </div>
  );
}

function EditProfilContent() {
  const { donorAccount } = usePublicData();
  if (!donorAccount) return null;

  const formKey = [
    donorAccount.id ?? "local",
    donorAccount.name,
    donorAccount.email ?? "",
    donorAccount.phone,
    donorAccount.address ?? "",
    donorAccount.monthly_donation_amount ?? "",
  ].join("|");

  return <EditProfilForm key={formKey} donorAccount={donorAccount} />;
}

export default function AkunEditPage() {
  return (
    <DonorAuthGuard>
      <EditProfilContent />
    </DonorAuthGuard>
  );
}
