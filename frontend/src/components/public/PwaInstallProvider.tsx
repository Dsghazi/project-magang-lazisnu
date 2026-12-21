"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  type JombangPrayerSummary,
  type OfficialPrayerTimeMap,
  type PrayerScheduleEntry,
} from "@/lib/prayerTimes";
import {
  playPrayerRingtone,
  playReminderConfirmChime,
  stopPrayerRingtone,
  unlockPrayerAudio,
} from "@/lib/prayerReminderAudio";
import { isDonationActiveForTotals } from "@/lib/donationStatus";
import { formatRupiah } from "@/lib/format";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface ActivePrayerAlert {
  id: number;
  entry: PrayerScheduleEntry;
  isTest: boolean;
}

interface PwaInstallContextValue {
  canInstall: boolean;
  isInstalled: boolean;
  isIos: boolean;
  dismissed: boolean;
  dismissBanner: () => void;
  triggerInstall: () => Promise<boolean>;
  schedule: JombangPrayerSummary | null;
  reminderEnabled: boolean;
  toggleReminder: () => Promise<void>;
  testPrayerReminder: () => Promise<void>;
}

const PwaInstallContext = createContext<PwaInstallContextValue>({
  canInstall: false,
  isInstalled: false,
  isIos: false,
  dismissed: false,
  dismissBanner: () => {},
  triggerInstall: async () => false,
  schedule: null,
  reminderEnabled: false,
  toggleReminder: async () => {},
  testPrayerReminder: async () => {},
});

const INSTALL_DISMISS_KEY = "lazisnu_pwa_install_dismissed";
const REMINDER_ENABLED_KEY = "lazisnu_routine_reminder_enabled";
const PRAYER_NOTIFIED_KEY = "lazisnu_prayer_notified_v1";

function readNotifiedIdsForDate(dateKey: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PRAYER_NOTIFIED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { dateKey?: string; ids?: unknown };
    if (parsed?.dateKey === dateKey && Array.isArray(parsed.ids)) {
      return parsed.ids.filter((id): id is string => typeof id === "string");
    }
    return [];
  } catch {
    return [];
  }
}

function saveNotifiedIdForDate(dateKey: string, prayerId: string): void {
  if (typeof window === "undefined") return;
  try {
    const current = new Set(readNotifiedIdsForDate(dateKey));
    current.add(prayerId);
    window.localStorage.setItem(
      PRAYER_NOTIFIED_KEY,
      JSON.stringify({ dateKey, ids: Array.from(current) })
    );
  } catch {}
}

async function dispatchBrowserPrayerNotification(
  entry: PrayerScheduleEntry,
  dateKey: string,
  isTest: boolean,
  onClickNavigate: (url: string) => void
): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return false;
  }
  if (Notification.permission !== "granted") {
    return false;
  }

  const targetUrl = `/form-sedekah?jenis=sedekah&waktu=${entry.id}`;
  const title = isTest
    ? `Uji Pengingat: Sedekah ${entry.label} (${entry.time} WIB)`
    : `Waktunya Sedekah ${entry.label} (${entry.time} WIB)`;
  const body = `Telah masuk waktu ${entry.label} wilayah Kab. Jombang. Yuk tunaikan Sedekah ${entry.label} bersama NU Care-LAZISNU Jombang.`;
  const tag = isTest
    ? `lazisnu-prayer-test-${entry.id}`
    : `lazisnu-prayer-${dateKey}-${entry.id}`;

  const options: NotificationOptions = {
    body,
    icon: "/images/logo-lazisnu-jombang.webp",
    badge: "/images/logo-lazisnu-jombang.webp",
    tag,
    silent: false,
    requireInteraction: !isTest,
    data: { url: targetUrl },
  };

  try {
    if ("serviceWorker" in navigator) {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(title, options);
        return true;
      }
    }
  } catch {}

  try {
    const notif = new Notification(title, options);
    notif.onclick = () => {
      window.focus();
      onClickNavigate(targetUrl);
      notif.close();
    };
    return true;
  } catch {
    return false;
  }
}

