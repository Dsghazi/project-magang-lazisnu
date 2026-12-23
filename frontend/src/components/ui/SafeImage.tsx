"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn, normalizeStorageUrl } from "@/lib/format";

function ImageIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  );
}

export interface SafeImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "onError"> {
  src?: string | null;
  alt: string;
  fallbackText?: string;
  fallbackClassName?: string;
  onError?: (event: React.SyntheticEvent<HTMLImageElement>) => void;
}

export function SafeImage({
  src,
  alt,
  className,
  fallbackText,
  fallbackClassName,
  onError,
  ...rest
}: SafeImageProps) {
  const [retryKey, setRetryKey] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const normalizedBase = normalizeStorageUrl(src);
  const effectiveSrc = useMemo(() => {
    if (retryKey === null || retryKey === normalizedBase) {
      return normalizedBase;
    }
    const relative = retryKey.replace(/^https?:\/\/[^/]+/, "");
    return relative !== retryKey ? relative : retryKey;
  }, [normalizedBase, retryKey]);

  useEffect(() => {
    setRetryKey(null);
    setFailedSrc(null);
  }, [normalizedBase]);

  const hasValidImage = Boolean(effectiveSrc) && failedSrc !== effectiveSrc;

  if (!hasValidImage) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn(
          "flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-emerald-50 via-slate-50 to-emerald-100/70 text-nu-green/70 p-3 text-center select-none",
          className,
          fallbackClassName
        )}
      >
        <ImageIcon className="w-6 h-6 opacity-75 shrink-0" />
        {fallbackText && (
          <span className="text-[10px] font-medium leading-tight text-slate-500 line-clamp-2 max-w-[90%]">
            {fallbackText}
          </span>
        )}
      </div>
    );
  }

  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (retryKey === null && effectiveSrc.startsWith("http")) {
      const relative = effectiveSrc.replace(/^https?:\/\/[^/]+/, "");
      if (relative.startsWith("/")) {
        setRetryKey(effectiveSrc);
        setFailedSrc(null);
        onError?.(e);
        return;
      }
    }
    setFailedSrc(effectiveSrc);
    onError?.(e);
  };

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      className={className}
      onError={handleError}
      {...rest}
    />
  );
}
