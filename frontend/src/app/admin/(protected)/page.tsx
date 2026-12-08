"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  HeartHandshake,
  Mail,
  MessageCircle,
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
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [chartMode, setChartMode] = useState<"monthly" | "yearly">("monthly");
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedZisFilter, setSelectedZisFilter] = useState<string>("all");

  const loadSummary = useCallback(async (year?: number, zisType?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getDashboardSummary({
        year: year ?? selectedYear,
        zis_type: zisType ?? selectedZisFilter,
      });
      setSummary(res.data);
      if (res.data.selected_year && !year) {
        setSelectedYear(res.data.selected_year);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat ringkasan dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedYear, selectedZisFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadSummary(selectedYear, selectedZisFilter);
    }, 0);
    return () => clearTimeout(t);
  }, [loadSummary, selectedYear, selectedZisFilter]);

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
          <Button size="sm" onClick={() => void loadSummary()}>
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
  const monthlyByYear = summary!.monthly_by_year || [];
  const yearlyTrend = summary!.yearly_trend || [];
  const availableYears = summary!.available_years || [new Date().getFullYear()];
  const analytics = summary!.analytics;

  const maxMonthlyByYear = Math.max(1, ...monthlyByYear.map((m) => m.total));
  const maxYearlyTrend = Math.max(1, ...yearlyTrend.map((y) => y.total));
  const periodTotal =
    chartMode === "monthly"
      ? monthlyByYear.reduce((acc, m) => acc + m.total, 0)
      : yearlyTrend.reduce((acc, y) => acc + y.total, 0);
  const periodCount =
    chartMode === "monthly"
      ? monthlyByYear.reduce((acc, m) => acc + m.count, 0)
      : yearlyTrend.reduce((acc, y) => acc + y.count, 0);

  const buildWaReminderUrl = (phone?: string | null, name?: string, amount?: number) => {
    if (!phone) return null;
    const digits = phone.replace(/\D/g, "");
    const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
    const text = encodeURIComponent(
      `Assalamualaikum ${name || "Sahabat Dermawan"}, semoga senantiasa diberikan keberkahan. Mengingatkan dengan hormat komitmen donasi rutin bulanan Anda sebesar ${formatRupiah(
        amount || 0
      )} bersama NU Care-LAZISNU Kabupaten Jombang bulan ini.`
    );
    return `https://wa.me/${normalized}?text=${text}`;
  };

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
          onClick={() => void loadSummary()}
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

      {/* Grafik Pendapatan Per Bulan (12 Bulan) & Per Tahun */}
      <Card>
        <CardHeader className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#006837]" />
              Grafik Pendapatan Donasi &amp; ZIS ({chartMode === "monthly" ? `Bulanan ${selectedYear}` : "Tahunan"})
            </CardTitle>
            <CardDescription>
              Total terverifikasi pada tampilan ini:{" "}
              <strong className="text-[#006837]">{formatRupiah(periodTotal)}</strong> ({periodCount} transaksi).
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setChartMode("monthly")}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  chartMode === "monthly"
                    ? "bg-[#006837] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Per Bulan
              </button>
              <button
                type="button"
                onClick={() => setChartMode("yearly")}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  chartMode === "yearly"
                    ? "bg-[#006837] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Per Tahun
              </button>
            </div>

            {chartMode === "monthly" && (
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                aria-label="Pilih Tahun"
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#006837]"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Tahun {yr}
                  </option>
                ))}
              </select>
            )}

            <select
              value={selectedZisFilter}
              onChange={(e) => setSelectedZisFilter(e.target.value)}
              aria-label="Filter Jenis Layanan"
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#006837]"
            >
              <option value="all">Semua Layanan &amp; Program</option>
              <option value="zakat_fitrah">Zakat Fitrah</option>
              <option value="zakat_maal">Zakat Maal</option>
              <option value="sedekah">Sedekah</option>
              <option value="fidyah">Fidyah</option>
              <option value="program_donasi">Program Donasi</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {chartMode === "monthly" ? (
            <div className="overflow-x-auto pb-1">
              <div className="min-w-[600px] grid grid-cols-12 gap-2 items-end h-56 pt-6">
                {monthlyByYear.map((m) => {
                  const heightPct = m.total > 0 ? Math.max(8, Math.round((m.total / maxMonthlyByYear) * 100)) : 4;
                  return (
                    <div
                      key={m.key}
                      className="flex flex-col items-center h-full justify-end group"
                    >
                      <span className="text-[10px] font-bold text-[#006837] mb-1 text-center leading-tight">
                        {m.total > 0 ? formatCompactRupiah(m.total) : "-"}
                      </span>
                      <div className="w-full max-w-[38px] flex-1 flex items-end">
                        <div
                          className={`w-full rounded-t-xl transition-all ${
                            m.total > 0
                              ? "bg-gradient-to-t from-[#006837] to-emerald-500 group-hover:from-[#0A4D2E] group-hover:to-[#006837]"
                              : "bg-slate-200/80"
                          }`}
                          style={{ height: `${heightPct}%` }}
                          title={`${m.month} ${selectedYear}: ${formatRupiah(m.total)} (${m.count} transaksi)`}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 mt-2 text-center">
                        {m.month}
                      </span>
                      <span className="text-[9px] text-slate-400">{m.count} trx</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div
              className="grid gap-4 items-end h-56 pt-6"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, yearlyTrend.length)}, minmax(0, 1fr))`,
              }}
            >
              {yearlyTrend.map((y) => {
                const heightPct = y.total > 0 ? Math.max(10, Math.round((y.total / maxYearlyTrend) * 100)) : 4;
                return (
                  <div
                    key={y.year}
                    className="flex flex-col items-center h-full justify-end group"
                  >
                    <span className="text-xs font-bold text-[#006837] mb-1.5 text-center leading-tight">
                      {y.total > 0 ? formatCompactRupiah(y.total) : "Rp 0"}
                    </span>
                    <div className="w-full max-w-[72px] flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-2xl transition-all ${
                          y.total > 0
                            ? "bg-gradient-to-t from-[#0A4D2E] via-[#006837] to-amber-500/80 group-hover:opacity-90"
                            : "bg-slate-200/80"
                        }`}
                        style={{ height: `${heightPct}%` }}
                        title={`Tahun ${y.year}: ${formatRupiah(y.total)} (${y.count} transaksi)`}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-700 mt-2 text-center">
                      {y.label}
                    </span>
                    <span className="text-[10px] text-slate-400">{y.count} transaksi</span>
                  </div>
                );
              })}
            </div>
          )}

          {analytics && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="text-[11px] text-slate-500">Pertumbuhan Bulan Ini vs Bulan Lalu (MoM)</p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {formatRupiah(analytics.this_month_total)}{" "}
                    <span className="font-normal text-slate-400">
                      (lalu: {formatCompactRupiah(analytics.last_month_total)})
                    </span>
                  </p>
                </div>
                {analytics.mom_growth_percent !== null ? (
                  <Badge variant={analytics.mom_growth_percent >= 0 ? "emerald" : "rose"}>
                    {analytics.mom_growth_percent >= 0 ? (
                      <ArrowUpRight className="w-3 h-3" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3" />
                    )}
                    {analytics.mom_growth_percent >= 0 ? "+" : ""}
                    {analytics.mom_growth_percent}%
                  </Badge>
                ) : (
                  <Badge variant="slate">Data Baru</Badge>
                )}
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="text-[11px] text-slate-500">Pertumbuhan Tahun Ini vs Tahun Lalu (YoY)</p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {formatRupiah(analytics.this_year_total)}{" "}
                    <span className="font-normal text-slate-400">
                      (lalu: {formatCompactRupiah(analytics.last_year_total)})
                    </span>
                  </p>
                </div>
                {analytics.yoy_growth_percent !== null ? (
                  <Badge variant={analytics.yoy_growth_percent >= 0 ? "emerald" : "rose"}>
                    {analytics.yoy_growth_percent >= 0 ? (
                      <ArrowUpRight className="w-3 h-3" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3" />
                    )}
                    {analytics.yoy_growth_percent >= 0 ? "+" : ""}
                    {analytics.yoy_growth_percent}%
                  </Badge>
                ) : (
                  <Badge variant="slate">Data Baru</Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analisa Data & Insight Pengelolaan ZIS */}
      {analytics && (
        <div className="space-y-6">
          {/* 4 Kartu Insight Utama */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <Card>
              <CardContent className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500">Rasio Verifikasi Transaksi</p>
                <p className="font-heading text-2xl font-extrabold text-[#006837]">
                  {analytics.conversion_rate}%
                </p>
                <p className="text-[11px] text-slate-400">
                  {kpis.verified_donations} verified • {kpis.pending_donations} pending •{" "}
                  {kpis.rejected_donations ?? 0} ditolak
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500">Rata-rata Nominal Donasi</p>
                <p className="font-heading text-2xl font-extrabold text-slate-900">
                  {formatCompactRupiah(analytics.average_donation)}
                </p>
                <p className="text-[11px] text-slate-400">
                  {formatRupiah(analytics.average_donation)} per transaksi
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500">Donasi Tunggal Tertinggi</p>
                <p className="font-heading text-2xl font-extrabold text-[#D97706]">
                  {formatCompactRupiah(analytics.highest_donation)}
                </p>
                <p className="text-[11px] text-slate-400">
                  {formatRupiah(analytics.highest_donation)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500">Donatur Daftar Akun</p>
                  <Users className="w-4 h-4 text-[#006837]" />
                </div>
                <p className="font-heading text-2xl font-extrabold text-slate-900">
                  {(kpis.registered_donors ?? 0).toLocaleString("id-ID")}
                </p>
                <p className="text-[11px] text-slate-400">
                  <Link href="/admin/donors" className="text-[#006837] font-semibold hover:underline">
                    Kelola Data Donatur →
                  </Link>
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Metode Pembayaran + Top Donatur */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#006837]" />
                  Performa Metode Pembayaran
                </CardTitle>
                <CardDescription>
                  Distribusi nominal dan frekuensi transaksi terverifikasi berdasarkan kanal pembayaran.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3.5">
                {analytics.payment_method_breakdown.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">
                    Belum ada transaksi terverifikasi.
                  </p>
                ) : (
                  analytics.payment_method_breakdown.map((pm) => (
                    <div key={pm.method} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-bold text-slate-800 truncate">{pm.name}</span>
                        <span className="font-semibold text-[#006837] shrink-0">
                          {pm.share_percent}% ({pm.count} trx)
                        </span>
                      </div>
                      <ProgressBar value={pm.share_percent} size="xs" />
                      <p className="text-[11px] text-slate-500 text-right">
                        {formatRupiah(pm.total)}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#D97706]" />
                  Top 5 Donatur Terverifikasi
                </CardTitle>
                <CardDescription>
                  Muzakki dan donatur non-anonim dengan kontribusi terbesar.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {analytics.top_donors.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">
                    Belum ada data donatur terverifikasi non-anonim.
                  </p>
                ) : (
                  analytics.top_donors.map((td, idx) => (
                    <div
                      key={`${td.name}-${idx}`}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-[#006837] text-white font-heading font-extrabold text-[11px] flex items-center justify-center shrink-0">
                          #{idx + 1}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-slate-900 truncate">{td.name}</p>
                            {td.is_registered && <Badge variant="emerald">Terdaftar</Badge>}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">
                            {td.transactions_count} transaksi terverifikasi
                            {td.phone ? ` • ${td.phone}` : ""}
                          </p>
                        </div>
                      </div>
                      <p className="font-heading font-extrabold text-[#006837] shrink-0">
                        {formatRupiah(td.total_amount)}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Tindak Lanjut Operasional: Kampanye Mendesak & Donatur Rutin */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                    Kampanye Butuh Perhatian
                  </CardTitle>
                  <CardDescription>
                    Program aktif dengan sisa waktu ≤ 14 hari &amp; capaian masih di bawah 50%.
                  </CardDescription>
                </div>
                <Link
                  href="/admin/campaigns"
                  className="text-xs font-semibold text-[#006837] hover:underline shrink-0"
                >
                  Kelola
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {analytics.campaigns_needing_attention.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-emerald-50/70 border border-emerald-100 rounded-xl p-3.5 text-center">
                    Semua kampanye aktif berjalan dengan progres yang baik.
                  </p>
                ) : (
                  analytics.campaigns_needing_attention.map((c) => (
                    <div
                      key={c.id}
                      className="p-3 rounded-2xl border border-amber-200/80 bg-amber-50/40 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-slate-900 truncate">{c.title}</p>
                        <Badge variant="amber">Sisa {c.days_left} hari</Badge>
                      </div>
                      <ProgressBar value={c.percentage} size="xs" />
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>
                          {formatRupiah(c.collected_amount)} / {formatCompactRupiah(c.target_amount)}
                        </span>
                        <span className="font-bold text-[#D97706]">{c.percentage}%</span>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-[#006837]" />
                    Pengingat Donatur Rutin Bulan Ini
                  </CardTitle>
                  <CardDescription>
                    Donatur berkomitmen bulanan yang belum tercatat berdonasi di bulan ini.
                  </CardDescription>
                </div>
                <Link
                  href="/admin/donors"
                  className="text-xs font-semibold text-[#006837] hover:underline shrink-0"
                >
                  Data Donatur
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {analytics.routine_donors_pending_this_month.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-emerald-50/70 border border-emerald-100 rounded-xl p-3.5 text-center">
                    Seluruh donatur rutin aktif sudah berdonasi bulan ini atau belum ada jadwal rutin.
                  </p>
                ) : (
                  analytics.routine_donors_pending_this_month.map((rd) => {
                    const waUrl = buildWaReminderUrl(rd.phone, rd.name, rd.monthly_donation_amount);
                    return (
                      <div
                        key={rd.id}
                        className="p-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{rd.name}</p>
                          <p className="text-[11px] text-slate-500">
                            Komitmen:{" "}
                            <strong className="text-[#006837]">
                              {formatRupiah(rd.monthly_donation_amount)}/bln
                            </strong>
                          </p>
                        </div>
                        {waUrl ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-[#006837] font-bold text-[11px] px-2.5 py-1.5 rounded-xl shrink-0 transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Sapa WA
                          </a>
                        ) : (
                          <Badge variant="slate">Tanpa No. WA</Badge>
                        )}
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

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
