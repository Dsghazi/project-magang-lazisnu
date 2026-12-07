"use client";

import React, { useEffect, useState } from "react";
import { HeartHandshake } from "lucide-react";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ProgressBar,
} from "@/components/ui";
import { api } from "@/lib/api";
import { calcProgress, formatRupiah } from "@/lib/format";
import type { PublicBootstrapData } from "@/types";

export default function AdminDonasiModulePage() {
  return (
    <PermissionGuard permission="campaigns.manage">
      <AdminDonasiContent />
    </PermissionGuard>
  );
}

function AdminDonasiContent() {
  const [bootstrap, setBootstrap] = useState<PublicBootstrapData | null>(null);

  useEffect(() => {
    api.getPublicBootstrap().then((res) => setBootstrap(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <Badge variant="sky">Area Kerja Anggota 3 — Donation &amp; Donor Management</Badge>
        <h2 className="font-heading text-xl font-extrabold text-slate-900 mt-1">
          Manajemen Kampanye, Transaksi &amp; Verifikasi Donasi
        </h2>
        <p className="text-xs text-slate-500">
          Skema database (`campaigns`, `campaign_updates`, `donations`) dan endpoint publik BSZ sudah terintegrasi.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-[#006837]" />
            Kampanye Aktif ({bootstrap?.campaigns.length ?? 0})
          </CardTitle>
          <CardDescription>
            Siap ditambahkan tombol Tambah, Edit, Hapus kampanye &amp; Verifikasi Transaksi oleh Anggota 3.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(bootstrap?.campaigns || []).map((c) => {
            const pct = calcProgress(c.collected, c.target);
            return (
              <div
                key={c.slug}
                className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Badge variant={c.urgent ? "rose" : "emerald"}>{c.category}</Badge>
                    <span className="font-bold text-slate-900">{c.title}</span>
                  </div>
                  <span className="text-[11px] text-slate-500">{c.donors_count} donatur</span>
                </div>
                <ProgressBar value={pct} size="xs" />
                <div className="flex justify-between text-[11px] text-slate-600">
                  <strong className="text-[#006837]">{formatRupiah(c.collected)}</strong>
                  <span>Target: {formatRupiah(c.target)} ({pct}%)</span>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
