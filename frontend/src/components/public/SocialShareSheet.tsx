"use client";

import React, { useState } from "react";
import { Check, Copy, Link2, Share2, X } from "lucide-react";
import { useToast } from "@/context/ToastContext";

export interface SharePayload {
  title: string;
  text: string;
  url: string;
}

interface SocialChannel {
  id: string;
  label: string;
  bgClass: string;
  textClass: string;
  href: (payload: SharePayload) => string;
  icon: React.ReactNode;
}

const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    bgClass: "bg-[#25D366]/12 hover:bg-[#25D366]/20 border-[#25D366]/30",
    textClass: "text-[#128C7E]",
    href: ({ text, url }) =>
      `https://wa.me/?text=${encodeURIComponent(`${text}\n\n${url}`)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.81 14.08c-.24.69-1.42 1.32-1.97 1.4-.5.07-1.14.1-1.84-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.3-5.07-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.91 2.21.07.15.12.33.02.53-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.13.65-.08.17-.2.74-.87.94-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.08.12.08.72-.16 1.41Z" />
      </svg>
    ),
  },
  {
    id: "facebook",
    label: "Facebook",
    bgClass: "bg-[#1877F2]/12 hover:bg-[#1877F2]/20 border-[#1877F2]/30",
    textClass: "text-[#1877F2]",
    href: ({ text, url }) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M13.5 22v-8.2h2.8l.42-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.12c-.29-.04-1.31-.12-2.48-.12-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32Z" />
      </svg>
    ),
  },
  {
    id: "x",
    label: "X / Twitter",
    bgClass: "bg-slate-900/10 hover:bg-slate-900/15 border-slate-300",
    textClass: "text-slate-900",
    href: ({ text, url }) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    id: "telegram",
    label: "Telegram",
    bgClass: "bg-[#229ED9]/12 hover:bg-[#229ED9]/20 border-[#229ED9]/30",
    textClass: "text-[#0088CC]",
    href: ({ text, url }) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M21.9 4.6c.3-1.2-.5-1.8-1.5-1.4L2.9 10c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 10.4-6.6c.5-.3.9-.1.6.2l-8.4 7.6-.3 4.6c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l2.6-14.1Z" />
      </svg>
    ),
  },
  {
    id: "threads",
    label: "Threads",
    bgClass: "bg-slate-800/10 hover:bg-slate-800/15 border-slate-300",
    textClass: "text-slate-900",
    href: ({ text, url }) =>
      `https://www.threads.net/intent/post?text=${encodeURIComponent(`${text} ${url}`)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M12.2 2C6.7 2 3 5.8 3 11.9c0 6.2 3.7 10.1 9.4 10.1 3.7 0 6.5-1.4 8.2-3.9l-1.9-1.3c-1.3 1.9-3.5 2.9-6.3 2.9-4.3 0-7-2.9-7-7.8 0-4.8 2.7-7.7 6.8-7.7 4.2 0 6.6 2.5 6.6 6.6 0 2.1-.8 3.6-2 3.6-.8 0-1.3-.5-1.2-1.5l.4-4.8h-2.3l-.2 1.1c-.6-.8-1.6-1.3-2.8-1.3-2.4 0-4.2 1.9-4.2 4.4 0 2.5 1.6 4.2 3.8 4.2 1.4 0 2.5-.6 3.2-1.7.4 1.1 1.4 1.7 2.8 1.7 2.8 0 4.8-2.3 4.8-5.9C21.1 5.4 17.6 2 12.2 2Zm-.8 12.1c-1.1 0-1.9-.9-1.9-2.2 0-1.4.9-2.3 2.1-2.3 1.2 0 2 .8 2 2.2 0 1.4-.9 2.3-2.2 2.3Z" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    bgClass: "bg-[#0A66C2]/12 hover:bg-[#0A66C2]/20 border-[#0A66C2]/30",
    textClass: "text-[#0A66C2]",
    href: ({ url }) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M4.98 3.5a2.48 2.48 0 1 0 0 4.96 2.48 2.48 0 0 0 0-4.96ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C21.65 8.65 22 11.3 22 14.75V21h-4v-5.5c0-1.32-.03-3.01-1.84-3.01-1.84 0-2.12 1.44-2.12 2.92V21h-4V9Z" />
      </svg>
    ),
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

export function SocialShareBar({
  title,
  text,
  url,
  heading = "Bagikan ke Media Sosial",
}: SharePayload & { heading?: string }) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const resolvedUrl = useHydratedShareUrl(url);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopied(true);
      showToast("Tautan berhasil disalin. Siap dibagikan ke Instagram, TikTok, atau chat!", "success");
      setTimeout(() => setCopied(false), 2200);
    } catch {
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

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {SOCIAL_CHANNELS.map((ch) => (
          <a
            key={ch.id}
            href={ch.href({ title, text, url: resolvedUrl })}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition ${ch.bgClass} ${ch.textClass}`}
          >
            {ch.icon}
            <span className="text-[11px] leading-none">{ch.label}</span>
          </a>
        ))}

        <button
          type="button"
          onClick={handleCopy}
          className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-nu-green text-xs font-bold cursor-pointer transition col-span-3 sm:col-span-2"
        >
          {copied ? (
            <>
              <Check className="w-5 h-5" strokeWidth={2.5} />
              <span className="text-[11px] leading-none">Tautan Tersalin</span>
            </>
          ) : (
            <>
              <Link2 className="w-5 h-5" strokeWidth={2.3} />
              <span className="text-[11px] leading-none">Salin Link (IG / TikTok)</span>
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

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopied(true);
      showToast("Tautan berhasil disalin!", "success");
      setTimeout(() => setCopied(false), 2200);
    } catch {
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
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-heading font-bold text-base text-slate-900 leading-snug line-clamp-2">
              {title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Bagikan tautan program</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela bagikan"
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={2.4} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {SOCIAL_CHANNELS.map((ch) => (
            <a
              key={ch.id}
              href={ch.href({ title, text, url: resolvedUrl })}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-2xl border font-bold transition ${ch.bgClass} ${ch.textClass}`}
            >
              {ch.icon}
              <span className="text-xs">{ch.label}</span>
            </a>
          ))}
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
            onClick={handleCopy}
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
          <span>Bagikan via Aplikasi Lain (Instagram / TikTok / Email)</span>
        </button>
      </div>
    </div>
  );
}
