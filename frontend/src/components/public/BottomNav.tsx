"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calculator,
  ChatCheck,
  Flame,
  HandCoin,
  Heart,
  HeartHandshake,
  Home,
  Layers,
  Newspaper,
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
    icon: HandCoin,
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
    href: "/",
    label: "Beranda Utama",
    description: "Kembali ke halaman depan",
    icon: Home,
    iconClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
];

export function BottomNav() {
  const pathname = usePathname() || "/";
  const { myDonations, donorAccount, donorAuthReady } = usePublicData();
  const [donasiMenuOpen, setDonasiMenuOpen] = useState(false);

  const isAuthenticated = Boolean(donorAuthReady && donorAccount);
  const pendingCount = myDonations.filter(
    (d) => isDonationActiveForTotals(d) && d.status === "pending"
  ).length;

  useEffect(() => {
    if (!donasiMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDonasiMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [donasiMenuOpen]);

  const konfirmasiActive =
    pathname.startsWith("/konfirmasi") || pathname.startsWith("/donasi-saya");
  const kabarActive =
    pathname.startsWith("/kabar") ||
    pathname.startsWith("/berita") ||
    pathname.startsWith("/galeri");
  const zakatActive =
    pathname.startsWith("/form-sedekah") || pathname.startsWith("/zis");
  const donasiActive =
    pathname === "/" ||
    pathname.startsWith("/kampanye") ||
    pathname.startsWith("/program");
  const kalkulatorActive = pathname.startsWith("/kalkulator");

  return (
    <>
      {donasiMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setDonasiMenuOpen(false)}
          className="no-print fixed inset-0 z-25 bg-slate-950/35 transition-opacity"
        />
      )}

      {donasiMenuOpen && (
        <div
          role="menu"
          aria-label="Pilihan Program Donasi"
          className="no-print fixed bottom-[68px] left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 pointer-events-none px-3"
        >
          {/* Anchored directly above slot 4 (Donasi = center at right-[30%]) */}
          <div className="relative ml-auto mr-[calc(30%-12px)] w-[244px] max-w-[calc(100%-24px)] pb-2 pointer-events-auto">
            {/* Vertical trunk line sprouting upward from Donasi button */}
            <div
              aria-hidden="true"
              className="branch-stem absolute right-[11px] top-5 bottom-0 w-[2.5px] rounded-full bg-nu-green/80"
            />
            {/* Base anchor node right above Donasi icon */}
            <span
              aria-hidden="true"
              className="absolute right-[7px] -bottom-1 w-2.5 h-2.5 rounded-full bg-nu-green ring-4 ring-white shadow-sm"
            />

            <div className="flex flex-col gap-2 pr-7">
              {DONASI_BRANCH_OPTIONS.map((opt, idx) => {
                const Icon = opt.icon;
                const delayMs = (DONASI_BRANCH_OPTIONS.length - 1 - idx) * 42;
                return (
                  <div
                    key={opt.href}
                    className="branch-node relative flex items-center justify-end"
                    style={{ animationDelay: `${delayMs}ms` }}
                  >
                    {/* Horizontal branch twig + dot connecting card to vertical trunk */}
                    <span
                      aria-hidden="true"
                      className="absolute -right-[17px] top-1/2 -translate-y-1/2 w-[17px] h-[2px] bg-nu-green/75"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -right-[21px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white border-2 border-nu-green shadow-xs"
                    />

                    <Link
                      href={opt.href}
                      role="menuitem"
                      onClick={() => setDonasiMenuOpen(false)}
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

      <nav
        aria-label="Navigasi Utama"
        className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-slate-200 shadow-[0_-4px_18px_-8px_rgba(16,24,20,0.12)] z-30 px-1.5"
      >
        <div className="grid grid-cols-5 items-end text-center h-[62px]">
          {/* Kiri 1: Konfirmasi */}
          <Link
            href="/konfirmasi"
            onClick={() => setDonasiMenuOpen(false)}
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

          {/* Kiri 2: Kabar */}
          <Link
            href="/kabar"
            onClick={() => setDonasiMenuOpen(false)}
            className={cn(
              "relative flex flex-col items-center justify-center h-full pt-1.5 pb-1.5 transition-colors focus-visible:outline-none",
              kabarActive
                ? "text-nu-green"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            {kabarActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-nu-green rounded-b-full"
              />
            )}
            <Newspaper filled={kabarActive} className="w-[21px] h-[21px]" />
            <span
              className={cn(
                "text-[10.5px] mt-1 leading-none whitespace-nowrap",
                kabarActive ? "font-bold" : "font-medium"
              )}
            >
              Kabar
            </span>
          </Link>

          {/* Tengah: Bayar Zakat (Elevated CTA langsung ke Zakat) */}
          <Link
            href="/form-sedekah?jenis=zakat%20maal"
            onClick={() => setDonasiMenuOpen(false)}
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
              <HeartHandshake filled className="w-6 h-6" />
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

          {/* Kanan 1: Donasi (Buka pilihan program mencabang) */}
          <button
            type="button"
            onClick={() => setDonasiMenuOpen((prev) => !prev)}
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
                <HandCoin filled={donasiActive} className="w-[21px] h-[21px]" />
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

          {/* Kanan 2: Kalkulator */}
          <Link
            href="/kalkulator"
            onClick={() => setDonasiMenuOpen(false)}
            className={cn(
              "relative flex flex-col items-center justify-center h-full pt-1.5 pb-1.5 transition-colors focus-visible:outline-none",
              kalkulatorActive
                ? "text-nu-green"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            {kalkulatorActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-nu-green rounded-b-full"
              />
            )}
            <Calculator filled={kalkulatorActive} className="w-[21px] h-[21px]" />
            <span
              className={cn(
                "text-[10.5px] mt-1 leading-none whitespace-nowrap",
                kalkulatorActive ? "font-bold" : "font-medium"
              )}
            >
              Kalkulator
            </span>
          </Link>
        </div>
      </nav>
    </>
  );
}
