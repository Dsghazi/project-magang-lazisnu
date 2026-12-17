import type { DonorProfile, DonorSalutation } from "@/types";

export const LOCAL_DONORS_KEY = "lazisnu_local_donors";

export interface LocalDonorAccountRecord {
  id?: number;
  salutation?: DonorSalutation | null;
  name: string;
  email?: string | null;
  password?: string | null;
  phone: string;
  address?: string | null;
  monthly_donation_amount?: number | null;
}

const AUTH_ROUTE_PREFIXES = [
  "/masuk",
  "/daftar",
  "/donatur/login",
  "/donatur/register",
];

export function resolveSafeRedirect(
  raw: string | null,
  fallback = "/"
): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    const isAuthRoute = AUTH_ROUTE_PREFIXES.some(
      (prefix) => raw === prefix || raw.startsWith(`${prefix}?`) || raw.startsWith(`${prefix}/`)
    );
    if (!isAuthRoute) {
      return raw;
    }
  }
  return fallback;
}

export function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("62")) {
    return "0" + digits.slice(2);
  }
  return digits;
}

function readLocalDonors(): LocalDonorAccountRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_DONORS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalDonors(list: LocalDonorAccountRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_DONORS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

function matchesDonor(
  record: LocalDonorAccountRecord,
  target: { email?: string | null; phone?: string | null }
): boolean {
  const emailMatch =
    Boolean(target.email && record.email) &&
    record.email!.trim().toLowerCase() === target.email!.trim().toLowerCase();
  const phoneMatch =
    Boolean(target.phone && record.phone) &&
    normalizePhone(record.phone) === normalizePhone(target.phone!);
  return emailMatch || phoneMatch;
}

export function toDonorProfile(record: LocalDonorAccountRecord): DonorProfile {
  return {
    id: record.id,
    salutation: record.salutation ?? null,
    name: record.name,
    email: record.email ?? null,
    phone: record.phone,
    address: record.address ?? null,
    monthly_donation_amount: record.monthly_donation_amount ?? null,
  };
}

export function authenticateLocalDonor(
  identifier: string,
  password: string
): DonorProfile | null {
  const trimmed = identifier.trim();
  if (!trimmed || !password) return null;

  const isEmail = trimmed.includes("@");
  const normalizedPhone = normalizePhone(trimmed);
  const list = readLocalDonors();

  const found = list.find((u) => {
    if (u.password !== password) return false;
    if (isEmail) {
      return u.email?.trim().toLowerCase() === trimmed.toLowerCase();
    }
    return Boolean(normalizedPhone) && normalizePhone(u.phone) === normalizedPhone;
  });

  return found ? toDonorProfile(found) : null;
}

export function saveLocalDonor(record: LocalDonorAccountRecord): void {
  const list = readLocalDonors();
  const idx = list.findIndex((item) => matchesDonor(item, record));
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...record };
  } else {
    list.push(record);
  }
  writeLocalDonors(list);
}

export function updateLocalDonorProfile(
  current: DonorProfile,
  updates: Partial<DonorProfile>
): DonorProfile {
  const merged: DonorProfile = {
    ...current,
    ...updates,
  };
  const list = readLocalDonors();
  const idx = list.findIndex((item) => matchesDonor(item, current));
  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      ...merged,
    };
  } else {
    list.push({
      ...merged,
      password: null,
    });
  }
  writeLocalDonors(list);
  return merged;
}

export function updateLocalDonorPassword(
  current: DonorProfile,
  currentPassword: string,
  newPassword: string
): { ok: boolean; message: string } {
  const list = readLocalDonors();
  const idx = list.findIndex((item) => matchesDonor(item, current));

  if (idx >= 0) {
    const existingPassword = list[idx].password;
    if (existingPassword && existingPassword !== currentPassword) {
      return { ok: false, message: "Kata sandi saat ini tidak sesuai." };
    }
    list[idx] = {
      ...list[idx],
      password: newPassword,
    };
    writeLocalDonors(list);
    return { ok: true, message: "Kata sandi akun berhasil diperbarui." };
  }

  list.push({
    ...current,
    password: newPassword,
  });
  writeLocalDonors(list);
  return { ok: true, message: "Kata sandi akun berhasil disimpan." };
}
