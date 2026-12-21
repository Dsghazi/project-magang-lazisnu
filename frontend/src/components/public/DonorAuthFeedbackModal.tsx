"use client";

import { useEffect, useRef } from "react";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";

export function DonorAuthFeedbackModal() {
  const { authPopupNotice, closeAuthPopupNotice } = usePublicData();
  const { showToast } = useToast();
  const lastHandledId = useRef<number | null>(null);

  useEffect(() => {
    if (!authPopupNotice || lastHandledId.current === authPopupNotice.id) {
      return;
    }
    lastHandledId.current = authPopupNotice.id;

    const displayName = authPopupNotice.donorName?.trim();
    if (authPopupNotice.type === "login") {
      showToast(
        displayName
          ? `Selamat datang kembali, ${displayName}.`
          : "Berhasil masuk ke akun donatur.",
        "success"
      );
    } else if (authPopupNotice.type === "register") {
      showToast(
        displayName
          ? `Akun donatur atas nama ${displayName} berhasil dibuat.`
          : "Akun donatur berhasil didaftarkan.",
        "success"
      );
    } else {
      showToast("Anda telah keluar dari akun donatur.", "info");
    }

    closeAuthPopupNotice();
  }, [authPopupNotice, closeAuthPopupNotice, showToast]);

  return null;
}
