"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LogOut, Menu } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Dashboard Utama",
  "/admin/users": "Manajemen Akun Admin",
  "/admin/roles": "Role & Permission",
  "/admin/settings": "Pengaturan Website",
  "/admin/activity-logs": "Log Aktivitas Sistem",
  "/admin/zis": "Manajemen Layanan ZIS & Homepage",
  "/admin/donasi": "Kampanye & Transaksi Donasi",
  "/admin/konten": "Konten, Berita & Publikasi",
};

export function AdminTopbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, roles, logout } = useAuth();
  const { showToast } = useToast();

  const title = PAGE_TITLES[pathname] || "Dashboard Admin";
  const primaryRole = roles[0]?.name || "Administrator";

  const handleLogout = async () => {
    await logout();
    showToast("Anda telah keluar dari Dashboard Admin.", "info");
    router.replace("/admin/login");
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          aria-label="Buka menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            NU Care-LAZISNU Jombang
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
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#006837] bg-slate-100 hover:bg-emerald-50 px-3 py-1.5 rounded-xl transition"
        >
          <span>Website Publik</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-[#006837] text-white font-heading font-bold text-xs flex items-center justify-center shrink-0">
            {(user?.name || "A").charAt(0).toUpperCase()}
          </div>
          <div className="hidden md:block leading-tight">
            <p className="text-xs font-bold text-slate-900 max-w-[160px] truncate">
              {user?.name || "Administrator"}
            </p>
            <p className="text-[10px] font-semibold text-[#006837]">{primaryRole}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Keluar"
            className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
