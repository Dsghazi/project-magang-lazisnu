"use client";

import React, { useEffect } from "react";
import {
  CheckCircle2,
  HeartHandshake,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export function DonorAuthFeedbackModal() {
  const { authPopupNotice, closeAuthPopupNotice } = usePublicData();

  useEffect(() => {
    if (!authPopupNotice) return;
    const timer = setTimeout(() => {
      closeAuthPopupNotice();
    }, 3600);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthPopupNotice();
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [authPopupNotice, closeAuthPopupNotice]);

  if (!authPopupNotice) return null;

  const isLogin = authPopupNotice.type === "login";
  const isRegister = authPopupNotice.type === "register";
  const displayName = authPopupNotice.donorName?.trim() || "Sahabat ZIS";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-live="polite"
      className="popup-backdrop-slow fixed inset-0 z-[60] bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={closeAuthPopupNotice}
    >
      <div
        key={authPopupNotice.id}
        className="popup-card-living w-full max-w-[360px] bg-white rounded-3xl overflow-hidden text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Ambient Banner */}
        <div
          className={`relative px-6 pt-6 pb-4 ${
            isLogin
              ? "bg-gradient-to-b from-emerald-50 via-emerald-50/40 to-white"
              : isRegister
              ? "bg-gradient-to-b from-amber-50 via-emerald-50/40 to-white"
              : "bg-gradient-to-b from-slate-100 via-emerald-50/25 to-white"
          }`}
        >
          <button
            type="button"
            onClick={closeAuthPopupNotice}
            aria-label="Tutup notifikasi"
            className="absolute right-3.5 top-3.5 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-white/80 cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex justify-center">
            <div
              className={
                isRegister
                  ? "popup-aura-amber"
                  : isLogin
                  ? "popup-aura-emerald"
                  : "popup-aura-rose"
              }
            >
              <div
                className={`popup-icon-float w-16 h-16 rounded-2xl flex items-center justify-center shadow-md ${
                  isLogin
                    ? "bg-gradient-to-br from-nu-green to-nu-green-light text-white"
                    : isRegister
                    ? "bg-gradient-to-br from-cta-amber to-nu-green text-white"
                    : "bg-gradient-to-br from-slate-700 to-nu-green-dark text-white"
                }`}
              >
                {isLogin ? (
                  <CheckCircle2 className="w-8 h-8" />
                ) : isRegister ? (
                  <UserCheck className="w-8 h-8" />
                ) : (
                  <HeartHandshake className="w-8 h-8" />
                )}
              </div>
            </div>
          </div>

          <div className="mt-3.5">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                isRegister
                  ? "bg-amber-100 text-cta-amber-hover"
                  : isLogin
                  ? "bg-emerald-100 text-nu-green"
                  : "bg-slate-200/80 text-slate-700"
              }`}
            >
              <Sparkles className="w-3 h-3" />
              {isLogin
                ? "Berhasil Masuk Akun"
                : isRegister
                ? "Akun Baru Aktif"
                : "Sesi Berakhir"}
            </span>
          </div>
        </div>

        {/* Message & CTA */}
        <div className="px-6 pb-5 space-y-3.5">
          <div className="space-y-1">
            <h3 className="font-heading font-extrabold text-base sm:text-lg text-slate-900 leading-snug">
              {isLogin
                ? `Selamat Datang, ${displayName}!`
                : isRegister
                ? `Alhamdulillah, Akun Siap!`
                : "Anda Telah Keluar Akun"}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isLogin
                ? "Assalamu'alaikum! Anda kini terhubung ke akun donatur resmi NU Care-LAZISNU Kabupaten Jombang."
                : isRegister
                ? `Terima kasih ${displayName}, akun Sahabat ZIS Anda berhasil dibuat dan langsung aktif digunakan.`
                : "Terima kasih atas kebaikan dan kepercayaan Anda bersama NU Care-LAZISNU Jombang. Sampai jumpa kembali!"}
            </p>
          </div>

          <button
            type="button"
            onClick={closeAuthPopupNotice}
            className={`cta-glow-btn w-full py-3 rounded-xl font-bold text-xs sm:text-sm text-white shadow-sm cursor-pointer transition ${
              isLogin || isRegister
                ? "bg-nu-green hover:bg-nu-green-dark"
                : "bg-slate-800 hover:bg-slate-900"
            }`}
          >
            {isLogin
              ? "Lanjutkan Kebaikan"
              : isRegister
              ? "Mulai Berdonasi"
              : "Mengerti"}
          </button>
        </div>

        {/* Living Auto-Close Countdown Bar */}
        <div className="h-1 w-full bg-slate-100 overflow-hidden">
          <div
            className={`popup-timer-bar h-full w-full ${
              isRegister
                ? "bg-gradient-to-r from-nu-green via-nu-green-light to-cta-amber"
                : isLogin
                ? "bg-gradient-to-r from-nu-green to-nu-green-light"
                : "bg-gradient-to-r from-slate-500 to-nu-green"
            }`}
          />
        </div>
      </div>
    </div>
  );
}
