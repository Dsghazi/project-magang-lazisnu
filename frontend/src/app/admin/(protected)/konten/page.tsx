"use client";

import React, { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { api } from "@/lib/api";
import type { PublicBootstrapData } from "@/types";

export default function AdminKontenModulePage() {
  return (
    <PermissionGuard permission="news.manage">
      <AdminKontenContent />
    </PermissionGuard>
  );
}

function AdminKontenContent() {
  const [bootstrap, setBootstrap] = useState<PublicBootstrapData | null>(null);

  useEffect(() => {
    api.getPublicBootstrap().then((res) => setBootstrap(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <Badge variant="sky">Area Kerja Anggota 4 — Content &amp; Publication Management</Badge>
        <h2 className="font-heading text-xl font-extrabold text-slate-900 mt-1">
          Manajemen Berita, Galeri, Profil Lembaga &amp; Pesan
        </h2>
        <p className="text-xs text-slate-500">
          Skema database (`news_categories`, `news`, `galleries`, `organization_profiles`, `organization_members`, `faqs`, `contact_messages`) sudah siap digunakan.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#006837]" />
            Artikel Berita Terpublikasi ({bootstrap?.news.length ?? 0})
          </CardTitle>
          <CardDescription>
            Siap dilengkapi form CRUD Berita, Galeri Foto/Video, Struktur Pengurus, dan Inbox Pesan oleh Anggota 4.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(bootstrap?.news || []).map((n) => (
            <div
              key={n.slug}
              className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 flex items-start justify-between gap-3 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="emerald">{n.category}</Badge>
                  <span className="text-[11px] text-slate-400">{n.date}</span>
                </div>
                <p className="font-bold text-slate-900 mt-1">{n.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{n.summary}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
