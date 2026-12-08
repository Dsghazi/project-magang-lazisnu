"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CalendarClock,
  Download,
  Eye,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Power,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Modal,
} from "@/components/ui";
import { formatCompactRupiah, formatDateTime, formatRupiah } from "@/lib/format";
import type { AdminDonationItem, AdminDonorItem, ApiMeta } from "@/types";

interface DonorSummaryMeta {
  total_donors?: number;
  active_donors?: number;
  routine_donors?: number;
  total_monthly_commitment?: number;
}

const ROUTINE_FILTERS = [
  { id: "all", label: "Semua Donatur" },
  { id: "routine", label: "Donatur Rutin" },
  { id: "non_routine", label: "Non-Rutin" },
];

const STATUS_FILTERS = [
  { id: "all", label: "Semua Status" },
  { id: "active", label: "Aktif" },
  { id: "inactive", label: "Nonaktif" },
];

export default function AdminDonorsPage() {
  return (
    <PermissionGuard permission="donations.manage">
      <AdminDonorsContent />
    </PermissionGuard>
  );
}

function AdminDonorsContent() {
  const { showToast } = useToast();

  const [donors, setDonors] = useState<AdminDonorItem[]>([]);
  const [meta, setMeta] = useState<ApiMeta & { summary?: DonorSummaryMeta }>({});
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [routineFilter, setRoutineFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState<AdminDonorItem | null>(null);
  const [donorDonations, setDonorDonations] = useState<AdminDonationItem[]>([]);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const loadDonors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminDonors({
        search: search.trim() || undefined,
        routine: routineFilter,
        status: statusFilter,
        page,
        per_page: 15,
      });
      setDonors(res.data);
      setMeta((res.meta as ApiMeta & { summary?: DonorSummaryMeta }) || {});
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat data donatur.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [page, routineFilter, search, showToast, statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadDonors();
    }, 0);
    return () => clearTimeout(t);
  }, [loadDonors]);

  const openDetail = async (donor: AdminDonorItem) => {
    setSelectedDonor(donor);
    setDonorDonations([]);
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const res = await api.getAdminDonorDetail(donor.id);
      setSelectedDonor(res.data.donor);
      setDonorDonations(res.data.donations);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat detail riwayat donatur.",
        "error"
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleStatus = async (donor: AdminDonorItem) => {
    setTogglingId(donor.id);
    try {
      const res = await api.toggleAdminDonorStatus(donor.id);
      setDonors((prev) => prev.map((d) => (d.id === donor.id ? res.data : d)));
      if (selectedDonor?.id === donor.id) {
        setSelectedDonor(res.data);
      }
      showToast(
        `Akun donatur ${donor.name} ${res.data.is_active ? "diaktifkan" : "dinonaktifkan"}.`,
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengubah status donatur.",
        "error"
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleExportCsv = () => {
    if (donors.length === 0) {
      showToast("Tidak ada data donatur untuk diekspor.", "info");
      return;
    }

    const headers = [
      "ID",
      "Nama",
      "Email",
      "No HP/WA",
      "Alamat",
      "Komitmen Bulanan (Rp)",
      "Jumlah Transaksi",
      "Transaksi Terverifikasi",
      "Total Donasi Terverifikasi (Rp)",
      "Status",
      "Tanggal Daftar",
    ];

    const escapeCsv = (val: string | number | null | undefined) => {
      const str = String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = donors.map((d) => [
      d.id,
      d.name,
      d.email || "-",
      d.phone || "-",
      d.address || "-",
      d.monthly_donation_amount ?? 0,
      d.donations_count,
      d.verified_donations_count,
      d.total_donated,
      d.is_active ? "Aktif" : "Nonaktif",
      d.created_at ? formatDateTime(d.created_at) : "-",
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `data-donatur-lazisnu-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("File CSV data donatur berhasil diunduh.", "success");
  };

  const buildWaUrl = (phone?: string | null, name?: string) => {
    if (!phone) return null;
    const digits = phone.replace(/\D/g, "");
    const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
    const text = encodeURIComponent(
      `Assalamualaikum ${name || "Sahabat Dermawan"}, terima kasih telah mendaftar sebagai donatur NU Care-LAZISNU Kabupaten Jombang.`
    );
    return `https://wa.me/${normalized}?text=${text}`;
  };

  const summary = meta.summary || {};

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-extrabold text-slate-900">
            Data Donatur Terdaftar
          </h2>
          <p className="text-xs text-slate-500">
            Kelola daftar donatur yang mendaftar akun, komitmen infak bulanan, dan riwayat donasinya.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportCsv}>
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Total Donatur Terdaftar</p>
              <p className="font-heading text-2xl font-extrabold text-slate-900 mt-1">
                {(summary.total_donors ?? 0).toLocaleString("id-ID")}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#006837] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Akun Aktif</p>
              <p className="font-heading text-2xl font-extrabold text-slate-900 mt-1">
                {(summary.active_donors ?? 0).toLocaleString("id-ID")}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Donatur Rutin Bulanan</p>
              <p className="font-heading text-2xl font-extrabold text-slate-900 mt-1">
                {(summary.routine_donors ?? 0).toLocaleString("id-ID")}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
              <CalendarClock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Potensi Komitmen / Bulan</p>
              <p className="font-heading text-2xl font-extrabold text-[#006837] mt-1">
                {formatCompactRupiah(summary.total_monthly_commitment ?? 0)}
              </p>
              <p className="text-[10px] text-slate-400">
                {formatRupiah(summary.total_monthly_commitment ?? 0)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#006837] flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {ROUTINE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setRoutineFilter(f.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    routineFilter === f.id
                      ? "bg-[#006837] text-white border-[#006837]"
                      : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(s.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    statusFilter === s.id
                      ? "bg-amber-500 text-white border-amber-500"
                      : "bg-white text-slate-600 border-slate-200 hover:border-amber-300"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama donatur, email, nomor HP/WA, atau alamat..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#006837]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Memuat data donatur...
            </div>
          ) : donors.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Belum ada data donatur yang sesuai filter.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-bold">Donatur</th>
                  <th className="py-3 px-4 font-bold">Kontak &amp; Alamat</th>
                  <th className="py-3 px-4 font-bold">Komitmen / Bln</th>
                  <th className="py-3 px-4 font-bold">Kontribusi</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donors.map((d) => {
                  const waUrl = buildWaUrl(d.phone, d.name);
                  return (
                    <tr key={d.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{d.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {d.email || (
                            <span className="italic text-slate-400">Tanpa akun email</span>
                          )}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Daftar: {d.created_at ? formatDateTime(d.created_at) : "-"}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-700">
                            {d.phone || "-"}
                          </span>
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Hubungi via WhatsApp"
                              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#006837] bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded-md"
                            >
                              <MessageCircle className="w-3 h-3" />
                              WA
                            </a>
                          )}
                        </div>
                        {d.address && (
                          <p className="text-[11px] text-slate-500 mt-0.5 max-w-[220px] truncate flex items-center gap-1">
                            <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                            <span className="truncate">{d.address}</span>
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {d.monthly_donation_amount && d.monthly_donation_amount > 0 ? (
                          <Badge variant="amber">
                            {formatRupiah(d.monthly_donation_amount)}
                          </Badge>
                        ) : (
                          <span className="text-[11px] text-slate-400">Tidak rutin</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-heading font-extrabold text-[#006837]">
                          {formatRupiah(d.total_donated)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {d.verified_donations_count} terverifikasi / {d.donations_count} transaksi
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={d.is_active ? "emerald" : "rose"}>
                          {d.is_active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => void openDetail(d)}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Detail
                          </Button>
                          <Button
                            size="xs"
                            variant={d.is_active ? "ghost" : "secondary"}
                            loading={togglingId === d.id}
                            onClick={() => void handleToggleStatus(d)}
                            title={d.is_active ? "Nonaktifkan akun" : "Aktifkan akun"}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {(meta.last_page ?? 1) > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Halaman {meta.current_page ?? 1} dari {meta.last_page ?? 1} (Total {meta.total ?? 0} donatur)
          </span>
          <div className="flex gap-2">
            <Button
              size="xs"
              variant="outline"
              disabled={(meta.current_page ?? 1) <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Sebelumnya
            </Button>
            <Button
              size="xs"
              variant="outline"
              disabled={(meta.current_page ?? 1) >= (meta.last_page ?? 1)}
              onClick={() => setPage((p) => p + 1)}
            >
              Berikutnya
            </Button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={selectedDonor?.name || "Detail Donatur"}
        subtitle={selectedDonor?.email || selectedDonor?.phone || "Profil & Riwayat Donasi"}
        maxWidthClass="max-w-2xl"
      >
        {selectedDonor && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
              <div>
                <p className="text-[11px] text-slate-500">Nomor HP / WhatsApp</p>
                <p className="font-bold text-slate-900 mt-0.5">{selectedDonor.phone || "-"}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Komitmen Bulanan</p>
                <p className="font-bold text-[#006837] mt-0.5">
                  {selectedDonor.monthly_donation_amount
                    ? formatRupiah(selectedDonor.monthly_donation_amount)
                    : "Tidak ada"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[11px] text-slate-500">Alamat Domisili</p>
                <p className="text-slate-800 mt-0.5">{selectedDonor.address || "-"}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Total Donasi Terverifikasi</p>
                <p className="font-heading font-extrabold text-sm text-[#006837] mt-0.5">
                  {formatRupiah(selectedDonor.total_donated)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Terakhir Login</p>
                <p className="text-slate-700 mt-0.5">
                  {selectedDonor.last_login_at
                    ? formatDateTime(selectedDonor.last_login_at)
                    : "Belum pernah login"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-heading font-bold text-xs text-slate-900">
                Riwayat Transaksi Donatur ({donorDonations.length})
              </h4>

              {detailLoading ? (
                <p className="text-slate-500 py-4 text-center">Memuat transaksi...</p>
              ) : donorDonations.length === 0 ? (
                <p className="text-slate-400 py-4 text-center bg-slate-50 rounded-xl">
                  Belum ada riwayat transaksi yang terhubung dengan akun ini.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-64 overflow-y-auto">
                  {donorDonations.map((trx) => (
                    <div
                      key={trx.id}
                      className="p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-[11px] text-[#006837]">
                            {trx.invoice_number}
                          </span>
                          <Badge
                            variant={
                              trx.status === "verified"
                                ? "emerald"
                                : trx.status === "rejected"
                                ? "rose"
                                : "amber"
                            }
                          >
                            {trx.status}
                          </Badge>
                        </div>
                        <p className="font-semibold text-slate-800 truncate mt-0.5">
                          {trx.zis_service_name || trx.campaign?.title || "Program Donasi"}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {trx.payment_method_name} •{" "}
                          {trx.created_at ? formatDateTime(trx.created_at) : "-"}
                        </p>
                      </div>
                      <p className="font-heading font-extrabold text-slate-900 shrink-0">
                        {formatRupiah(trx.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

