"use client";

import React, { useId, useRef, useState } from "react";
import { Check, Copy, MoreHorizontal, X } from "@/components/icons";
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
  id: "whatsapp" | "facebook" | "telegram" | "instagram" | "tiktok" | "x";
  label: string;
  iconSrc: string;
  iconSizeClass: string;
  href?: (payload: SharePayload) => string;
  copyShareTarget?: {
    toastMessage: string;
    webUrl: string;
  };
}

const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    iconSrc: "/icons/social/whatsapp.svg",
    iconSizeClass: "w-10 h-10",
    href: ({ text, url }) =>
      `https://wa.me/?text=${encodeURIComponent(`${text}\n\n${url}`)}`,
  },
  {
    id: "facebook",
    label: "Facebook",
    iconSrc: "/icons/social/facebook.svg",
    iconSizeClass: "w-10 h-10",
    href: ({ text, url }) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`,
  },
  {
    id: "telegram",
    label: "Telegram",
    iconSrc: "/icons/social/telegram.svg",
    iconSizeClass: "w-10 h-10",
    href: ({ text, url }) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
  },
  {
    id: "instagram",
    label: "Instagram",
    iconSrc: "/icons/social/instagram.svg",
    iconSizeClass: "w-10 h-10",
    copyShareTarget: {
      toastMessage: "Tautan disalin! Siap ditempel di Instagram.",
      webUrl: "https://www.instagram.com/",
    },
  },
  {
    id: "tiktok",
    label: "TikTok",
    iconSrc: "/icons/social/tiktok.svg",
    iconSizeClass: "w-9 h-9",
    copyShareTarget: {
      toastMessage: "Tautan disalin! Siap ditempel di TikTok.",
      webUrl: "https://www.tiktok.com/",
    },
  },
  {
    id: "x",
    label: "X",
    iconSrc: "/icons/social/x.svg",
    iconSizeClass: "w-8 h-8",
    href: ({ text, url }) =>
      `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
  },
];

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
      // Fallback to execCommand below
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
    await handleCopy("Tautan disalin! Siap dibagikan ke aplikasi lainnya.");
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
        className="modal-backdrop fixed inset-0 z-50 bg-slate-950/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        {...backdropProps}
      >
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className="modal-panel w-full max-w-[420px] bg-white rounded-t-2xl sm:rounded-xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200 focus:outline-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-9 h-1 rounded-full bg-slate-300" />
          </div>

          <div className="p-5 overflow-y-auto overscroll-contain space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3
                  id={titleId}
                  className="font-heading font-semibold text-base text-slate-900 leading-snug line-clamp-2"
                >
                  {title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Bagikan tautan</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup jendela bagikan"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {SOCIAL_CHANNELS.map((ch) => {
                const content = (
                  <>
                    <span className="w-11 h-11 inline-flex items-center justify-center shrink-0">
                      <img
                        src={ch.iconSrc}
                        alt=""
                        aria-hidden="true"
                        className={`${ch.iconSizeClass} object-contain`}
                      />
                    </span>
                    <span className="text-xs font-semibold text-slate-800">
                      {ch.label}
                    </span>
                  </>
                );

                return ch.copyShareTarget ? (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => void handleCopyChannelClick(ch.copyShareTarget!)}
                    className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 cursor-pointer transition-colors"
                  >
                    {content}
                  </button>
                ) : (
                  <a
                    key={ch.id}
                    href={ch.href!({ title, text, url: resolvedUrl })}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 transition-colors"
                  >
                    {content}
                  </a>
                );
              })}
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-2 flex items-center gap-2">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nu-green hover:bg-nu-green-dark text-white text-xs font-semibold cursor-pointer transition-colors shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Tersalin" : "Salin"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleNativeShare()}
              className="w-full py-2.5 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-slate-100 border border-slate-300 text-slate-900 inline-flex items-center justify-center shrink-0">
                <MoreHorizontal className="w-5 h-5" />
              </span>
              <span>Opsi Lainnya</span>
            </button>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
}
