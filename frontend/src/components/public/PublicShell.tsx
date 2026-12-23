"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlarmClock,
  ArrowRight,
  BadgeCheck,
  BellRing,
  Building2,
  Calculator,
  ChatCheck,
  Clock,
  Download,
  ExternalLink,
  HelpCircle,
  MapPin,
  MessageCircle,
  Mosque,
  ShieldCheck,
  Smartphone,
} from "@/components/icons";
import { Badge, Button, Card, CardContent, Separator, Switch } from "@/components/ui";
import { PublicDataProvider, usePublicData } from "@/context/PublicDataContext";
import { PwaInstallProvider, usePwaInstall } from "@/components/public/PwaInstallProvider";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { BottomNav } from "@/components/public/BottomNav";
import { CheckoutModal } from "@/components/public/CheckoutModal";
import { DonorAuthFeedbackModal } from "@/components/public/DonorAuthFeedbackModal";
import { DonorLogoutModal } from "@/components/public/DonorLogoutModal";
import { ReceiptModal } from "@/components/public/ReceiptModal";
import { DEFAULT_OFFICE_ADDRESS } from "@/lib/maps";

function DesktopOuterPanels() {
  const { data, donorAccount } = usePublicData();
  const {
    canInstall,
    isInstalled,
    triggerInstall,
    schedule,
    reminderEnabled,
    toggleReminder,
    donationReminderEnabled,
    toggleDonationReminder,
  } = usePwaInstall();

  const waNumber = (data.settings.whatsapp_number || "628986045000").replace(
    /[^\d]/g,
    ""
  );
  const address =
    data.settings.office_address ||
    data.settings.address ||
    DEFAULT_OFFICE_ADDRESS;

  return (
    <>
      {/* Left Desktop Institutional Companion (xl+) */}
      <aside
        aria-label="Informasi Resmi Lembaga"
        className="no-print hidden xl:flex flex-col gap-3.5 fixed top-6 left-[max(1.25rem,calc(50%-240px-296px))] w-[272px] z-10"
      >
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 p-1.5 flex items-center justify-center shrink-0">
                <Image
                  src="/images/logo-lazisnu-jombang.webp"
                  alt="Logo NU Care-LAZISNU Kabupaten Jombang"
                  width={40}
                  height={40}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="font-heading font-bold text-sm text-slate-900 leading-tight">
                  NU Care-LAZISNU
                </p>
                <p className="text-xs font-medium text-nu-green">
                  PCNU Kabupaten Jombang
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Badge variant="emerald">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Lembaga Resmi</span>
              </Badge>
              <Badge variant="outline">
                <BadgeCheck className="w-3.5 h-3.5 text-nu-green" />
                <span>Transparan &amp; Amanah</span>
              </Badge>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Layanan digital penghimpunan dan penyaluran Zakat, Infak, Sedekah,
              serta Fidyah untuk kemaslahatan umat di Kabupaten Jombang.
            </p>

            <Separator />

            <p className="flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
              <MapPin className="w-3.5 h-3.5 text-nu-green shrink-0 mt-0.5" />
              <span>{address}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3.5 space-y-1.5">
            <p className="px-1.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Akses Cepat Layanan
            </p>
            {[
              {
                href: "/form-sedekah?jenis=zakat%20maal",
                label: "Bayar Zakat",
                icon: Mosque,
                accent: "text-cta-amber-hover",
              },
              {
                href: "/konfirmasi",
                label: "Konfirmasi Pembayaran",
                icon: ChatCheck,
                accent: "text-nu-green",
              },
              {
                href: "/rekening",
                label: "Daftar Rekening",
                icon: Building2,
                accent: "text-nu-green",
              },
              {
                href: "/jadwal-sholat",
                label: "Waktu & Pengingat Sholat",
                icon: Clock,
                accent: "text-nu-green",
              },
              {
                href: "/kalkulator",
                label: "Kalkulator Zakat",
                icon: Calculator,
                accent: "text-nu-green",
              },
              {
                href: "/npwz",
                label: "Kartu & Cek NPWZ",
                icon: BadgeCheck,
                accent: "text-nu-green",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-emerald-50/80 hover:text-nu-green transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${item.accent}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-nu-green group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </aside>

      {/* Right Desktop Companion: PWA, Reminders & Support (xl+) */}
      <aside
        aria-label="Pengingat dan Bantuan Layanan"
        className="no-print hidden xl:flex flex-col gap-3.5 fixed top-6 right-[max(1.25rem,calc(50%-240px-296px))] w-[272px] z-10"
      >
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Clock className="w-4 h-4 text-nu-green" />
                <span>Jadwal &amp; Pengingat</span>
              </span>
              {schedule && (
                <Badge variant="emerald" className="tabular-nums">
                  {schedule.nextPrayer.label} {schedule.nextPrayer.time}
                </Badge>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs text-slate-700 font-medium">
                  <BellRing className="w-4 h-4 text-nu-green shrink-0" />
                  <span>Adzan 5 Waktu</span>
                </span>
                <Switch
                  checked={reminderEnabled}
                  onCheckedChange={() => void toggleReminder()}
                  aria-label="Pengingat Adzan 5 Waktu"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs text-slate-700 font-medium">
                  <AlarmClock className="w-4 h-4 text-cta-amber shrink-0" />
                  <span>Pengingat Donasi</span>
                </span>
                <Switch
                  checked={donationReminderEnabled}
                  onCheckedChange={() => void toggleDonationReminder()}
                  aria-label="Pengingat Donasi Rutin"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Smartphone className="w-4 h-4 text-nu-green shrink-0" />
                <span>
                  {isInstalled
                    ? "Aplikasi Terpasang (PWA)"
                    : "Versi Aplikasi Mobile (PWA)"}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {donorAccount
                  ? `Masuk sebagai ${donorAccount.name}. Sesi akun tersimpan otomatis di perangkat Anda.`
                  : "Pasang di layar utama HP atau Chrome untuk akses cepat tanpa perlu login berulang."}
              </p>
              {canInstall && !isInstalled && (
                <Button
                  type="button"
                  size="sm"
                  fullWidth
                  onClick={() => void triggerInstall()}
                >
                  <Download className="w-4 h-4" />
                  <span>Pasang Aplikasi</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-2.5">
            <p className="text-xs font-bold text-slate-900">Layanan Donatur</p>
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 h-9 px-3 rounded-lg bg-nu-green hover:bg-nu-green-dark text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Resmi</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-85" />
            </a>
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <Link
                href="/tentang"
                className="inline-flex items-center justify-center gap-1.5 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 transition-colors"
              >
                <Building2 className="w-3.5 h-3.5 text-nu-green" />
                <span>Tentang</span>
              </Link>
              <Link
                href="/faq"
                className="inline-flex items-center justify-center gap-1.5 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-nu-green" />
                <span>Bantuan FAQ</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </aside>
    </>
  );
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <PublicDataProvider>
      <PwaInstallProvider>
        <div className="min-h-screen public-shell-backdrop relative">
          <DesktopOuterPanels />
          <div className="mx-auto min-h-screen w-full max-w-[480px] overflow-x-clip bg-white border-x border-slate-200/90 sm:shadow-[0_0_40px_-14px_rgba(16,24,20,0.18)] relative flex flex-col pb-20">
            <PublicNavbar />
            <main className="flex-1 flex flex-col min-w-0">{children}</main>
            <PublicFooter />
            <BottomNav />
            <CheckoutModal />
            <DonorLogoutModal />
            <DonorAuthFeedbackModal />
            <ReceiptModal />
          </div>
        </div>
      </PwaInstallProvider>
    </PublicDataProvider>
  );
}
