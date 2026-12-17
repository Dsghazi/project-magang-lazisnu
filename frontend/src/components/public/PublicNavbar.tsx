"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  LogIn,
  LogOut,
  Receipt,
  Sparkles,
  User,
  UserCog,
  UserPlus,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { DonorAvatar } from "@/components/public/DonorAvatar";

export function PublicNavbar() {
  const {
    data,
    donorAccount,
    donorAuthReady,
<<<<<<< Updated upstream
    openDonorLogin,
    openDonorRegister,
=======
    homeSearchQuery,
    setHomeSearchQuery,
>>>>>>> Stashed changes
    logoutDonor,
  } = usePublicData();

  const [akunOpen, setAkunOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const siteName = data.settings.site_name || "NU Care-LAZISNU";
  const siteSubtitle = data.settings.site_subtitle || "Kabupaten Jombang";
  const isAuthenticated = Boolean(donorAuthReady && donorAccount);
<<<<<<< Updated upstream
  const donorFirstName = donorAccount?.name?.trim().split(" ")[0] || "AKUN";
  const donorInitial = donorAccount?.name?.trim().charAt(0).toUpperCase() || "D";
=======
  const donorFirstName = donorAccount?.name?.trim().split(" ")[0] || "Akun";
>>>>>>> Stashed changes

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
    <header className="sticky top-0 z-30 living-emerald-surface text-white px-3 sm:px-4 py-3 shadow-md">
      <div className="flex items-center justify-between gap-2 min-w-0">
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0 flex-1">
          <div className="nu-brand-badge w-9 h-9 sm:w-10 sm:h-10 rounded-xl p-0.5 flex items-center justify-center shrink-0">
            <Image
              src="/images/logo-lazisnu-jombang.webp"
              alt="Logo NU Care-LAZISNU Kabupaten Jombang"
              width={40}
              height={40}
              priority
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-heading font-bold text-[12.5px] sm:text-sm leading-tight tracking-tight truncate">
              {siteName.replace(" Jombang", "")}
            </h1>
            <p className="text-[10px] sm:text-[11px] text-emerald-100 truncate">
              {siteSubtitle}
            </p>
          </div>
        </Link>

        {/* Akun (Masuk / Daftar / Profil) + Menu Admin di samping Akun */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setAkunOpen((prev) => !prev)}
              aria-expanded={akunOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1 sm:gap-1.5 bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold uppercase tracking-wide px-2.5 sm:px-3.5 py-1.5 rounded-full border border-white/25 transition-all duration-200 cursor-pointer"
            >
<<<<<<< Updated upstream
              {isAuthenticated ? (
                <span className="w-4 h-4 rounded-full bg-amber-400 text-[#064E3B] text-[9px] font-extrabold flex items-center justify-center shrink-0">
                  {donorInitial}
                </span>
              ) : (
                <User className="w-3.5 h-3.5 shrink-0" />
=======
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
>>>>>>> Stashed changes
              )}
              <span className="max-w-[64px] sm:max-w-[96px] truncate">
                {isAuthenticated ? donorFirstName : "AKUN"}
              </span>
              <ChevronDown
                className={`w-3 h-3 opacity-85 shrink-0 transition-transform duration-200 ${
                  akunOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {akunOpen && (
              <div
                role="menu"
                className="popup-card-living absolute right-0 mt-2.5 w-[276px] sm:w-[296px] max-w-[calc(100vw-24px)] bg-white rounded-2xl border border-slate-100 overflow-hidden text-slate-800 z-50"
              >
                {!isAuthenticated ? (
                  <>
                    <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 via-emerald-50/70 to-amber-50/60 border-b border-slate-100">
                      <p className="inline-flex items-center gap-1.5 font-heading font-extrabold text-xs text-[#006837]">
                        <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                        Assalamu&apos;alaikum, Sahabat ZIS
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Masuk atau buat akun untuk kelola donasi &amp; BSZ Anda
                      </p>
                    </div>

                    <div className="p-2 space-y-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAkunOpen(false);
                          openDonorLogin();
                        }}
                        className="w-full text-left p-2.5 rounded-xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/70 flex items-center gap-3 cursor-pointer transition group"
                      >
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#006837] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <LogIn className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-heading font-bold text-xs text-slate-900">
                            Masuk Akun Donatur
                          </p>
                          <p className="text-[10.5px] text-slate-500 leading-snug mt-0.5">
                            Akses riwayat donasi &amp; Bukti Setor Zakat
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#006837] shrink-0" />
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAkunOpen(false);
                          openDonorRegister();
                        }}
                        className="w-full text-left p-2.5 rounded-xl border border-slate-100 hover:border-amber-200 hover:bg-amber-50/60 flex items-center gap-3 cursor-pointer transition group"
                      >
                        <div className="w-9 h-9 rounded-xl bg-amber-100 text-[#D97706] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <UserPlus className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-heading font-bold text-xs text-slate-900">
                            Daftar Donatur Baru
                          </p>
                          <p className="text-[10.5px] text-slate-500 leading-snug mt-0.5">
                            Buat akun &amp; atur komitmen sedekah rutin
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#D97706] shrink-0" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="px-4 py-3.5 bg-gradient-to-r from-[#064E3B] to-[#006837] text-white flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white/20 border border-white/30 font-heading font-extrabold text-sm flex items-center justify-center shrink-0">
                        {donorInitial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-heading font-bold text-xs truncate">
                          {donorAccount?.name}
                        </p>
                        <p className="text-[10.5px] text-emerald-100 truncate">
                          {donorAccount?.email || donorAccount?.phone}
                        </p>
                        <span className="inline-flex items-center gap-1 mt-1 text-[9.5px] font-bold bg-amber-400/20 text-amber-200 border border-amber-300/30 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                          Donatur Aktif
                        </span>
                      </div>
                    </div>

                    <div className="p-2 space-y-1">
                      <Link
                        href="/akun"
                        role="menuitem"
                        onClick={() => setAkunOpen(false)}
                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#006837] flex items-center gap-2.5 transition"
                      >
                        <UserCog className="w-4 h-4 text-[#006837] shrink-0" />
                        <span className="flex-1">Profil &amp; Komitmen Saya</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                      </Link>
                      <Link
                        href="/donasi-saya"
                        role="menuitem"
                        onClick={() => setAkunOpen(false)}
                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#006837] flex items-center gap-2.5 transition"
                      >
                        <Receipt className="w-4 h-4 text-[#006837] shrink-0" />
                        <span className="flex-1">Riwayat Donasi &amp; BSZ</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                      </Link>
                    </div>

                    <div className="p-2 pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAkunOpen(false);
                          logoutDonor();
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50/60 hover:bg-rose-100/80 flex items-center gap-2.5 cursor-pointer transition"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span>Keluar Akun</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
