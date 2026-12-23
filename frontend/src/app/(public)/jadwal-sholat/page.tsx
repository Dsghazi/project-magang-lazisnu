"use client";

import React from "react";
import Link from "next/link";
import {
  AlarmClock,
  ArrowLeft,
  Bell,
  BellRing,
  Clock,
  IslamicDonation,
  MapPin,
  Mosque,
} from "@/components/icons";
import { Badge, Card, CardContent, Separator, Switch } from "@/components/ui";
import {
  usePwaInstall,
  type DonationReminderFrequency,
} from "@/components/public/PwaInstallProvider";

const PRAYER_PLACEHOLDERS = [
  { id: "subuh", label: "Subuh", time: "--:--" },
  { id: "dzuhur", label: "Dzuhur", time: "--:--" },
  { id: "ashar", label: "Ashar", time: "--:--" },
  { id: "maghrib", label: "Maghrib", time: "--:--" },
  { id: "isya", label: "Isya", time: "--:--" },
] as const;

const FREQUENCY_OPTIONS: {
  id: DonationReminderFrequency;
  label: string;
  scheduleText: string;
}[] = [
  {
    id: "daily",
    label: "Harian",
    scheduleText: "Setiap pagi pukul 07:00 WIB",
  },
  {
    id: "friday",
    label: "Jumat Berkah",
    scheduleText: "Setiap hari Jumat pukul 08:00 WIB",
  },
  {
    id: "monthly",
    label: "Bulanan",
    scheduleText: "Setiap tanggal 1 pukul 08:00 WIB",
  },
];

