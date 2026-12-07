"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Palette, ShieldCheck, Sparkles } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  ProgressBar,
  Select,
  Textarea,
} from "@/components/ui";
import { useToast } from "@/context/ToastContext";

const BRAND_TOKENS = [
  { name: "NU Green Primary", hex: "#006837", token: "--nu-green", usage: "Header, Progress, Active States, Brand Identity" },
  { name: "NU Green Dark", hex: "#0A4D2E", token: "--nu-green-dark", usage: "Gradient Banner, Hover Primary, Stats Card" },
  { name: "CTA Amber", hex: "#D97706", token: "--cta-amber", usage: "Tombol Donasi Sekarang, Tunaikan Zakat, CTA Utama" },
  { name: "Surface Light", hex: "#F8FAFC", token: "--bg-surface", usage: "Latar Belakang Aplikasi & Dashboard" },
  { name: "Backdrop Slate", hex: "#E2E8F0", token: "--bg-backdrop", usage: "Backdrop Desktop di Luar Mobile Shell (480px)" },
];

export default function DesignSystemPage() {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#006837] text-white rounded-3xl p-6 shadow-md">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              <Palette className="w-3.5 h-3.5" />
              <span>Anggota 1 — Design System Resmi</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
              NU Care-LAZISNU Jombang UI Kit
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl">
              Panduan token warna, tipografi, dan komponen antarmuka bersama untuk konsistensi
              Website Publik (Mobile-Web ala Kitabisa.com) dan Dashboard Admin (Full-Width Responsive).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/">
              <Button variant="secondary" size="sm">
                <ArrowLeft className="w-4 h-4" />
                Website Publik
              </Button>
            </Link>
            <Link href="/admin">
              <Button variant="amber" size="sm">
                <ShieldCheck className="w-4 h-4" />
                Dashboard Admin
              </Button>
            </Link>
          </div>
        </div>

        {/* Brand Color Palette */}
        <Card>
          <CardHeader>
            <CardTitle>1. Palet Warna Brand</CardTitle>
            <CardDescription>
              Dipertahankan dari prototipe tim (`css/style.css`) untuk identitas resmi PCNU Kabupaten Jombang.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {BRAND_TOKENS.map((c) => (
                <div
                  key={c.hex}
                  className="rounded-2xl border border-slate-200 overflow-hidden bg-white"
                >
                  <div
                    className="h-20 w-full border-b border-slate-100"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div className="p-3 space-y-1">
                    <p className="font-heading font-bold text-xs text-slate-900">{c.name}</p>
                    <p className="font-mono text-[11px] text-[#006837] font-semibold">
                      {c.hex} • {c.token}
                    </p>
                    <p className="text-[11px] text-slate-500 leading-snug">{c.usage}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Typography */}
        <Card>
          <CardHeader>
            <CardTitle>2. Tipografi (Plus Jakarta Sans & Inter)</CardTitle>
            <CardDescription>
              Heading menggunakan Plus Jakarta Sans (600–800), body dan tabel menggunakan Inter (400–700).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Heading Scale — Plus Jakarta Sans
              </p>
              <h1 className="font-heading text-2xl font-extrabold text-slate-900">
                H1 — Berbagi Bahagia Idul Yatama 1448 H
              </h1>
              <h2 className="font-heading text-lg font-bold text-slate-900">
                H2 — Penggalangan Dana Darurat Kabupaten Jombang
              </h2>
              <h3 className="font-heading text-sm font-bold text-slate-800">
                H3 — Santunan Rutin & Beasiswa Pendidikan Anak Yatim
              </h3>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Body Copy — Inter
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                Lembaga Amil Zakat, Infak, dan Shadaqah Nahdlatul Ulama (NU Care-LAZISNU) PCNU
                Kabupaten Jombang berkhidmat menghimpun dan menyalurkan dana ZIS secara amanah,
                transparan, dan profesional di 21 kecamatan se-Jombang.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Buttons & Badges */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>3. Tombol (Button)</CardTitle>
              <CardDescription>Import dari `@/components/ui`.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2.5">
                <Button variant="primary">Primary NU</Button>
                <Button variant="amber">CTA Donasi</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                <Button size="xs">Extra Small</Button>
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg" variant="amber">
                  Large CTA
                </Button>
                <Button loading size="sm">
                  Menyimpan...
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>4. Badge, Progress Bar & Interaksi</CardTitle>
              <CardDescription>Komponen status verifikasi, progres donasi, modal & toast.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="emerald">
                  <CheckCircle2 className="w-3 h-3" /> Terverifikasi
                </Badge>
                <Badge variant="amber">Menunggu Verifikasi</Badge>
                <Badge variant="rose">Mendesak</Badge>
                <Badge variant="sky">Bayar Fidyah</Badge>
                <Badge variant="teal">Zakat Fitrah</Badge>
                <Badge variant="slate">Draft</Badge>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#006837]">Rp 64.500.000 terkumpul</span>
                  <span className="text-slate-500">65%</span>
                </div>
                <ProgressBar value={65} size="md" />
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => showToast("Notifikasi sukses dari Design System!", "success")}
                >
                  <Sparkles className="w-4 h-4" /> Uji Toast Sukses
                </Button>
                <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
                  Uji Modal Dialog
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Form Controls */}
        <Card>
          <CardHeader>
            <CardTitle>5. Form Input, Select & Textarea</CardTitle>
            <CardDescription>
              Standar field form yang digunakan pada Checkout Donasi, Kalkulator Zakat, dan CRUD Admin.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nama Lengkap Muzakki"
              placeholder="Contoh: H. Ahmad Fauzi"
              hint="Ditampilkan pada Bukti Setor Zakat (BSZ)"
            />
            <Select label="Kategori Program">
              <option>Yatim & Dhuafa</option>
              <option>Zakat</option>
              <option>Bencana</option>
              <option>UMKM</option>
            </Select>
            <Input
              label="Contoh Validasi Error"
              defaultValue="5000"
              error="Nominal minimal donasi adalah Rp 10.000"
            />
            <Textarea
              label="Doa atau Dukungan"
              rows={2}
              placeholder="Semoga berkah dan bermanfaat bagi penerima di Jombang..."
            />
          </CardContent>
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Contoh Modal Reusable"
        subtitle="Design System LAZISNU"
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          Komponen Modal otomatis menyesuaikan tampilan bottom-sheet di layar HP dan centered dialog
          di tablet maupun desktop.
        </p>
        <div className="mt-4 flex justify-end">
          <Button size="sm" onClick={() => setModalOpen(false)}>
            Mengerti
          </Button>
        </div>
      </Modal>
    </div>
  );
}
