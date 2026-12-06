"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { useToast } from "@/context/ToastContext";

export default function DonaturRegisterPage() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Endpoint registrasi donatur disiapkan untuk integrasi Anggota 3.", "info");
  };

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            Portal Donatur — Modul Anggota 3
          </span>
          <h2 className="font-heading font-bold text-lg text-slate-900 mt-0.5">
            Daftar Akun Donatur
          </h2>
          <p className="text-xs text-slate-500">
            Bergabung bersama #OrangBaik Kabupaten Jombang.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="Nama Lengkap"
            placeholder="Contoh: H. Ahmad Fauzi"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Email"
            type="email"
            placeholder="nama@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Nomor WhatsApp"
            type="tel"
            placeholder="081234567890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <Input
            label="Kata Sandi"
            type="password"
            placeholder="Minimal 8 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="amber" fullWidth>
            <UserPlus className="w-4 h-4" />
            Buat Akun Donatur
          </Button>
        </form>

        <p className="text-xs text-center text-slate-500 pt-2 border-t border-slate-100">
          Sudah memiliki akun?{" "}
          <Link href="/donatur/login" className="font-bold text-[#006837] hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
