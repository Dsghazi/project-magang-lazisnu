"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Mail,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ProgressBar,
} from "@/components/ui";
import {
  formatCompactRupiah,
  formatDateTime,
  formatRupiah,
} from "@/lib/format";
import type { DashboardSummary } from "@/types";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getDashboardSummary();
      setSummary(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat ringkasan dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadSummary();
    }, 0);
    return () => clearTimeout(t);
  }, [loadSummary]);

  if (loading && !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl bg-white border border-slate-200/80 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (error && !summary) {
    return (
      <Card>
        <CardContent className="py-10 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-600">{error}</p>
          <Button size="sm" onClick={loadSummary}>
            Coba Muat Ulang
          </Button>
        </CardContent>
      </Card>
    );
  }

  const kpis = summary!.kpis;
  const zisBreakdown = summary!.zis_breakdown || {
    zakat_fitrah: 0,
    zakat_maal: 0,
    sedekah: 0,
    fidyah: 0,
    program_donasi: 0,
  };
  const maxTrend = Math.max(1, ...summary!.monthly_trend.map((m) => m.total));

  const zisCards = [
    { label: "Zakat Fitrah", value: zisBreakdown.zakat_fitrah, href: "/admin/donations?zis_type=zakat_fitrah" },
    { label: "Zakat Maal", value: zisBreakdown.zakat_maal, href: "/admin/donations?zis_type=zakat_maal" },
    { label: "Sedekah", value: zisBreakdown.sedekah, href: "/admin/donations?zis_type=sedekah" },
    { label: "Fidyah", value: zisBreakdown.fidyah, href: "/admin/donations?zis_type=fidyah" },
    { label: "Program Donasi", value: zisBreakdown.program_donasi, href: "/admin/campaigns" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0A4D2E] via-[#006837] to-emerald-700 text-white p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-0.5 rounded-full text-amber-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            Administrator Portal NU Care-LAZISNU Jombang
          </span>
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold">
            Assalamualaikum, {user?.name || "Administrator"}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl">
            Pantau penghimpunan Zakat Fitrah, Zakat Maal, Sedekah, Fidyah, verifikasi bukti
            pembayaran, program donasi, dan publikasi portal resmi Kabupaten Jombang.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={loadSummary}
          loading={loading}
          className="shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          Segarkan Data
        </Button>
      </div>

      {/* Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Total Penghimpunan Dana
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#006837] flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="font-heading text-2xl font-extrabold text-slate-900">
                {formatCompactRupiah(kpis.total_collected)}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {formatRupiah(kpis.total_collected)} ({kpis.collection_progress}% dari target)
              </p>
            </div>
            <ProgressBar value={kpis.collection_progress} size="xs" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Status Transaksi ZIS
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="font-heading text-2xl font-extrabold text-slate-900">
                {kpis.verified_donations} Terverifikasi
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <Badge variant={kpis.pending_donations > 0 ? "amber" : "emerald"}>
                  {kpis.pending_donations} Menunggu Verifikasi
                </Badge>
                {(kpis.waiting_confirmation ?? 0) > 0 && (
                  <Badge variant="sky">
                    {kpis.waiting_confirmation} Bukti Terunggah
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Program &amp; Donatur
              </span>
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="font-heading text-2xl font-extrabold text-slate-900">
                {kpis.active_campaigns} Program Aktif
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {kpis.total_donors.toLocaleString("id-ID")} donatur • {kpis.total_zis_services} layanan ZIS
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Pesan Masuk &amp; Berita
              </span>
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="font-heading text-2xl font-extrabold text-slate-900">
                {kpis.unread_messages} Pesan Baru
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {kpis.total_news} berita terbit •{" "}
                <Link href="/admin/settings" className="text-[#006837] font-semibold hover:underline">
                  Buka Kotak Masuk
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ZIS Breakdown Row */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Ringkasan Penghimpunan per Layanan ZIS &amp; Program</CardTitle>
            <CardDescription>
              Akumulasi dana terverifikasi dari Zakat Fitrah, Zakat Maal, Sedekah, Fidyah, dan Program Donasi.
            </CardDescription>
          </div>
          <Link
            href="/admin/donations"
            className="text-xs font-semibold text-[#006837] hover:underline inline-flex items-center gap-0.5"
          >
            Kelola Transaksi <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {zisCards.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 hover:bg-emerald-50/60 hover:border-emerald-300 transition space-y-1"
              >
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  {item.label}
                </p>
                <p className="font-heading font-extrabold text-base text-[#006837]">
                  {formatCompactRupiah(item.value)}
                </p>
                <p className="text-[10px] text-slate-400">{formatRupiah(item.value)}</p>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Charts Row: Monthly Trend + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#006837]" />
                Tren Penghimpunan 6 Bulan Terakhir
              </CardTitle>
              <CardDescription>
                Akumulasi donasi terverifikasi per bulan dari seluruh layanan ZIS &amp; program.
              </CardDescription>
            </div>
            <Badge variant="emerald">Live Database</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-52 pt-6">
              {summary!.monthly_trend.map((m) => {
                const heightPct = Math.max(8, Math.round((m.total / maxTrend) * 100));
                return (
                  <div
                    key={m.key}
                    className="flex flex-col items-center h-full justify-end group"
                  >
                    <span className="text-[10px] font-bold text-[#006837] mb-1.5 text-center leading-tight">
                      {formatCompactRupiah(m.total)}
                    </span>
                    <div className="w-full max-w-[48px] flex-1 flex items-end">
                      <div
                        className="w-full rounded-t-xl bg-gradient-to-t from-[#006837] to-emerald-500 group-hover:from-[#0A4D2E] group-hover:to-[#006837] transition-all"
                        style={{ height: `${heightPct}%` }}
                        title={`${m.month}: ${formatRupiah(m.total)} (${m.count} transaksi)`}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 mt-2 text-center">
                      {m.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Capaian Program Donasi</CardTitle>
            <CardDescription>Progres dana terkumpul terhadap target program.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {summary!.category_breakdown.map((cat) => (
              <div key={cat.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">{cat.category}</span>
                  <span className="font-semibold text-[#006837]">{cat.percentage}%</span>
                </div>
                <ProgressBar value={cat.percentage} size="sm" />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>{formatRupiah(cat.collected_amount)}</span>
                  <span>{cat.campaigns_count} program</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Donations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Transaksi Donasi Terbaru</CardTitle>
            <CardDescription>
              6 transaksi ZIS &amp; donasi terakhir. Verifikasi bukti transfer melalui menu Transaksi &amp; Konfirmasi.
            </CardDescription>
          </div>
          <Link
            href="/admin/donations"
            className="text-xs font-semibold text-[#006837] hover:underline inline-flex items-center gap-0.5"
          >
            Lihat Semua Transaksi <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {summary!.recent_donations.map((d) => (
              <div
                key={d.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs hover:bg-slate-50/70 transition"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-[11px] text-[#006837]">
                      {d.invoice_number}
                    </span>
                    <Badge
                      variant={
                        d.status === "verified"
                          ? "emerald"
                          : d.status === "rejected"
                          ? "rose"
                          : "amber"
                      }
                    >
                      {d.status === "verified"
                        ? "Verified"
                        : d.status === "rejected"
                        ? "Ditolak"
                        : "Pending"}
                    </Badge>
                    {d.payment_confirmed_at && d.status === "pending" && (
                      <Badge variant="sky">Bukti Terunggah</Badge>
                    )}
                  </div>
                  <p className="font-semibold text-slate-800 truncate mt-0.5">
                    {d.donor_name} • {d.zis_service_name || d.campaign_title}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {d.payment_method_name}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-heading font-extrabold text-sm text-slate-900">
                    {formatRupiah(d.amount)}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDateTime(d.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
