export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function normalizeStorageUrl(url?: string | null): string {
  const raw = (url || "").trim();
  if (!raw) return "";
  if (raw.startsWith("/storage/")) return raw;

  const match = raw.match(
    /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/storage\/.+)$/i
  );
  if (match?.[1]) {
    return match[1];
  }

  return raw;
}

export function normalizeThemeClasses(classes: string | null | undefined): string {
  if (!classes) return "from-nu-green-dark via-nu-green to-emerald-600";
  return classes
    .replace(/\[#006837\]/gi, "nu-green")
    .replace(/\[#0A4D2E\]/gi, "nu-green-dark")
    .replace(/\[#064E3B\]/gi, "nu-green-deep")
    .replace(/\[#10B981\]/gi, "nu-green-light")
    .replace(/\[#D97706\]/gi, "cta-amber")
    .replace(/\[#B45309\]/gi, "cta-amber-hover")
    .replace(/\[#F8FAFC\]/gi, "surface");
}

export function formatRupiah(amount: number | string | null | undefined): string {
  const num = Number(amount || 0);
  return "Rp " + num.toLocaleString("id-ID");
}

export function formatNominalInput(raw: string | number): string {
  const digits = String(raw).replace(/\D/g, "");
  if (!digits) return "";
  const normalized = digits.replace(/^0+(?=\d)/, "");
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseNominalInput(formatted: string): number {
  const digits = formatted.replace(/\D/g, "");
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function formatCompactRupiah(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace(".", ",")} Jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${Math.round(amount / 1_000)} Rb`;
  }
  return formatRupiah(amount);
}

export function calcProgress(collected: number, target: number): number {
  if (!target || target <= 0) return 0;
  return Math.min(100, Math.round((collected / target) * 100));
}

export function formatDateTime(isoString: string | null | undefined): string {
  if (!isoString) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function formatDateShort(isoString: string | null | undefined): string {
  if (!isoString) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}
