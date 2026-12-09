"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { LAZISNU_FALLBACK_DATA } from "@/data/lazisnu";
import { ApiError, api, getStoredDonorToken, setStoredDonorToken } from "@/lib/api";
import { isDonationPending } from "@/lib/donationStatus";
import { updateLocalDonorProfile } from "@/lib/donorAuth";
import { useToast } from "@/context/ToastContext";
import type {
  CampaignItem,
  DonorAccountStats,
  DonorProfile,
  DonorSalutation,
  LocalDonationRecord,
  PublicBootstrapData,
  ZisServiceType,
} from "@/types";

export interface CheckoutOptions {
  zisType?: ZisServiceType;
  zisServiceName?: string;
  note?: string;
}

export interface DonorAuthPopupNotice {
  id: number;
  type: "login" | "register" | "logout";
  donorName?: string;
}

interface PublicDataContextValue {
  data: PublicBootstrapData;
  isApiConnected: boolean;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  // Campaign detail & Checkout modals (Kitabisa-style flow)
  detailCampaign: CampaignItem | null;
  openCampaignDetail: (campaignOrSlug: CampaignItem | string) => void;
  closeCampaignDetail: () => void;
  checkoutCampaign: CampaignItem | null;
  checkoutPresetAmount: number;
  checkoutOptions: CheckoutOptions | null;
  openCheckout: (
    campaignOrSlug?: CampaignItem | string,
    presetAmount?: number,
    options?: CheckoutOptions
  ) => void;
  closeCheckout: () => void;
  receiptRecord: LocalDonationRecord | null;
  closeReceipt: () => void;
  // Donor Account & Pop-Up Modals (Login, Register, Logout, Feedback)
  donorAccount: DonorProfile | null;
  donorStats: DonorAccountStats | null;
  donorAuthReady: boolean;
  isLoggingOut: boolean;
  donorLoginOpen: boolean;
  openDonorLogin: () => void;
  closeDonorLogin: () => void;
  donorRegisterOpen: boolean;
  openDonorRegister: () => void;
  closeDonorRegister: () => void;
  donorLogoutConfirmOpen: boolean;
  closeDonorLogoutConfirm: () => void;
  confirmDonorLogout: () => void;
  authPopupNotice: DonorAuthPopupNotice | null;
  closeAuthPopupNotice: () => void;
  setDonorSession: (
    donor: DonorProfile,
    authModeOrToken?: "login" | "register" | "silent" | (string & {}) | null,
    mode?: "login" | "register" | "silent"
  ) => void;
  refreshDonorProfile: () => Promise<void>;
  updateDonorProfile: (updates: Partial<DonorProfile>) => DonorProfile | null;
  logoutDonor: () => void;
  // Interactive actions
  myDonations: LocalDonationRecord[];
  aamiinLiked: Record<string, boolean>;
  toggleAamiin: (prayerId: string) => Promise<void>;
  submitDonation: (payload: {
    campaign: CampaignItem;
    amount: number;
    methodId: string;
    donorSalutation?: DonorSalutation;
    donorName: string;
    isAnonymous: boolean;
    whatsapp: string;
    donorEmail?: string;
    prayer: string;
    zisType?: ZisServiceType;
    zisServiceName?: string;
    skipReceiptModal?: boolean;
  }) => Promise<LocalDonationRecord>;
  confirmDonationPayment: (
    trxId: string,
    payload: { proofFile?: File | null; proofNote?: string }
  ) => Promise<LocalDonationRecord | null>;
  cancelDonation: (
    trxId: string,
    reason?: string
  ) => Promise<LocalDonationRecord | null>;
  removeDonationHistory: (trxId: string) => void;
}

const PublicDataContext = createContext<PublicDataContextValue | undefined>(undefined);

const AAMIIN_KEY = "lazisnu_aamiin";
const DONOR_SESSION_KEY = "lazisnu_donor_session";

