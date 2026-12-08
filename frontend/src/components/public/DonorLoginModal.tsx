"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, X } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";

const LOCAL_DONORS_KEY = "lazisnu_local_donors";

export function DonorLoginModal() {
  const { donorLoginOpen, closeDonorLogin, setDonorSession, refreshDonorProfile } = usePublicData();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!donorLoginOpen) return null;

  const handleClose = () => {
    setErrorMsg(null);
    closeDonorLogin();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await api.loginDonor({
        email: email.trim(),
        password,
      });
      setDonorSession(res.data.donor, res.data.token);
      void refreshDonorProfile();
      showToast(`Selamat datang kembali, ${res.data.donor.name}!`, "success");
      setEmail("");
      setPassword("");
      closeDonorLogin();
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403 || err.status === 422)) {
        setErrorMsg(err.message);
      } else {
        // Fallback when backend API is offline: check local registered donors
        try {
          const raw = window.localStorage.getItem(LOCAL_DONORS_KEY);
          const list: Array<{
            name: string;
            email?: string;
            password?: string;
            phone: string;
            address?: string;
            monthly_donation_amount?: number | null;
          }> = raw ? JSON.parse(raw) : [];
          const found = list.find(
            (u) =>
              u.email?.toLowerCase() === email.trim().toLowerCase() &&
              u.password === password
          );
          if (found) {
            setDonorSession({
              name: found.name,
              email: found.email,
              phone: found.phone,
              address: found.address,
              monthly_donation_amount: found.monthly_donation_amount,
            });
            showToast(`Selamat datang kembali, ${found.name}!`, "success");
            setEmail("");
            setPassword("");
            closeDonorLogin();
            return;
          }
        } catch {
          // ignore
        }
        setErrorMsg("Email atau password tidak sesuai.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-[440px] bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header matching lazisnujombang.org Login modal */}
        <div className="px-6 pt-5 pb-3 flex items-center justify-between">
          <h3 className="font-heading font-extrabold text-base text-[#006837]">
            Login
          </h3>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup modal login"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Tulis disini..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tulis disini..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <Link
              href="/daftar"
              onClick={handleClose}
              className="text-xs font-semibold text-[#006837] hover:underline"
            >
              Belum punya akun? Daftar
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer transition"
              >
                Tutup
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-[#006837] hover:bg-[#0A4D2E] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Masuk
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
