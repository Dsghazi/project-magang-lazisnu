"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  KeyRound,
  LogIn,
  LogOut,
  Receipt,
  Save,
  User,
  UserPlus,
} from "@/components/icons";
import { Button, Input, Textarea } from "@/components/ui";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError, getStoredDonorToken } from "@/lib/api";
import {
  formatNominalInput,
  formatRupiah,
  parseNominalInput,
} from "@/lib/format";
import type { DonorAccountStats, DonorProfile } from "@/types";

export default function DonaturProfilPage() {
  const {
    donorAccount,
    donorStats,
    myDonations,
    setDonorSession,
    refreshDonorProfile,
    logoutDonor,
  } = usePublicData();

  if (!donorAccount) {
    return (
      <div className="flex-1 p-4 space-y-4">
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-nu-green flex items-center justify-center mx-auto">
            <User className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-heading font-bold text-base text-slate-900">
              Profil Akun Donatur
            </h2>
            <p className="text-xs text-slate-500">
              Silakan masuk atau daftar terlebih dahulu untuk melihat dan mengelola profil donatur Anda.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-1">
            <Link href="/masuk?redirect=%2Fdonatur%2Fprofil">
              <Button size="sm">
                <LogIn className="w-4 h-4" />
                Masuk
              </Button>
            </Link>
            <Link href="/daftar?redirect=%2Fdonatur%2Fprofil">
              <Button size="sm" variant="outline">
                <UserPlus className="w-4 h-4" />
                Daftar Akun
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formKey = [
    donorAccount.id ?? "local",
    donorAccount.name,
    donorAccount.email ?? "",
    donorAccount.phone,
    donorAccount.address ?? "",
    donorAccount.monthly_donation_amount ?? "",
  ].join("|");

  return (
    <DonaturProfilInner
      key={formKey}
      donorAccount={donorAccount}
      donorStats={donorStats}
      localDonationsTotal={myDonations.reduce((acc, item) => acc + item.amount, 0)}
      localDonationsCount={myDonations.length}
      setDonorSession={setDonorSession}
      refreshDonorProfile={refreshDonorProfile}
      logoutDonor={logoutDonor}
    />
  );
}

function DonaturProfilInner({
  donorAccount,
  donorStats,
  localDonationsTotal,
  localDonationsCount,
  setDonorSession,
  refreshDonorProfile,
  logoutDonor,
}: {
  donorAccount: DonorProfile;
  donorStats: DonorAccountStats | null;
  localDonationsTotal: number;
  localDonationsCount: number;
  setDonorSession: (donor: DonorProfile, token?: string | null) => void;
  refreshDonorProfile: () => Promise<void>;
  logoutDonor: () => void;
}) {
  const { showToast } = useToast();

  const [name, setName] = useState(() => donorAccount.name || "");
  const [email, setEmail] = useState(() =>
    donorAccount.email && !donorAccount.email.endsWith("@donatur.lazisnujombang.local")
      ? donorAccount.email
      : ""
  );
  const [phone, setPhone] = useState(() => donorAccount.phone || "");
  const [address, setAddress] = useState(() => donorAccount.address || "");
  const [monthlyInput, setMonthlyInput] = useState(() =>
    donorAccount.monthly_donation_amount
      ? formatNominalInput(donorAccount.monthly_donation_amount)
      : ""
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast("Nama lengkap wajib diisi.", "error");
      return;
    }
    if (!phone.trim()) {
      showToast("Nomor HP / WhatsApp wajib diisi.", "error");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showToast("Mohon isi alamat email yang valid.", "error");
      return;
    }

    const monthlyAmount = monthlyInput ? parseNominalInput(monthlyInput) : null;
    setSavingProfile(true);

    try {
      if (getStoredDonorToken()) {
        const res = await api.updateDonorProfile({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim() || null,
          monthly_donation_amount: monthlyAmount,
        });
        setDonorSession(res.data.donor, "silent");
        void refreshDonorProfile();
      } else {
        setDonorSession(
          {
            ...donorAccount,
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: address.trim() || null,
            monthly_donation_amount: monthlyAmount,
          },
          "silent"
        );
      }
      showToast("Profil donatur berhasil diperbarui.", "success");
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, "error");
      } else {
        setDonorSession({
          ...donorAccount,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim() || null,
          monthly_donation_amount: monthlyAmount,
        });
        showToast("Perubahan profil disimpan secara lokal.", "info");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      showToast("Masukkan kata sandi saat ini.", "error");
      return;
    }
    if (newPassword.length < 6) {
      showToast("Kata sandi baru minimal 6 karakter.", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("Konfirmasi kata sandi baru tidak cocok.", "error");
      return;
    }

    if (!getStoredDonorToken()) {
      showToast("Silakan masuk ulang dengan email & password untuk mengubah kata sandi.", "error");
      return;
    }

    setSavingPassword(true);
    try {
      await api.updateDonorPassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      showToast("Kata sandi berhasil diperbarui.", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : "Gagal memperbarui kata sandi.",
        "error"
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const totalVerifiedAmount = donorStats?.total_verified_amount ?? localDonationsTotal;
  const totalTransactions = donorStats?.total_transactions ?? localDonationsCount;

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/donasi-saya"
            className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0"
            aria-label="Kembali ke Donasi Saya"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="font-heading font-bold text-base text-slate-900 truncate">
              Profil Saya
            </h1>
            <p className="text-xs text-slate-500">Akun Donatur LAZISNU Jombang</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logoutDonor}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-xl cursor-pointer shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar
        </button>
      </div>

      <div className="bg-nu-green text-white rounded-xl p-4 border border-nu-green-dark space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center font-heading font-bold text-lg shrink-0">
            {donorAccount.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-heading font-bold text-base truncate">
              {donorAccount.name}
            </p>
            <p className="text-xs text-emerald-100 truncate">
              {donorAccount.email || donorAccount.phone}
            </p>
            {donorAccount.npwz ? (
              <Link
                href="/npwz"
                className="inline-flex items-center gap-1 text-xs font-mono font-bold text-amber-200 hover:text-white mt-0.5"
              >
                <BadgeCheck className="w-3.5 h-3.5" /> {donorAccount.npwz}
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Donatur Terdaftar
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/15 text-xs">
          <div className="bg-white/10 rounded-xl p-2.5">
            <p className="text-[10px] text-emerald-100">Total Donasi Terverifikasi</p>
            <p className="font-heading font-bold tabular-nums text-sm mt-0.5">
              {formatRupiah(totalVerifiedAmount)}
            </p>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5">
            <p className="text-[10px] text-emerald-100">Jumlah Transaksi</p>
            <p className="font-heading font-bold tabular-nums text-sm mt-0.5">
              {totalTransactions} kali
            </p>
          </div>
        </div>

        <Link
          href="/donasi-saya"
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-200 hover:text-white transition"
        >
          <Receipt className="w-3.5 h-3.5" />
          Lihat Riwayat Donasi &amp; Bukti Setor Zakat
        </Link>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-xl p-4 border border-slate-200 space-y-3.5"
      >
        <div>
          <h3 className="font-heading font-bold text-sm text-slate-900">
            Edit Profil Donatur
          </h3>
          <p className="text-[11px] text-slate-500">
            Data ini akan otomatis terisi saat Anda menunaikan ZIS atau berdonasi.
          </p>
        </div>

        <Input
          label="Nama Lengkap"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama lengkap sesuai identitas"
          required
        />

        <Input
          label="Alamat Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
          required
        />

        <Input
          label="Nomor HP / WhatsApp"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="08xxxxxxxxxx"
          required
        />

        <Textarea
          label="Alamat Domisili"
          rows={2}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Alamat lengkap (opsional)"
        />

        <Input
          label="Komitmen Donasi Rutin / Bulan (Rp)"
          value={monthlyInput}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "");
            setMonthlyInput(digits ? formatNominalInput(Number(digits)) : "");
          }}
          placeholder="Contoh: 100.000 (opsional)"
          hint="Kosongkan jika tidak menargetkan nominal rutin bulanan"
        />

        <Button type="submit" loading={savingProfile} fullWidth>
          <Save className="w-4 h-4" />
          Simpan Perubahan Profil
        </Button>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-xl p-4 border border-slate-200 space-y-3.5"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-nu-green" />
          <div>
            <h3 className="font-heading font-bold text-sm text-slate-900">
              Ubah Kata Sandi
            </h3>
            <p className="text-[11px] text-slate-500">
              Minimal 6 karakter untuk keamanan akun Anda.
            </p>
          </div>
        </div>

        <Input
          label="Kata Sandi Saat Ini"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <Input
          label="Kata Sandi Baru"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Minimal 6 karakter"
          required
        />

        <Input
          label="Konfirmasi Kata Sandi Baru"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Ulangi kata sandi baru"
          required
        />

        <Button type="submit" variant="outline" loading={savingPassword} fullWidth>
          <KeyRound className="w-4 h-4" />
          Perbarui Kata Sandi
        </Button>
      </form>
    </div>
  );
}
