"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { LAZISNU_FALLBACK_DATA } from "@/data/lazisnu";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import type {
  CampaignItem,
  LocalDonationRecord,
  PublicBootstrapData,
} from "@/types";

interface PublicDataContextValue {
  data: PublicBootstrapData;
  isApiConnected: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  // Campaign detail & Checkout modals (Kitabisa-style flow)
  detailCampaign: CampaignItem | null;
  openCampaignDetail: (campaignOrSlug: CampaignItem | string) => void;
  closeCampaignDetail: () => void;
  checkoutCampaign: CampaignItem | null;
  checkoutPresetAmount: number;
  openCheckout: (campaignOrSlug?: CampaignItem | string, presetAmount?: number) => void;
  closeCheckout: () => void;
  receiptRecord: LocalDonationRecord | null;
  closeReceipt: () => void;
  // Interactive actions
  myDonations: LocalDonationRecord[];
  aamiinLiked: Record<string, boolean>;
  toggleAamiin: (prayerId: string) => Promise<void>;
  submitDonation: (payload: {
    campaign: CampaignItem;
    amount: number;
    methodId: string;
    donorName: string;
    isAnonymous: boolean;
    whatsapp: string;
    prayer: string;
  }) => Promise<LocalDonationRecord>;
}

const PublicDataContext = createContext<PublicDataContextValue | undefined>(undefined);

const DONATIONS_KEY = "lazisnu_donations";
const AAMIIN_KEY = "lazisnu_aamiin";

