"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronDown,
  ChevronRight,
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
import { DonorAvatar } from "@/components/public/DonorAvatar";

export function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    data,
    donorAccount,
    donorAuthReady,
    homeSearchQuery,
    setHomeSearchQuery,
    logoutDonor,
  } = usePublicData();

  const [akunOpen, setAkunOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isHome = pathname === "/";
  const siteName = data.settings.site_name || "LAZISNU Jombang";
  const isAuthenticated = Boolean(donorAuthReady && donorAccount);
  const donorFirstName = donorAccount?.name?.trim().split(" ")[0] || "Akun";

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAkunOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAkunOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="no-print sticky top-0 z-30 h-14 bg-nu-green text-white px-3.5 flex items-center justify-between gap-2.5">
      {isHome ? (
        <Link
          href="/"
          onClick={() => setHomeSearchQuery("")}
          className="w-9 h-9 rounded-lg bg-white p-1 flex items-center justify-center shrink-0"
          aria-label={siteName}
        >
          <Image
            src="/images/logo-lazisnu-jombang.webp"
            alt="Logo NU Care-LAZISNU Kabupaten Jombang"
            width={36}
            height={36}
            priority
            className="w-full h-full object-contain"
          />
        </Link>
      ) : (
        <Link href="/" className="flex items-center gap-2 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0">
            <Image
              src="/images/logo-lazisnu-jombang.webp"
              alt="Logo NU Care-LAZISNU Kabupaten Jombang"
              width={32}
              height={32}
              priority
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-heading font-bold text-sm truncate">
            LAZISNU Jombang
          </span>
        </Link>
      )}

      {isHome && (
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="relative flex-1 min-w-0"
        >
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={2.2}
          />
          <input
            type="search"
            value={homeSearchQuery}
            onChange={(e) => setHomeSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setHomeSearchQuery("");
            }}
            placeholder="Cari program kebaikan, zakat..."
            aria-label="Cari program kebaikan, zakat"
            className="w-full h-9 bg-white text-slate-800 placeholder-slate-400 text-[13px] rounded-full pl-9 pr-8 focus:outline-none"
          />
          {homeSearchQuery && (
            <button
              type="button"
              onClick={() => setHomeSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Hapus pencarian"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2.3} />
            </button>
          )}
        </form>
      )}

      <div className="flex items-center gap-1.5 shrink-0">
        {!isHome && (
          <button
            type="button"
            onClick={() => router.push("/")}
            aria-label="Cari program"
            className="p-2 rounded-full hover:bg-white/15 text-white cursor-pointer transition"
          >
            <Search className="w-4 h-4" strokeWidth={2.2} />
          </button>
        )}

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setAkunOpen((prev) => !prev)}
            aria-expanded={akunOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold px-2.5 py-1.5 rounded-full border border-white/25 transition cursor-pointer"
          >
            {isAuthenticated ? (
              <DonorAvatar
                name={donorAccount?.name}
                src={donorAccount?.avatar_url}
                sizeClass="w-5 h-5"
                textClass="text-[9px]"
                fallbackClass="bg-amber-400 text-slate-900"
                className="ring-1 ring-white/40"
              />
            ) : (
              <User className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
            )}
            <span className="max-w-[68px] sm:max-w-[92px] truncate">
              {isAuthenticated ? donorFirstName : "Masuk"}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 opacity-90 shrink-0 transition-transform duration-200 ${
                akunOpen ? "rotate-180" : ""
              }`}
              strokeWidth={2.2}
            />
          </button>

          {akunOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-[264px] max-w-[calc(100vw-24px)] bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden text-slate-800 z-50"
            >
              {!isAuthenticated ? (
                <div className="p-2 space-y-1">
                  <Link
                    href="/masuk"
                    role="menuitem"
                    onClick={() => setAkunOpen(false)}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-50 flex items-center gap-3 transition"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-nu-green flex items-center justify-center shrink-0">
                      <LogIn className="w-4 h-4" strokeWidth={2.2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-xs text-slate-900">
                        Masuk Akun
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Lihat riwayat donasi &amp; BSZ
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </Link>

                  <Link
                    href="/daftar"
                    role="menuitem"
                    onClick={() => setAkunOpen(false)}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-50 flex items-center gap-3 transition"
                  >
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-cta-amber-hover flex items-center justify-center shrink-0">
                      <UserPlus className="w-4 h-4" strokeWidth={2.2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-xs text-slate-900">
                        Daftar Akun
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Otomatis terbit nomor NPWZ
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </Link>

                  <Link
                    href="/npwz"
                    role="menuitem"
                    onClick={() => setAkunOpen(false)}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-50 flex items-center gap-3 transition"
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-nu-green flex items-center justify-center shrink-0">
                      <BadgeCheck className="w-4 h-4" strokeWidth={2.2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-xs text-slate-900">
                        Kartu NPWZ
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Cek nomor wajib zakat
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </Link>
                </div>
              ) : (
                <>
                  <div className="px-3.5 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2.5">
                    <DonorAvatar
                      name={donorAccount?.name}
                      src={donorAccount?.avatar_url}
                      sizeClass="w-9 h-9"
                      textClass="text-xs"
                      fallbackClass="bg-nu-green text-white"
                      className="border border-emerald-200/70"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-xs text-slate-900 truncate">
                        {donorAccount?.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {donorAccount?.npwz || donorAccount?.phone}
                      </p>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <Link
                      href="/npwz"
                      role="menuitem"
                      onClick={() => setAkunOpen(false)}
                      className="w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-nu-green flex items-center gap-2.5 transition"
                    >
                      <BadgeCheck className="w-4 h-4 text-nu-green shrink-0" strokeWidth={2.2} />
                      <span className="flex-1">Kartu NPWZ</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                    <Link
                      href="/donasi-saya"
                      role="menuitem"
                      onClick={() => setAkunOpen(false)}
                      className="w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-nu-green flex items-center gap-2.5 transition"
                    >
                      <Receipt className="w-4 h-4 text-nu-green shrink-0" strokeWidth={2.2} />
                      <span className="flex-1">Riwayat Donasi &amp; BSZ</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                    <Link
                      href="/akun"
                      role="menuitem"
                      onClick={() => setAkunOpen(false)}
                      className="w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-nu-green flex items-center gap-2.5 transition"
                    >
                      <UserCog className="w-4 h-4 text-nu-green shrink-0" strokeWidth={2.2} />
                      <span className="flex-1">Pengaturan Profil</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                  </div>

                  <div className="p-1.5 border-t border-slate-100">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAkunOpen(false);
                        logoutDonor();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer transition"
                    >
                      <LogOut className="w-4 h-4 shrink-0" strokeWidth={2.2} />
                      <span>Keluar</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
