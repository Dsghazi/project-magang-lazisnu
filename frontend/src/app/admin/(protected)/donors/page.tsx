"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  Download,
  Eye,
  FileSpreadsheet,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Power,
  Printer,
  Search,
  UserCheck,
  Users,
  X,
} from "@/components/icons";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
import { DonorAvatar } from "@/components/public/DonorAvatar";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Modal,
} from "@/components/ui";
import { downloadCsvFile, formatPercentForCsv, formatPhoneForCsv } from "@/lib/csv";
import { downloadExcelWorkbook, type ExcelRow } from "@/lib/excelExport";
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

  const summary = meta.summary || {};

  const pageRecap = useMemo(() => {
    let activeCount = 0;
    let inactiveCount = 0;
    let routineCount = 0;
    let nonRoutineCount = 0;
    let totalCommitment = 0;
    let totalDonationsCount = 0;
    let totalVerifiedDonationsCount = 0;
    let totalDonated = 0;

    for (const d of donors) {
      if (d.is_active) activeCount += 1;
      else inactiveCount += 1;

      const commitment = d.monthly_donation_amount ?? 0;
      if (commitment > 0) {
        routineCount += 1;
        totalCommitment += commitment;
      } else {
        nonRoutineCount += 1;
      }

      totalDonationsCount += d.donations_count ?? 0;
      totalVerifiedDonationsCount += d.verified_donations_count ?? 0;
      totalDonated += d.total_donated ?? 0;
    }

    return {
      totalCount: donors.length,
      activeCount,
      inactiveCount,
      routineCount,
      nonRoutineCount,
      totalCommitment,
      totalDonationsCount,
      totalVerifiedDonationsCount,
      totalDonated,
    };
  }, [donors]);

  const handleExportCsv = () => {
    if (donors.length === 0) {
      showToast("Tidak ada data donatur untuk diekspor.", "info");
      return;
    }

    const activeRoutineLabel =
      ROUTINE_FILTERS.find((f) => f.id === routineFilter)?.label || "Semua Donatur";
    const activeStatusLabel =
      STATUS_FILTERS.find((s) => s.id === statusFilter)?.label || "Semua Status";
    const filterInfo = [
      `Tipe: ${activeRoutineLabel}`,
      `Status: ${activeStatusLabel}`,
      search.trim() ? `Pencarian: "${search.trim()}"` : null,
      `Halaman: ${page}`,
    ]
      .filter(Boolean)
      .join(" | ");

    const preambleRows: Array<Array<string | number>> = [
      ["LAPORAN REKAP DATA DONATUR TERDAFTAR"],
      ["Lembaga", "NU Care-LAZISNU Kabupaten Jombang"],
      ["Tanggal Ekspor", formatDateTime(new Date().toISOString())],
      ["Filter Aktif", filterInfo],
      [
        "Total Data Terekspor",
        `${pageRecap.totalCount} donatur (Total Donasi Terverifikasi: ${formatRupiah(pageRecap.totalDonated)})`,
      ],
      [],
      ["A. DAFTAR RINCIAN DATA DONATUR"],
    ];

    const headers = [
      "No",
      "ID Donatur",
      "Nomor NPWZ",
      "Nama Lengkap",
      "Email",
      "No. HP / WhatsApp",
      "Alamat",
      "Tipe Donatur",
      "Komitmen Bulanan (Rp)",
      "Total Transaksi",
      "Transaksi Terverifikasi",
      "Total Donasi Terverifikasi (Rp)",
      "Status Akun",
      "Tanggal Daftar",
    ];

    const rows = donors.map((d, idx) => {
      const commitment = d.monthly_donation_amount ?? 0;
      return [
        idx + 1,
        d.id,
        d.npwz || "-",
        d.name,
        d.email || "-",
        formatPhoneForCsv(d.phone),
        d.address || "-",
        commitment > 0 ? "Donatur Rutin" : "Non-Rutin",
        commitment,
        d.donations_count,
        d.verified_donations_count,
        d.total_donated,
        d.is_active ? "Aktif" : "Nonaktif",
        d.created_at ? formatDateTime(d.created_at) : "-",
      ];
    });

    const totalDbDonors = summary.total_donors ?? pageRecap.totalCount;
    const totalDbActive = summary.active_donors ?? pageRecap.activeCount;
    const totalDbInactive = Math.max(0, totalDbDonors - totalDbActive);
    const totalDbRoutine = summary.routine_donors ?? pageRecap.routineCount;
    const totalDbNonRoutine = Math.max(0, totalDbDonors - totalDbRoutine);
    const totalDbCommitment =
      summary.total_monthly_commitment ?? pageRecap.totalCommitment;

    const summaryRows: Array<Array<string | number>> = [
      [],
      ["B. REKAPITULASI DATA DONATUR (DATA TEREKSPOR)"],
      [
        "Keterangan",
        "Jumlah",
        "Persentase",
        "Nominal (Rp)",
        "Catatan",
      ],
      [
        "Total Donatur Terekspor",
        pageRecap.totalCount,
        "100%",
        pageRecap.totalDonated,
        `Total ${pageRecap.totalDonationsCount} transaksi (${pageRecap.totalVerifiedDonationsCount} terverifikasi)`,
      ],
      [
        "Akun Aktif",
        pageRecap.activeCount,
        formatPercentForCsv(pageRecap.activeCount, pageRecap.totalCount),
        "-",
        "Dapat login & bertransaksi",
      ],
      [
        "Akun Nonaktif",
        pageRecap.inactiveCount,
        formatPercentForCsv(pageRecap.inactiveCount, pageRecap.totalCount),
        "-",
        "Akses akun sedang dinonaktifkan",
      ],
      [
        "Donatur Rutin Bulanan",
        pageRecap.routineCount,
        formatPercentForCsv(pageRecap.routineCount, pageRecap.totalCount),
        pageRecap.totalCommitment,
        "Potensi komitmen donasi per bulan",
      ],
      [
        "Donatur Non-Rutin",
        pageRecap.nonRoutineCount,
        formatPercentForCsv(pageRecap.nonRoutineCount, pageRecap.totalCount),
        0,
        "Belum mengatur komitmen bulanan",
      ],
      [],
      ["C. RINGKASAN KESELURUHAN DATABASE DONATUR"],
      [
        "Keterangan",
        "Jumlah",
        "Persentase",
        "Nominal (Rp)",
      ],
      [
        "Total Seluruh Donatur Terdaftar",
        totalDbDonors,
        "100%",
        "-",
      ],
      [
        "Total Akun Aktif",
        totalDbActive,
        formatPercentForCsv(totalDbActive, totalDbDonors),
        "-",
      ],
      [
        "Total Akun Nonaktif",
        totalDbInactive,
        formatPercentForCsv(totalDbInactive, totalDbDonors),
        "-",
      ],
      [
        "Total Donatur Rutin Bulanan",
        totalDbRoutine,
        formatPercentForCsv(totalDbRoutine, totalDbDonors),
        totalDbCommitment,
      ],
      [
        "Total Donatur Non-Rutin",
        totalDbNonRoutine,
        formatPercentForCsv(totalDbNonRoutine, totalDbDonors),
        0,
      ],
    ];

    downloadCsvFile(
      `rekap-data-donatur-lazisnu-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows,
      summaryRows,
      preambleRows
    );
    showToast("File CSV rekap data donatur berhasil diunduh.", "success");
  };

  const handleExportExcel = () => {
    if (donors.length === 0) {
      showToast("Tidak ada data donatur untuk diekspor.", "info");
      return;
    }

    const activeRoutineLabel =
      ROUTINE_FILTERS.find((f) => f.id === routineFilter)?.label || "Semua Donatur";
    const activeStatusLabel =
      STATUS_FILTERS.find((s) => s.id === statusFilter)?.label || "Semua Status";
    const filterInfo = [
      `Tipe: ${activeRoutineLabel}`,
      `Status: ${activeStatusLabel}`,
      search.trim() ? `Pencarian: "${search.trim()}"` : null,
      `Halaman: ${page}`,
    ]
      .filter(Boolean)
      .join(" | ");

    const totalDbDonors = summary.total_donors ?? pageRecap.totalCount;
    const totalDbActive = summary.active_donors ?? pageRecap.activeCount;
    const totalDbInactive = Math.max(0, totalDbDonors - totalDbActive);
    const totalDbRoutine = summary.routine_donors ?? pageRecap.routineCount;
    const totalDbNonRoutine = Math.max(0, totalDbDonors - totalDbRoutine);
    const totalDbCommitment =
      summary.total_monthly_commitment ?? pageRecap.totalCommitment;

    const pct = (part: number, total: number) => (total > 0 ? part / total : 0);

    const summarySheetRows: ExcelRow[] = [
      {
        variant: "title",
        mergeAcross: 4,
        cells: ["LAPORAN REKAP DATA DONATUR TERDAFTAR"],
      },
      {
        variant: "meta",
        mergeAcross: 4,
        cells: ["NU Care-LAZISNU Kabupaten Jombang — Basis Data Donatur & Komitmen"],
      },
      { variant: "meta", cells: ["Tanggal Ekspor", formatDateTime(new Date().toISOString())] },
      { variant: "meta", cells: ["Filter Aktif", filterInfo] },
      { variant: "blank", cells: [] },
      {
        variant: "section",
        mergeAcross: 4,
        cells: ["A. REKAPITULASI DATA DONATUR (HALAMAN TEREKSPOR)"],
      },
      {
        variant: "header",
        cells: ["Keterangan", "Jumlah", "Persentase", "Nominal (Rp)", "Catatan"],
      },
      {
        variant: "data",
        cells: [
          "Akun Aktif",
          { value: pageRecap.activeCount, format: "number" },
          { value: pct(pageRecap.activeCount, pageRecap.totalCount), format: "percent" },
          "-",
          "Dapat login & bertransaksi",
        ],
      },
      {
        variant: "zebra",
        cells: [
          "Akun Nonaktif",
          { value: pageRecap.inactiveCount, format: "number" },
          { value: pct(pageRecap.inactiveCount, pageRecap.totalCount), format: "percent" },
          "-",
          "Akses akun sedang dinonaktifkan",
        ],
      },
      {
        variant: "data",
        cells: [
          "Donatur Rutin Bulanan",
          { value: pageRecap.routineCount, format: "number" },
          { value: pct(pageRecap.routineCount, pageRecap.totalCount), format: "percent" },
          { value: pageRecap.totalCommitment, format: "currency" },
          "Potensi komitmen infak per bulan",
        ],
      },
      {
        variant: "zebra",
        cells: [
          "Donatur Non-Rutin",
          { value: pageRecap.nonRoutineCount, format: "number" },
          { value: pct(pageRecap.nonRoutineCount, pageRecap.totalCount), format: "percent" },
          { value: 0, format: "currency" },
          "Belum mengatur komitmen bulanan",
        ],
      },
      {
        variant: "total",
        cells: [
          "TOTAL DONATUR TEREKSPOR",
          { value: pageRecap.totalCount, format: "number" },
          { value: 1, format: "percent" },
          { value: pageRecap.totalDonated, format: "currency" },
          `${pageRecap.totalDonationsCount} trx (${pageRecap.totalVerifiedDonationsCount} terverifikasi)`,
        ],
      },
      { variant: "blank", cells: [] },
      {
        variant: "section",
        mergeAcross: 4,
        cells: ["B. RINGKASAN KESELURUHAN DATABASE DONATUR"],
      },
      {
        variant: "header",
        cells: ["Keterangan", "Jumlah", "Persentase", "Komitmen Bulanan (Rp)", "Catatan"],
      },
      {
        variant: "data",
        cells: [
          "Total Akun Aktif",
          { value: totalDbActive, format: "number" },
          { value: pct(totalDbActive, totalDbDonors), format: "percent" },
          "-",
          "Status aktif di seluruh database",
        ],
      },
      {
        variant: "zebra",
        cells: [
          "Total Akun Nonaktif",
          { value: totalDbInactive, format: "number" },
          { value: pct(totalDbInactive, totalDbDonors), format: "percent" },
          "-",
          "Akun dinonaktifkan oleh admin",
        ],
      },
      {
        variant: "data",
        cells: [
          "Total Donatur Rutin Bulanan",
          { value: totalDbRoutine, format: "number" },
          { value: pct(totalDbRoutine, totalDbDonors), format: "percent" },
          { value: totalDbCommitment, format: "currency" },
          "Total potensi komitmen rutin per bulan",
        ],
      },
      {
        variant: "zebra",
        cells: [
          "Total Donatur Non-Rutin",
          { value: totalDbNonRoutine, format: "number" },
          { value: pct(totalDbNonRoutine, totalDbDonors), format: "percent" },
          { value: 0, format: "currency" },
          "Donatur insidental",
        ],
      },
      {
        variant: "total",
        cells: [
          "TOTAL SELURUH DONATUR TERDAFTAR",
          { value: totalDbDonors, format: "number" },
          { value: 1, format: "percent" },
          { value: totalDbCommitment, format: "currency" },
          "Seluruh database donatur aktif & nonaktif",
        ],
      },
    ];

    const detailRows: ExcelRow[] = [
      {
        variant: "title",
        mergeAcross: 13,
        cells: ["DAFTAR DONATUR TERDAFTAR — NU CARE-LAZISNU JOMBANG"],
      },
      {
        variant: "meta",
        mergeAcross: 13,
        cells: [`Tanggal Ekspor: ${formatDateTime(new Date().toISOString())} | ${filterInfo}`],
      },
      { variant: "blank", cells: [] },
      {
        variant: "header",
        cells: [
          "No",
          "ID Donatur",
          "Nomor NPWZ",
          "Nama Lengkap",
          "Email",
          "No. HP / WhatsApp",
          "Alamat",
          "Tipe Donatur",
          "Komitmen Bulanan (Rp)",
          "Total Transaksi",
          "Terverifikasi",
          "Total Donasi Terverifikasi (Rp)",
          "Status Akun",
          "Tanggal Daftar",
        ],
      },
      ...donors.map((d, idx): ExcelRow => {
        const commitment = d.monthly_donation_amount ?? 0;
        return {
          variant: idx % 2 === 1 ? "zebra" : "data",
          cells: [
            { value: idx + 1, format: "number", align: "center" },
            { value: d.id, format: "number", align: "center" },
            d.npwz || "-",
            d.name,
            d.email || "-",
            d.phone || "-",
            d.address || "-",
            commitment > 0 ? "Donatur Rutin" : "Non-Rutin",
            { value: commitment, format: "currency" },
            { value: d.donations_count, format: "number" },
            { value: d.verified_donations_count, format: "number" },
            { value: d.total_donated, format: "currency" },
            { value: d.is_active ? "Aktif" : "Nonaktif", align: "center" },
            d.created_at ? formatDateTime(d.created_at) : "-",
          ],
        };
      }),
      {
        variant: "total",
        cells: [
          "",
          "",
          "",
          `TOTAL (${pageRecap.totalCount} donatur)`,
          "",
          "",
          "",
          "",
          { value: pageRecap.totalCommitment, format: "currency" },
          { value: pageRecap.totalDonationsCount, format: "number" },
          { value: pageRecap.totalVerifiedDonationsCount, format: "number" },
          { value: pageRecap.totalDonated, format: "currency" },
          "",
          "",
        ],
      },
    ];

    downloadExcelWorkbook(
      `rekap-data-donatur-lazisnu-${new Date().toISOString().slice(0, 10)}.xlsx`,
      [
        { name: "Ringkasan Donatur", rows: summarySheetRows },
        {
          name: "Daftar Donatur",
          rows: detailRows,
          freezeRow: 4,
          autoFilterRange: "A4:N4",
        },
      ]
    );
    showToast("Laporan Excel (.xlsx) data donatur berhasil diunduh.", "success");
  };

  const handlePrintNpwz = async () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showToast("Izinkan pop-up browser untuk mencetak daftar NPWZ.", "error");
      return;
    }

    printWindow.document.write(
      "<!doctype html><html lang='id'><head><title>Daftar NPWZ</title></head><body><p>Memuat data NPWZ...</p></body></html>"
    );

    try {
      const params = {
        search: search.trim() || undefined,
        status: statusFilter,
        routine: routineFilter,
        page: 1,
        per_page: 100,
      };
      const first = await api.getAdminDonors(params);
      const allDonors = [...first.data];
      const lastPage = Math.max(1, Number(first.meta?.last_page ?? 1));

      for (let currentPage = 2; currentPage <= lastPage; currentPage += 1) {
        const nextPage = await api.getAdminDonors({ ...params, page: currentPage });
        allDonors.push(...nextPage.data);
      }

      const escapeHtml = (value: string) =>
        value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");

      const rows = allDonors
        .map((donor, index) =>
          "<tr>" +
          "<td>" + (index + 1) + "</td>" +
          '<td class="npwz">' + escapeHtml(donor.npwz || "-") + "</td>" +
          "<td>" + escapeHtml(donor.name) + "</td>" +
          "<td>" + escapeHtml(donor.phone || "-") + "</td>" +
          "<td>" + escapeHtml(donor.npwz_registered_at ? formatDateTime(donor.npwz_registered_at) : "-") + "</td>" +
          "<td>" + (donor.npwz ? (donor.is_active ? "Aktif" : "Nonaktif") : "Belum diterbitkan") + "</td>" +
          "</tr>"
        )
        .join("");

      const filterLabel = [
        search.trim() ? "Pencarian: " + search.trim() : "Semua donatur",
        STATUS_FILTERS.find((item) => item.id === statusFilter)?.label || "Semua status",
        ROUTINE_FILTERS.find((item) => item.id === routineFilter)?.label || "Semua tipe",
      ].map(escapeHtml).join(" · ");

      const html =
        "<!doctype html><html lang='id'><head><meta charset='utf-8' />" +
        "<title>Daftar NPWZ - NU Care-LAZISNU Jombang</title>" +
        "<style>" +
        "body{font-family:Arial,sans-serif;color:#172b24;padding:24px}" +
        "h1{font-size:20px;margin:0 0 6px}" +
        "p{font-size:11px;color:#53645d;margin:4px 0 16px}" +
        "table{width:100%;border-collapse:collapse;font-size:11px}" +
        "th,td{border:1px solid #cbd5d1;padding:8px;text-align:left}" +
        "th{background:#e9f5ef}.npwz{font-family:Consolas,monospace;font-weight:bold}" +
        "@media print{body{padding:0}thead{display:table-header-group}tr{break-inside:avoid}}" +
        "</style></head><body>" +
        "<h1>Daftar Nomor Pokok Wajib Zakat (NPWZ)</h1>" +
        "<p>NU Care-LAZISNU Kabupaten Jombang · " + escapeHtml(formatDateTime(new Date().toISOString())) + "</p>" +
        "<p>" + filterLabel + " · Total " + allDonors.length + " donatur</p>" +
        "<table><thead><tr><th>No.</th><th>Nomor NPWZ</th><th>Nama Muzakki</th><th>WhatsApp</th><th>Tanggal Terbit</th><th>Status</th></tr></thead>" +
        "<tbody>" + rows + "</tbody></table></body></html>";

      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      window.setTimeout(() => printWindow.print(), 300);
    } catch (err) {
      printWindow.close();
      showToast(
        err instanceof Error ? err.message : "Gagal menyiapkan daftar NPWZ untuk dicetak.",
        "error"
      );
    }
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-slate-900">
            Data Donatur Terdaftar
          </h2>
          <p className="text-xs text-slate-500">
            Kelola daftar donatur yang mendaftar akun, komitmen infak bulanan, dan riwayat donasinya.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={handleExportExcel}>
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel (.xlsx)
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="w-4 h-4" />
            CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrintNpwz}>
            <Printer className="w-4 h-4" />
            Cetak NPWZ
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Total Donatur Terdaftar</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-slate-900 mt-1">
                {(summary.total_donors ?? 0).toLocaleString("id-ID")}
              </p>
              <p className="text-[10px] text-slate-400">
                Donasi halaman ini: {formatRupiah(pageRecap.totalDonated)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-nu-green flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Akun Aktif</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-slate-900 mt-1">
                {(summary.active_donors ?? 0).toLocaleString("id-ID")}
              </p>
              <p className="text-[10px] text-slate-400">
                Nonaktif: {Math.max(0, (summary.total_donors ?? 0) - (summary.active_donors ?? 0)).toLocaleString("id-ID")} akun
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
              <p className="font-heading text-2xl font-bold tabular-nums text-slate-900 mt-1">
                {(summary.routine_donors ?? 0).toLocaleString("id-ID")}
              </p>
              <p className="text-[10px] text-slate-400">
                Non-rutin: {Math.max(0, (summary.total_donors ?? 0) - (summary.routine_donors ?? 0)).toLocaleString("id-ID")} donatur
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-cta-amber flex items-center justify-center shrink-0">
              <CalendarClock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Potensi Komitmen / Bulan</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-nu-green mt-1">
                {formatCompactRupiah(summary.total_monthly_commitment ?? 0)}
              </p>
              <p className="text-[10px] text-slate-400">
                {formatRupiah(summary.total_monthly_commitment ?? 0)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-nu-green flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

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
                      ? "bg-nu-green text-white border-nu-green"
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
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama donatur, NPWZ, email, nomor HP/WA, atau alamat..."
              className="w-full pl-9 pr-9 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-nu-green"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </CardContent>
      </Card>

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
                        <div className="flex items-start gap-3">
                          <DonorAvatar
                            name={d.name}
                            src={d.avatar_url}
                            sizeClass="w-10 h-10"
                            textClass="text-xs"
                            fallbackClass="bg-emerald-50 text-nu-green border border-emerald-200/70"
                            className="mt-0.5 shadow-2xs"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900">{d.name}</p>
                            {d.npwz && (
                              <p className="font-mono text-[11px] font-bold text-nu-green mt-0.5">
                                {d.npwz}
                              </p>
                            )}
                            <p className="text-[11px] text-slate-500">
                              {d.email || (
                                <span className="italic text-slate-400">Tanpa akun email</span>
                              )}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              Daftar: {d.created_at ? formatDateTime(d.created_at) : "-"}
                            </p>
                          </div>
                        </div>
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
                              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-nu-green bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded-md"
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
                        <p className="font-heading font-bold tabular-nums text-nu-green">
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

      <Modal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={selectedDonor?.name || "Detail Donatur"}
        subtitle={selectedDonor?.email || selectedDonor?.phone || "Profil & Riwayat Donasi"}
        maxWidthClass="max-w-2xl"
      >
        {selectedDonor && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3.5 bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-100">
              <DonorAvatar
                name={selectedDonor.name}
                src={selectedDonor.avatar_url}
                sizeClass="w-14 h-14"
                textClass="text-lg"
                fallbackClass="bg-nu-green text-white"
                className="border-2 border-white shadow-sm"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-heading font-bold text-sm text-slate-900 truncate">
                    {selectedDonor.name}
                  </p>
                  <Badge variant={selectedDonor.is_active ? "emerald" : "rose"}>
                    {selectedDonor.is_active ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-600 truncate mt-0.5">
                  {selectedDonor.email || "Tanpa akun email"}
                </p>
                {selectedDonor.npwz && (
                  <p className="font-mono text-[11px] font-bold text-nu-green mt-0.5">
                    {selectedDonor.npwz}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
              <div>
                <p className="text-[11px] text-slate-500">Nomor NPWZ</p>
                <p className="font-mono font-bold text-nu-green mt-0.5">
                  {selectedDonor.npwz || "Belum diterbitkan"}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Nomor HP / WhatsApp</p>
                <p className="font-bold text-slate-900 mt-0.5">{selectedDonor.phone || "-"}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Komitmen Bulanan</p>
                <p className="font-bold text-nu-green mt-0.5">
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
                <p className="font-heading font-bold tabular-nums text-sm text-nu-green mt-0.5">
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
                          <span className="font-mono font-bold text-[11px] text-nu-green">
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
                      <p className="font-heading font-bold tabular-nums text-slate-900 shrink-0">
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

