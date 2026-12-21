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
  Palette,
  ReceiptText,
  Settings,
  Users,
  X,
} from "@/components/icons";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  matchPrefixes?: string[];
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    href: "/admin",
    label: "Ringkasan",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/zis",
    label: "Layanan ZIS & Kalkulator",
    icon: Calculator,
  },
  {
    href: "/admin/campaigns",
    label: "Program Donasi",
    icon: HeartHandshake,
  },
  {
    href: "/admin/donations",
    label: "Transaksi & Verifikasi",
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
    label: "Berita & Galeri",
    icon: Newspaper,
    matchPrefixes: ["/admin/publications", "/admin/konten"],
  },
  {
    href: "/admin/content",
    label: "Profil, Banner & Dampak",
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
  {
    href: "/admin/design-system",
    label: "Tampilan Website",
    icon: Palette,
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
    <div className="flex flex-col h-full bg-nu-green-dark text-white">
      <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-2">
        <Link href="/admin" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <div className="w-9 h-9 rounded-lg bg-white p-0.5 flex items-center justify-center overflow-hidden shrink-0">
            <Image
              src="/images/logo-lazisnu-jombang.webp"
              alt="Logo NU Care-LAZISNU Kabupaten Jombang"
              width={36}
              height={36}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="font-heading font-bold text-sm leading-tight">
              LAZISNU Jombang
            </p>
            <p className="text-[11px] text-emerald-200">
              Panel Pengelola
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-emerald-100 cursor-pointer"
          aria-label="Tutup sidebar"
        >
          <X className="w-5 h-5" strokeWidth={1.9} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <p className="px-3 text-[11px] font-medium text-emerald-200/80 mb-2">
          Menu Utama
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
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                active
                  ? "bg-white text-nu-green font-semibold"
                  : "text-emerald-100 hover:bg-white/10 hover:text-white font-medium"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? "text-nu-green" : "text-emerald-200/90"
                }`}
                strokeWidth={1.9}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-emerald-100 hover:bg-white/10 transition-colors"
        >
          <span>Lihat Website Publik</span>
          <ExternalLink className="w-3.5 h-3.5 text-emerald-200" strokeWidth={1.9} />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-60 shrink-0 border-r border-emerald-950/15">
        <div className="sticky top-0 h-screen">{renderContent()}</div>
      </aside>

      {mobileOpen && (
        <DialogPortal>
          <div
            data-dialog-root=""
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi panel pengelola"
            className="modal-backdrop fixed inset-0 z-50 lg:hidden bg-slate-950/50 flex"
            {...backdropProps}
          >
            <div
              ref={drawerRef}
              data-dialog-panel=""
              tabIndex={-1}
              className="drawer-panel w-68 max-w-[82vw] h-full shadow-lg focus:outline-none"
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
