"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShieldCheck, Smartphone, X } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data, searchQuery, setSearchQuery } = usePublicData();

  const siteName = data.settings.site_name || "NU Care-LAZISNU";
  const siteSubtitle = data.settings.site_subtitle || "Kabupaten Jombang";

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (pathname !== "/" && pathname !== "/kampanye" && value.trim().length > 0) {
      router.push("/");
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#006837] text-white px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center font-heading font-extrabold text-sm tracking-tight group-hover:bg-white/25 transition">
            NU
          </div>
          <div>
            <h1 className="font-heading font-bold text-sm leading-tight tracking-tight">
              {siteName.replace(" Jombang", "")}
            </h1>
            <p className="text-[11px] text-emerald-100">{siteSubtitle}</p>
          </div>
        </Link>

        <div className="flex items-center gap-1.5">
          <Link
            href="/tentang#pasang-app"
            className="hidden sm:inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white text-[11px] font-medium px-2.5 py-1.5 rounded-full border border-white/20 transition"
            title="Cara pasang seperti aplikasi di HP Android"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Pasang App</span>
          </Link>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white text-[11px] font-medium px-2.5 py-1.5 rounded-full border border-white/20 transition"
            title="Masuk Dashboard Admin"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </Link>
        </div>
      </div>

      {/* Search Bar ala Kitabisa */}
      <div className="mt-2.5 relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Cari program yatim, zakat, bantuan banjir..."
          aria-label="Cari program donasi"
          className="w-full bg-white text-slate-800 placeholder-slate-400 text-xs rounded-full pl-9 pr-9 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-inner"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            aria-label="Hapus pencarian"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
}
