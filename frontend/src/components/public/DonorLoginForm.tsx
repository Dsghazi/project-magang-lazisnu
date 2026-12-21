"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, LogIn, Mail } from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { api } from "@/lib/api";

interface DonorLoginFormProps {
  onSuccess?: () => void;
  registerHref?: string;
}

export function DonorLoginForm({
  onSuccess,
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
      const res = await api.loginDonor({ identifier: trimmed, password });
      setIdentifier("");
      setPassword("");
      setDonorSession(res.data.donor, res.data.token, "login");
      onSuccess?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Login gagal. Periksa kembali email/nomor WhatsApp dan kata sandi Anda."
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
          className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" strokeWidth={1.9} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Email atau Nomor WhatsApp
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.9} />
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
            placeholder="nama@email.com atau 08xxxxxxxxxx"
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15 transition-colors"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Kata Sandi
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.9} />
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Masukkan kata sandi"
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15 transition-colors"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" strokeWidth={1.9} />
            ) : (
              <Eye className="w-4 h-4" strokeWidth={1.9} />
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-lg bg-nu-green hover:bg-nu-green-dark disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Memverifikasi Akun...</span>
          </>
        ) : (
          <>
            <LogIn className="w-4 h-4" strokeWidth={1.9} />
            <span>Masuk</span>
          </>
        )}
      </button>

      <div className="pt-3 border-t border-slate-200 text-center">
        <p className="text-xs text-slate-600">
          Belum punya akun?{" "}
<<<<<<< Updated upstream
          {onSwitchToRegister ? (
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="font-semibold text-nu-green hover:underline cursor-pointer"
            >
              Daftar di sini
            </button>
          ) : (
            <Link
              href={registerHref}
              onClick={onNavigateRegister}
              className="font-semibold text-nu-green hover:underline"
            >
              Daftar di sini
            </Link>
          )}
=======
          <Link
            href={registerHref}
            className="font-bold text-nu-green hover:underline"
          >
            Daftar di sini
          </Link>
>>>>>>> Stashed changes
        </p>
      </div>
    </form>
  );
}
