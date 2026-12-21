"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Calculator, Heart, Newspaper, Receipt } from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { isDonationActiveForTotals } from "@/lib/donationStatus";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Donasi",
    icon: Heart,
    match: (p: string) =>
      p === "/" ||
      p.startsWith("/kampanye") ||
      p.startsWith("/program") ||
      p.startsWith("/zis") ||
      p.startsWith("/form-sedekah"),
  },
  {
    href: "/kalkulator",
    label: "Kalkulator",
    icon: Calculator,
    match: (p: string) => p.startsWith("/kalkulator"),
  },
  {
    href: "/donasi-saya",
    label: "Donasi Saya",
    icon: Receipt,
    match: (p: string) =>
      p.startsWith("/donasi-saya") ||
      p.startsWith("/donatur") ||
      p.startsWith("/akun") ||
      p.startsWith("/npwz"),
  },
  {
    href: "/kabar",
    label: "Kabar",
    icon: Newspaper,
    match: (p: string) =>
      p.startsWith("/kabar") || p.startsWith("/berita") || p.startsWith("/galeri"),
  },
  {
    href: "/tentang",
    label: "Tentang",
    icon: Building2,
    match: (p: string) =>
      p.startsWith("/tentang") ||
      p.startsWith("/profil") ||
      p.startsWith("/kontak") ||
      p.startsWith("/faq"),
  },
];

export function BottomNav() {
  const pathname = usePathname();
  const { myDonations, donorAccount, donorAuthReady } = usePublicData();

  const isAuthenticated = Boolean(donorAuthReady && donorAccount);
  const activeDonationCount = myDonations.filter(isDonationActiveForTotals).length;
  const visibleItems = isAuthenticated
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => item.href !== "/donasi-saya");

  return (
    <nav
      aria-label="Navigasi Utama"
      className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-slate-200 z-30 px-1.5"
    >
      <div
        className={`grid ${
          isAuthenticated ? "grid-cols-5" : "grid-cols-4"
        } text-center`}
      >
        {visibleItems.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          const isDonations = item.href === "/donasi-saya";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center py-2 transition-colors ${
                active
                  ? "text-nu-green"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-nu-green rounded-b"
                />
              )}
              <Icon
                className="w-5 h-5"
                strokeWidth={active ? 2.1 : 1.75}
              />
              <span
                className={`text-[11px] mt-0.5 leading-tight ${
                  active ? "font-semibold" : "font-medium"
                }`}
              >
                {item.label}
              </span>
              {isAuthenticated && isDonations && activeDonationCount > 0 && (
                <span className="absolute top-1 right-3 sm:right-4 min-w-[16px] h-4 px-1 rounded-full bg-cta-amber text-white text-[10px] font-semibold tabular-nums flex items-center justify-center">
                  {activeDonationCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
