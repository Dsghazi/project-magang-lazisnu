"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert } from "@/components/icons";
import { useAuth } from "@/context/AuthContext";
import { Button, Card, CardContent } from "@/components/ui";

export function PermissionGuard({
  permission,
  children,
}: {
  permission: string;
  children: React.ReactNode;
}) {
  const { hasPermission } = useAuth();

  if (!hasPermission(permission)) {
    return (
      <Card className="max-w-lg mx-auto mt-10">
        <CardContent className="text-center py-10 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="font-heading font-bold text-lg text-slate-900">
            Akses Modul Dibatasi
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Role akun Anda tidak memiliki izin <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">{permission}</code> untuk
            mengakses halaman ini. Hubungi Super Admin (Project Leader) jika Anda memerlukan akses tambahan.
          </p>
          <div className="pt-2">
            <Link href="/admin">
              <Button size="sm" variant="primary">
                Kembali ke Dashboard Utama
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return <>{children}</>;
}
