"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  Printer,
  ReceiptText,
  Search,
  X,
  XCircle,
} from "@/components/icons";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Modal,
} from "@/components/ui";
import { downloadCsvFile, formatPercentForCsv, formatPhoneForCsv } from "@/lib/csv";
import { downloadExcelWorkbook, type ExcelRow } from "@/lib/excelExport";
import {
  formatCompactRupiah,
  formatDateTime,
  formatRupiah,
  normalizeStorageUrl,
} from "@/lib/format";
import type { AdminDonationItem } from "@/types";

const ZIS_FILTERS = [
  { id: "all", label: "Semua Kategori" },
  { id: "zakat_fitrah", label: "Zakat Fitrah" },
  { id: "zakat_maal", label: "Zakat Maal" },
  { id: "sedekah", label: "Sedekah" },
  { id: "fidyah", label: "Fidyah" },
  { id: "campaign", label: "Program Donasi" },
];

const STATUS_FILTERS = [
  { id: "all", label: "Semua Status" },
  { id: "pending", label: "Pending" },
  { id: "verified", label: "Verified" },
  { id: "rejected", label: "Ditolak" },
];

function AdminDonationsContent() {
  const searchParams = useSearchParams();
  const initialZis = searchParams.get("zis_type") || "all";

  const { showToast } = useToast();
  const [donations, setDonations] = useState<AdminDonationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [zisFilter, setZisFilter] = useState<string>(initialZis);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  const [selected, setSelected] = useState<AdminDonationItem | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const loadDonations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminDonations({
        zis_type: zisFilter,
        status: statusFilter,
        search: search.trim() || undefined,
      });
      setDonations(res.data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat transaksi donasi.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, showToast, statusFilter, zisFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadDonations();
    }, 0);
    return () => clearTimeout(t);
  }, [loadDonations]);

  const handleVerify = async (item: AdminDonationItem) => {
    setProcessingId(item.id);
    try {
      const res = await api.verifyAdminDonation(item.id);
      setDonations((prev) =>
        prev.map((d) => (d.id === item.id ? res.data : d))
      );
      if (selected?.id === item.id) setSelected(res.data);
      showToast(`Transaksi ${item.invoice_number} berhasil diverifikasi!`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memverifikasi transaksi.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (item: AdminDonationItem) => {
    setProcessingId(item.id);
    try {
      const res = await api.rejectAdminDonation(item.id);
      setDonations((prev) =>
        prev.map((d) => (d.id === item.id ? res.data : d))
      );
      if (selected?.id === item.id) setSelected(res.data);
      showToast(`Transaksi ${item.invoice_number} ditandai ditolak.`, "info");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menolak transaksi.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  const displayDonor = (d: AdminDonationItem) => {
    if (d.is_anonymous || d.donor_name === "Hamba Allah") return "Hamba Allah";
    return d.donor_salutation ? `${d.donor_salutation} ${d.donor_name}` : d.donor_name;
  };

  const hasProofConfirmation = (d: AdminDonationItem) =>
    Boolean(d.payment_confirmed_at || d.payment_proof_url || d.payment_proof_note);

  const zisTypeLabel = (zisType?: string | null) => {
    switch (zisType) {
      case "zakat_fitrah":
        return "Zakat Fitrah";
      case "zakat_maal":
        return "Zakat Maal";
      case "sedekah":
        return "Sedekah";
      case "fidyah":
        return "Fidyah";
      default:
        return "Program Donasi";
    }
  };

  const statusLabel = (status: string) => {
    if (status === "verified") return "Terverifikasi";
    if (status === "rejected") return "Ditolak";
    return "Pending";
  };

  const recap = useMemo(() => {
    let totalAmount = 0;
    let verifiedCount = 0;
    let verifiedAmount = 0;
    let pendingCount = 0;
    let pendingAmount = 0;
    let pendingWithProof = 0;
    let rejectedCount = 0;
    let rejectedAmount = 0;
    let confirmedProofCount = 0;
    let confirmedProofAmount = 0;
    let unconfirmedProofCount = 0;
    let unconfirmedProofAmount = 0;

    const categoryMap = new Map<
      string,
      {
        label: string;
        totalCount: number;
        verifiedCount: number;
        pendingCount: number;
        rejectedCount: number;
        totalAmount: number;
        verifiedAmount: number;
      }
    >();

    for (const d of donations) {
      totalAmount += d.amount;
      const proofUploaded = hasProofConfirmation(d);
      if (proofUploaded) {
        confirmedProofCount += 1;
        confirmedProofAmount += d.amount;
      } else {
        unconfirmedProofCount += 1;
        unconfirmedProofAmount += d.amount;
      }

      const catLabel = zisTypeLabel(d.zis_type);
      const catEntry = categoryMap.get(catLabel) ?? {
        label: catLabel,
        totalCount: 0,
        verifiedCount: 0,
        pendingCount: 0,
        rejectedCount: 0,
        totalAmount: 0,
        verifiedAmount: 0,
      };
      catEntry.totalCount += 1;
      catEntry.totalAmount += d.amount;

      if (d.status === "verified") {
        verifiedCount += 1;
        verifiedAmount += d.amount;
        catEntry.verifiedCount += 1;
        catEntry.verifiedAmount += d.amount;
      } else if (d.status === "rejected") {
        rejectedCount += 1;
        rejectedAmount += d.amount;
        catEntry.rejectedCount += 1;
      } else {
        pendingCount += 1;
        pendingAmount += d.amount;
        catEntry.pendingCount += 1;
        if (proofUploaded) pendingWithProof += 1;
      }

      categoryMap.set(catLabel, catEntry);
    }

    const categoryOrder = [
      "Zakat Fitrah",
      "Zakat Maal",
      "Sedekah",
      "Fidyah",
      "Program Donasi",
    ];
    const byCategory = Array.from(categoryMap.values()).sort(
      (a, b) => categoryOrder.indexOf(a.label) - categoryOrder.indexOf(b.label)
    );

    return {
      totalCount: donations.length,
      totalAmount,
      verifiedCount,
      verifiedAmount,
      pendingCount,
      pendingAmount,
      pendingWithProof,
      pendingWithoutProof: pendingCount - pendingWithProof,
      rejectedCount,
      rejectedAmount,
      confirmedProofCount,
      confirmedProofAmount,
      unconfirmedProofCount,
      unconfirmedProofAmount,
      byCategory,
    };
  }, [donations]);

  const handleExportCsv = () => {
    if (donations.length === 0) {
      showToast("Tidak ada data transaksi untuk diekspor.", "info");
      return;
    }

    const activeZisLabel =
      ZIS_FILTERS.find((f) => f.id === zisFilter)?.label || "Semua Kategori";
    const activeStatusLabel =
      STATUS_FILTERS.find((s) => s.id === statusFilter)?.label || "Semua Status";
    const filterInfo = [
      `Kategori: ${activeZisLabel}`,
      `Status: ${activeStatusLabel}`,
      search.trim() ? `Pencarian: "${search.trim()}"` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    const preambleRows: Array<Array<string | number>> = [
      ["LAPORAN REKAP TRANSAKSI & KONFIRMASI PEMBAYARAN"],
      ["Lembaga", "NU Care-LAZISNU Kabupaten Jombang"],
      ["Tanggal Ekspor", formatDateTime(new Date().toISOString())],
      ["Filter Aktif", filterInfo],
      ["Total Data Terekspor", `${recap.totalCount} transaksi (${formatRupiah(recap.totalAmount)})`],
      [],
      ["A. DAFTAR RINCIAN TRANSAKSI & KONFIRMASI"],
    ];

    const headers = [
      "No",
      "No. BSZ / Invoice",
      "Tanggal Transaksi",
      "Muzakki / Donatur",
      "Anonim",
      "No. WhatsApp",
      "Email",
      "Jenis Layanan",
      "Program / Layanan ZIS",
      "Metode Pembayaran",
      "Nominal Transfer (Rp)",
      "Nominal Donasi Dasar (Rp)",
      "Infak Operasional (Rp)",
      "Status Transaksi",
      "Status Konfirmasi Bukti",
      "Waktu Konfirmasi Bukti",
      "Catatan Bukti Transfer",
      "Doa / Keterangan",
      "Diverifikasi Oleh",
      "Waktu Verifikasi",
    ];

    const rows = donations.map((d, idx) => [
      idx + 1,
      d.invoice_number,
      d.created_at ? formatDateTime(d.created_at) : "-",
      displayDonor(d),
      d.is_anonymous ? "Ya" : "Tidak",
      formatPhoneForCsv(d.donor_whatsapp),
      d.donor_email || "-",
      zisTypeLabel(d.zis_type),
      d.zis_service_name || d.campaign?.title || "-",
      d.payment_method_name,
      d.amount,
      d.base_amount ?? d.amount,
      d.unique_code ?? 0,
      statusLabel(d.status),
      hasProofConfirmation(d) ? "Bukti Terunggah" : "Belum Konfirmasi",
      d.payment_confirmed_at ? formatDateTime(d.payment_confirmed_at) : "-",
      d.payment_proof_note || "-",
      d.prayer || "-",
      d.verifier_name || "-",
      d.verified_at ? formatDateTime(d.verified_at) : "-",
    ]);

    const summaryRows: Array<Array<string | number>> = [
      [],
      ["B. REKAPITULASI BERDASARKAN STATUS TRANSAKSI"],
      [
        "Status Transaksi",
        "Jumlah Transaksi",
        "Persentase",
        "Nominal (Rp)",
        "Keterangan",
      ],
      [
        "Terverifikasi (Lunas)",
        recap.verifiedCount,
        formatPercentForCsv(recap.verifiedCount, recap.totalCount),
        recap.verifiedAmount,
        "Dana sudah masuk & terverifikasi admin",
      ],
      [
        "Pending (Menunggu Verifikasi)",
        recap.pendingCount,
        formatPercentForCsv(recap.pendingCount, recap.totalCount),
        recap.pendingAmount,
        `${recap.pendingWithProof} sudah unggah bukti, ${recap.pendingWithoutProof} belum konfirmasi`,
      ],
      [
        "Ditolak / Dibatalkan",
        recap.rejectedCount,
        formatPercentForCsv(recap.rejectedCount, recap.totalCount),
        recap.rejectedAmount,
        "Tidak dihitung sebagai dana masuk",
      ],
      [
        "TOTAL KESELURUHAN",
        recap.totalCount,
        "100%",
        recap.totalAmount,
        `Dana efektif terverifikasi: ${formatRupiah(recap.verifiedAmount)}`,
      ],
      [],
      ["C. REKAPITULASI BERDASARKAN JENIS LAYANAN / KATEGORI"],
      [
        "Jenis Layanan",
        "Total Transaksi",
        "Terverifikasi",
        "Pending",
        "Ditolak",
        "Nominal Terverifikasi (Rp)",
        "Total Nominal Semua Status (Rp)",
      ],
      ...recap.byCategory.map((c) => [
        c.label,
        c.totalCount,
        c.verifiedCount,
        c.pendingCount,
        c.rejectedCount,
        c.verifiedAmount,
        c.totalAmount,
      ]),
      [
        "TOTAL SEMUA LAYANAN",
        recap.totalCount,
        recap.verifiedCount,
        recap.pendingCount,
        recap.rejectedCount,
        recap.verifiedAmount,
        recap.totalAmount,
      ],
      [],
      ["D. REKAPITULASI STATUS KONFIRMASI BUKTI TRANSFER"],
      [
        "Status Konfirmasi",
        "Jumlah Transaksi",
        "Persentase",
        "Nominal (Rp)",
      ],
      [
        "Sudah Konfirmasi / Unggah Bukti",
        recap.confirmedProofCount,
        formatPercentForCsv(recap.confirmedProofCount, recap.totalCount),
        recap.confirmedProofAmount,
      ],
      [
        "Belum Konfirmasi Bukti",
        recap.unconfirmedProofCount,
        formatPercentForCsv(recap.unconfirmedProofCount, recap.totalCount),
        recap.unconfirmedProofAmount,
      ],
      [
        "TOTAL",
        recap.totalCount,
        "100%",
        recap.totalAmount,
      ],
    ];

    downloadCsvFile(
      `rekap-transaksi-donasi-lazisnu-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows,
      summaryRows,
      preambleRows
    );
    showToast("File CSV rekap transaksi & konfirmasi berhasil diunduh.", "success");
  };

  const handleExportExcel = () => {
    if (donations.length === 0) {
      showToast("Tidak ada data transaksi untuk diekspor.", "info");
      return;
    }

    const activeZisLabel =
      ZIS_FILTERS.find((f) => f.id === zisFilter)?.label || "Semua Kategori";
    const activeStatusLabel =
      STATUS_FILTERS.find((s) => s.id === statusFilter)?.label || "Semua Status";
    const filterInfo = [
      `Kategori: ${activeZisLabel}`,
      `Status: ${activeStatusLabel}`,
      search.trim() ? `Pencarian: "${search.trim()}"` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    const pct = (part: number, total: number) => (total > 0 ? part / total : 0);

    const summarySheetRows: ExcelRow[] = [
      {
        variant: "title",
        mergeAcross: 6,
        cells: ["LAPORAN REKAP TRANSAKSI & KONFIRMASI PEMBAYARAN"],
      },
      {
        variant: "meta",
        mergeAcross: 6,
        cells: ["NU Care-LAZISNU Kabupaten Jombang — Dashboard Transaksi ZIS & Donasi"],
      },
      { variant: "meta", cells: ["Tanggal Ekspor", formatDateTime(new Date().toISOString())] },
      { variant: "meta", cells: ["Filter Aktif", filterInfo] },
      {
        variant: "meta",
        cells: [
          "Total Data",
          `${recap.totalCount.toLocaleString("id-ID")} transaksi (Total ${formatRupiah(recap.totalAmount)} | Terverifikasi ${formatRupiah(recap.verifiedAmount)})`,
        ],
      },
      { variant: "blank", cells: [] },
      {
        variant: "section",
        mergeAcross: 6,
        cells: ["A. REKAPITULASI BERDASARKAN STATUS TRANSAKSI"],
      },
      {
        variant: "header",
        cells: [
          "Status Transaksi",
          "Jumlah Transaksi",
          "Persentase",
          "Total Nominal",
          "Keterangan",
        ],
      },
      {
        variant: "data",
        cells: [
          "Terverifikasi (Lunas)",
          { value: recap.verifiedCount, format: "number" },
          { value: pct(recap.verifiedCount, recap.totalCount), format: "percent" },
          { value: recap.verifiedAmount, format: "currency" },
          "Dana sudah masuk & terverifikasi admin",
        ],
      },
      {
        variant: "zebra",
        cells: [
          "Pending (Menunggu Verifikasi)",
          { value: recap.pendingCount, format: "number" },
          { value: pct(recap.pendingCount, recap.totalCount), format: "percent" },
          { value: recap.pendingAmount, format: "currency" },
          `${recap.pendingWithProof} sudah unggah bukti, ${recap.pendingWithoutProof} belum konfirmasi`,
        ],
      },
      {
        variant: "data",
        cells: [
          "Ditolak / Dibatalkan",
          { value: recap.rejectedCount, format: "number" },
          { value: pct(recap.rejectedCount, recap.totalCount), format: "percent" },
          { value: recap.rejectedAmount, format: "currency" },
          "Tidak dihitung sebagai dana masuk",
        ],
      },
      {
        variant: "total",
        cells: [
          "TOTAL KESELURUHAN",
          { value: recap.totalCount, format: "number" },
          { value: 1, format: "percent" },
          { value: recap.totalAmount, format: "currency" },
          `Dana efektif terverifikasi: ${formatRupiah(recap.verifiedAmount)}`,
        ],
      },
      { variant: "blank", cells: [] },
      {
        variant: "section",
        mergeAcross: 6,
        cells: ["B. REKAPITULASI BERDASARKAN JENIS LAYANAN / KATEGORI"],
      },
      {
        variant: "header",
        cells: [
          "Jenis Layanan",
          "Total Transaksi",
          "Terverifikasi",
          "Pending",
          "Ditolak",
          "Dana Terverifikasi",
          "Total Semua Status",
        ],
      },
      ...recap.byCategory.map(
        (c, idx): ExcelRow => ({
          variant: idx % 2 === 1 ? "zebra" : "data",
          cells: [
            c.label,
            { value: c.totalCount, format: "number" },
            { value: c.verifiedCount, format: "number" },
            { value: c.pendingCount, format: "number" },
            { value: c.rejectedCount, format: "number" },
            { value: c.verifiedAmount, format: "currency" },
            { value: c.totalAmount, format: "currency" },
          ],
        })
      ),
      {
        variant: "total",
        cells: [
          "TOTAL SEMUA LAYANAN",
          { value: recap.totalCount, format: "number" },
          { value: recap.verifiedCount, format: "number" },
          { value: recap.pendingCount, format: "number" },
          { value: recap.rejectedCount, format: "number" },
          { value: recap.verifiedAmount, format: "currency" },
          { value: recap.totalAmount, format: "currency" },
        ],
      },
      { variant: "blank", cells: [] },
      {
        variant: "section",
        mergeAcross: 6,
        cells: ["C. REKAPITULASI STATUS KONFIRMASI BUKTI TRANSFER"],
      },
      {
        variant: "header",
        cells: ["Status Konfirmasi", "Jumlah Transaksi", "Persentase", "Total Nominal"],
      },
      {
        variant: "data",
        cells: [
          "Sudah Konfirmasi / Unggah Bukti",
          { value: recap.confirmedProofCount, format: "number" },
          { value: pct(recap.confirmedProofCount, recap.totalCount), format: "percent" },
          { value: recap.confirmedProofAmount, format: "currency" },
        ],
      },
      {
        variant: "zebra",
        cells: [
          "Belum Konfirmasi Bukti",
          { value: recap.unconfirmedProofCount, format: "number" },
          { value: pct(recap.unconfirmedProofCount, recap.totalCount), format: "percent" },
          { value: recap.unconfirmedProofAmount, format: "currency" },
        ],
      },
      {
        variant: "total",
        cells: [
          "TOTAL",
          { value: recap.totalCount, format: "number" },
          { value: 1, format: "percent" },
          { value: recap.totalAmount, format: "currency" },
        ],
      },
    ];

    const detailRows: ExcelRow[] = [
      {
        variant: "title",
        mergeAcross: 17,
        cells: ["RINCIAN TRANSAKSI DONASI & ZIS — NU CARE-LAZISNU JOMBANG"],
      },
      {
        variant: "meta",
        mergeAcross: 17,
        cells: [`Tanggal Ekspor: ${formatDateTime(new Date().toISOString())} | ${filterInfo}`],
      },
      { variant: "blank", cells: [] },
      {
        variant: "header",
        cells: [
          "No",
          "No. BSZ / Invoice",
          "Tanggal Transaksi",
          "Muzakki / Donatur",
          "Anonim",
          "No. WhatsApp",
          "Email",
          "Jenis Layanan",
          "Program / Layanan ZIS",
          "Metode Pembayaran",
          "Nominal Transfer (Rp)",
          "Nominal Donasi Dasar (Rp)",
          "Infak Operasional (Rp)",
          "Status Transaksi",
          "Status Konfirmasi",
          "Waktu Konfirmasi",
          "Catatan Bukti",
          "Diverifikasi Oleh",
        ],
      },
      ...donations.map(
        (d, idx): ExcelRow => ({
          variant: idx % 2 === 1 ? "zebra" : "data",
          cells: [
            { value: idx + 1, format: "number", align: "center" },
            d.invoice_number,
            d.created_at ? formatDateTime(d.created_at) : "-",
            displayDonor(d),
            { value: d.is_anonymous ? "Ya" : "Tidak", align: "center" },
            d.donor_whatsapp || "-",
            d.donor_email || "-",
            zisTypeLabel(d.zis_type),
            d.zis_service_name || d.campaign?.title || "-",
            d.payment_method_name,
            { value: d.amount, format: "currency" },
            { value: d.base_amount ?? d.amount, format: "currency" },
            { value: d.unique_code ?? 0, format: "number" },
            { value: statusLabel(d.status), align: "center" },
            hasProofConfirmation(d) ? "Bukti Terunggah" : "Belum Konfirmasi",
            d.payment_confirmed_at ? formatDateTime(d.payment_confirmed_at) : "-",
            d.payment_proof_note || d.prayer || "-",
            d.verifier_name || "-",
          ],
        })
      ),
      {
        variant: "total",
        cells: [
          "",
          "TOTAL KESELURUHAN",
          "",
          `${recap.totalCount} transaksi`,
          "",
          "",
          "",
          "",
          "",
          "",
          { value: recap.totalAmount, format: "currency" },
          `Terverifikasi: ${recap.verifiedCount}`,
          "",
          "",
          "",
          "",
          "",
          "",
        ],
      },
    ];

    downloadExcelWorkbook(
      `rekap-transaksi-donasi-lazisnu-${new Date().toISOString().slice(0, 10)}.xlsx`,
      [
        { name: "Ringkasan Rekap", rows: summarySheetRows },
        {
          name: "Rincian Transaksi",
          rows: detailRows,
          freezeRow: 4,
          autoFilterRange: "A4:R4",
        },
      ]
    );
    showToast("Laporan Excel (.xlsx) transaksi berhasil diunduh.", "success");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-slate-900">
            Transaksi Donasi &amp; Konfirmasi Pembayaran
          </h2>
          <p className="text-xs text-slate-500">
            Verifikasi bukti transfer dari formulir ZIS maupun program donasi, rekap transaksi, serta cetak Bukti Setor Zakat (BSZ).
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
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Total Transaksi</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-slate-900 mt-1">
                {recap.totalCount.toLocaleString("id-ID")}
              </p>
              <p className="text-[10px] text-slate-400">
                Total {formatRupiah(recap.totalAmount)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-nu-green flex items-center justify-center shrink-0">
              <ReceiptText className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Dana Terverifikasi</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-nu-green mt-1">
                {formatCompactRupiah(recap.verifiedAmount)}
              </p>
              <p className="text-[10px] text-slate-400">
                {recap.verifiedCount.toLocaleString("id-ID")} transaksi •{" "}
                {formatRupiah(recap.verifiedAmount)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Menunggu Verifikasi</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-cta-amber mt-1">
                {recap.pendingCount.toLocaleString("id-ID")}
              </p>
              <p className="text-[10px] text-slate-400">
                {recap.pendingWithProof} sudah unggah bukti •{" "}
                {formatCompactRupiah(recap.pendingAmount)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-cta-amber flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Bukti Terkonfirmasi</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-sky-700 mt-1">
                {recap.confirmedProofCount.toLocaleString("id-ID")}
              </p>
              <p className="text-[10px] text-slate-400">
                Ditolak: {recap.rejectedCount.toLocaleString("id-ID")} transaksi ({formatCompactRupiah(recap.rejectedAmount)})
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {recap.byCategory.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-xs font-semibold text-slate-700">
                  Rekapitulasi per Jenis Layanan
                </h3>
                <p className="text-[11px] text-slate-400">
                  Ringkasan transaksi dan dana terverifikasi sesuai filter aktif saat ini.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 rounded-lg">
                Dana Efektif: {formatRupiah(recap.verifiedAmount)}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {recap.byCategory.map((cat) => (
                <div
                  key={cat.label}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5"
                >
                  <p className="text-[11px] font-bold text-slate-700 truncate">
                    {cat.label}
                  </p>
                  <p className="font-heading text-sm font-bold tabular-nums text-nu-green mt-0.5">
                    {formatRupiah(cat.verifiedAmount)}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {cat.totalCount} trx •{" "}
                    <span className="text-emerald-700 font-semibold">{cat.verifiedCount} lunas</span>
                    {cat.pendingCount > 0 ? ` • ${cat.pendingCount} pending` : ""}
                    {cat.rejectedCount > 0 ? ` • ${cat.rejectedCount} ditolak` : ""}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {ZIS_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setZisFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    zisFilter === f.id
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
                  onClick={() => setStatusFilter(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    statusFilter === s.id
                      ? "bg-cta-amber text-white border-cta-amber"
                      : "bg-white text-slate-600 border-slate-200 hover:border-amber-300"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari No. BSZ, nama donatur, WhatsApp, atau email..."
              className="w-full pl-10 pr-9 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-nu-green"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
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
            <div className="p-6 text-xs text-slate-400">Memuat data transaksi...</div>
          ) : donations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Tidak ada transaksi donasi yang cocok dengan filter ini.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">No. BSZ &amp; Waktu</th>
                  <th className="px-4 py-3">Muzakki / Donatur</th>
                  <th className="px-4 py-3">Kategori / Program</th>
                  <th className="px-4 py-3">Metode &amp; Bukti</th>
                  <th className="px-4 py-3">Nominal</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donations.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-mono font-bold text-nu-green">
                        {d.invoice_number}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {formatDateTime(d.created_at)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{displayDonor(d)}</p>
                      <p className="text-[10px] text-slate-500">
                        {d.donor_whatsapp || "-"} {d.donor_email ? `• ${d.donor_email}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800">
                        {d.zis_service_name || d.campaign?.title || "-"}
                      </p>
                      {d.zis_type && (
                        <span className="text-[10px] text-nu-green font-semibold">
                          Layanan ZIS ({d.zis_type})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-700 font-medium">
                        {d.payment_method_name}
                      </p>
                      {d.payment_confirmed_at || d.payment_proof_url || d.payment_proof_note ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full mt-0.5">
                          <FileCheck2 className="w-3 h-3" /> Bukti Terunggah
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">Belum konfirmasi</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-heading font-bold tabular-nums text-slate-900">
                        {formatRupiah(d.amount)}
                      </p>
                      {(d.unique_code ?? 0) > 0 && (
                        <p className="text-[10px] text-slate-500 tabular-nums mt-0.5">
                          Donasi {formatRupiah(d.base_amount ?? d.amount)}{" "}
                          <span className="font-semibold text-emerald-700">+ Rp {d.unique_code}</span>
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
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
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => setSelected(d)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detail &amp; BSZ
                        </Button>
                        {d.status === "pending" && (
                          <Button
                            size="xs"
                            loading={processingId === d.id}
                            onClick={() => handleVerify(d)}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verifikasi
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        closeDisabled={Boolean(selected && processingId === selected.id)}
        title={`Detail Transaksi & BSZ - ${selected?.invoice_number || ""}`}
        maxWidthClass="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-2 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div>
                  <p className="text-[11px] font-medium text-nu-green">
                    Bukti Setor Zakat / Infak Digital (BSZ)
                  </p>
                  <p className="font-heading font-bold text-sm text-slate-900">
                    NU Care-LAZISNU Kabupaten Jombang
                  </p>
                </div>
                <Badge
                  variant={
                    selected.status === "verified"
                      ? "emerald"
                      : selected.status === "rejected"
                      ? "rose"
                      : "amber"
                  }
                >
                  {selected.status.toUpperCase()}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-slate-500">Nomor BSZ:</span>{" "}
                  <strong className="font-mono text-slate-900">
                    {selected.invoice_number}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Tanggal:</span>{" "}
                  <strong className="text-slate-900">
                    {formatDateTime(selected.created_at)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Muzakki / Donatur:</span>{" "}
                  <strong className="text-slate-900">{displayDonor(selected)}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Kategori / Program:</span>{" "}
                  <strong className="text-nu-green">
                    {selected.zis_service_name || selected.campaign?.title || "-"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">WhatsApp:</span>{" "}
                  <strong className="text-slate-900">
                    {selected.donor_whatsapp || "-"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Email:</span>{" "}
                  <strong className="text-slate-900">
                    {selected.donor_email || "-"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Metode Bayar:</span>{" "}
                  <strong className="text-slate-900">
                    {selected.payment_method_name}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Total Donasi / Transfer:</span>{" "}
                  <strong className="text-base text-nu-green">
                    {formatRupiah(selected.amount)}
                  </strong>
                </div>
                {(selected.unique_code ?? 0) > 0 && (
                  <>
                    <div>
                      <span className="text-slate-500">Nominal Donasi:</span>{" "}
                      <strong className="text-slate-900">
                        {formatRupiah(selected.base_amount ?? selected.amount)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Infak Operasional:</span>{" "}
                      <strong className="tabular-nums text-emerald-700">
                        + Rp {selected.unique_code}
                      </strong>
                    </div>
                  </>
                )}
              </div>

              {selected.prayer && (
                <div className="pt-2 border-t border-slate-200">
                  <span className="text-slate-500">Doa / Keterangan:</span>
                  <p className="italic text-slate-700 mt-0.5">
                    &ldquo;{selected.prayer}&rdquo;
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-nu-green" />
                Bukti Transfer Konfirmasi Donatur
              </p>

              {!selected.payment_proof_url && !selected.payment_proof_note ? (
                <p className="text-slate-400">
                  Donatur belum mengunggah bukti transfer melalui halaman konfirmasi pembayaran.
                </p>
              ) : (
                <div className="space-y-2">
                  {selected.payment_proof_note && (
                    <p className="text-slate-700">
                      Catatan pengirim: <strong>{selected.payment_proof_note}</strong>
                    </p>
                  )}
                  {selected.payment_confirmed_at && (
                    <p className="text-[11px] text-slate-500">
                      Dikonfirmasi pada: {formatDateTime(selected.payment_confirmed_at)}
                    </p>
                  )}
                  {selected.payment_proof_url && (() => {
                    const resolvedProofUrl = normalizeStorageUrl(selected.payment_proof_url);
                    return (
                      <div className="space-y-1.5">
                        {/\.(jpg|jpeg|png|webp)$/i.test(resolvedProofUrl) && (
                          <img
                            src={resolvedProofUrl}
                            alt="Bukti transfer"
                            className="max-h-60 rounded-xl border border-slate-200 object-contain bg-slate-100"
                          />
                        )}
                        <a
                          href={resolvedProofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block font-semibold text-nu-green underline"
                        >
                          Buka File Bukti Transfer
                        </a>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            <div className="no-print flex flex-wrap items-center justify-between gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="w-4 h-4" />
                Cetak BSZ
              </Button>

              <div className="flex items-center gap-2">
                {selected.status !== "rejected" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-rose-600 border-rose-200 hover:bg-rose-50"
                    loading={processingId === selected.id}
                    onClick={() => handleReject(selected)}
                  >
                    <XCircle className="w-4 h-4" />
                    Tolak
                  </Button>
                )}
                {selected.status !== "verified" && (
                  <Button
                    type="button"
                    size="sm"
                    loading={processingId === selected.id}
                    onClick={() => handleVerify(selected)}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Setujui &amp; Verifikasi
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function AdminDonationsPage() {
  return (
    <Suspense fallback={<div className="p-4 text-xs text-slate-400">Memuat transaksi...</div>}>
      <AdminDonationsContent />
    </Suspense>
  );
}
