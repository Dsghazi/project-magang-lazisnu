"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Calculator, Heart, Newspaper, Receipt } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

const NAV_ITEMS = [
  { href: "/", label: "Donasi", icon: Heart, match: (p: string) => p === "/" || p.startsWith("/kampanye") || p.startsWith("/program") || p.startsWith("/zis") || p.startsWith("/form-sedekah") },
  { href: "/kalkulator", label: "Kalkulator", icon: Calculator, match: (p: string) => p.startsWith("/kalkulator") },
  { href: "/donasi-saya", label: "Donasi Saya", icon: Receipt, match: (p: string) => p.startsWith("/donasi-saya") || p.startsWith("/donatur") },
  { href: "/kabar", label: "Kabar", icon: Newspaper, match: (p: string) => p.startsWith("/kabar") || p.startsWith("/berita") || p.startsWith("/galeri") },
  { href: "/tentang", label: "Tentang", icon: Building2, match: (p: string) => p.startsWith("/tentang") || p.startsWith("/profil") || p.startsWith("/kontak") || p.startsWith("/faq") },
];

export function BottomNav() {
  const pathname = usePathname();
  const { myDonations } = usePublicData();

  return (
    <nav
      aria-label="Navigasi Utama"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white/95 backdrop-blur border-t border-slate-200 z-30 px-2 py-1.5 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]"
    >
      <div className="grid grid-cols-5 text-center">
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          const isDonations = item.href === "/donasi-saya";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center py-1 transition ${
                active ? "text-[#006837]" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
              <span
                className={`text-[10px] mt-0.5 ${active ? "font-bold" : "font-medium"}`}
              >
                {item.label}
              </span>
              {isDonations && myDonations.length > 0 && (
                <span className="absolute top-0.5 right-3 sm:right-4 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {myDonations.length}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
