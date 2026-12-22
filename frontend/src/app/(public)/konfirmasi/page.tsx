"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  ChatCheck,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  QrCode,
  Receipt,
} from "@/components/icons";
import { Badge, Button, Card, CardContent, Separator } from "@/components/ui";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";

export default function KonfirmasiPage() {
  const { data, donorAccount } = usePublicData();
  const { showToast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const waNumber = (data.settings.whatsapp_number || "628986045000").replace(
    /[^\d]/g,
    ""
  );
  const waMessage = encodeURIComponent(
    `Assalamualaikum Admin NU Care-LAZISNU Jombang.\nSaya ingin konfirmasi transfer ZIS/Donasi:\n- Nama: ${
      donorAccount?.name || ""
    }\n- Jenis (Zakat/Infak/Sedekah/Program): \n- Nominal: Rp \n- Rekening Tujuan: \n(Bukti transfer terlampir)`
  );
  const waConfirmUrl = `https://wa.me/${waNumber}?text=${waMessage}`;

  const qrisMethod = data.payment_methods.find(
    (m) => m.id === "qris" || m.name.toLowerCase().includes("qris") || Boolean(m.qr_image)
  );
  const bankMethods = data.payment_methods.filter(
    (m) => m.id !== qrisMethod?.id && Boolean(m.code)
  );

  const handleCopy = async (id: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      showToast(`Nomor rekening ${label} berhasil disalin.`, "success");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast("Gagal menyalin nomor rekening.", "error");
    }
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
            Konfirmasi &amp; Rekening Zakat
          </h1>
          <p className="text-xs text-slate-500">
            Rekening resmi &amp; konfirmasi cepat ke WhatsApp LAZISNU Jombang
          </p>
        </div>
      </div>

      <Card className="border-emerald-200 bg-emerald-50/70">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-nu-green text-white inline-flex items-center justify-center shrink-0">
              <ChatCheck filled className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="font-heading font-bold text-sm text-slate-900">
                  Konfirmasi Langsung via WhatsApp
                </h2>
                <Badge variant="emerald">Respon Cepat</Badge>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sudah transfer Zakat, Infak, atau Sedekah? Kirim bukti transfer langsung ke
                petugas layanan donatur NU Care-LAZISNU Kabupaten Jombang.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <a
              href={waConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-nu-green hover:bg-nu-green-dark text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Konfirmasi via WhatsApp</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-85" />
            </a>
            {donorAccount && (
              <Link
                href="/donasi-saya"
                className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold shadow-xs transition-colors"
              >
                <Receipt className="w-4 h-4 text-nu-green" />
                <span>Riwayat Saya</span>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Building2 filled className="w-4 h-4 text-nu-green" />
              <h2 className="font-heading font-bold text-sm text-slate-900">
                Rekening Transfer Resmi
              </h2>
            </div>
            <Badge variant="outline">
              <BadgeCheck className="w-3.5 h-3.5 text-nu-green" />
              <span>Resmi PCNU</span>
            </Badge>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Seluruh rekening di bawah ini atas nama{" "}
            <strong className="text-slate-900">NU Care-LAZISNU Kabupaten Jombang</strong>.
          </p>

          <div className="space-y-2.5">
            {bankMethods.map((method) => (
              <div
                key={method.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {method.name}
                    </span>
                    {method.badge && <Badge variant="slate">{method.badge}</Badge>}
                  </div>
                  <p className="font-mono font-bold tabular-nums text-sm text-nu-green mt-1">
                    {method.code}
                  </p>
                </div>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => void handleCopy(method.id, method.code, method.name)}
                >
                  {copiedId === method.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-nu-green" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>

          {qrisMethod && (
            <>
              <Separator />
              <div className="space-y-2.5 text-center">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-nu-green">
                  <QrCode className="w-4 h-4" />
                  <span>QRIS Statis Resmi LAZISNU Jombang</span>
                </div>
                <div className="bg-white rounded-xl p-3 inline-block border border-slate-200 shadow-xs">
                  <img
                    src={qrisMethod.qr_image || "/images/qris-lazisnu-jombang.svg"}
                    alt="QRIS Statis NU Care-LAZISNU Kabupaten Jombang"
                    className="w-48 max-w-full h-auto mx-auto rounded"
                  />
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed max-w-[320px] mx-auto">
                  Scan QRIS menggunakan aplikasi m-Banking atau e-Wallet (GoPay, OVO, DANA,
                  ShopeePay, LinkAja), lalu kirim bukti pembayaran melalui tombol WhatsApp di atas.
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
