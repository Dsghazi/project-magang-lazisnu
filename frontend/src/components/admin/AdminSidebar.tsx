"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";
import {
  Building2,
  Calculator,
  ExternalLink,
  HeartHandshake,
  HelpCircle,
  LayoutDashboard,
  Newspaper,
  ReceiptText,
  Settings,
  Users,
  X,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefixes?: string[];
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    href: "/admin",
    label: "Dashboard Ringkasan",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/zis",
    label: "Layanan ZIS & Kalkulator",
    icon: Calculator,
  },
  {
    href: "/admin/campaigns",
    label: "Program Donasi / Kampanye",
    icon: HeartHandshake,
  },
  {
    href: "/admin/donations",
    label: "Transaksi & Konfirmasi",
    icon: ReceiptText,
    matchPrefixes: ["/admin/donations", "/admin/donasi"],
  },
  {
    href: "/admin/donors",
    label: "Data Donatur",
    icon: Users,
  },
  {
    href: "/admin/publications",
    label: "Publikasi (Berita & Galeri)",
    icon: Newspaper,
    matchPrefixes: ["/admin/publications", "/admin/konten"],
  },
  {
    href: "/admin/content",
    label: "Tentang, Banner & Dampak",
    icon: Building2,
  },
  {
    href: "/admin/faqs",
    label: "Kelola FAQ",
    icon: HelpCircle,
  },
  {
    href: "/admin/settings",
    label: "Pesan & Pengaturan",
    icon: Settings,
  },
];

export function AdminSidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDivElement>(null);

  useDialogBehavior(mobileOpen, {
    onClose: onCloseMobile,
    panelRef: drawerRef,
  });
  const backdropProps = useBackdropDismiss(onCloseMobile);

  const renderContent = () => (
    <div className="flex flex-col h-full bg-[#0A4D2E] text-white">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-2">
        <Link href="/admin" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <div className="w-10 h-10 rounded-xl bg-white border border-amber-400/60 p-0.5 flex items-center justify-center overflow-hidden shadow-xs shrink-0">
            <Image
              src="/images/logo-lazisnu-jombang.webp"
              alt="Logo NU Care-LAZISNU Kabupaten Jombang"
              width={40}
              height={40}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="font-heading font-extrabold text-sm leading-tight">
              LAZISNU Jombang
            </p>
            <p className="text-[11px] text-amber-300 font-semibold">
              Panel Administrator
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-emerald-100 cursor-pointer"
          aria-label="Tutup sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 7 Main Modules Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-300/80 mb-2">
          Menu Pengelolaan Portal
        </p>

        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : (item.matchPrefixes || [item.href]).some((prefix) =>
                  pathname.startsWith(prefix)
                );

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                active
                  ? "bg-white text-[#006837] shadow-sm font-bold"
                  : "text-emerald-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? "text-[#D97706]" : "text-emerald-200"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Public Link */}
      <div className="p-3 border-t border-white/10">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-emerald-100 hover:bg-white/10 transition"
        >
          <span>Lihat Website Publik</span>
          <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-emerald-950/10">
        <div className="sticky top-0 h-screen">{renderContent()}</div>
      </aside>

      {/* Mobile & Tablet Slide-over Drawer */}
      {mobileOpen && (
        <DialogPortal>
          <div
            data-dialog-root=""
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi panel administrator"
            className="popup-backdrop-slow fixed inset-0 z-50 lg:hidden bg-slate-950/55 backdrop-blur-xs flex"
            {...backdropProps}
          >
            <div
              ref={drawerRef}
              data-dialog-panel=""
              tabIndex={-1}
              className="drawer-slide-left w-72 max-w-[82vw] h-full shadow-2xl focus:outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              {renderContent()}
            </div>
          </div>
        </DialogPortal>
      )}
    </>
  );
}
