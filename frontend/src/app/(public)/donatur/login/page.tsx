"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { useToast } from "@/context/ToastContext";

export default function DonaturLoginPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Endpoint autentikasi donatur disiapkan untuk integrasi Anggota 3.", "info");
  };

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            Portal Donatur — Modul Anggota 3
          </span>
          <h2 className="font-heading font-bold text-lg text-slate-900 mt-0.5">
            Masuk Akun Donatur
          </h2>
          <p className="text-xs text-slate-500">
            Pantau riwayat donasi dan unduh Bukti Setor Zakat (BSZ) Anda kapan saja.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="Email atau Nomor WhatsApp"
            type="email"
            placeholder="donatur@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Kata Sandi"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" fullWidth>
            <LogIn className="w-4 h-4" />
            Masuk sebagai Donatur
          </Button>
        </form>

        <p className="text-xs text-center text-slate-500 pt-2 border-t border-slate-100">
          Belum punya akun donatur?{" "}
          <Link href="/donatur/register" className="font-bold text-[#006837] hover:underline">
            Daftar Sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
