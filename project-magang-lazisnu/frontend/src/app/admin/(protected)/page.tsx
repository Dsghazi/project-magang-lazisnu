"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Clock,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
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
  const { user, roles } = useAuth();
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
      setError(err instanceof Error ? err.message : "Gagal memuat ringkasan dashboard.");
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
  const maxTrend = Math.max(
    1,
    ...summary!.monthly_trend.map((m) => m.total)
  );

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0A4D2E] via-[#006837] to-emerald-700 text-white p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-0.5 rounded-full text-emerald-100">
            <ShieldCheck className="w-3.5 h-3.5" />
            {roles.map((r) => r.name).join(" • ") || "Administrator"}
          </span>
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold">
            Assalamualaikum, {user?.name}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl">
            Ringkasan penghimpunan ZIS, aktivitas administrator, dan kesiapan integrasi seluruh
            modul NU Care-LAZISNU Kabupaten Jombang.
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Total Dana Terhimpun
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
                Transaksi Donasi
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="font-heading text-2xl font-extrabold text-slate-900">
                {kpis.total_donations}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="emerald">{kpis.verified_donations} Sah</Badge>
                {kpis.pending_donations > 0 && (
                  <Badge variant="amber">{kpis.pending_donations} Menunggu</Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Kampanye &amp; Donatur
              </span>
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="font-heading text-2xl font-extrabold text-slate-900">
                {kpis.active_campaigns} Aktif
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
                Administrator &amp; Publikasi
              </span>
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="font-heading text-2xl font-extrabold text-slate-900">
                {kpis.active_admins} / {kpis.total_admins} Admin
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {kpis.total_news} berita terbit • {kpis.unread_messages} pesan belum dibaca
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row: Monthly Trend + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Tren Penghimpunan 6 Bulan Terakhir</CardTitle>
              <CardDescription>
                Akumulasi donasi terverifikasi per bulan dari seluruh kampanye aktif.
              </CardDescription>
            </div>
            <Badge variant="emerald">Live API</Badge>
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
            <CardTitle>Capaian per Kategori</CardTitle>
            <CardDescription>Perbandingan dana terkumpul terhadap target.</CardDescription>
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

      {/* Recent Donations & Recent Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Transaksi Donasi Terbaru</CardTitle>
              <CardDescription>6 donasi terakhir yang tercatat di sistem.</CardDescription>
            </div>
            <Link
              href="/admin/donasi"
              className="text-xs font-semibold text-[#006837] hover:underline inline-flex items-center gap-0.5"
            >
              Lihat modul <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {summary!.recent_donations.map((d) => (
                <div
                  key={d.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 text-xs hover:bg-slate-50/70 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[11px] text-[#006837]">
                        {d.invoice_number}
                      </span>
                      <Badge variant={d.status === "verified" ? "emerald" : "amber"}>
                        {d.status === "verified" ? "Terverifikasi" : "Menunggu"}
                      </Badge>
                    </div>
                    <p className="font-semibold text-slate-800 truncate mt-0.5">
                      {d.donor_name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {d.campaign_title}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-heading font-bold text-slate-900">
                      {formatRupiah(d.amount)}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {formatDateTime(d.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Log Aktivitas Terbaru</CardTitle>
              <CardDescription>Audit trail tindakan admin dan transaksi.</CardDescription>
            </div>
            <Link
              href="/admin/activity-logs"
              className="text-xs font-semibold text-[#006837] hover:underline inline-flex items-center gap-0.5"
            >
              Semua log <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {summary!.recent_activities.map((log) => (
                <div
                  key={log.id}
                  className="px-5 py-3 flex items-start gap-3 text-xs hover:bg-slate-50/70 transition"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#006837] flex items-center justify-center shrink-0 mt-0.5">
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-800 font-medium leading-snug">
                      {log.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[10px] text-slate-400">
                      <span className="font-semibold text-slate-600">
                        {log.user?.name || "Sistem / Publik"}
                      </span>
                      <span>•</span>
                      <span className="uppercase font-bold text-[#006837]">
                        {log.module}.{log.action}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(log.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Team Module Integration Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Kesiapan Integrasi Modul Tim (Anggota 1–4)</CardTitle>
          <CardDescription>
            Seluruh tabel database, autentikasi Sanctum, dan RBAC telah terhubung pada satu monorepo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {summary!.module_overview.map((mod) => (
              <div
                key={mod.owner}
                className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <Badge variant={mod.owner === "Anggota 1" ? "emerald" : "sky"}>
                    {mod.owner}
                  </Badge>
                  <span className="text-[10px] font-semibold text-slate-500">
                    {mod.status}
                  </span>
                </div>
                <p className="font-heading font-bold text-sm text-slate-900">
                  {mod.title}
                </p>
                <div className="space-y-1 pt-2 border-t border-slate-200/70">
                  {mod.metrics.map((m) => (
                    <div key={m.label} className="flex justify-between text-xs">
                      <span className="text-slate-500">{m.label}</span>
                      <strong className="text-slate-800">{m.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
