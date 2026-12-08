"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  HeartHandshake,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";
import { resolveSafeRedirect, saveLocalDonor } from "@/lib/donorAuth";
import { formatNominalInput, parseNominalInput } from "@/lib/format";
import type { DonorSalutation } from "@/types";

const SALUTATIONS: DonorSalutation[] = ["Bapak", "Ibu", "Saudara", "Saudari"];
const MONTHLY_PRESETS = [25000, 50000, 100000, 250000];

function DaftarContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const safeRedirect = resolveSafeRedirect(rawRedirect);

  const { donorAccount, donorAuthReady, setDonorSession } = usePublicData();
  const { showToast } = useToast();

  const [salutation, setSalutation] = useState<DonorSalutation>("Bapak");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [address, setAddress] = useState("");
  const [monthlyInput, setMonthlyInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (donorAuthReady && donorAccount) {
      router.replace(safeRedirect);
    }
  }, [donorAuthReady, donorAccount, router, safeRedirect]);

  const parsedMonthly = monthlyInput ? parseNominalInput(monthlyInput) : 0;

  const handlePresetClick = (preset: number) => {
    if (parsedMonthly === preset) {
      setMonthlyInput("");
    } else {
      setMonthlyInput(formatNominalInput(String(preset)));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setErrorMsg("Mohon isi Nama Lengkap Anda.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg("Mohon isi Alamat Email yang valid.");
      return;
    }
    if (!trimmedPhone || trimmedPhone.replace(/\D/g, "").length < 9) {
      setErrorMsg("Mohon isi Nomor HP / WhatsApp yang aktif.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Kata sandi minimal terdiri dari 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok dengan kata sandi.");
      return;
    }

    const monthlyAmount = parsedMonthly > 0 ? parsedMonthly : null;
    setSubmitting(true);

    try {
      const res = await api.registerDonor({
        name: trimmedName,
        phone: trimmedPhone,
        address: address.trim() || undefined,
        monthly_donation_amount: monthlyAmount,
        create_account: true,
        email: trimmedEmail,
        password,
      });

      const donorProfile = {
        ...res.data.donor,
        salutation,
      };
      saveLocalDonor({
        ...donorProfile,
        password,
      });
      setDonorSession(donorProfile);
      showToast("Alhamdulillah, akun donatur berhasil dibuat!", "success");
      router.replace(safeRedirect);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        setErrorMsg(err.message);
        showToast(err.message, "error");
      } else {
        const localDonor = {
          salutation,
          name: trimmedName,
          phone: trimmedPhone,
          address: address.trim() || null,
          monthly_donation_amount: monthlyAmount,
          email: trimmedEmail,
          password,
        };
        saveLocalDonor(localDonor);
        setDonorSession({
          salutation: localDonor.salutation,
          name: localDonor.name,
          phone: localDonor.phone,
          address: localDonor.address,
          monthly_donation_amount: localDonor.monthly_donation_amount,
          email: localDonor.email,
        });
        showToast("Alhamdulillah, akun donatur berhasil dibuat!", "success");
        router.replace(safeRedirect);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const loginHref = rawRedirect
    ? `/donatur/login?redirect=${encodeURIComponent(safeRedirect)}`
    : "/donatur/login";

  return (
    <div className="flex-1 bg-slate-50/70 p-4 pb-32 space-y-4">
      {/* Header Navigation */}
      <div className="flex items-center gap-2.5 pt-0.5">
        <Link
          href="/"
          className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition shrink-0"
          aria-label="Kembali ke beranda"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#006837] flex items-center gap-1.5">
            <Link href="/" className="hover:underline">
              BERANDA
            </Link>
            <span className="text-slate-300">/</span>
            <span>DAFTAR DONATUR</span>
          </div>
          <h2 className="font-heading font-extrabold text-lg sm:text-xl text-slate-900 leading-tight">
            Daftar Akun Donatur
          </h2>
        </div>
      </div>

      {/* Info Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#064E3B] to-[#006837] text-white p-4 shadow-sm flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-amber-300" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <p className="font-heading font-bold text-xs sm:text-sm">
            Sahabat ZIS NU Care-LAZISNU Jombang
          </p>
          <p className="text-[11px] text-emerald-100 leading-relaxed">
            Satu akun untuk memantau seluruh riwayat zakat, infak, sedekah, serta
            mengunduh Bukti Setor Zakat (BSZ) resmi.
          </p>
        </div>
      </div>

      {/* Registration Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-4"
      >
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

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
            Nama Lengkap <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Ahmad Fauzi"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Email <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
          <p className="text-[10.5px] text-slate-400">
            Digunakan untuk login &amp; pengiriman Bukti Setor Zakat (BSZ).
          </p>
        </div>

        {/* Nomor HP / WhatsApp */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Nomor HP / WhatsApp <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
        </div>

        {/* Kata Sandi */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Kata Sandi <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Konfirmasi Kata Sandi */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Konfirmasi Kata Sandi <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? "Sembunyikan konfirmasi kata sandi"
                  : "Tampilkan konfirmasi kata sandi"
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Alamat Rumah */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Alamat Rumah{" "}
            <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Jl. / Dusun / Desa / Kecamatan, Kab. Jombang"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition resize-none"
            />
          </div>
        </div>

        {/* Komitmen Donasi Per Bulan (Opsional) */}
        <div className="rounded-2xl bg-emerald-50/60 border border-emerald-100 p-3.5 space-y-2.5">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-[#006837] shrink-0" />
            <label className="block text-xs font-bold text-slate-800">
              Komitmen Donasi Per Bulan{" "}
              <span className="font-normal text-slate-500">(opsional)</span>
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
              placeholder="Atau isi nominal lain, misal 100.000"
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
          </div>
        </div>

        {/* Submit CTA */}
        <div className="pt-1 space-y-3">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-[#006837] hover:bg-[#0A4D2E] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-emerald-900/15 inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99]"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Membuat Akun...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Daftar &amp; Buat Akun</span>
              </>
            )}
          </button>

          <p className="text-xs text-center text-slate-500 pt-2 border-t border-slate-100">
            Sudah punya akun?{" "}
            <Link
              href={loginHref}
              className="font-bold text-[#006837] hover:underline"
            >
              Masuk
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}

export default function DaftarPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-xs text-slate-400">
          Memuat formulir pendaftaran donatur...
        </div>
      }
    >
      <DaftarContent />
    </Suspense>
  );
}
