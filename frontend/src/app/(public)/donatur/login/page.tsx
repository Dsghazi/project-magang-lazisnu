"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";

export default function DonaturLoginPage() {
  const router = useRouter();
  const { setDonorSession, refreshDonorProfile } = usePublicData();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.loginDonor({ email: email.trim(), password });
      setDonorSession(res.data.donor, res.data.token);
      void refreshDonorProfile();
      showToast(`Selamat datang kembali, ${res.data.donor.name}!`, "success");
      router.push("/donasi-saya");
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, "error");
      } else {
        showToast("Tidak dapat terhubung ke server API.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            Akun Donatur • NU Care-LAZISNU Jombang
          </span>
          <h2 className="font-heading font-bold text-lg text-[#006837] mt-0.5">
            Login Donatur
          </h2>
          <p className="text-xs text-slate-500">
            Pantau riwayat donasi dan unduh Bukti Setor Zakat (BSZ) Anda kapan saja.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="Email"
            type="email"
            placeholder="Tulis disini..."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="Tulis disini..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" loading={loading} fullWidth>
            <LogIn className="w-4 h-4" />
            Masuk
          </Button>
        </form>

        <p className="text-xs text-center text-slate-500 pt-2 border-t border-slate-100">
          Belum punya akun donatur?{" "}
          <Link href="/daftar" className="font-bold text-[#006837] hover:underline">
            Daftar Sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
