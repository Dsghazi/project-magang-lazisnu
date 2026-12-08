"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LogIn,
  LogOut,
  Receipt,
  Search,
  User,
  UserCog,
  UserPlus,
  X,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    data,
    searchQuery,
    setSearchQuery,
    donorAccount,
    openDonorLogin,
    logoutDonor,
  } = usePublicData();

  const [akunOpen, setAkunOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const siteName = data.settings.site_name || "NU Care-LAZISNU";
  const siteSubtitle = data.settings.site_subtitle || "Kabupaten Jombang";

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAkunOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (pathname !== "/" && pathname !== "/kampanye" && value.trim().length > 0) {
      router.push("/");
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#006837] text-white px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5 group min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center font-heading font-extrabold text-sm tracking-tight group-hover:bg-white/25 transition shrink-0">
            NU
          </div>
          <div className="min-w-0">
            <h1 className="font-heading font-bold text-sm leading-tight tracking-tight truncate">
              {siteName.replace(" Jombang", "")}
            </h1>
            <p className="text-[11px] text-emerald-100 truncate">{siteSubtitle}</p>
          </div>
        </Link>

        {/* Akun (Masuk / Daftar / Profil Donatur) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setAkunOpen((prev) => !prev)}
              aria-expanded={akunOpen}
              className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold uppercase tracking-wide px-2.5 py-1.5 rounded-full border border-white/20 transition cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span className="max-w-[72px] truncate">
                {donorAccount ? donorAccount.name.split(" ")[0] : "AKUN"}
              </span>
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>

            {akunOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 text-slate-800 z-50 animate-slide-up">
                {!donorAccount ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setAkunOpen(false);
                        openDonorLogin();
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#006837] flex items-center gap-2.5 cursor-pointer transition"
                    >
                      <LogIn className="w-3.5 h-3.5 text-[#006837]" />
                      <span>Masuk</span>
                    </button>
                    <Link
                      href="/daftar"
                      onClick={() => setAkunOpen(false)}
                      className="w-full px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#006837] flex items-center gap-2.5 transition"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#006837]" />
                      <span>Daftar</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {donorAccount.name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {donorAccount.email || donorAccount.phone}
                      </p>
                    </div>
                    <Link
                      href="/donatur/profil"
                      onClick={() => setAkunOpen(false)}
                      className="w-full px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#006837] flex items-center gap-2.5 transition"
                    >
                      <UserCog className="w-3.5 h-3.5 text-[#006837]" />
                      <span>Profil Saya</span>
                    </Link>
                    <Link
                      href="/donasi-saya"
                      onClick={() => setAkunOpen(false)}
                      className="w-full px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#006837] flex items-center gap-2.5 transition"
                    >
                      <Receipt className="w-3.5 h-3.5 text-[#006837]" />
                      <span>Donasi Saya</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setAkunOpen(false);
                        logoutDonor();
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mt-2.5 relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Cari program zakat, infak, sedekah, atau fidyah..."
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
