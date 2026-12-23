"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  Calculator,
  ChatCheck,
  ChevronDown,
  Clock,
  Flame,
  Heart,
  Home,
  Images,
  IslamicDonation,
  Layers,
  LogIn,
  LogOut,
  Menu,
  Mosque,
  Newspaper,
  Receipt,
  User,
  UserPlus,
  X,
} from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { isDonationActiveForTotals } from "@/lib/donationStatus";
import { cn } from "@/lib/utils";

interface BranchOption {
  href: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string; filled?: boolean }>;
  iconClass: string;
}

const DONASI_BRANCH_OPTIONS: BranchOption[] = [
  {
    href: "/kampanye?status=urgent",
    label: "Program Mendesak",
    description: "Butuh bantuan segera",
    icon: Flame,
    iconClass: "bg-rose-50 text-rose-600 border-rose-200",
  },
  {
    href: "/kampanye",
    label: "Semua Program",
    description: "Daftar program kebaikan",
    icon: IslamicDonation,
    iconClass: "bg-emerald-50 text-nu-green border-emerald-200",
  },
  {
    href: "/form-sedekah?jenis=sedekah",
    label: "Sedekah & Infak",
    description: "Berbagi kebaikan rutin",
    icon: Heart,
    iconClass: "bg-amber-50 text-cta-amber-hover border-amber-200",
  },
  {
    href: "/program",
    label: "Layanan ZIS",
    description: "Fitrah, Maal, Fidyah",
    icon: Layers,
    iconClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    href: "/kabar",
    label: "Kabar Terbaru",
    description: "Berita & update penyaluran",
    icon: Newspaper,
    iconClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
];

const TENTANG_LINKS = [
  { href: "/profil", label: "Profil & Visi Misi" },
  { href: "/tentang", label: "Tentang Lembaga & PWA" },
  { href: "/faq", label: "Bantuan (FAQ)" },
  { href: "/kontak", label: "Kontak Kami" },
];

export function BottomNav() {
  const pathname = usePathname() || "/";
  const { myDonations, donorAccount, donorAuthReady, logoutDonor } = usePublicData();
  const [donasiMenuOpen, setDonasiMenuOpen] = useState(false);
  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false);
  const [tentangExpanded, setTentangExpanded] = useState(false);
  const [akunExpanded, setAkunExpanded] = useState(false);

  const isAuthenticated = Boolean(donorAuthReady && donorAccount);
  const pendingCount = myDonations.filter(
    (d) => isDonationActiveForTotals(d) && d.status === "pending"
  ).length;

  useEffect(() => {
    if (!donasiMenuOpen && !menuDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDonasiMenuOpen(false);
        setMenuDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [donasiMenuOpen, menuDrawerOpen]);

  const closeAll = () => {
    setDonasiMenuOpen(false);
    setMenuDrawerOpen(false);
  };

  const toggleDonasi = () => {
    setMenuDrawerOpen(false);
    setDonasiMenuOpen((prev) => !prev);
  };

  const toggleMenu = () => {
    setDonasiMenuOpen(false);
    setMenuDrawerOpen((prev) => !prev);
  };

  const berandaActive = pathname === "/";
  const donasiActive =
    pathname.startsWith("/kampanye") ||
    pathname.startsWith("/program") ||
    pathname.startsWith("/kabar") ||
    pathname.startsWith("/berita");
  const zakatActive =
    pathname.startsWith("/form-sedekah") || pathname.startsWith("/zis");
  const konfirmasiActive = pathname.startsWith("/konfirmasi");
  const menuActive =
    pathname.startsWith("/kalkulator") ||
    pathname.startsWith("/rekening") ||
    pathname.startsWith("/jadwal-sholat") ||
    pathname.startsWith("/npwz") ||
    pathname.startsWith("/profil") ||
    pathname.startsWith("/tentang") ||
    pathname.startsWith("/faq") ||
    pathname.startsWith("/kontak") ||
    pathname.startsWith("/galeri") ||
    pathname.startsWith("/akun") ||
    pathname.startsWith("/donasi-saya");

  return (
    <>
      {/* Backdrop for branching Donasi menu or slide-in Menu drawer */}
      {(donasiMenuOpen || menuDrawerOpen) && (
        <div
          aria-hidden="true"
          onClick={closeAll}
          className="no-print fixed inset-0 z-35 bg-slate-950/40 transition-opacity"
        />
      )}

      {/* Branching Donasi Popover — anchored above Slot 2 (center at left: 30%) */}
      {donasiMenuOpen && (
        <div
          role="menu"
          aria-label="Pilihan Program Donasi"
          className="no-print fixed bottom-[68px] left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 pointer-events-none px-3"
        >
          <div className="relative ml-[calc(30%-12px)] w-[244px] max-w-[calc(100%-24px)] pb-2 pointer-events-auto">
            {/* Vertical trunk line sprouting upward from Slot 2 Donasi button */}
            <div
              aria-hidden="true"
              className="branch-stem absolute left-[11px] top-5 bottom-0 w-[2.5px] rounded-full bg-nu-green/80"
            />
            {/* Base anchor node right above Donasi icon */}
            <span
              aria-hidden="true"
              className="absolute left-[7px] -bottom-1 w-2.5 h-2.5 rounded-full bg-nu-green ring-4 ring-white shadow-sm"
            />

            <div className="flex flex-col gap-2 pl-7">
              {DONASI_BRANCH_OPTIONS.map((opt, idx) => {
                const Icon = opt.icon;
                const delayMs = (DONASI_BRANCH_OPTIONS.length - 1 - idx) * 42;
                return (
                  <div
                    key={opt.href}
                    className="branch-node relative flex items-center justify-start"
                    style={{ animationDelay: `${delayMs}ms` }}
                  >
                    {/* Horizontal branch twig + dot connecting card to left vertical trunk */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-[17px] top-1/2 -translate-y-1/2 w-[17px] h-[2px] bg-nu-green/75"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -left-[21px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white border-2 border-nu-green shadow-xs"
                    />

                    <Link
                      href={opt.href}
                      role="menuitem"
                      onClick={closeAll}
                      className="group w-full flex items-center gap-2.5 rounded-xl bg-white border border-slate-200 hover:border-nu-green hover:bg-emerald-50/70 px-3 py-2 shadow-md shadow-slate-900/10 transition-all active:scale-[0.98]"
                    >
                      <span
                        className={cn(
                          "w-8 h-8 rounded-lg border inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105",
                          opt.iconClass
                        )}
                      >
                        <Icon filled className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1 text-left">
                        <p className="font-heading font-bold text-xs text-slate-900 group-hover:text-nu-green leading-tight truncate">
                          {opt.label}
                        </p>
                        <p className="text-[10.5px] text-slate-500 leading-tight mt-0.5 truncate">
                          {opt.description}
                        </p>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Slide-in Right Menu Drawer (no duplicates with BottomNav) */}
      {menuDrawerOpen && (
        <div className="no-print fixed top-0 bottom-[62px] left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 pointer-events-none flex justify-end overflow-hidden">
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu Layanan Lainnya"
            className="drawer-panel-right w-[82%] max-w-[310px] h-full bg-white border-l border-slate-200 shadow-2xl flex flex-col pointer-events-auto"
          >
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 p-1 flex items-center justify-center shrink-0">
                  <Image
                    src="/images/logo-lazisnu-jombang.webp"
                    alt="Logo NU Care-LAZISNU Kabupaten Jombang"
                    width={32}
                    height={32}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-heading font-bold text-sm text-slate-900 leading-tight truncate">
                    Menu Layanan
                  </p>
                  <p className="text-[10.5px] font-medium text-nu-green truncate">
                    NU Care-LAZISNU Jombang
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAll}
                aria-label="Tutup menu"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-3 divide-y divide-slate-100">
              <div className="space-y-1 pb-3">
                <Link
                  href="/kalkulator"
                  onClick={closeAll}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors",
                    pathname.startsWith("/kalkulator")
                      ? "bg-emerald-50 text-nu-green"
                      : "text-slate-800 hover:bg-slate-50 hover:text-nu-green"
                  )}
                >
                  <Calculator
                    filled={pathname.startsWith("/kalkulator")}
                    className="w-5 h-5 text-nu-green shrink-0"
                  />
                  <span>Kalkulator Zakat</span>
                </Link>

                <Link
                  href="/rekening"
                  onClick={closeAll}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors",
                    pathname.startsWith("/rekening")
                      ? "bg-emerald-50 text-nu-green"
                      : "text-slate-800 hover:bg-slate-50 hover:text-nu-green"
                  )}
                >
                  <Building2
                    filled={pathname.startsWith("/rekening")}
                    className="w-5 h-5 text-nu-green shrink-0"
                  />
                  <span>Daftar Rekening</span>
                </Link>

                <Link
                  href="/jadwal-sholat"
                  onClick={closeAll}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors",
                    pathname.startsWith("/jadwal-sholat")
                      ? "bg-emerald-50 text-nu-green"
                      : "text-slate-800 hover:bg-slate-50 hover:text-nu-green"
                  )}
                >
                  <Clock className="w-5 h-5 text-nu-green shrink-0" />
                  <span>Waktu &amp; Pengingat Sholat</span>
                </Link>

                <Link
                  href="/npwz"
                  onClick={closeAll}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors",
                    pathname.startsWith("/npwz")
                      ? "bg-emerald-50 text-nu-green"
                      : "text-slate-800 hover:bg-slate-50 hover:text-nu-green"
                  )}
                >
                  <BadgeCheck className="w-5 h-5 text-nu-green shrink-0" />
                  <span>Kartu &amp; Cek NPWZ</span>
                </Link>

                <Link
                  href="/galeri"
                  onClick={closeAll}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors",
                    pathname.startsWith("/galeri")
                      ? "bg-emerald-50 text-nu-green"
                      : "text-slate-800 hover:bg-slate-50 hover:text-nu-green"
                  )}
                >
                  <Images className="w-5 h-5 text-nu-green shrink-0" />
                  <span>Galeri Kegiatan</span>
                </Link>
              </div>

              <div className="py-2.5">
                <button
                  type="button"
                  onClick={() => setTentangExpanded((prev) => !prev)}
                  aria-expanded={tentangExpanded}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:text-nu-green cursor-pointer transition-colors"
                >
                  <span>Tentang Kami</span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-slate-400 transition-transform duration-150",
                      tentangExpanded && "rotate-180 text-nu-green"
                    )}
                  />
                </button>
                {tentangExpanded && (
                  <div className="mt-1 ml-3 pl-3 border-l-2 border-emerald-100 space-y-0.5">
                    {TENTANG_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeAll}
                        className={cn(
                          "block px-2.5 py-2 rounded-lg text-xs font-medium transition-colors",
                          pathname === item.href
                            ? "bg-emerald-50 text-nu-green font-semibold"
                            : "text-slate-600 hover:bg-slate-50 hover:text-nu-green"
                        )}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="py-2.5">
                <button
                  type="button"
                  onClick={() => setAkunExpanded((prev) => !prev)}
                  aria-expanded={akunExpanded}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:text-nu-green cursor-pointer transition-colors"
                >
                  <span className="truncate">
                    {isAuthenticated ? donorAccount?.name || "Akun Saya" : "Akun Donatur"}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-slate-400 transition-transform duration-150 shrink-0",
                      akunExpanded && "rotate-180 text-nu-green"
                    )}
                  />
                </button>
                {akunExpanded && (
                  <div className="mt-1 ml-3 pl-3 border-l-2 border-emerald-100 space-y-0.5">
                    {isAuthenticated ? (
                      <>
                        <Link
                          href="/akun"
                          onClick={closeAll}
                          className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-nu-green transition-colors"
                        >
                          <User className="w-4 h-4 text-nu-green shrink-0" />
                          <span>Profil Saya</span>
                        </Link>
                        <Link
                          href="/donasi-saya"
                          onClick={closeAll}
                          className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-nu-green transition-colors"
                        >
                          <Receipt className="w-4 h-4 text-nu-green shrink-0" />
                          <span>Riwayat Donasi &amp; BSZ</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            closeAll();
                            logoutDonor();
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>Keluar</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/masuk"
                          onClick={closeAll}
                          className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-nu-green transition-colors"
                        >
                          <LogIn className="w-4 h-4 text-nu-green shrink-0" />
                          <span>Masuk Donatur</span>
                        </Link>
                        <Link
                          href="/daftar"
                          onClick={closeAll}
                          className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-nu-green transition-colors"
                        >
                          <UserPlus className="w-4 h-4 text-nu-green shrink-0" />
                          <span>Daftar Donatur</span>
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      <nav
        aria-label="Navigasi Utama"
        className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-slate-200 shadow-[0_-4px_18px_-8px_rgba(16,24,20,0.12)] z-30 px-1.5"
      >
        <div className="grid grid-cols-5 items-end text-center h-[62px]">
          {/* Slot 1 (Paling Kiri): Beranda Utama */}
          <Link
            href="/"
            onClick={closeAll}
            aria-label="Beranda Utama"
            className={cn(
              "relative flex flex-col items-center justify-center h-full pt-1.5 pb-1.5 transition-colors focus-visible:outline-none",
              berandaActive ? "text-nu-green" : "text-slate-500 hover:text-slate-900"
            )}
          >
            {berandaActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-nu-green rounded-b-full"
              />
            )}
            <Home filled={berandaActive} className="w-[21px] h-[21px]" />
            <span
              className={cn(
                "text-[10.5px] mt-1 leading-none whitespace-nowrap",
                berandaActive ? "font-bold" : "font-medium"
              )}
            >
              Beranda
            </span>
          </Link>

          {/* Slot 2 (Kiri Bayar Zakat): Donasi (Pilihan program mencabang) */}
          <button
            type="button"
            onClick={toggleDonasi}
            aria-expanded={donasiMenuOpen}
            aria-haspopup="menu"
            className={cn(
              "relative flex flex-col items-center justify-center h-full pt-1.5 pb-1.5 transition-colors cursor-pointer focus-visible:outline-none",
              donasiMenuOpen || donasiActive
                ? "text-nu-green"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            {(donasiMenuOpen || donasiActive) && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-nu-green rounded-b-full"
              />
            )}
            <span
              className={cn(
                "inline-flex items-center justify-center rounded-lg transition-transform duration-200",
                donasiMenuOpen &&
                  "bg-emerald-50 text-nu-green ring-1 ring-emerald-200 p-0.5 scale-105"
              )}
            >
              {donasiMenuOpen ? (
                <X className="w-[19px] h-[19px]" />
              ) : (
                <IslamicDonation
                  filled={donasiActive}
                  className="w-[22px] h-[22px]"
                />
              )}
            </span>
            <span
              className={cn(
                "text-[10.5px] mt-1 leading-none whitespace-nowrap",
                donasiMenuOpen || donasiActive ? "font-bold" : "font-medium"
              )}
            >
              Donasi
            </span>
          </button>

          {/* Slot 3 (Tengah Menonjol): Bayar Zakat (Ikon Masjid Islami) */}
          <Link
            href="/form-sedekah?jenis=zakat%20maal"
            onClick={closeAll}
            aria-label="Bayar Zakat"
            className="group relative flex flex-col items-center justify-end pb-1.5 -mt-5 focus-visible:outline-none"
          >
            <span
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center ring-4 ring-white shadow-md transition-all duration-150 group-active:scale-95",
                zakatActive
                  ? "bg-nu-green text-white shadow-emerald-900/25"
                  : "bg-cta-amber hover:bg-cta-amber-hover text-white shadow-amber-900/25"
              )}
            >
              <Mosque filled className="w-6 h-6" />
            </span>
            <span
              className={cn(
                "text-[10.5px] font-bold mt-1 leading-none tracking-tight whitespace-nowrap",
                zakatActive ? "text-nu-green" : "text-cta-amber-hover"
              )}
            >
              Bayar Zakat
            </span>
          </Link>

          {/* Slot 4 (Kanan Bayar Zakat): Konfirmasi */}
          <Link
            href="/konfirmasi"
            onClick={closeAll}
            className={cn(
              "relative flex flex-col items-center justify-center h-full pt-1.5 pb-1.5 transition-colors focus-visible:outline-none",
              konfirmasiActive
                ? "text-nu-green"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            {konfirmasiActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-nu-green rounded-b-full"
              />
            )}
            <ChatCheck filled={konfirmasiActive} className="w-[21px] h-[21px]" />
            <span
              className={cn(
                "text-[10.5px] mt-1 leading-none whitespace-nowrap",
                konfirmasiActive ? "font-bold" : "font-medium"
              )}
            >
              Konfirmasi
            </span>
            {isAuthenticated && pendingCount > 0 && (
              <span
                title={`${pendingCount} transaksi menunggu konfirmasi`}
                className="absolute top-1.5 right-2.5 sm:right-3.5 min-w-[16px] h-4 px-1 rounded-full bg-cta-amber text-white text-[9.5px] font-bold tabular-nums flex items-center justify-center ring-2 ring-white"
              >
                {pendingCount}
              </span>
            )}
          </Link>

          {/* Slot 5 (Paling Kanan): Menu Drawer */}
          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuDrawerOpen}
            aria-label="Menu Layanan"
            className={cn(
              "relative flex flex-col items-center justify-center h-full pt-1.5 pb-1.5 transition-colors cursor-pointer focus-visible:outline-none",
              menuDrawerOpen || menuActive
                ? "text-nu-green"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            {(menuDrawerOpen || menuActive) && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-nu-green rounded-b-full"
              />
            )}
            <span
              className={cn(
                "inline-flex items-center justify-center rounded-lg transition-transform duration-200",
                menuDrawerOpen &&
                  "bg-emerald-50 text-nu-green ring-1 ring-emerald-200 p-0.5 scale-105"
              )}
            >
              {menuDrawerOpen ? (
                <X className="w-[19px] h-[19px]" />
              ) : (
                <Menu className="w-[21px] h-[21px]" />
              )}
            </span>
            <span
              className={cn(
                "text-[10.5px] mt-1 leading-none whitespace-nowrap",
                menuDrawerOpen || menuActive ? "font-bold" : "font-medium"
              )}
            >
              Menu
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
