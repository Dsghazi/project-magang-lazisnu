"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, LogIn, Mail } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { api, ApiError } from "@/lib/api";
import { authenticateLocalDonor } from "@/lib/donorAuth";

interface DonorLoginFormProps {
  onSuccess?: () => void;
  onNavigateRegister?: () => void;
  onSwitchToRegister?: () => void;
  registerHref?: string;
}

export function DonorLoginForm({
  onSuccess,
  onNavigateRegister,
  onSwitchToRegister,
  registerHref = "/daftar",
}: DonorLoginFormProps) {
  const { setDonorSession } = usePublicData();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (!trimmed) {
      setErrorMsg("Mohon masukkan email atau nomor WhatsApp Anda.");
      return;
    }
    if (!password) {
      setErrorMsg("Mohon masukkan kata sandi Anda.");
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      if (trimmed.includes("@")) {
        try {
          const res = await api.loginDonor({ email: trimmed, password });
          setIdentifier("");
          setPassword("");
          onSuccess?.();
          setDonorSession(res.data.donor, "login");
          return;
        } catch (err) {
          if (
            err instanceof ApiError &&
            (err.status === 401 || err.status === 403 || err.status === 422)
          ) {
            const localMatch = authenticateLocalDonor(trimmed, password);
            if (localMatch) {
              setIdentifier("");
              setPassword("");
              onSuccess?.();
              setDonorSession(localMatch, "login");
              return;
            }
            setErrorMsg(
              err.message ||
                "Email atau kata sandi yang Anda masukkan tidak sesuai."
            );
            return;
          }
        }
      }

      const localFound = authenticateLocalDonor(trimmed, password);
      if (localFound) {
        setIdentifier("");
        setPassword("");
        onSuccess?.();
        setDonorSession(localFound, "login");
        return;
      }

      setErrorMsg(
        "Email/WhatsApp atau kata sandi belum sesuai. Periksa kembali atau daftar akun baru."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          Email atau Nomor WhatsApp
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            inputMode="email"
            autoComplete="username"
            required
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-3.5 py-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          Kata Sandi
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Masukkan kata sandi..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-11 py-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15 transition"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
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

      <button
        type="submit"
        disabled={submitting}
        className="cta-glow-btn w-full py-3.5 rounded-xl bg-[#006837] hover:bg-[#0A4D2E] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-emerald-900/15 inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99]"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Memverifikasi Akun...</span>
          </>
        ) : (
          <>
            <LogIn className="w-4 h-4" />
            <span>Masuk Sekarang</span>
          </>
        )}
      </button>

      <div className="pt-2 border-t border-slate-100 text-center">
        <p className="text-xs text-slate-500">
          Belum punya akun?{" "}
          {onSwitchToRegister ? (
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="font-bold text-[#006837] hover:underline cursor-pointer"
            >
              Daftar di sini
            </button>
          ) : (
            <Link
              href={registerHref}
              onClick={onNavigateRegister}
              className="font-bold text-[#006837] hover:underline"
            >
              Daftar di sini
            </Link>
          )}
        </p>
      </div>
    </form>
  );
}
