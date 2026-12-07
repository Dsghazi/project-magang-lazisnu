"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Calculator, ExternalLink, Save } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { AdminRupiahInput } from "@/components/admin/AdminRupiahInput";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
} from "@/components/ui";
import { formatRupiah } from "@/lib/format";
import type { ZisServiceItem } from "@/types";

type AdminZisRow = ZisServiceItem & { is_active: boolean; sort_order: number };

const ZIS_FORM_LINKS: Record<string, string> = {
  "zakat-fitrah": "/form-sedekah?jenis=zakat%20fitrah",
  "zakat-maal": "/form-sedekah?jenis=zakat%20maal",
  sedekah: "/form-sedekah?jenis=sedekah",
  fidyah: "/form-sedekah?jenis=fidyah",
};

export default function AdminZisModulePage() {
  const { showToast } = useToast();

  const [services, setServices] = useState<AdminZisRow[]>([]);
  const [fitrahPerPerson, setFitrahPerPerson] = useState<number>(45000);
  const [fidyahPerDay, setFidyahPerDay] = useState<number>(35000);
  const [goldPrice, setGoldPrice] = useState<number>(1500000);
  const [minDonation, setMinDonation] = useState<number>(10000);

  const [niatFitrah, setNiatFitrah] = useState<string>("");
  const [niatMaal, setNiatMaal] = useState<string>("");
  const [niatSedekah, setNiatSedekah] = useState<string>("");
  const [niatFidyah, setNiatFidyah] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(true);
  const [savingConfig, setSavingConfig] = useState<boolean>(false);
  const [savingServiceId, setSavingServiceId] = useState<number | string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [srvRes, setRes] = await Promise.all([
        api.getAdminZisServices(),
        api.getSettings(),
      ]);
      setServices(srvRes.data);
      const flat = setRes.data.flat;
      setFitrahPerPerson(Number(flat.zakat_fitrah_per_person || 45000));
      setFidyahPerDay(Number(flat.zakat_fidyah_per_day || 35000));
      setGoldPrice(Number(flat.zakat_gold_price_per_gram || 1500000));
      setMinDonation(Number(flat.min_donation_amount || 10000));
      setNiatFitrah(flat.zis_niat_fitrah || "");
      setNiatMaal(flat.zis_niat_maal || "");
      setNiatSedekah(flat.zis_niat_sedekah || "");
      setNiatFidyah(flat.zis_niat_fidyah || "");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat pengaturan layanan ZIS.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      await api.updateSettings([
        { key: "zakat_fitrah_per_person", value: String(fitrahPerPerson) },
        { key: "zakat_fidyah_per_day", value: String(fidyahPerDay) },
        { key: "zakat_gold_price_per_gram", value: String(goldPrice) },
        { key: "min_donation_amount", value: String(minDonation) },
        { key: "zis_niat_fitrah", value: niatFitrah },
        { key: "zis_niat_maal", value: niatMaal },
        { key: "zis_niat_sedekah", value: niatSedekah },
        { key: "zis_niat_fidyah", value: niatFidyah },
      ]);
      showToast(
        "Standar kalkulator ZIS & bacaan niat berhasil disimpan dan aktif di /form-sedekah.",
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan konfigurasi ZIS.",
        "error"
      );
    } finally {
      setSavingConfig(false);
    }
  };

  const updateServiceField = (
    id: number | string,
    patch: Partial<AdminZisRow>
  ) => {
    setServices((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const handleSaveService = async (service: AdminZisRow) => {
    setSavingServiceId(service.id);
    try {
      const res = await api.updateAdminZisService(service.id, {
        name: service.name,
        short_description: service.short_description,
        description: service.description || "",
        default_amount: service.default_amount,
        nisab_info: service.nisab_info || "",
        is_active: service.is_active,
      });
      setServices((prev) =>
        prev.map((row) =>
          row.id === service.id ? { ...row, ...res.data } : row
        )
      );
      showToast(`Layanan ${service.name} berhasil diperbarui.`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan layanan ZIS.",
        "error"
      );
    } finally {
      setSavingServiceId(null);
    }
  };

  const nisabYearly = goldPrice * 85;
  const nisabMonthly = Math.round(nisabYearly / 12);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-extrabold text-slate-900">
            Layanan ZIS &amp; Pengaturan Kalkulator
          </h2>
          <p className="text-xs text-slate-500">
            Sinkron langsung dengan beranda, kalkulator zakat, dan formulir{" "}
            <code className="font-mono text-[11px]">/form-sedekah?jenis=...</code>.
          </p>
        </div>
        <Link
          href="/form-sedekah?jenis=zakat%20fitrah"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#006837] bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl hover:bg-emerald-100 transition"
        >
          <span>Pratinjau /form-sedekah</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Form 1: Standar Nominal & Bacaan Niat */}
      <form onSubmit={handleSaveConfig}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#006837]" />
                Standar Nominal Zakat, Fidyah, Nishab &amp; Bacaan Niat
              </CardTitle>
              <CardDescription>
                Seluruh nominal otomatis memformat titik ribuan dan disimpan sebagai angka murni ke API Laravel.
              </CardDescription>
            </div>
            <Button type="submit" size="sm" loading={savingConfig}>
              <Save className="w-4 h-4" />
              Simpan Standar ZIS
            </Button>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <AdminRupiahInput
                label="Standar Zakat Fitrah / Jiwa"
                value={fitrahPerPerson}
                onChangeNumber={setFitrahPerPerson}
                hint="Default Kab. Jombang: Rp 45.000 (2,7–3 kg beras)"
              />
              <AdminRupiahInput
                label="Standar Fidyah / Hari"
                value={fidyahPerDay}
                onChangeNumber={setFidyahPerDay}
                hint="Default Kab. Jombang: Rp 35.000 / hari"
              />
              <AdminRupiahInput
                label="Harga Emas / Gram (Nishab)"
                value={goldPrice}
                onChangeNumber={setGoldPrice}
                hint={`Nishab 85 gr: ${formatRupiah(nisabYearly)}/thn (${formatRupiah(nisabMonthly)}/bln)`}
              />
              <AdminRupiahInput
                label="Batas Minimal Donasi"
                value={minDonation}
                onChangeNumber={setMinDonation}
                hint="Minimal transaksi pada formulir ZIS"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Textarea
                label="Teks Penjelasan / Niat Zakat Fitrah"
                rows={2}
                value={niatFitrah}
                onChange={(e) => setNiatFitrah(e.target.value)}
              />
              <Textarea
                label="Teks Penjelasan / Niat Zakat Maal"
                rows={2}
                value={niatMaal}
                onChange={(e) => setNiatMaal(e.target.value)}
              />
              <Textarea
                label="Ajakan & Niat Sedekah"
                rows={2}
                value={niatSedekah}
                onChange={(e) => setNiatSedekah(e.target.value)}
              />
              <Textarea
                label="Teks Penjelasan / Niat Fidyah"
                rows={2}
                value={niatFidyah}
                onChange={(e) => setNiatFidyah(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Form 2: 4 Layanan Utama ZIS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {services.map((srv) => (
          <Card key={srv.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle>{srv.name}</CardTitle>
                  <Badge variant={srv.is_active ? "emerald" : "slate"}>
                    {srv.is_active ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>
                <CardDescription className="mt-0.5">
                  Slug: <code className="font-mono">{srv.slug}</code>
                </CardDescription>
              </div>
              <Link
                href={ZIS_FORM_LINKS[srv.slug] || "/form-sedekah"}
                target="_blank"
                className="text-[11px] font-semibold text-[#006837] hover:underline inline-flex items-center gap-1"
              >
                Buka Form <ExternalLink className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                label="Nama Layanan"
                value={srv.name}
                onChange={(e) =>
                  updateServiceField(srv.id, { name: e.target.value })
                }
              />
              <Input
                label="Deskripsi Singkat"
                value={srv.short_description}
                onChange={(e) =>
                  updateServiceField(srv.id, { short_description: e.target.value })
                }
              />
              <Textarea
                label="Penjelasan Lengkap"
                rows={2}
                value={srv.description || ""}
                onChange={(e) =>
                  updateServiceField(srv.id, { description: e.target.value })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AdminRupiahInput
                  label="Nominal Default (Rp)"
                  value={srv.default_amount}
                  onChangeNumber={(next) =>
                    updateServiceField(srv.id, { default_amount: next })
                  }
                />
                <Input
                  label="Info Ketentuan / Nishab"
                  value={srv.nisab_info || ""}
                  onChange={(e) =>
                    updateServiceField(srv.id, { nisab_info: e.target.value })
                  }
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={srv.is_active}
                    onChange={(e) =>
                      updateServiceField(srv.id, { is_active: e.target.checked })
                    }
                    className="rounded accent-[#006837]"
                  />
                  <span>Tampilkan layanan ini</span>
                </label>

                <Button
                  type="button"
                  size="sm"
                  loading={savingServiceId === srv.id}
                  onClick={() => handleSaveService(srv)}
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan {srv.name}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
