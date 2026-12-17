"use client";

import React from "react";
import { PublicDataProvider } from "@/context/PublicDataContext";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { BottomNav } from "@/components/public/BottomNav";
import { CampaignDetailModal } from "@/components/public/CampaignDetailModal";
import { CheckoutModal } from "@/components/public/CheckoutModal";
import { DonorAuthFeedbackModal } from "@/components/public/DonorAuthFeedbackModal";
import { DonorLogoutModal } from "@/components/public/DonorLogoutModal";
import { ReceiptModal } from "@/components/public/ReceiptModal";

/**
 * Layout Utama Website Publik — Mobile-Web Responsive Shell (ala Kitabisa.com)
 * - Di HP/Smartphone: full-width 100% seperti aplikasi native
 * - Di Tablet/Desktop: centered max-w-[480px] dengan backdrop lembut & elevasi bersih
 */
export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <PublicDataProvider>
<<<<<<< Updated upstream
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#d1fae5_0%,_#e2e8f0_48%,_#cbd5e1_100%)]">
        <div className="mx-auto min-h-screen w-full max-w-[480px] bg-slate-50 shadow-[0_20px_60px_-15px_rgba(6,78,59,0.22)] ring-1 ring-emerald-950/5 relative flex flex-col pb-16">
          <PublicNavbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <PublicFooter />
          <BottomNav />
          <CampaignDetailModal />
          <CheckoutModal />
          <DonorLoginModal />
          <DonorRegisterModal />
          <DonorLogoutModal />
          <DonorAuthFeedbackModal />
          <ReceiptModal />
=======
      <PwaInstallProvider>
        <div className="min-h-screen public-shell-backdrop">
          <div className="mx-auto min-h-screen w-full max-w-[480px] bg-white border-x border-slate-200/80 relative flex flex-col pb-16">
            <PublicNavbar />
            <main className="flex-1 flex flex-col">{children}</main>
            <PublicFooter />
            <BottomNav />
            <CheckoutModal />
            <DonorLogoutModal />
            <DonorAuthFeedbackModal />
            <ReceiptModal />
          </div>
>>>>>>> Stashed changes
        </div>
      </div>
    </PublicDataProvider>
  );
}