export function PublicDataProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [data, setData] = useState<PublicBootstrapData>(LAZISNU_FALLBACK_DATA);
  const [isApiConnected, setIsApiConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const [detailCampaign, setDetailCampaign] = useState<CampaignItem | null>(null);
  const [checkoutCampaign, setCheckoutCampaign] = useState<CampaignItem | null>(null);
  const [checkoutPresetAmount, setCheckoutPresetAmount] = useState<number>(50000);
  const [receiptRecord, setReceiptRecord] = useState<LocalDonationRecord | null>(null);

  const [myDonations, setMyDonations] = useState<LocalDonationRecord[]>([]);
  const [aamiinLiked, setAamiinLiked] = useState<Record<string, boolean>>({});

  // Load persisted local state & live Laravel API bootstrap
  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const savedDonations = window.localStorage.getItem(DONATIONS_KEY);
        if (savedDonations) {
          setMyDonations(JSON.parse(savedDonations));
        }
        const savedAamiin = window.localStorage.getItem(AAMIIN_KEY);
        if (savedAamiin) {
          setAamiinLiked(JSON.parse(savedAamiin));
        }
      } catch {
        // ignore storage errors
      }
    });

    api
      .getPublicBootstrap()
      .then((res) => {
        if (!cancelled && res.success && res.data) {
          setData((prev) => ({
            ...prev,
            ...res.data,
            settings: { ...prev.settings, ...(res.data.settings || {}) },
          }));
          setIsApiConnected(true);
        }
      })
      .catch(() => {
        // Fallback smoothly to LAZISNU_FALLBACK_DATA when Laravel API is offline
        if (!cancelled) setIsApiConnected(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const findCampaign = useCallback(
    (campaignOrSlug?: CampaignItem | string): CampaignItem | null => {
      if (!campaignOrSlug) return data.campaigns[0] || null;
      if (typeof campaignOrSlug !== "string") return campaignOrSlug;
      return (
        data.campaigns.find(
          (c) => c.slug === campaignOrSlug || c.id === campaignOrSlug
        ) ||
        data.campaigns[0] ||
        null
      );
    },
    [data.campaigns]
  );

  const openCampaignDetail = useCallback(
    (campaignOrSlug: CampaignItem | string) => {
      const found = findCampaign(campaignOrSlug);
      if (found) setDetailCampaign(found);
    },
    [findCampaign]
  );

  const closeCampaignDetail = useCallback(() => setDetailCampaign(null), []);

  const openCheckout = useCallback(
    (campaignOrSlug?: CampaignItem | string, presetAmount?: number) => {
      const target = findCampaign(campaignOrSlug || detailCampaign || undefined);
      if (!target) return;
      setCheckoutCampaign(target);
      setCheckoutPresetAmount(presetAmount && presetAmount >= 10000 ? presetAmount : 50000);
    },
    [detailCampaign, findCampaign]
  );

  const closeCheckout = useCallback(() => setCheckoutCampaign(null), []);
  const closeReceipt = useCallback(() => setReceiptRecord(null), []);

  const toggleAamiin = useCallback(
    async (prayerId: string) => {
      const nextLiked = !aamiinLiked[prayerId];
      const updated = { ...aamiinLiked, [prayerId]: nextLiked };
      setAamiinLiked(updated);
      try {
        window.localStorage.setItem(AAMIIN_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }

      if (nextLiked) {
        showToast("Aamiin Ya Rabbal Alamin 🤲", "success");
        if (isApiConnected && /^\d+$/.test(prayerId)) {
          api.incrementPrayerAamiin(prayerId).catch(() => {});
        }
      }
    },
    [aamiinLiked, isApiConnected, showToast]
  );

  const submitDonation = useCallback(
    async (payload: {
      campaign: CampaignItem;
      amount: number;
      methodId: string;
      donorName: string;
      isAnonymous: boolean;
      whatsapp: string;
      prayer: string;
    }): Promise<LocalDonationRecord> => {
      const method =
        data.payment_methods.find((m) => m.id === payload.methodId) ||
        data.payment_methods[0];
      const finalName =
        payload.isAnonymous || !payload.donorName.trim()
          ? "Hamba Allah"
          : payload.donorName.trim();

      let record: LocalDonationRecord;

      if (isApiConnected) {
        try {
          const res = await api.submitPublicDonation({
            campaign_slug: payload.campaign.slug,
            amount: payload.amount,
            payment_method: payload.methodId,
            donor_name: finalName,
            is_anonymous: payload.isAnonymous,
            donor_whatsapp: payload.whatsapp || undefined,
            prayer: payload.prayer || undefined,
          });
          record = {
            trxId: res.data.trx_id,
            date: res.data.date,
            campaignTitle: res.data.campaign_title,
            campaignSlug: res.data.campaign_slug,
            amount: res.data.amount,
            donorName: res.data.donor_name,
            methodName: res.data.method_name,
            whatsapp: res.data.whatsapp,
          };
        } catch {
          record = buildLocalRecord(payload, finalName, method.name);
        }
      } else {
        record = buildLocalRecord(payload, finalName, method.name);
      }

      // Persist locally & update in-memory campaign totals + prayer feed
      setMyDonations((prev) => {
        const next = [record, ...prev];
        try {
          window.localStorage.setItem(DONATIONS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });

      setData((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) =>
          c.slug === payload.campaign.slug
            ? {
                ...c,
                collected: c.collected + payload.amount,
                donors_count: c.donors_count + 1,
              }
            : c
        ),
        prayers: payload.prayer.trim()
          ? [
              {
                id: `local-${Date.now()}`,
                name: finalName,
                time: "Baru saja",
                campaign_title: payload.campaign.title,
                message: payload.prayer.trim(),
                aamiin_count: 1,
              },
              ...prev.prayers,
            ]
          : prev.prayers,
      }));

      setCheckoutCampaign(null);
      setDetailCampaign(null);
      setReceiptRecord(record);
      return record;
    },
    [data.payment_methods, isApiConnected]
  );

  return (
    <PublicDataContext.Provider
      value={{
        data,
        isApiConnected,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        detailCampaign,
        openCampaignDetail,
        closeCampaignDetail,
        checkoutCampaign,
        checkoutPresetAmount,
        openCheckout,
        closeCheckout,
        receiptRecord,
        closeReceipt,
        myDonations,
        aamiinLiked,
        toggleAamiin,
        submitDonation,
      }}
    >
      {children}
    </PublicDataContext.Provider>
  );
}

function buildLocalRecord(
  payload: {
    campaign: CampaignItem;
    amount: number;
    whatsapp: string;
  },
  finalName: string,
  methodName: string
): LocalDonationRecord {
  const trxId = "BSZ-JBG-" + Math.floor(100000 + Math.random() * 900000);
  return {
    trxId,
    date: new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    campaignTitle: payload.campaign.title,
    campaignSlug: payload.campaign.slug,
    amount: payload.amount,
    donorName: finalName,
    methodName,
    whatsapp: payload.whatsapp || "-",
  };
}

export function usePublicData() {
  const ctx = useContext(PublicDataContext);
  if (!ctx) {
    throw new Error("usePublicData must be used within PublicDataProvider");
  }
  return ctx;
}
