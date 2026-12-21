"use client";

import React, { useId, useRef, useState } from "react";
import {
  Check,
  Copy,
  Share2,
  SocialBrandIcon,
  X,
  type SocialBrandKey,
} from "@/components/icons";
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
  id: SocialBrandKey;
  label: string;
  cardClass: string;
  badgeClass: string;
  href: (payload: SharePayload) => string;
}

const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    cardClass:
      "bg-emerald-50/70 hover:bg-emerald-50 border-emerald-200 text-slate-800",
    badgeClass: "bg-[#25D366] text-white",
    href: ({ text, url }) =>
      `https://wa.me/?text=${encodeURIComponent(`${text}\n\n${url}`)}`,
  },
  {
    id: "facebook",
    label: "Facebook",
    cardClass:
      "bg-blue-50/70 hover:bg-blue-50 border-blue-200 text-slate-800",
    badgeClass: "bg-[#1877F2] text-white",
    href: ({ text, url }) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`,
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

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(resolvedUrl);
    if (ok) {
      setCopied(true);
      showToast("Tautan berhasil disalin!", "success");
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

            <div className="grid grid-cols-2 gap-2.5">
              {SOCIAL_CHANNELS.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.href({ title, text, url: resolvedUrl })}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className={`flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-lg border font-semibold text-xs transition-colors ${ch.cardClass}`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 ${ch.badgeClass}`}
                  >
                    <SocialBrandIcon brand={ch.id} className="w-4 h-4" />
                  </span>
                  <span>{ch.label}</span>
                </a>
              ))}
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
              onClick={handleNativeShare}
              className="w-full py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Share2 className="w-4 h-4 text-nu-green" />
              <span>Bagikan via Aplikasi Lain</span>
            </button>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
}
