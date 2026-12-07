"use client";

import React from "react";
import { PublicDataProvider } from "@/context/PublicDataContext";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { BottomNav } from "@/components/public/BottomNav";
import { CampaignDetailModal } from "@/components/public/CampaignDetailModal";
import { CheckoutModal } from "@/components/public/CheckoutModal";
import { DonorLoginModal } from "@/components/public/DonorLoginModal";
import { ReceiptModal } from "@/components/public/ReceiptModal";

/**
 * Layout Utama Website Publik — Mobile-Web Responsive Shell (ala Kitabisa.com)
 * - Di HP/Smartphone: full-width 100% seperti aplikasi native
 * - Di Tablet/Desktop: centered max-w-[480px] dengan backdrop lembut & elevasi bersih
 */
export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <PublicDataProvider>
      <div className="min-h-screen bg-gradient-to-b from-slate-200 via-slate-200 to-emerald-950/10">
        <div className="mx-auto min-h-screen w-full max-w-[480px] bg-slate-50 shadow-2xl relative flex flex-col pb-16">
          <PublicNavbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <PublicFooter />
          <BottomNav />
          <CampaignDetailModal />
          <CheckoutModal />
          <DonorLoginModal />
          <ReceiptModal />
        </div>
      </div>
    </PublicDataProvider>
  );
}
