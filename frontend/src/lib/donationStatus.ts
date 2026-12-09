import type { LocalDonationRecord } from "@/types";

export type DonationUiStatus = "cancelled" | "rejected" | "confirmed" | "pending";

export function isDonationCancelled(record: LocalDonationRecord): boolean {
  return record.status === "cancelled";
}

export function isDonationRejected(record: LocalDonationRecord): boolean {
  return record.status === "rejected";
}

export function isDonationConfirmed(record: LocalDonationRecord): boolean {
  if (isDonationCancelled(record) || isDonationRejected(record)) {
    return false;
  }
  return Boolean(
    record.paymentConfirmedAt ||
      record.paymentProofUrl ||
      record.paymentProofNote ||
      record.verifiedByAdmin ||
      record.status === "paid" ||
      record.status === "lunas"
  );
}

export function isDonationPending(record: LocalDonationRecord): boolean {
  return (
    !isDonationCancelled(record) &&
    !isDonationRejected(record) &&
    !isDonationConfirmed(record)
  );
}

export function isDonationActiveForTotals(record: LocalDonationRecord): boolean {
  // Only transactions confirmed by the administrator or a trusted gateway
  // represent collected funds. Pending proof submissions are not donations yet.
  return (
    record.status === "verified" ||
    record.status === "paid" ||
    record.status === "lunas"
  );
}

export function getDonationUiStatus(record: LocalDonationRecord): DonationUiStatus {
  if (isDonationCancelled(record)) return "cancelled";
  if (isDonationRejected(record)) return "rejected";
  if (isDonationConfirmed(record)) return "confirmed";
  return "pending";
}
