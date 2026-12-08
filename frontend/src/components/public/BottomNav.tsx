"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Calculator, Heart, Newspaper, Receipt } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { isDonationActiveForTotals } from "@/lib/donationStatus";

const NAV_ITEMS = [
  { href: "/", label: "Donasi", icon: Heart, match: (p: string) => p === "/" || p.startsWith("/kampanye") || p.startsWith("/program") || p.startsWith("/zis") || p.startsWith("/form-sedekah") },
  { href: "/kalkulator", label: "Kalkulator", icon: Calculator, match: (p: string) => p.startsWith("/kalkulator") },
  { href: "/donasi-saya", label: "Donasi Saya", icon: Receipt, match: (p: string) => p.startsWith("/donasi-saya") || p.startsWith("/donatur") },
  { href: "/kabar", label: "Kabar", icon: Newspaper, match: (p: string) => p.startsWith("/kabar") || p.startsWith("/berita") || p.startsWith("/galeri") },
  { href: "/tentang", label: "Tentang", icon: Building2, match: (p: string) => p.startsWith("/tentang") || p.startsWith("/profil") || p.startsWith("/kontak") || p.startsWith("/faq") },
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
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white/88 backdrop-blur-lg border-t border-emerald-950/10 z-30 px-2 py-1.5 shadow-[0_-8px_24px_rgba(15,23,42,0.06)]"
    >
      <div
        className={`grid ${
          isAuthenticated ? "grid-cols-5" : "grid-cols-4"
        } text-center transition-all duration-300`}
      >
        {visibleItems.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          const isDonations = item.href === "/donasi-saya";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex flex-col items-center py-1 rounded-xl transition-all duration-400 ${
                active ? "text-[#006837]" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              {active && (
                <span className="absolute -top-1.5 w-6 h-0.5 rounded-full bg-gradient-to-r from-[#006837] to-[#D97706] transition-all duration-500" />
              )}
              <Icon
                className={`w-5 h-5 transition-transform duration-400 ${
                  active ? "-translate-y-0.5 scale-105" : "group-hover:-translate-y-0.5"
                }`}
                strokeWidth={active ? 2.4 : 1.9}
              />
              <span
                className={`text-[10px] mt-0.5 transition-colors duration-300 ${
                  active ? "font-bold" : "font-medium"
                }`}
              >
                {item.label}
              </span>
              {isAuthenticated && isDonations && activeDonationCount > 0 && (
                <span className="absolute top-0.5 right-3 sm:right-4 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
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
