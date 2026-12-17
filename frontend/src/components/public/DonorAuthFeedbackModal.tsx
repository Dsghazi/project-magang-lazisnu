"use client";

import React, { useEffect, useId, useRef } from "react";
import {
  CheckCircle2,
  HeartHandshake,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";

export function DonorAuthFeedbackModal() {
  const { authPopupNotice, closeAuthPopupNotice } = usePublicData();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const isOpen = Boolean(authPopupNotice);

  useDialogBehavior(isOpen, {
    onClose: closeAuthPopupNotice,
    panelRef,
  });
  const backdropProps = useBackdropDismiss(closeAuthPopupNotice);

  useEffect(() => {
    if (!authPopupNotice) return;
    const timer = setTimeout(() => {
      closeAuthPopupNotice();
    }, 3600);
    return () => clearTimeout(timer);
  }, [authPopupNotice, closeAuthPopupNotice]);

  if (!authPopupNotice) return null;

  const isLogin = authPopupNotice.type === "login";
  const isRegister = authPopupNotice.type === "register";
  const displayName = authPopupNotice.donorName?.trim() || "Sahabat ZIS";

  return (
    <DialogPortal>
      <div
<<<<<<< Updated upstream
        key={authPopupNotice.id}
        className="popup-card-living w-full max-w-[360px] bg-white rounded-3xl overflow-hidden text-center"
        onClick={(e) => e.stopPropagation()}
=======
        data-dialog-root=""
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-live="polite"
        className="popup-backdrop-slow fixed inset-0 z-[60] bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4"
        {...backdropProps}
>>>>>>> Stashed changes
      >
        {/* Top Ambient Banner */}
        <div
<<<<<<< Updated upstream
          className={`relative px-6 pt-6 pb-4 ${
            isLogin
              ? "bg-gradient-to-b from-emerald-50 via-emerald-50/40 to-white"
              : isRegister
              ? "bg-gradient-to-b from-amber-50 via-emerald-50/40 to-white"
              : "bg-gradient-to-b from-slate-100 via-emerald-50/25 to-white"
          }`}
=======
          key={authPopupNotice.id}
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="popup-card-living w-full max-w-[360px] bg-white rounded-3xl overflow-hidden text-center border border-slate-200/60 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
>>>>>>> Stashed changes
        >
          <div
            className={`relative px-6 pt-6 pb-4 ${
              isLogin
                ? "bg-emerald-50/70"
                : isRegister
                ? "bg-amber-50/70"
                : "bg-slate-50"
            }`}
          >
            <button
              type="button"
              onClick={closeAuthPopupNotice}
              aria-label="Tutup notifikasi"
              className="absolute right-3.5 top-3.5 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-white/80 cursor-pointer transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex justify-center">
              <div
<<<<<<< Updated upstream
                className={`popup-icon-float w-16 h-16 rounded-2xl flex items-center justify-center shadow-md ${
                  isLogin
                    ? "bg-gradient-to-br from-[#006837] to-[#10B981] text-white"
                    : isRegister
                    ? "bg-gradient-to-br from-[#D97706] to-[#006837] text-white"
                    : "bg-gradient-to-br from-slate-700 to-[#0A4D2E] text-white"
                }`}
=======
                className={
                  isRegister
                    ? "popup-aura-amber"
                    : isLogin
                    ? "popup-aura-emerald"
                    : "popup-aura-rose"
                }
>>>>>>> Stashed changes
              >
                <div
                  className={`popup-icon-float w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm ${
                    isLogin
                      ? "bg-nu-green text-white"
                      : isRegister
                      ? "bg-cta-amber text-white"
                      : "bg-slate-800 text-white"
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
          </div>

<<<<<<< Updated upstream
          <div className="mt-3.5">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                isRegister
                  ? "bg-amber-100 text-[#B45309]"
                  : isLogin
                  ? "bg-emerald-100 text-[#006837]"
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
=======
          <div className="px-6 pt-3 pb-5 space-y-3.5">
            <div className="space-y-1">
              <h3
                id={titleId}
                className="font-heading font-extrabold text-base sm:text-lg text-slate-900 leading-snug"
              >
                {isLogin
                  ? `Selamat Datang, ${displayName}!`
                  : isRegister
                  ? "Alhamdulillah, Akun Siap!"
                  : "Anda Telah Keluar Akun"}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {isLogin
                  ? "Assalamu'alaikum! Anda kini terhubung ke akun donatur resmi NU Care-LAZISNU Kabupaten Jombang."
                  : isRegister
                  ? `Terima kasih ${displayName}, akun donatur Anda berhasil dibuat dan aktif.`
                  : "Terima kasih atas kebaikan dan kepercayaan Anda bersama NU Care-LAZISNU Jombang. Sampai jumpa kembali!"}
              </p>
            </div>

            <button
              type="button"
              onClick={closeAuthPopupNotice}
              data-autofocus=""
              className={`cta-glow-btn w-full py-3 rounded-xl font-bold text-xs sm:text-sm text-white shadow-sm cursor-pointer transition ${
                isLogin || isRegister
                  ? "bg-nu-green hover:bg-nu-green-dark"
                  : "bg-slate-800 hover:bg-slate-900"
              }`}
            >
>>>>>>> Stashed changes
              {isLogin
                ? "Lanjutkan Kebaikan"
                : isRegister
<<<<<<< Updated upstream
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
                ? "bg-[#006837] hover:bg-[#0A4D2E]"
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
                ? "bg-gradient-to-r from-[#006837] via-[#10B981] to-[#D97706]"
                : isLogin
                ? "bg-gradient-to-r from-[#006837] to-[#10B981]"
                : "bg-gradient-to-r from-slate-500 to-[#006837]"
            }`}
          />
=======
                ? "Mulai Berdonasi"
                : "Mengerti"}
            </button>
          </div>

          <div className="h-1 w-full bg-slate-100 overflow-hidden">
            <div
              className={`popup-timer-bar h-full w-full ${
                isRegister
                  ? "bg-cta-amber"
                  : isLogin
                  ? "bg-nu-green"
                  : "bg-slate-600"
              }`}
            />
          </div>
>>>>>>> Stashed changes
        </div>
      </div>
    </DialogPortal>
  );
}
