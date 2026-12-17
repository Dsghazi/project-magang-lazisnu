"use client";

import React, { useId, useRef, useState } from "react";
import { Check, Copy, Link2, Share2, X } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";

export interface SharePayload {
  title: string;
  text: string;
  url: string;
}

interface SocialChannel {
  id: "whatsapp" | "instagram" | "tiktok" | "facebook" | "threads" | "x";
  label: string;
  cardClass: string;
  badgeClass: string;
  badgeStyle?: React.CSSProperties;
  renderIcon: (sizeClass: string) => React.ReactNode;
  href?: (payload: SharePayload) => string;
  copyShareTarget?: {
    toastMessage: string;
    webUrl: string;
  };
}

const TIKTOK_NOTE_PATH =
  "M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.8c-.34 0-.68-.04-1-.11Z";

const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    cardClass:
      "bg-emerald-50/55 hover:bg-emerald-50 border-emerald-100/90 hover:border-emerald-200",
    badgeClass:
      "bg-gradient-to-b from-[#2FE676] to-[#1EBE57] text-white shadow-sm shadow-[#25D366]/30",
    href: ({ text, url }) =>
      `https://wa.me/?text=${encodeURIComponent(`${text}\n\n${url}`)}`,
    renderIcon: (sizeClass) => (
      <svg viewBox="0 0 24 24" className={`${sizeClass} fill-current`} aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.81 14.08c-.24.69-1.42 1.32-1.97 1.4-.5.07-1.14.1-1.84-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.3-5.07-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.91 2.21.07.15.12.33.02.53-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.13.65-.08.17-.2.74-.87.94-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.08.12.08.72-.16 1.41Z" />
      </svg>
    ),
  },
  {
    id: "instagram",
    label: "Instagram",
    cardClass:
      "bg-pink-50/55 hover:bg-pink-50 border-pink-100/90 hover:border-pink-200",
    badgeClass: "text-white shadow-sm shadow-pink-500/30",
    badgeStyle: {
      background:
        "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 7%, #fd5949 45%, #d6249f 62%, #285AEB 92%)",
    },
    copyShareTarget: {
      toastMessage: "Tautan disalin! Siap ditempel di Instagram",
      webUrl: "https://www.instagram.com/",
    },
    renderIcon: (sizeClass) => (
      <svg viewBox="0 0 24 24" className={`${sizeClass} fill-current`} aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
      </svg>
    ),
  },
  {
    id: "tiktok",
    label: "TikTok",
    cardClass:
      "bg-slate-100/70 hover:bg-slate-100 border-slate-200/80 hover:border-slate-300",
    badgeClass: "bg-[#0B0B0F] text-white shadow-sm shadow-slate-900/25",
    copyShareTarget: {
      toastMessage: "Tautan disalin! Siap ditempel di TikTok",
      webUrl: "https://www.tiktok.com/",
    },
    renderIcon: (sizeClass) => (
      <svg viewBox="0 0 24 24" className={sizeClass} aria-hidden="true">
        <path
          d={TIKTOK_NOTE_PATH}
          fill="#25F4EE"
          transform="translate(-0.85 -0.65)"
        />
        <path
          d={TIKTOK_NOTE_PATH}
          fill="#FE2C55"
          transform="translate(0.85 0.65)"
        />
        <path d={TIKTOK_NOTE_PATH} fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: "facebook",
    label: "Facebook",
    cardClass:
      "bg-blue-50/55 hover:bg-blue-50 border-blue-100/90 hover:border-blue-200",
    badgeClass:
      "bg-gradient-to-b from-[#2B84FF] to-[#1877F2] text-white shadow-sm shadow-[#1877F2]/30",
    href: ({ text, url }) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`,
    renderIcon: (sizeClass) => (
      <svg viewBox="0 0 24 24" className={`${sizeClass} fill-current`} aria-hidden="true">
        <path d="M13.5 22v-8.2h2.8l.42-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.12c-.29-.04-1.31-.12-2.48-.12-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32Z" />
      </svg>
    ),
  },
  {
    id: "threads",
    label: "Threads",
    cardClass:
      "bg-slate-100/70 hover:bg-slate-100 border-slate-200/80 hover:border-slate-300",
    badgeClass: "bg-[#101012] text-white shadow-sm shadow-slate-900/25",
    href: ({ text, url }) =>
      `https://www.threads.net/intent/post?text=${encodeURIComponent(`${text} ${url}`)}`,
    renderIcon: (sizeClass) => (
      <svg
        viewBox="0 0 24 24"
        className={sizeClass}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.05"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M19 7.5c-1.333-3-3.667-4.5-7-4.5-5 0-8 2.5-8 9s3.5 9 8 9 7-3 7-5-1-4-3-4c-2.5 0-3 1.25-3 2.5 0 1.5 1 2.5 2.5 2.5 2.5 0 3.5-1.5 3.5-5s-2-4-4.5-4c-1.5 0-2.5.6-3 1.5" />
      </svg>
    ),
  },
  {
    id: "x",
    label: "X / Twitter",
    cardClass:
      "bg-slate-100/70 hover:bg-slate-100 border-slate-200/80 hover:border-slate-300",
    badgeClass: "bg-[#101012] text-white shadow-sm shadow-slate-900/25",
    href: ({ text, url }) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

function AppIconBadge({
  channel,
  compact = false,
}: {
  channel: SocialChannel;
  compact?: boolean;
}) {
  return (
    <span
      style={channel.badgeStyle}
      className={`${
        compact ? "w-10 h-10 rounded-[12px]" : "w-11 h-11 rounded-[14px]"
      } ${channel.badgeClass} inline-flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-150`}
    >
      {channel.renderIcon(compact ? "w-[21px] h-[21px]" : "w-[23px] h-[23px]")}
    </span>
  );
}

const emptySubscribe = () => () => {};

export function resolvePublicShareUrl(path: string, fallbackDomain?: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const rawBase = (fallbackDomain || "https://lazisnujombang.org")
    .trim()
    .replace(/\/$/, "");
  const base = /^https?:\/\//i.test(rawBase) ? rawBase : `https://${rawBase}`;
  return `${base}${cleanPath}`;
}

function useHydratedShareUrl(url: string): string {
  const clientOrigin = React.useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );
  if (!clientOrigin) return url;
  try {
    const parsed = new URL(url, clientOrigin);
    return `${clientOrigin}${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    const cleanPath = url.startsWith("/") ? url : `/${url}`;
    return `${clientOrigin}${cleanPath}`;
  }
}

async function copyTextToClipboard(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== "undefined") {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
  return false;
}

export function SocialShareBar({
  title,
  text,
  url,
  heading = "Bagikan ke Media Sosial",
}: SharePayload & { heading?: string }) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const resolvedUrl = useHydratedShareUrl(url);

  const handleCopy = async (customMessage?: string) => {
    const ok = await copyTextToClipboard(resolvedUrl);
    if (ok) {
      setCopied(true);
      showToast(
        customMessage ||
          "Tautan berhasil disalin. Siap dibagikan ke Instagram, TikTok, atau chat!",
        "success"
      );
      setTimeout(() => setCopied(false), 2200);
    } else {
      showToast("Gagal menyalin tautan otomatis.", "error");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url: resolvedUrl });
        return;
      } catch {
        return;
      }
    }
    await handleCopy();
  };

  const handleCopyChannelClick = async (
    target: NonNullable<SocialChannel["copyShareTarget"]>
  ) => {
    const isMobile =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (!isMobile && typeof window !== "undefined") {
      window.open(target.webUrl, "_blank", "noopener,noreferrer");
    }

    await handleCopy(target.toastMessage);

    if (isMobile) {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
          await navigator.share({ title, text, url: resolvedUrl });
          return;
        } catch {
          return;
        }
      }
      if (typeof window !== "undefined") {
        window.open(target.webUrl, "_blank", "noopener,noreferrer");
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-nu-green flex items-center justify-center shrink-0">
            <Share2 className="w-4 h-4" strokeWidth={2.3} />
          </div>
          <div>
            <p className="font-heading font-bold text-sm text-slate-900 leading-tight">
              {heading}
            </p>
            <p className="text-xs text-slate-500">
              Ajak keluarga &amp; sahabat ikut menebar manfaat
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-nu-green bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-xl cursor-pointer transition shrink-0"
        >
          <Share2 className="w-3.5 h-3.5" strokeWidth={2.3} />
          <span>Lainnya</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {SOCIAL_CHANNELS.map((ch) =>
          ch.copyShareTarget ? (
            <button
              key={ch.id}
              type="button"
              onClick={() => void handleCopyChannelClick(ch.copyShareTarget!)}
              className={`group flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border cursor-pointer transition ${ch.cardClass}`}
            >
              <AppIconBadge channel={ch} compact />
              <span className="text-[11px] font-bold text-slate-700 leading-none">
                {ch.label}
              </span>
            </button>
          ) : (
            <a
              key={ch.id}
              href={ch.href!({ title, text, url: resolvedUrl })}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border transition ${ch.cardClass}`}
            >
              <AppIconBadge channel={ch} compact />
              <span className="text-[11px] font-bold text-slate-700 leading-none">
                {ch.label}
              </span>
            </a>
          )
        )}

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-nu-green text-xs font-bold cursor-pointer transition col-span-3"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2.5} />
              <span className="text-[11px] leading-none">Tautan Tersalin</span>
            </>
          ) : (
            <>
              <Link2 className="w-4 h-4" strokeWidth={2.3} />
              <span className="text-[11px] leading-none">Salin Tautan Program</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export function SocialShareModal({
  open,
  onClose,
  title,
  text,
  url,
}: SharePayload & { open: boolean; onClose: () => void }) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const resolvedUrl = useHydratedShareUrl(url);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useDialogBehavior(open, {
    onClose,
    panelRef,
  });
  const backdropProps = useBackdropDismiss(onClose);

  if (!open) return null;

  const handleCopy = async (customMessage?: string) => {
    const ok = await copyTextToClipboard(resolvedUrl);
    if (ok) {
      setCopied(true);
      showToast(customMessage || "Tautan berhasil disalin!", "success");
      setTimeout(() => setCopied(false), 2200);
    } else {
      showToast("Gagal menyalin tautan otomatis.", "error");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url: resolvedUrl });
        onClose();
        return;
      } catch {
        return;
      }
    }
    await handleCopy();
  };

  const handleCopyChannelClick = async (
    target: NonNullable<SocialChannel["copyShareTarget"]>
  ) => {
    const isMobile =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (!isMobile && typeof window !== "undefined") {
      window.open(target.webUrl, "_blank", "noopener,noreferrer");
    }

    await handleCopy(target.toastMessage);

    if (isMobile) {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
          await navigator.share({ title, text, url: resolvedUrl });
          onClose();
          return;
        } catch {
          return;
        }
      }
      if (typeof window !== "undefined") {
        window.open(target.webUrl, "_blank", "noopener,noreferrer");
      }
    }
  };

  return (
    <DialogPortal>
      <div
        data-dialog-root=""
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="popup-backdrop-slow fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        {...backdropProps}
      >
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="popup-card-living w-full max-w-[460px] bg-white rounded-t-3xl sm:rounded-3xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200/60 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-10 h-1 rounded-full bg-slate-200" />
          </div>

          <div className="p-5 overflow-y-auto overscroll-contain space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3
                  id={titleId}
                  className="font-heading font-bold text-base text-slate-900 leading-snug line-clamp-2"
                >
                  {title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Bagikan tautan program</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup jendela bagikan"
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 cursor-pointer shrink-0 transition"
              >
                <X className="w-4 h-4" strokeWidth={2.4} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {SOCIAL_CHANNELS.map((ch) =>
                ch.copyShareTarget ? (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => void handleCopyChannelClick(ch.copyShareTarget!)}
                    className={`group flex flex-col items-center justify-center gap-2 py-3 px-2 rounded-2xl border cursor-pointer transition ${ch.cardClass}`}
                  >
                    <AppIconBadge channel={ch} />
                    <span className="text-xs font-bold text-slate-800">{ch.label}</span>
                  </button>
                ) : (
                  <a
                    key={ch.id}
                    href={ch.href!({ title, text, url: resolvedUrl })}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className={`group flex flex-col items-center justify-center gap-2 py-3 px-2 rounded-2xl border transition ${ch.cardClass}`}
                  >
                    <AppIconBadge channel={ch} />
                    <span className="text-xs font-bold text-slate-800">{ch.label}</span>
                  </a>
                )
              )}
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-2.5 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={resolvedUrl}
                aria-label="Tautan halaman"
                className="flex-1 min-w-0 bg-transparent text-xs text-slate-600 px-1.5 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-nu-green hover:bg-nu-green-dark text-white text-xs font-bold cursor-pointer transition shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Tersalin" : "Salin"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <Share2 className="w-4 h-4 text-nu-green" strokeWidth={2.3} />
              <span>Bagikan Via Aplikasi Lain</span>
            </button>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
}
