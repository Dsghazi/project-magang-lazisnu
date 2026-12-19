"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LogOut, Menu } from "@/components/icons";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Ringkasan ZIS & Donasi",
  "/admin/zis": "Layanan ZIS & Kalkulator",
  "/admin/campaigns": "Program Donasi",
  "/admin/donations": "Transaksi & Verifikasi Pembayaran",
  "/admin/donors": "Data Donatur Terdaftar",
  "/admin/publications": "Berita, Galeri Foto & Video",
  "/admin/content": "Profil Lembaga, Banner & Dampak",
  "/admin/faqs": "Kelola FAQ",
  "/admin/settings": "Pesan Masuk & Pengaturan Website",
  "/admin/design-system": "Pengaturan Tampilan Website",
};

export function AdminTopbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const title = PAGE_TITLES[pathname] || "Panel Pengelola LAZISNU Jombang";

  const handleLogout = async () => {
    await logout();
    showToast("Anda telah keluar dari Panel Pengelola.", "info");
    router.replace("/admin/login");
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          aria-label="Buka menu"
        >
          <Menu className="w-5 h-5" strokeWidth={1.9} />
        </button>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-nu-green">
            NU Care-LAZISNU Kabupaten Jombang
          </p>
          <h1 className="font-heading font-bold text-base sm:text-lg text-slate-900 truncate leading-tight">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Link
          href="/"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-nu-green bg-slate-50 hover:bg-emerald-50 border border-slate-200 px-3 py-1.5 rounded-lg transition-colors"
        >
          <span>Portal Publik</span>
          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.9} />
        </Link>

        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-nu-green text-white font-heading font-semibold text-xs flex items-center justify-center shrink-0">
            {(user?.name || "A").charAt(0).toUpperCase()}
          </div>
          <div className="hidden md:block leading-tight">
            <p className="text-xs font-semibold text-slate-900 max-w-[180px] truncate">
              {user?.name || "Administrator"}
            </p>
            <p className="text-[11px] text-slate-500">Administrator</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Keluar"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.9} />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
