"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Download,
  HeartHandshake,
  Smartphone,
  X,
} from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import {
  computeJombangPrayerSummary,
  fetchOfficialJombangPrayerTimes,
  getWibDateParts,
  readCachedJombangPrayerTimes,
  type OfficialPrayerTimeMap,
} from "@/lib/prayerTimes";
import { isDonationActiveForTotals } from "@/lib/donationStatus";
import { formatRupiah } from "@/lib/format";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaInstallContextValue {
  canInstall: boolean;
  isInstalled: boolean;
  isIos: boolean;
  dismissed: boolean;
  dismissBanner: () => void;
  triggerInstall: () => Promise<boolean>;
}

const PwaInstallContext = createContext<PwaInstallContextValue>({
  canInstall: false,
  isInstalled: false,
  isIos: false,
  dismissed: false,
  dismissBanner: () => {},
  triggerInstall: async () => false,
});

const INSTALL_DISMISS_KEY = "lazisnu_pwa_install_dismissed";
const REMINDER_ENABLED_KEY = "lazisnu_routine_reminder_enabled";

export function PwaInstallProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent || "";
    const iosMatch = /iPad|iPhone|iPod/.test(ua);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

    let savedDismissed = false;
    try {
      savedDismissed = window.localStorage.getItem(INSTALL_DISMISS_KEY) === "1";
    } catch {}

    Promise.resolve().then(() => {
      setIsIos(iosMatch);
      setIsInstalled(standalone);
      setDismissed(savedDismissed);
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      showToast("Aplikasi LAZISNU Jombang berhasil dipasang di layar utama.", "success");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [showToast]);

  const dismissBanner = useCallback(() => {
    setDismissed(true);
    try {
      window.localStorage.setItem(INSTALL_DISMISS_KEY, "1");
    } catch {}
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const value = useMemo(
    () => ({
      canInstall: Boolean(deferredPrompt) && !isInstalled,
      isInstalled,
      isIos,
      dismissed,
      dismissBanner,
      triggerInstall,
    }),
    [deferredPrompt, isInstalled, isIos, dismissed, dismissBanner, triggerInstall]
  );

  return (
    <PwaInstallContext.Provider value={value}>
      {children}
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall() {
  return useContext(PwaInstallContext);
}

export function PwaInstallBanner() {
  const { canInstall, isInstalled, dismissed, dismissBanner, triggerInstall } =
    usePwaInstall();

  if (isInstalled || dismissed) return null;

  return (
    <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center gap-2.5">
      <Smartphone className="w-4 h-4 text-nu-green shrink-0" strokeWidth={1.9} />
      <p className="flex-1 min-w-0 text-xs text-slate-700 leading-snug">
        Pasang pintasan LAZISNU di layar utama HP
      </p>
      <div className="flex items-center gap-1.5 shrink-0">
        {canInstall ? (
          <button
            type="button"
            onClick={() => void triggerInstall()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-nu-green hover:bg-nu-green-dark text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.9} />
            <span>Pasang</span>
          </button>
        ) : (
          <Link
            href="/tentang#pasang-app"
            className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:border-nu-green hover:text-nu-green transition-colors"
          >
            Cara Pasang
          </Link>
        )}
        <button
          type="button"
          onClick={dismissBanner}
          aria-label="Tutup tawaran pasang aplikasi"
          className="p-1 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.9} />
        </button>
      </div>
    </div>
  );
}

const PRAYER_PLACEHOLDER_ENTRIES = [
  { id: "fajr", label: "Subuh", time: "--:--" },
  { id: "dhuhr", label: "Dzuhur", time: "--:--" },
  { id: "asr", label: "Ashar", time: "--:--" },
  { id: "maghrib", label: "Maghrib", time: "--:--" },
  { id: "isha", label: "Isya", time: "--:--" },
];

export function DailyUtilityRetentionCard() {
  const { donorAccount, myDonations } = usePublicData();
  const { showToast } = useToast();
  const [now, setNow] = useState<Date | null>(null);
  const [officialMap, setOfficialMap] = useState<{
    dateKey: string;
    times: OfficialPrayerTimeMap;
  } | null>(null);
  const [reminderEnabled, setReminderEnabled] = useState(false);

  useEffect(() => {
    let saved = false;
    try {
      saved = window.localStorage.getItem(REMINDER_ENABLED_KEY) === "1";
    } catch {}
    const initialNow = new Date();
    const { dateKey } = getWibDateParts(initialNow);
    const cachedTimes = readCachedJombangPrayerTimes(dateKey);

    Promise.resolve().then(() => {
      setReminderEnabled(saved);
      setNow(initialNow);
      if (cachedTimes) {
        setOfficialMap({ dateKey, times: cachedTimes });
      }
    });

    const timer = setInterval(() => {
      setNow(new Date());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const currentWibDateKey = useMemo(
    () => (now ? getWibDateParts(now).dateKey : null),
    [now]
  );

  useEffect(() => {
    if (!currentWibDateKey) return;
    if (officialMap?.dateKey === currentWibDateKey) return;

    let cancelled = false;
    fetchOfficialJombangPrayerTimes(now ?? new Date()).then((res) => {
      if (!cancelled && res) {
        setOfficialMap(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [currentWibDateKey, now, officialMap?.dateKey]);

  const schedule = useMemo(() => {
    if (!now) return null;
    const override =
      officialMap && officialMap.dateKey === currentWibDateKey
        ? officialMap.times
        : null;
    return computeJombangPrayerSummary(now, override);
  }, [currentWibDateKey, now, officialMap]);

  const monthlyCommitment = donorAccount?.monthly_donation_amount || 0;
  const activeCount = myDonations.filter(isDonationActiveForTotals).length;

  const handleToggleReminder = async () => {
    const next = !reminderEnabled;
    if (next && typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        try {
          await Notification.requestPermission();
        } catch {}
      }
    }
    setReminderEnabled(next);
    try {
      window.localStorage.setItem(REMINDER_ENABLED_KEY, next ? "1" : "0");
    } catch {}
    showToast(
      next
        ? "Pengingat Sedekah Waktu Sholat & Jumat Berkah aktif di perangkat ini."
        : "Pengingat sedekah rutin dimatikan.",
      next ? "success" : "info"
    );
  };

  const displayEntries = schedule ? schedule.entries : PRAYER_PLACEHOLDER_ENTRIES;
  const sedekahLabel = schedule
    ? `Sedekah ${schedule.currentPrayer.label}`
    : "Sedekah";
  const sedekahHref = schedule
    ? `/form-sedekah?jenis=sedekah&waktu=${schedule.currentPrayer.id}`
    : "/form-sedekah?jenis=sedekah";

  return (
    <section className="bg-white px-4 py-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Clock className="w-4 h-4 text-nu-green shrink-0" strokeWidth={1.9} />
          <div className="min-w-0">
            <h2 className="font-heading font-bold text-sm text-slate-900 truncate">
              Waktu Sholat Jombang
            </h2>
            <p className="text-xs text-slate-500 truncate">
              {schedule ? schedule.dateLabel : "Kabupaten Jombang (WIB)"}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-semibold tabular-nums text-nu-green bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md shrink-0">
          {schedule
            ? `${schedule.nextPrayer.label} ${schedule.nextPrayer.time}`
            : "Jadwal WIB"}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5 text-center">
        {displayEntries.map((item) => {
          const isCurrent = Boolean(
            schedule && item.id === schedule.currentPrayer.id
          );
          return (
            <div
              key={item.id}
              className={`rounded-lg py-2 px-1 border text-center transition-colors ${
                isCurrent
                  ? "bg-emerald-50 border-nu-green text-nu-green"
                  : "bg-slate-50 border-slate-200/80 text-slate-700"
              }`}
            >
              <p
                className={`text-[11px] font-medium ${
                  isCurrent ? "text-nu-green" : "text-slate-500"
                }`}
              >
                {item.label}
              </p>
              <p className="font-heading font-bold tabular-nums text-xs mt-0.5">
                {item.time}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <Link
          href={sedekahHref}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-nu-green hover:bg-nu-green-dark text-white text-xs font-semibold transition-colors"
        >
          <HeartHandshake className="w-4 h-4" strokeWidth={1.9} />
          <span>{sedekahLabel}</span>
        </Link>
        <button
          type="button"
          onClick={() => void handleToggleReminder()}
          className={`inline-flex items-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
            reminderEnabled
              ? "bg-emerald-50 border-nu-green text-nu-green"
              : "bg-white border-slate-300 text-slate-700 hover:border-nu-green hover:text-nu-green"
          }`}
        >
          {reminderEnabled ? (
            <>
              <BellRing className="w-3.5 h-3.5" strokeWidth={1.9} />
              <span>Pengingat Aktif</span>
            </>
          ) : (
            <>
              <Bell className="w-3.5 h-3.5" strokeWidth={1.9} />
              <span>Pengingat</span>
            </>
          )}
        </button>
      </div>

      {donorAccount && (
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-700 truncate tabular-nums">
            <CheckCircle2 className="w-4 h-4 text-nu-green shrink-0" strokeWidth={1.9} />
            <span className="truncate">
              {monthlyCommitment > 0
                ? `Komitmen bulanan: ${formatRupiah(monthlyCommitment)}`
                : `${activeCount} donasi tercatat di akun Anda`}
            </span>
          </span>
          <Link
            href="/akun"
            className="font-semibold text-nu-green hover:underline shrink-0"
          >
            Atur
          </Link>
        </div>
      )}
    </section>
  );
}