export function PublicDataProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [data, setData] = useState<PublicBootstrapData>(LAZISNU_FALLBACK_DATA);
  const [isApiConnected, setIsApiConnected] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const [detailCampaign, setDetailCampaign] = useState<CampaignItem | null>(null);
  const [checkoutCampaign, setCheckoutCampaign] = useState<CampaignItem | null>(null);
  const [checkoutPresetAmount, setCheckoutPresetAmount] = useState<number>(50000);
  const [checkoutOptions, setCheckoutOptions] = useState<CheckoutOptions | null>(null);
  const [receiptRecord, setReceiptRecord] = useState<LocalDonationRecord | null>(null);

  const [myDonations, setMyDonations] = useState<LocalDonationRecord[]>([]);
  const [aamiinLiked, setAamiinLiked] = useState<Record<string, boolean>>({});
  const [donorAccount, setDonorAccount] = useState<DonorProfile | null>(null);
  const [donorStats, setDonorStats] = useState<DonorAccountStats | null>(null);
  const [donorAuthReady, setDonorAuthReady] = useState<boolean>(false);
  const [donorRefreshKey, setDonorRefreshKey] = useState(0);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
  const [donorLoginOpen, setDonorLoginOpen] = useState<boolean>(false);
  const [donorRegisterOpen, setDonorRegisterOpen] = useState<boolean>(false);
  const [donorLogoutConfirmOpen, setDonorLogoutConfirmOpen] = useState<boolean>(false);
  const [authPopupNotice, setAuthPopupNotice] =
    useState<DonorAuthPopupNotice | null>(null);
  const optimisticContributionsRef = useRef<
    Record<string, { campaignSlug: string; amount: number }>
  >({});

  // Load persisted local state & live Laravel API bootstrap
  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const savedAamiin = window.localStorage.getItem(AAMIIN_KEY);
        if (savedAamiin) {
          setAamiinLiked(JSON.parse(savedAamiin));
        }
        const savedDonor = window.localStorage.getItem(DONOR_SESSION_KEY);
        if (getStoredDonorToken() && savedDonor) {
          const parsed = JSON.parse(savedDonor);
          if (parsed && typeof parsed === "object" && (parsed.name || parsed.email || parsed.phone)) {
            setDonorAccount(parsed);
          } else {
            window.localStorage.removeItem(DONOR_SESSION_KEY);
            setStoredDonorToken(null);
          }
        } else if (!getStoredDonorToken()) {
          // A profile cache without its Sanctum token is not an authenticated session.
          window.localStorage.removeItem(DONOR_SESSION_KEY);
          setDonorAccount(null);
          setMyDonations([]);
        }
      } catch {
        // ignore storage errors
      } finally {
        if (!cancelled) {
          setDonorAuthReady(true);
        }
      }
    });

    const handleStorageSync = (e: StorageEvent) => {
      if (e.key !== DONOR_SESSION_KEY) return;
      try {
        if (!e.newValue) {
          setDonorAccount(null);
        } else {
          const parsed = JSON.parse(e.newValue);
          setDonorAccount(parsed && typeof parsed === "object" ? parsed : null);
        }
      } catch {
        setDonorAccount(null);
      }
    };
    window.addEventListener("storage", handleStorageSync);

    api
      .getPublicBootstrap()
      .then((res) => {
        if (!cancelled && res.success && res.data) {
          const filteredZis = (res.data.zis_services || []).filter(
            (item) => !/yatim|bencana/i.test(`${item.name} ${item.slug}`)
          );
          const filteredCategories = (res.data.categories || []).filter(
            (cat) => !/santunan yatim|tanggap bencana/i.test(cat)
          );
          setData((prev) => ({
            ...prev,
            ...res.data,
            zis_services: filteredZis.length > 0 ? filteredZis : prev.zis_services,
            categories: filteredCategories.length > 0 ? filteredCategories : prev.categories,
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
      window.removeEventListener("storage", handleStorageSync);
    };
  }, []);

  useEffect(() => {
    if (
      !isLoggingOut ||
      pathname?.startsWith("/donasi-saya") ||
      pathname?.startsWith("/akun")
    ) {
      return;
    }
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setIsLoggingOut(false);
    });
    return () => {
      cancelled = true;
    };
  }, [isLoggingOut, pathname]);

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
    (
      campaignOrSlug?: CampaignItem | string,
      presetAmount?: number,
      options?: CheckoutOptions
    ) => {
      const target = findCampaign(campaignOrSlug || detailCampaign || undefined);
      if (!target) return;
      setCheckoutCampaign(target);
      setCheckoutPresetAmount(presetAmount && presetAmount >= 10000 ? presetAmount : 50000);
      setCheckoutOptions(options || null);
    },
    [detailCampaign, findCampaign]
  );

  const closeCheckout = useCallback(() => {
    setCheckoutCampaign(null);
    setCheckoutOptions(null);
  }, []);
  const closeReceipt = useCallback(() => setReceiptRecord(null), []);
  const openDonorLogin = useCallback(() => {
    setDonorRegisterOpen(false);
    setDonorLoginOpen(true);
  }, []);
  const closeDonorLogin = useCallback(() => setDonorLoginOpen(false), []);
  const openDonorRegister = useCallback(() => {
    setDonorLoginOpen(false);
    setDonorRegisterOpen(true);
  }, []);
  const closeDonorRegister = useCallback(() => setDonorRegisterOpen(false), []);
  const closeDonorLogoutConfirm = useCallback(
    () => setDonorLogoutConfirmOpen(false),
    []
  );
  const closeAuthPopupNotice = useCallback(() => setAuthPopupNotice(null), []);

  const setDonorSession = useCallback(
    (
      donor: DonorProfile,
      authModeOrToken?: "login" | "register" | "silent" | (string & {}) | null,
      explicitMode?: "login" | "register" | "silent"
    ) => {
      const suppliedToken =
        typeof authModeOrToken === "string" &&
        !["login", "register", "silent"].includes(authModeOrToken)
          ? authModeOrToken
          : null;
      const mode =
        explicitMode ??
        (authModeOrToken === "register"
          ? "register"
          : authModeOrToken === "silent"
            ? "silent"
            : "login");

      if (suppliedToken) {
        setStoredDonorToken(suppliedToken);
      }

      setIsLoggingOut(false);
      setDonorAccount(donor);
      setDonorAuthReady(true);
      setDonorRefreshKey((value) => value + 1);
      setMyDonations([]);
      try {
        window.localStorage.setItem(DONOR_SESSION_KEY, JSON.stringify(donor));
      } catch {
        // The API token remains the source of authentication.
      }

      if (mode !== "silent") {
        setAuthPopupNotice({
          id: Date.now(),
          type: mode,
          donorName: donor.name,
        });
      }
    },
    []
  );

  const refreshDonorProfile = useCallback(async () => {
    if (!getStoredDonorToken()) return;

    try {
      const res = await api.getDonorProfile();
      if (!res.success || !res.data) return;

      const remoteDonations: LocalDonationRecord[] = res.data.donations.map((item) => ({
        trxId: item.trx_id,
        date: item.date,
        campaignTitle: item.campaign_title,
        campaignSlug: item.campaign_slug,
        zisType: item.zis_type ?? null,
        zisServiceName: item.zis_service_name ?? null,
        donorSalutation: item.donor_salutation ?? null,
        amount: item.amount,
        donorName: item.donor_name,
        donorEmail: item.donor_email ?? null,
        methodId: item.method_id,
        methodName: item.method_name,
        methodCode: item.method_code,
        whatsapp: item.whatsapp,
        prayer: item.prayer,
        status: item.status ?? "pending",
        paymentProofUrl: item.payment_proof_url ?? null,
        paymentProofNote: item.payment_proof_note ?? null,
        paymentConfirmedAt: item.payment_confirmed_at ?? null,
        verifiedByAdmin: item.status === "verified",
        cancelReason: item.cancel_reason ?? null,
        cancelledAt: item.cancelled_at ?? null,
      }));

      setDonorAccount(res.data.donor);
      setDonorStats(res.data.stats);
      setMyDonations(remoteDonations);
      try {
        window.localStorage.setItem(DONOR_SESSION_KEY, JSON.stringify(res.data.donor));
      } catch {
        // Ignore cache write failures; the server remains authoritative.
      }
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setStoredDonorToken(null);
        setDonorAccount(null);
        setDonorStats(null);
        setMyDonations([]);
        try {
          window.localStorage.removeItem(DONOR_SESSION_KEY);
        } catch {
          // Ignore storage failures.
        }
      }
      // Network errors do not invalidate a persistent token.
    }
  }, []);

  useEffect(() => {
    if (!donorAuthReady || !getStoredDonorToken()) return;
    void refreshDonorProfile();
  }, [donorAuthReady, donorRefreshKey, refreshDonorProfile]);

  const updateDonorProfile = useCallback(
    (updates: Partial<DonorProfile>): DonorProfile | null => {
      if (!donorAccount) return null;
      const updated = updateLocalDonorProfile(donorAccount, updates);
      setDonorAccount(updated);
      try {
        window.localStorage.setItem(DONOR_SESSION_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    },
    [donorAccount]
  );
  const logoutDonor = useCallback(() => {
    setDonorLogoutConfirmOpen(true);
  }, []);

  const confirmDonorLogout = useCallback(async () => {
    const prevName = donorAccount?.name;
    setDonorLogoutConfirmOpen(false);

    // Revoke the current Sanctum token on the server before clearing it locally.
    if (getStoredDonorToken()) {
      try {
        await api.logoutDonor();
      } catch {
        // Local logout must still work when the API is unreachable.
      }
    }

    const onProtectedPage = Boolean(
      pathname?.startsWith("/donasi-saya") || pathname?.startsWith("/akun")
    );
    if (onProtectedPage) setIsLoggingOut(true);

    setDonorAccount(null);
    setDonorStats(null);
    setMyDonations([]);
    setStoredDonorToken(null);
    try {
      window.localStorage.removeItem(DONOR_SESSION_KEY);
    } catch {
      // ignore
    }

    setAuthPopupNotice({
      id: Date.now(),
      type: "logout",
      donorName: prevName,
    });
    if (onProtectedPage) router.replace("/");
  }, [donorAccount?.name, pathname, router]);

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
      donorSalutation?: DonorSalutation;
      donorName: string;
      isAnonymous: boolean;
      whatsapp: string;
      donorEmail?: string;
      prayer: string;
      zisType?: ZisServiceType;
      zisServiceName?: string;
      skipReceiptModal?: boolean;
    }): Promise<LocalDonationRecord> => {
      if (!isApiConnected) {
        throw new Error("Server donasi belum terhubung. Transaksi tidak dibuat agar tidak hilang dari dashboard admin.");
      }

      const method =
        data.payment_methods.find((m) => m.id === payload.methodId) ||
        data.payment_methods[0];
      const finalName =
        payload.isAnonymous || !payload.donorName.trim()
          ? "Hamba Allah"
          : payload.donorName.trim();

      const res = await api.submitPublicDonation({
        campaign_slug: payload.campaign.slug,
        zis_type: payload.zisType,
        zis_service_name: payload.zisServiceName,
        amount: payload.amount,
        payment_method: payload.methodId,
        donor_salutation: payload.isAnonymous ? undefined : payload.donorSalutation,
        donor_name: finalName,
        is_anonymous: payload.isAnonymous,
        donor_whatsapp: payload.whatsapp || undefined,
        donor_email: payload.donorEmail || undefined,
        prayer: payload.prayer || undefined,
      });

      const record: LocalDonationRecord = {
        trxId: res.data.trx_id,
        date: res.data.date,
        campaignTitle: res.data.campaign_title,
        campaignSlug: res.data.campaign_slug,
        zisType: res.data.zis_type ?? payload.zisType ?? null,
        zisServiceName: res.data.zis_service_name ?? payload.zisServiceName ?? null,
        donorSalutation: res.data.donor_salutation ?? payload.donorSalutation ?? null,
        amount: res.data.amount,
        donorName: res.data.donor_name,
        donorEmail: res.data.donor_email ?? payload.donorEmail ?? null,
        methodId: res.data.method_id ?? method.id,
        methodName: res.data.method_name,
        methodCode: res.data.method_code ?? method.code,
        whatsapp: res.data.whatsapp,
        prayer: res.data.prayer,
        status: res.data.status ?? "pending",
        paymentProofUrl: res.data.payment_proof_url ?? null,
        paymentProofNote: res.data.payment_proof_note ?? null,
        paymentConfirmedAt: res.data.payment_confirmed_at ?? null,
        verifiedByAdmin: res.data.status === "verified",
      };

      setMyDonations((prev) => [record, ...prev]);
      setCheckoutCampaign(null);
      setCheckoutOptions(null);
      setDetailCampaign(null);
      if (!payload.skipReceiptModal) setReceiptRecord(record);
      return record;
    },
    [data.payment_methods, isApiConnected]
  );

  const confirmDonationPayment = useCallback(
    async (
      trxId: string,
      payload: { proofFile?: File | null; proofNote?: string }
    ): Promise<LocalDonationRecord | null> => {
      // Guest transactions may still submit a proof. Account-owned records
      // are protected by the backend and require the matching donor token.
      const res = await api.confirmPublicPayment(trxId, payload);
      let updatedRecord: LocalDonationRecord | null = null;

      setMyDonations((prev) =>
        prev.map((item) => {
          if (item.trxId !== trxId) return item;
          updatedRecord = {
            ...item,
            paymentProofUrl: res.data.payment_proof_url ?? item.paymentProofUrl ?? null,
            paymentProofNote: res.data.payment_proof_note ?? item.paymentProofNote ?? null,
            paymentConfirmedAt: res.data.payment_confirmed_at ?? item.paymentConfirmedAt ?? null,
          };
          return updatedRecord;
        })
      );

      return updatedRecord;
    },
    []
  );

  const cancelDonation = useCallback(
    async (trxId: string, reason?: string): Promise<LocalDonationRecord | null> => {
      const target = myDonations.find((item) => item.trxId === trxId);
      if (!target || !isDonationPending(target)) return null;

      if (!getStoredDonorToken()) {
        throw new Error("Silakan login kembali sebelum membatalkan transaksi.");
      }

      const cleanReason = reason?.trim() || undefined;
      const res = await api.cancelPublicDonation(
        trxId,
        cleanReason ? { reason: cleanReason } : undefined
      );

      let updatedRecord: LocalDonationRecord | null = null;
      setMyDonations((prev) =>
        prev.map((item) => {
          if (item.trxId !== trxId) return item;
          updatedRecord = {
            ...item,
            status: res.data.status,
            cancelReason: res.data.cancel_reason ?? cleanReason ?? null,
            cancelledAt: res.data.cancelled_at ?? null,
          };
          return updatedRecord;
        })
      );

      showToast("Transaksi donasi berhasil dibatalkan.", "success");
      return updatedRecord;
    },
    [myDonations, showToast]
  );

  const removeDonationHistory = useCallback(
    (trxId: string) => {
      setMyDonations((prev) => prev.filter((item) => item.trxId !== trxId));
      showToast("Riwayat disembunyikan dari tampilan akun ini.", "info");
    },
    [showToast]
  );

  return (
    <PublicDataContext.Provider
      value={{
        data,
        isApiConnected,
        selectedCategory,
        setSelectedCategory,
        detailCampaign,
        openCampaignDetail,
        closeCampaignDetail,
        checkoutCampaign,
        checkoutPresetAmount,
        checkoutOptions,
        openCheckout,
        closeCheckout,
        receiptRecord,
        closeReceipt,
        donorAccount,
        donorStats,
        donorAuthReady,
        isLoggingOut,
        donorLoginOpen,
        openDonorLogin,
        closeDonorLogin,
        donorRegisterOpen,
        openDonorRegister,
        closeDonorRegister,
        donorLogoutConfirmOpen,
        closeDonorLogoutConfirm,
        confirmDonorLogout,
        authPopupNotice,
        closeAuthPopupNotice,
        setDonorSession,
        refreshDonorProfile,
        updateDonorProfile,
        logoutDonor,
        myDonations,
        aamiinLiked,
        toggleAamiin,
        submitDonation,
        confirmDonationPayment,
        cancelDonation,
        removeDonationHistory,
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
    donorSalutation?: DonorSalutation;
    donorEmail?: string;
    isAnonymous?: boolean;
    prayer?: string;
    zisType?: ZisServiceType;
    zisServiceName?: string;
  },
  finalName: string,
  methodId: string,
  methodName: string,
  methodCode: string
): LocalDonationRecord {
  const trxId = "BSZ-JBG-" + Math.floor(100000 + Math.random() * 900000);
  return {
    trxId,
    date: new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    campaignTitle: payload.zisServiceName || payload.campaign.title,
    campaignSlug: payload.campaign.slug,
    zisType: payload.zisType ?? null,
    zisServiceName: payload.zisServiceName ?? null,
    donorSalutation: payload.isAnonymous ? null : payload.donorSalutation ?? null,
    amount: payload.amount,
    donorName: finalName,
    donorEmail: payload.donorEmail || null,
    methodId,
    methodName,
    methodCode,
    whatsapp: payload.whatsapp || "-",
    prayer: payload.prayer || null,
    status: "pending",
  };
}

export function usePublicData() {
  const ctx = useContext(PublicDataContext);
  if (!ctx) {
    throw new Error("usePublicData must be used within PublicDataProvider");
  }
  return ctx;
}
