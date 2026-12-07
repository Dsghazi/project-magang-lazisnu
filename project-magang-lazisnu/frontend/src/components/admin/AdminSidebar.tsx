"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  FileText,
  HandCoins,
  HeartHandshake,
  LayoutDashboard,
  Palette,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
  badge?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Ringkasan",
    items: [
      {
        href: "/admin",
        label: "Dashboard Utama",
        icon: LayoutDashboard,
        permission: "dashboard.view",
      },
    ],
  },
  {
    title: "Sistem & Admin (Anggota 1)",
    items: [
      {
        href: "/admin/users",
        label: "Manajemen Akun Admin",
        icon: Users,
        permission: "users.view",
      },
      {
        href: "/admin/roles",
        label: "Role & Permission",
        icon: Shield,
        permission: "roles.view",
      },
      {
        href: "/admin/settings",
        label: "Pengaturan Website",
        icon: Settings,
        permission: "settings.view",
      },
      {
        href: "/admin/activity-logs",
        label: "Log Aktivitas",
        icon: Activity,
        permission: "activity_logs.view",
      },
    ],
  },
  {
    title: "Modul Tim (Anggota 2–4)",
    items: [
      {
        href: "/admin/zis",
        label: "Layanan ZIS & Banner",
        icon: HandCoins,
        permission: "zis.manage",
        badge: "A2",
      },
      {
        href: "/admin/donasi",
        label: "Kampanye & Donasi",
        icon: HeartHandshake,
        permission: "campaigns.manage",
        badge: "A3",
      },
      {
        href: "/admin/konten",
        label: "Berita, Galeri & Profil",
        icon: FileText,
        permission: "news.manage",
        badge: "A4",
      },
    ],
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
  const { hasPermission } = useAuth();

  const renderContent = () => (
    <div className="flex flex-col h-full bg-[#0A4D2E] text-white">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-2">
        <Link href="/admin" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center font-heading font-extrabold text-sm">
            NU
          </div>
          <div>
            <p className="font-heading font-bold text-sm leading-tight">LAZISNU Admin</p>
            <p className="text-[11px] text-emerald-200">PCNU Kab. Jombang</p>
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

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.permission || hasPermission(item.permission)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-300/80 mb-2">
                {group.title}
              </p>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onCloseMobile}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                      active
                        ? "bg-white text-[#006837] shadow-sm"
                        : "text-emerald-100 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                          active
                            ? "bg-emerald-100 text-[#006837]"
                            : "bg-white/15 text-emerald-100"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer Design System Link */}
      <div className="p-3 border-t border-white/10">
        <Link
          href="/design-system"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-emerald-100 hover:bg-white/10 transition"
        >
          <Palette className="w-4 h-4" />
          <span>Design System UI Kit</span>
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
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-900/50 backdrop-blur-[1px] flex"
          onClick={onCloseMobile}
        >
          <div
            className="w-72 max-w-[82vw] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderContent()}
          </div>
        </div>
      )}
    </>
  );
}
