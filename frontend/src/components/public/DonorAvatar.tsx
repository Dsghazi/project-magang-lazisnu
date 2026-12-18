"use client";

import React, { useState } from "react";
import { cn, normalizeStorageUrl } from "@/lib/format";

export interface DonorAvatarProps {
  name?: string | null;
  src?: string | null;
  sizeClass?: string;
  textClass?: string;
  fallbackClass?: string;
  className?: string;
  alt?: string;
}

export function getDonorInitials(name?: string | null): string {
  const clean = (name || "").trim();
  if (!clean) return "D";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return clean.charAt(0).toUpperCase();
}

export function DonorAvatar({
  name,
  src,
  sizeClass = "w-10 h-10",
  textClass = "text-sm",
  fallbackClass = "bg-emerald-100 text-nu-green",
  className,
  alt,
}: DonorAvatarProps) {
  const normalizedSrc = normalizeStorageUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(normalizedSrc) && failedSrc !== normalizedSrc;

  return (
    <div
      className={cn(
        "rounded-full overflow-hidden flex items-center justify-center shrink-0 select-none",
        sizeClass,
        showImage ? "bg-slate-100" : fallbackClass,
        className
      )}
    >
      {showImage ? (
        <img
          src={normalizedSrc}
          alt={alt || `Foto profil ${name || "Donatur"}`}
          onError={() => setFailedSrc(normalizedSrc)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className={cn("font-heading font-extrabold leading-none", textClass)}>
          {getDonorInitials(name)}
        </span>
      )}
    </div>
  );
}
