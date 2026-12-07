"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  FileCheck2,
  Printer,
  Search,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Modal,
} from "@/components/ui";
import { formatDateTime, formatRupiah } from "@/lib/format";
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

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-extrabold text-slate-900">
          Transaksi Donasi &amp; Konfirmasi Pembayaran
        </h2>
        <p className="text-xs text-slate-500">
          Verifikasi bukti transfer dari formulir ZIS maupun program donasi, serta cetak Bukti Setor Zakat (BSZ).
        </p>
      </div>

      {/* Filters */}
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
                  onClick={() => setStatusFilter(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    statusFilter === s.id
                      ? "bg-[#D97706] text-white border-[#D97706]"
                      : "bg-white text-slate-600 border-slate-200 hover:border-amber-300"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari No. BSZ, nama donatur, WhatsApp, atau email..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#006837]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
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
                      <p className="font-mono font-bold text-[#006837]">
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
                        <span className="text-[10px] text-[#006837] font-semibold">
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
                    <td className="px-4 py-3 whitespace-nowrap font-heading font-extrabold text-slate-900">
                      {formatRupiah(d.amount)}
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

      {/* Detail, Bukti Transfer & Cetak BSZ Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Detail Transaksi & BSZ — ${selected?.invoice_number || ""}`}
        maxWidthClass="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4">
            {/* BSZ Digital Preview */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-2 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
                    Bukti Setor Zakat / Infak Digital (BSZ)
                  </p>
                  <p className="font-heading font-extrabold text-sm text-slate-900">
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
                  <strong className="text-[#006837]">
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
                  <span className="text-slate-500">Nominal:</span>{" "}
                  <strong className="text-base text-[#006837]">
                    {formatRupiah(selected.amount)}
                  </strong>
                </div>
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

            {/* Bukti Transfer dari Konfirmasi Pembayaran */}
            <div className="p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-[#006837]" />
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
                  {selected.payment_proof_url && (
                    <div className="space-y-1.5">
                      {/\.(jpg|jpeg|png|webp)$/i.test(selected.payment_proof_url) && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={selected.payment_proof_url}
                          alt="Bukti transfer"
                          className="max-h-60 rounded-xl border border-slate-200 object-contain bg-slate-100"
                        />
                      )}
                      <a
                        href={selected.payment_proof_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-semibold text-[#006837] underline"
                      >
                        Buka File Bukti Transfer →
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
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
