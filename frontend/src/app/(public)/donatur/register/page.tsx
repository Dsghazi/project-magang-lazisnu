"use client";

import React, { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resolveSafeRedirect } from "@/lib/donorAuth";

function LegacyRegisterRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const safeRedirect = resolveSafeRedirect(rawRedirect, "/");

  useEffect(() => {
    const target =
      rawRedirect && safeRedirect !== "/"
        ? `/daftar?redirect=${encodeURIComponent(safeRedirect)}`
        : "/daftar";
    router.replace(target);
  }, [rawRedirect, router, safeRedirect]);

  return (
    <div className="p-4 text-xs text-slate-400">
      Mengalihkan ke halaman Daftar Akun...
    </div>
  );
}

export default function DonaturRegisterRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-xs text-slate-400">
          Mengalihkan ke halaman Daftar Akun...
        </div>
      }
    >
      <LegacyRegisterRedirect />
    </Suspense>
  );
}
