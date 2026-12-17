"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { DonorAuthGuard } from "@/components/public/DonorAuthGuard";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError, getStoredDonorToken } from "@/lib/api";
import { updateLocalDonorPassword } from "@/lib/donorAuth";

function KeamananAkunContent() {
  const { donorAccount } = usePublicData();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  if (!donorAccount) return null;

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      showToast("Masukkan kata sandi saat ini.", "error");
      return;
    }
    if (newPassword.length < 6) {
      showToast("Kata sandi baru minimal 6 karakter.", "error");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast("Konfirmasi kata sandi baru tidak cocok.", "error");
      return;
    }

    setSavingPassword(true);
    try {
      if (getStoredDonorToken()) {
        await api.updateDonorPassword({
          current_password: currentPassword,
          password: newPassword,
          password_confirmation: confirmNewPassword,
        });
        showToast("Kata sandi akun berhasil diperbarui.", "success");
      } else {
        const result = updateLocalDonorPassword(
          donorAccount,
          currentPassword,
          newPassword
        );
        if (!result.ok) {
          showToast(result.message, "error");
          return;
        }
        showToast(result.message, "success");
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.message
          : "Gagal memperbarui kata sandi. Silakan coba lagi.",
        "error"
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-50/70 p-4 pb-28 space-y-4">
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
            Keamanan Akun
          </h1>
          <p className="text-xs text-slate-500">
            Kelola kata sandi &amp; perlindungan akun donatur
          </p>
        </div>
      </div>

      {/* Info Keamanan Akun */}
      <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/80 p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-nu-green text-white flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="font-heading font-bold text-xs sm:text-sm text-slate-900">
            Akun Terlindungi ({donorAccount.email || donorAccount.phone})
          </p>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Gunakan kata sandi yang unik minimal 6 karakter dan jangan bagikan kata
            sandi akun donatur Anda kepada siapa pun.
          </p>
        </div>
      </div>

      {/* Form Ubah Kata Sandi */}
      <form
        onSubmit={(e) => void handlePasswordSave(e)}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <KeyRound className="w-4 h-4 text-nu-green shrink-0" />
          <div>
            <h2 className="font-heading font-bold text-sm text-slate-900">
              Ubah Kata Sandi
            </h2>
            <p className="text-[11px] text-slate-500">
              Masukkan kata sandi lama dan buat kata sandi baru Anda
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Kata Sandi Saat Ini <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showCurrentPw ? "text" : "password"}
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan kata sandi saat ini..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPw((p) => !p)}
              aria-label={
                showCurrentPw
                  ? "Sembunyikan kata sandi saat ini"
                  : "Tampilkan kata sandi saat ini"
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showCurrentPw ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Kata Sandi Baru <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showNewPw ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowNewPw((p) => !p)}
              aria-label={
                showNewPw
                  ? "Sembunyikan kata sandi baru"
                  : "Tampilkan kata sandi baru"
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showNewPw ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Konfirmasi Kata Sandi Baru <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showConfirmPw ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={6}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPw((p) => !p)}
              aria-label={
                showConfirmPw
                  ? "Sembunyikan konfirmasi kata sandi baru"
                  : "Tampilkan konfirmasi kata sandi baru"
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showConfirmPw ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={savingPassword}
          className="w-full py-3.5 rounded-xl bg-nu-green hover:bg-nu-green-dark disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-emerald-900/15 inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99]"
        >
          {savingPassword ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <KeyRound className="w-4 h-4" />
          )}
          <span>{savingPassword ? "Memperbarui..." : "Perbarui Kata Sandi"}</span>
        </button>
      </form>
    </div>
  );
}

export default function AkunKeamananPage() {
  return (
    <DonorAuthGuard>
      <KeamananAkunContent />
    </DonorAuthGuard>
  );
}