export function PwaInstallProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const [now, setNow] = useState<Date | null>(null);
  const [officialMap, setOfficialMap] = useState<{
    dateKey: string;
    times: OfficialPrayerTimeMap;
  } | null>(null);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [activePrayerAlert, setActivePrayerAlert] =
    useState<ActivePrayerAlert | null>(null);
  const [adzanPlaying, setAdzanPlaying] = useState(false);

  const notifiedSessionRef = useRef<Set<string>>(new Set());
  const minEligibleMinuteRef = useRef<number | null>(null);

  useEffect(() => {
    const ua = window.navigator.userAgent || "";
    const iosMatch = /iPad|iPhone|iPod/.test(ua);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

    let savedDismissed = false;
    let savedReminder = false;
    try {
      savedDismissed = window.localStorage.getItem(INSTALL_DISMISS_KEY) === "1";
      savedReminder = window.localStorage.getItem(REMINDER_ENABLED_KEY) === "1";
    } catch {}

    const initialNow = new Date();
    const { dateKey } = getWibDateParts(initialNow);
    const cachedTimes = readCachedJombangPrayerTimes(dateKey);

    Promise.resolve().then(() => {
      setIsIos(iosMatch);
      setIsInstalled(standalone);
      setDismissed(savedDismissed);
      setReminderEnabled(savedReminder);
      setNow(initialNow);
      if (cachedTimes) {
        setOfficialMap({ dateKey, times: cachedTimes });
      }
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

    const clockTimer = setInterval(() => {
      setNow(new Date());
    }, 3000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        setNow(new Date());
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(clockTimer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [showToast]);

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

  // Buka kunci audio begitu ada interaksi pengguna jika pengingat sudah aktif dari sesi sebelumnya
  useEffect(() => {
    if (!reminderEnabled) return;
    const unlockOnGesture = () => {
      void unlockPrayerAudio();
    };
    window.addEventListener("pointerdown", unlockOnGesture, { once: true, passive: true });
    window.addEventListener("keydown", unlockOnGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
    };
  }, [reminderEnabled]);

  const firePrayerReminder = useCallback(
    async (entry: PrayerScheduleEntry, dateKey: string, isTest: boolean) => {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        try {
          navigator.vibrate([220, 120, 220, 120, 320]);
        } catch {}
      }

      setActivePrayerAlert({ id: Date.now(), entry, isTest });
      setAdzanPlaying(true);
      const started = await playPrayerRingtone(entry.id, () => {
        setAdzanPlaying(false);
      });
      if (!started) {
        setAdzanPlaying(false);
      }
      await dispatchBrowserPrayerNotification(entry, dateKey, isTest, (url) =>
        router.push(url)
      );

      showToast(
        `${isTest ? "[Uji] " : ""}Kumandang Adzan & Pengingat Sedekah ${entry.label} (${entry.time} WIB)`,
        "success"
      );
    },
    [router, showToast]
  );

  // Pemantau otomatis 5 waktu sholat (Subuh, Dzuhur, Ashar, Maghrib, Isya)
  useEffect(() => {
    if (!reminderEnabled || !now || !schedule) return;

    const { hour, minute, dateKey } = getWibDateParts(now);
    const currentMin = hour * 60 + minute;
    const storedNotified = readNotifiedIdsForDate(dateKey);

    for (const entry of schedule.entries) {
      const sessionKey = `${dateKey}:${entry.id}`;
      if (
        notifiedSessionRef.current.has(sessionKey) ||
        storedNotified.includes(entry.id)
      ) {
        continue;
      }

      const minEligible = minEligibleMinuteRef.current;
      const inDueWindow =
        currentMin === entry.minutes ||
        (currentMin === entry.minutes + 1 &&
          (minEligible === null || entry.minutes >= minEligible));

      if (inDueWindow) {
        notifiedSessionRef.current.add(sessionKey);
        saveNotifiedIdForDate(dateKey, entry.id);
        Promise.resolve().then(() => {
          void firePrayerReminder(entry, dateKey, false);
        });
      }
    }
  }, [firePrayerReminder, now, reminderEnabled, schedule]);

  useEffect(() => {
    if (!activePrayerAlert) return;
    const autoDismiss = setTimeout(() => {
      setActivePrayerAlert(null);
    }, 300000);
    return () => clearTimeout(autoDismiss);
  }, [activePrayerAlert]);

  const dismissPrayerAlert = useCallback(() => {
    stopPrayerRingtone();
    setAdzanPlaying(false);
    setActivePrayerAlert(null);
  }, []);

  const toggleReminder = useCallback(async () => {
    const next = !reminderEnabled;

    if (next) {
      await unlockPrayerAudio();
      const { hour, minute } = getWibDateParts(new Date());
      minEligibleMinuteRef.current = hour * 60 + minute;

      let permissionState: NotificationPermission | "unsupported" = "unsupported";
      if (typeof window !== "undefined" && "Notification" in window) {
        permissionState = Notification.permission;
        if (permissionState === "default") {
          try {
            permissionState = await Notification.requestPermission();
          } catch {}
        }
      }

      setReminderEnabled(true);
      try {
        window.localStorage.setItem(REMINDER_ENABLED_KEY, "1");
      } catch {}

      void playReminderConfirmChime();

      if (permissionState === "denied") {
        showToast(
          "Pengingat Adzan aktif. Izin notifikasi browser diblokir, namun suara Adzan di halaman tetap berbunyi.",
          "info"
        );
      } else {
        showToast(
          "Pengingat & suara Adzan Subuh, Dzuhur, Ashar, Maghrib & Isya aktif.",
          "success"
        );
      }
    } else {
      stopPrayerRingtone();
      setAdzanPlaying(false);
      setActivePrayerAlert(null);
      setReminderEnabled(false);
      minEligibleMinuteRef.current = null;
      try {
        window.localStorage.setItem(REMINDER_ENABLED_KEY, "0");
      } catch {}
      showToast("Pengingat waktu sholat dimatikan.", "info");
    }
  }, [reminderEnabled, showToast]);

  const testPrayerReminder = useCallback(async () => {
    await unlockPrayerAudio();
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        try {
          await Notification.requestPermission();
        } catch {}
      }
    }

    const activeSummary = schedule ?? computeJombangPrayerSummary(new Date());
    await firePrayerReminder(
      activeSummary.currentPrayer,
      activeSummary.dateKey,
      true
    );
  }, [firePrayerReminder, schedule]);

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
      schedule,
      reminderEnabled,
      toggleReminder,
      testPrayerReminder,
    }),
    [
      deferredPrompt,
      isInstalled,
      isIos,
      dismissed,
      dismissBanner,
      triggerInstall,
      schedule,
      reminderEnabled,
      toggleReminder,
      testPrayerReminder,
    ]
  );

  return (
    <PwaInstallContext.Provider value={value}>
      {children}

      {activePrayerAlert && (
        <div
          role="alertdialog"
          aria-live="assertive"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-24px)] max-w-[440px] rounded-2xl bg-white border-2 border-nu-green shadow-2xl p-4 space-y-3 animate-slide-up"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-nu-green flex items-center justify-center shrink-0 animate-pulse">
              <BellRing className="w-5 h-5" strokeWidth={2.1} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-nu-green">
                {activePrayerAlert.isTest
                  ? "Uji Kumandang Adzan"
                  : "Kumandang Adzan • Waktu Sholat"}
              </p>
              <h3 className="font-heading font-bold text-sm text-slate-900 leading-snug mt-0.5">
                Waktunya Sedekah {activePrayerAlert.entry.label} (
                {activePrayerAlert.entry.time} WIB)
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Telah masuk waktu {activePrayerAlert.entry.label} wilayah Kabupaten
                Jombang. Yuk raih keberkahan dengan Sedekah{" "}
                {activePrayerAlert.entry.label}.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissPrayerAlert}
              aria-label="Hentikan Adzan dan tutup pengingat"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/form-sedekah?jenis=sedekah&waktu=${activePrayerAlert.entry.id}`}
              onClick={dismissPrayerAlert}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-nu-green hover:bg-nu-green-dark text-white text-xs font-bold transition-colors"
            >
              <HeartHandshake className="w-4 h-4" strokeWidth={2.1} />
              <span>Sedekah {activePrayerAlert.entry.label}</span>
            </Link>
            <button
              type="button"
              onClick={dismissPrayerAlert}
              className="py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
            >
              {adzanPlaying ? "Hentikan Adzan" : "Tutup"}
            </button>
          </div>
        </div>
      )}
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
  const { schedule, reminderEnabled, toggleReminder, testPrayerReminder } =
    usePwaInstall();

  const monthlyCommitment = donorAccount?.monthly_donation_amount || 0;
  const activeCount = myDonations.filter(isDonationActiveForTotals).length;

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
          onClick={() => void toggleReminder()}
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

      {reminderEnabled && (
        <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/80 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
          <span className="text-emerald-900 font-medium truncate">
            Suara Adzan &amp; notifikasi aktif untuk Subuh, Dzuhur, Ashar, Maghrib &amp; Isya
          </span>
          <button
            type="button"
            onClick={() => void testPrayerReminder()}
            className="font-bold text-nu-green hover:underline cursor-pointer shrink-0"
          >
            Uji Adzan
          </button>
        </div>
      )}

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
