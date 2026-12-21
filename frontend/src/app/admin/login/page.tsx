"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from "@/components/icons";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui";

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
      showToast("Berhasil masuk ke Panel Pengelola LAZISNU Jombang.", "success");
      router.replace("/admin");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(
          "Tidak dapat terhubung ke server layanan. Periksa koneksi Anda lalu coba kembali."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-between p-4 sm:p-8">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-nu-green bg-white border border-slate-200 px-3 py-2 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.9} />
          Kembali ke Beranda
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-8">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="h-1.5 bg-nu-green" />

          <div className="p-6 sm:p-7 space-y-6">
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-200">
              <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-center justify-center overflow-hidden shrink-0">
                <Image
                  src="/images/logo-lazisnu-jombang.webp"
                  alt="Logo NU Care-LAZISNU Kabupaten Jombang"
                  width={44}
                  height={44}
                  priority
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-medium text-nu-green">
                  PCNU Kabupaten Jombang
                </p>
                <h1 className="font-editorial font-bold text-lg text-slate-900 leading-tight">
                  NU Care-LAZISNU Jombang
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Masuk Panel Pengelola ZIS
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium leading-relaxed">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Email Pengelola
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.9} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="superadmin@lazisnujombang.org"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.9} />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Tampilkan kata sandi"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.9} /> : <Eye className="w-4 h-4" strokeWidth={1.9} />}
                  </button>
                </div>
              </div>

              <Button type="submit" loading={submitting} fullWidth size="lg">
                Masuk ke Panel Pengelola
              </Button>
            </form>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span>Akses Pengelola Resmi</span>
              <Link href="/" className="font-semibold text-nu-green hover:underline">
                Buka Portal Publik
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl w-full mx-auto text-center text-[11px] text-slate-500">
        © 2026 NU Care-LAZISNU PCNU Kabupaten Jombang · Gedung PC. NU CARE, Jl. Gatot Subroto, Jombang
      </div>
    </div>
  );
}
