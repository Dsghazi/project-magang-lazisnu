"use client";

import React, { useEffect, useState } from "react";
import { HandCoins, Layers } from "lucide-react";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import type { PublicBootstrapData } from "@/types";

export default function AdminZisModulePage() {
  return (
    <PermissionGuard permission="zis.manage">
      <AdminZisContent />
    </PermissionGuard>
  );
}

function AdminZisContent() {
  const [bootstrap, setBootstrap] = useState<PublicBootstrapData | null>(null);

  useEffect(() => {
    api.getPublicBootstrap().then((res) => setBootstrap(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge variant="sky">Area Kerja Anggota 2 — Homepage &amp; ZIS Management</Badge>
          <h2 className="font-heading text-xl font-extrabold text-slate-900 mt-1">
            Manajemen Layanan ZIS, Banner &amp; Statistik
          </h2>
          <p className="text-xs text-slate-500">
            Skema database (`zis_services`, `banners`, `impact_statistics`) dan data awal sudah tersedia.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HandCoins className="w-4 h-4 text-[#006837]" />
              Layanan ZIS Aktif ({bootstrap?.zis_services.length ?? 0})
            </CardTitle>
            <CardDescription>Data live dari tabel `zis_services`.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {(bootstrap?.zis_services || []).map((s) => (
              <div
                key={s.slug}
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/60 flex items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{s.name}</p>
                  <p className="text-[11px] text-slate-500">{s.short_description}</p>
                </div>
                <strong className="text-[#006837] shrink-0">
                  {formatRupiah(s.default_amount)}
                </strong>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#006837]" />
              Banner Hero Homepage ({bootstrap?.banners.length ?? 0})
            </CardTitle>
            <CardDescription>Data live dari tabel `banners`.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {(bootstrap?.banners || []).map((b) => (
              <div
                key={b.id}
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/60 text-xs space-y-1"
              >
                <Badge variant="emerald">{b.tag}</Badge>
                <p className="font-bold text-slate-900">{b.title}</p>
                <p className="text-[11px] text-slate-500">{b.subtitle}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
