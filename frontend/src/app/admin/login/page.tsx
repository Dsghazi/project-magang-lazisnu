"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui";

function LazisnuEmblem() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-12 h-12 shrink-0"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#006837" />
      <circle cx="32" cy="32" r="24" stroke="#D97706" strokeWidth="1.8" strokeOpacity="0.85" />
      <circle cx="32" cy="32" r="19" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.35" strokeDasharray="3 3" />
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="16"
        fontWeight="800"
        fontFamily="sans-serif"
        letterSpacing="0.5"
      >
        NU
      </text>
      <circle cx="32" cy="12" r="2.2" fill="#F59E0B" />
    </svg>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("superadmin@lazisnujombang.org");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/admin");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast("Selamat datang di Portal Admin NU Care-LAZISNU Jombang!", "success");
      router.replace("/admin");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(
          "Tidak dapat terhubung ke server API Laravel (http://127.0.0.1:8000). Pastikan backend berjalan dan coba muat ulang halaman."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between p-4 sm:p-8">
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#006837] hover:text-[#0A4D2E] bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda Publik
        </Link>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold text-[#006837] bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D97706]" />
          Portal Resmi Pengelola ZIS
        </span>
      </div>

      {/* Main Centered Auth Card */}
      <div className="max-w-md w-full mx-auto my-8">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
          {/* Top Green & Gold Accent Header */}
          <div className="h-2 bg-gradient-to-r from-[#0A4D2E] via-[#006837] to-[#D97706]" />

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3.5">
              <LazisnuEmblem />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#D97706]">
                  PCNU Kabupaten Jombang
                </p>
                <h1 className="font-heading font-extrabold text-lg text-slate-900 leading-tight">
                  NU Care-LAZISNU Jombang
                </h1>
                <p className="text-xs text-slate-500">
                  Masuk Panel Administrator Tunggal
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium leading-relaxed">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Email Administrator
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="superadmin@lazisnujombang.org"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi administrator"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Tampilkan kata sandi"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" loading={submitting} fullWidth size="lg">
                Masuk ke Dashboard Admin
              </Button>
            </form>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Akses Pengelola Terverifikasi</span>
              <Link href="/" className="font-semibold text-[#006837] hover:underline">
                Buka Portal Publik →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-5xl w-full mx-auto text-center text-[11px] text-slate-400">
        © 2026 NU Care-LAZISNU PCNU Kabupaten Jombang • Gedung PC. NU CARE, Jl. Gatot Subroto, Jombang
      </div>
    </div>
  );
}
