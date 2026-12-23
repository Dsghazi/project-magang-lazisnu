"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChatCheck,
  Clock,
  ExternalLink,
  MessageCircle,
  Receipt,
} from "@/components/icons";
import { Badge, Card, CardContent } from "@/components/ui";
import { NominalRupiahInput } from "@/components/public/NominalRupiahInput";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { isDonationActiveForTotals } from "@/lib/donationStatus";
import { formatRupiah, parseNominalInput } from "@/lib/format";

const JENIS_LIST = [
  "Zakat Maal",
  "Zakat Fitrah",
  "Sedekah",
  "Fidyah",
  "Program Donasi",
] as const;

export default function KonfirmasiPage() {
  const { data, donorAccount, myDonations } = usePublicData();
  const { showToast } = useToast();

  const namaId = "konfirmasi-nama";
  const jenisId = "konfirmasi-jenis";
  const rekeningId = "konfirmasi-rekening";
  const catatanId = "konfirmasi-catatan";

  const [nama, setNama] = useState<string>(() => donorAccount?.name || "");
  const [jenis, setJenis] = useState<string>("Zakat Maal");
  const [nominalInput, setNominalInput] = useState<string>("");
  const [rekening, setRekening] = useState<string>("");
  const [catatan, setCatatan] = useState<string>("");

  const effectiveNama = nama || donorAccount?.name || "";
  const effectiveRekening =
    (rekening && data.payment_methods.some((m) => m.name === rekening)
      ? rekening
      : data.payment_methods[0]?.name) || "-";

  const waNumber = (data.settings.whatsapp_number || "628986045000").replace(
    /[^\d]/g,
    ""
  );

  const pendingDonations = myDonations.filter(
    (d) => isDonationActiveForTotals(d) && d.status === "pending"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedNama = effectiveNama.trim();
    const nominal = parseNominalInput(nominalInput);

    if (!trimmedNama) {
      showToast("Mohon isi nama lengkap pengirim terlebih dahulu.", "error");
      return;
    }

    const lines = [
      "Assalamualaikum Admin NU Care-LAZISNU Jombang.",
      "Saya ingin konfirmasi transfer ZIS/Donasi:",
      `- Nama: ${trimmedNama}`,
      `- Jenis: ${jenis}`,
      `- Nominal: ${nominal > 0 ? formatRupiah(nominal) : "Rp -"}`,
      `- Rekening / Metode Tujuan: ${effectiveRekening}`,
    ];
    if (catatan.trim()) {
      lines.push(`- Catatan: ${catatan.trim()}`);
    }
    lines.push("(Bukti transfer terlampir)");

    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex-1 bg-surface p-4 pb-24 space-y-4">
      <div className="flex items-center gap-2.5">
        <Link
          href="/"
          className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-nu-green hover:bg-slate-50 transition-colors shrink-0 shadow-xs"
          aria-label="Kembali ke beranda"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight">
            Konfirmasi Pembayaran
          </h1>
          <p className="text-xs text-slate-500">
            Kirim konfirmasi transfer langsung ke WhatsApp resmi LAZISNU Jombang
          </p>
        </div>
      </div>

      {donorAccount && pendingDonations.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/70">
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Clock className="w-4 h-4 text-cta-amber-hover shrink-0" />
                <h2 className="font-heading font-bold text-xs text-slate-900 truncate">
                  Transaksi Menunggu Konfirmasi ({pendingDonations.length})
                </h2>
              </div>
              <Link
                href="/donasi-saya"
                className="text-[11px] font-semibold text-nu-green hover:underline shrink-0"
              >
                Lihat Semua
              </Link>
            </div>
            <div className="space-y-2">
              {pendingDonations.slice(0, 3).map((item) => (
                <Link
                  key={item.trxId}
                  href={`/donasi-saya/${encodeURIComponent(item.trxId)}`}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white border border-amber-200/80 hover:border-nu-green p-2.5 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {item.zisServiceName || item.campaignTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                      {item.trxId} • {formatRupiah(item.amount)}
                    </p>
                  </div>
                  <Badge variant="amber">Pending</Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-emerald-200">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-nu-green text-white inline-flex items-center justify-center shrink-0">
              <ChatCheck filled className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="font-heading font-bold text-sm text-slate-900">
                  Formulir Konfirmasi via WhatsApp
                </h2>
                <Badge variant="emerald">Respon Cepat</Badge>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Lengkapi data singkat di bawah, lalu lampirkan foto bukti transfer di chat
                WhatsApp petugas layanan donatur.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label
                htmlFor={namaId}
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Pengirim / Donatur
              </label>
              <input
                id={namaId}
                type="text"
                suppressHydrationWarning
                value={effectiveNama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Ahmad Fauzi"
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
              />
            </div>

            <div>
              <label
                htmlFor={jenisId}
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Jenis ZIS / Donasi
              </label>
              <select
                id={jenisId}
                suppressHydrationWarning
                value={jenis}
                onChange={(e) => setJenis(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-900 bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
              >
                {JENIS_LIST.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <NominalRupiahInput
              label="Nominal Transfer (Rp)"
              value={nominalInput}
              onChange={setNominalInput}
              placeholder="Contoh: 100.000"
            />

            <div>
              <label
                htmlFor={rekeningId}
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Rekening / Metode Tujuan
              </label>
              <select
                id={rekeningId}
                suppressHydrationWarning
                value={effectiveRekening}
                onChange={(e) => setRekening(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-900 bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15"
              >
                {data.payment_methods.map((method) => (
                  <option key={method.id} value={method.name}>
                    {method.name}
                    {method.code ? ` — ${method.code}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={catatanId}
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Catatan Tambahan (Opsional)
              </label>
              <textarea
                id={catatanId}
                rows={2}
                suppressHydrationWarning
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Nomor BSZ, nama program, atau keterangan tambahan"
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-nu-green/15 resize-none"
              />
            </div>

            <button
              type="submit"
              suppressHydrationWarning
              className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-nu-green hover:bg-nu-green-dark text-white text-sm font-semibold shadow-xs cursor-pointer transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Kirim Konfirmasi via WhatsApp</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-85" />
            </button>
          </form>

          {donorAccount && (
            <Link
              href="/donasi-saya"
              className="w-full inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              <Receipt className="w-4 h-4 text-nu-green" />
              <span>Lihat Riwayat Donasi &amp; BSZ Saya</span>
            </Link>
          )}
        </CardContent>
      </Card>

      <Link
        href="/rekening"
        className="group flex items-center justify-between gap-3 rounded-xl bg-white border border-slate-200 hover:border-nu-green p-3.5 shadow-xs transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-nu-green inline-flex items-center justify-center shrink-0">
            <Building2 filled className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="font-heading font-semibold text-xs text-slate-900 group-hover:text-nu-green transition-colors">
              Belum tahu nomor rekening?
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              Lihat Daftar Rekening Resmi &amp; QRIS LAZISNU Jombang
            </p>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-nu-green group-hover:translate-x-0.5 transition-all shrink-0" />
      </Link>
    </div>
  );
}