export default function JadwalSholatPage() {
  const {
    schedule,
    reminderEnabled,
    toggleReminder,
    testPrayerReminder,
    donationReminderEnabled,
    donationReminderFrequency,
    toggleDonationReminder,
    setDonationReminderFrequency,
    testDonationReminder,
    notificationPermission,
  } = usePwaInstall();

  const entries = schedule ? schedule.entries : PRAYER_PLACEHOLDERS;
  const activeFrequency =
    FREQUENCY_OPTIONS.find((f) => f.id === donationReminderFrequency) ??
    FREQUENCY_OPTIONS[1];
  const sedekahHref = schedule
    ? `/form-sedekah?jenis=sedekah&waktu=${schedule.currentPrayer.id}`
    : "/form-sedekah?jenis=sedekah";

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
            Waktu &amp; Pengingat Sholat
          </h1>
          <p className="text-xs text-slate-500">
            Jadwal sholat 5 waktu Kabupaten Jombang (WIB) &amp; pengingat adzan
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-nu-green shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h2 className="font-heading font-bold text-sm text-slate-900 leading-tight">
                  Kabupaten Jombang (WIB)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {schedule ? schedule.dateLabel : "Menyesuaikan tanggal hari ini..."}
                </p>
              </div>
            </div>
            <Badge variant="emerald" className="tabular-nums shrink-0">
              {schedule
                ? `${schedule.nextPrayer.label} ${schedule.nextPrayer.time}`
                : "WIB"}
            </Badge>
          </div>

          <div className="rounded-xl bg-nu-green text-white p-4 flex items-center justify-between gap-3 border border-nu-green-dark">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-emerald-100">
                Waktu Sholat Berikutnya
              </p>
              <p className="font-heading font-bold text-lg leading-tight mt-0.5">
                {schedule ? schedule.nextPrayer.label : "Memuat jadwal..."}
              </p>
              {schedule && (
                <p className="text-xs text-emerald-100 mt-1">
                  {schedule.remainingLabel}
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="font-mono font-bold tabular-nums text-2xl leading-none">
                {schedule ? schedule.nextPrayer.time : "--:--"}
              </p>
              <p className="text-[11px] text-emerald-100 mt-1">WIB</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden bg-white">
            {entries.map((item) => {
              const isNext = Boolean(
                schedule && item.id === schedule.nextPrayer.id
              );
              const isCurrent = Boolean(
                schedule && item.id === schedule.currentPrayer.id && !isNext
              );
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm ${
                    isNext ? "bg-emerald-50/70" : "bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isNext
                          ? "bg-nu-green"
                          : isCurrent
                          ? "bg-cta-amber"
                          : "bg-slate-300"
                      }`}
                    />
                    <span
                      className={`truncate ${
                        isNext
                          ? "font-bold text-nu-green"
                          : "font-semibold text-slate-800"
                      }`}
                    >
                      {item.label}
                    </span>
                    {isNext ? (
                      <Badge variant="emerald" className="shrink-0">
                        Berikutnya
                      </Badge>
                    ) : isCurrent ? (
                      <Badge variant="amber" className="shrink-0">
                        Waktu Saat Ini
                      </Badge>
                    ) : null}
                  </div>
                  <span
                    className={`font-mono font-bold tabular-nums text-sm shrink-0 ${
                      isNext ? "text-nu-green" : "text-slate-900"
                    }`}
                  >
                    {item.time}{" "}
                    <span className="text-[11px] font-medium text-slate-500">
                      WIB
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3.5">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-nu-green shrink-0" />
            <h2 className="font-heading font-bold text-sm text-slate-900">
              Pengaturan Pengingat Otomatis
            </h2>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                {reminderEnabled ? (
                  <BellRing className="w-4 h-4 text-nu-green shrink-0 mt-0.5" />
                ) : (
                  <Bell className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 leading-tight">
                    Pengingat Adzan 5 Waktu
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                    Notifikasi perangkat &amp; suara kumandang adzan otomatis saat
                    masuk waktu sholat
                  </p>
                </div>
              </div>
              <Switch
                checked={reminderEnabled}
                onCheckedChange={() => void toggleReminder()}
                aria-label="Aktifkan pengingat waktu sholat dan adzan"
              />
            </div>

            {reminderEnabled && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <span className="text-emerald-900 font-medium min-w-0">
                  Aktif untuk Subuh, Dzuhur, Ashar, Maghrib &amp; Isya
                </span>
                <button
                  type="button"
                  onClick={() => void testPrayerReminder()}
                  className="font-bold text-nu-green hover:underline cursor-pointer shrink-0"
                >
                  Uji Adzan
                </button>
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <AlarmClock
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    donationReminderEnabled ? "text-cta-amber" : "text-slate-500"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 leading-tight">
                    Pengingat Donasi Rutin
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                    {activeFrequency.scheduleText}
                  </p>
                </div>
              </div>
              <Switch
                checked={donationReminderEnabled}
                onCheckedChange={() => void toggleDonationReminder()}
                aria-label="Aktifkan pengingat donasi rutin"
              />
            </div>

            {donationReminderEnabled && (
              <div className="flex flex-wrap items-center gap-1.5 pl-6">
                {FREQUENCY_OPTIONS.map((freq) => (
                  <button
                    key={freq.id}
                    type="button"
                    onClick={() => setDonationReminderFrequency(freq.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                      donationReminderFrequency === freq.id
                        ? "bg-nu-green text-white border-nu-green"
                        : "bg-white text-slate-700 border-slate-200 hover:border-nu-green"
                    }`}
                  >
                    {freq.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => void testDonationReminder()}
                  className="ml-auto text-[11px] font-bold text-cta-amber-hover hover:underline cursor-pointer shrink-0"
                >
                  Uji Notifikasi
                </button>
              </div>
            )}
          </div>

          {notificationPermission === "denied" && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 leading-relaxed">
              Izin notifikasi di browser saat ini diblokir. Aktifkan kembali izin
              notifikasi pada pengaturan situs browser Anda (ikon gembok/info di
              bilah alamat) agar pengingat adzan dan donasi dapat muncul otomatis.
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-emerald-200 bg-emerald-50/60">
        <CardContent className="p-4 space-y-2.5">
          <p className="text-xs text-slate-700 leading-relaxed">
            Sempurnakan ibadah harian dengan berbagi sedekah atau menunaikan zakat
            secara resmi melalui NU Care-LAZISNU Kabupaten Jombang.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Link
              href={sedekahHref}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-nu-green hover:bg-nu-green-dark text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <IslamicDonation className="w-4 h-4" />
              <span>
                {schedule
                  ? `Sedekah ${schedule.currentPrayer.label}`
                  : "Tunaikan Sedekah"}
              </span>
            </Link>
            <Link
              href="/form-sedekah?jenis=zakat%20maal"
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-cta-amber hover:bg-cta-amber-hover text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Mosque filled className="w-4 h-4" />
              <span>Bayar Zakat Online</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
