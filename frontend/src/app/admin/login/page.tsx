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
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui";

const DEMO_ACCOUNTS = [
  { label: "Super Admin (Anggota 1)", email: "superadmin@lazisnujombang.org" },
  { label: "Admin ZIS (Anggota 2)", email: "zis@lazisnujombang.org" },
  { label: "Admin Donasi (Anggota 3)", email: "donasi@lazisnujombang.org" },
  { label: "Admin Konten (Anggota 4)", email: "konten@lazisnujombang.org" },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("superadmin@lazisnujombang.org");
  const [password, setPassword] = useState("Lazisnu2026!");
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
      showToast("Selamat datang di Dashboard Admin LAZISNU Jombang!", "success");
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
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="lg:w-[46%] bg-gradient-to-br from-[#0A4D2E] via-[#006837] to-emerald-700 text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-white/5 blur-2xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-24 w-80 h-80 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-100 hover:text-white bg-white/10 px-3 py-1.5 rounded-full transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Website Publik
          </Link>

          <div className="mt-10 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center font-heading font-extrabold text-lg">
              NU
            </div>
            <div>
              <h1 className="font-heading font-extrabold text-xl leading-tight">
                NU Care-LAZISNU
              </h1>
              <p className="text-xs text-emerald-200">PCNU Kabupaten Jombang</p>
            </div>
          </div>

          <div className="mt-8 space-y-3 max-w-md">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full text-amber-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Sistem Pengelolaan Terpadu
            </span>
            <h2 className="font-heading text-2xl lg:text-3xl font-extrabold leading-snug">
              Dashboard Admin Zakat, Infak &amp; Sedekah Digital
            </h2>
            <p className="text-sm text-emerald-100 leading-relaxed">
              Kelola akun administrator, hak akses berbasis Role &amp; Permission, pengaturan
              website, audit log aktivitas, layanan ZIS, kampanye donasi, hingga publikasi
              lembaga secara amanah dan transparan.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-8 pt-6 border-t border-white/15 text-xs text-emerald-200 flex flex-wrap justify-between gap-2">
          <span>Autentikasi Laravel Sanctum + RBAC</span>
          <span>© 2026 LAZISNU Kab. Jombang</span>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-heading font-extrabold text-2xl text-slate-900">
              Masuk Dashboard Admin
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Masukkan kredensial akun pengelola NU Care-LAZISNU Jombang.
            </p>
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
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
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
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
              Masuk ke Dashboard
            </Button>
          </form>

          {/* Quick Demo Credentials for Team Testing */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Akun Demo RBAC Tim (Password: Lazisnu2026!)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword("Lazisnu2026!");
                    setErrorMsg(null);
                  }}
                  className={`text-left p-2.5 rounded-xl border text-[11px] transition cursor-pointer ${
                    email === acc.email
                      ? "border-[#006837] bg-emerald-50/80 text-[#006837]"
                      : "border-slate-200 hover:border-emerald-300 text-slate-600"
                  }`}
                >
                  <p className="font-bold truncate">{acc.label}</p>
                  <p className="text-[10px] opacity-75 truncate">{acc.email}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
