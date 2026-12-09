"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Eye,
  EyeOff,
  HeartHandshake,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
  UserPlus,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { api, ApiError } from "@/lib/api";
import { saveLocalDonor } from "@/lib/donorAuth";
import { formatNominalInput, parseNominalInput } from "@/lib/format";
import type { DonorSalutation } from "@/types";

const SALUTATIONS: DonorSalutation[] = ["Bapak", "Ibu", "Saudara", "Saudari"];
const MONTHLY_PRESETS = [25000, 50000, 100000, 250000];

interface DonorRegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
  loginHref?: string;
}

export function DonorRegisterForm({
  onSuccess,
  onSwitchToLogin,
  loginHref = "/donatur/login",
}: DonorRegisterFormProps) {
  const { setDonorSession } = usePublicData();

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
      onSuccess?.();
      setDonorSession(donorProfile, "register");
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        setErrorMsg(err.message);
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
        onSuccess?.();
        setDonorSession(
          {
            salutation: localDonor.salutation,
            name: localDonor.name,
            phone: localDonor.phone,
            address: localDonor.address,
            monthly_donation_amount: localDonor.monthly_donation_amount,
            email: localDonor.email,
          },
          "register"
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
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

      {/* Email & WhatsApp */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            No. HP / WhatsApp <span className="text-rose-500">*</span>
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
      </div>

      {/* Kata Sandi & Konfirmasi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              placeholder="Min. 6 karakter"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-10 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Konfirmasi Sandi <span className="text-rose-500">*</span>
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
              placeholder="Ulangi sandi..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-10 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? "Sembunyikan konfirmasi kata sandi"
                  : "Tampilkan konfirmasi kata sandi"
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Alamat Rumah */}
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
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition resize-none"
          />
        </div>
      </div>

      {/* Komitmen Donasi Per Bulan */}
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
          className="cta-glow-btn w-full py-3.5 rounded-xl bg-[#006837] hover:bg-[#0A4D2E] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-emerald-900/15 inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99]"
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
          {onSwitchToLogin ? (
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-bold text-[#006837] hover:underline cursor-pointer"
            >
              Masuk di sini
            </button>
          ) : (
            <Link
              href={loginHref}
              className="font-bold text-[#006837] hover:underline"
            >
              Masuk
            </Link>
          )}
        </p>
      </div>
    </form>
  );
}
