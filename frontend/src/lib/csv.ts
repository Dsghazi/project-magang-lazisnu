/**
 * Utilitas ekspor CSV yang dioptimalkan untuk Microsoft Excel (locale Indonesia: pemisah `;`,
 * UTF-8 BOM agar karakter khusus tidak rusak, serta CRLF `\r\n`).
 */

export function formatPhoneForCsv(phone?: string | null): string {
  const trimmed = String(phone ?? "").trim();
  if (!trimmed || trimmed === "-") return "-";
  return `="${trimmed.replace(/"/g, '""')}"`;
}

export function escapeCsvCell(val: string | number | null | undefined): string {
  if (typeof val === "number") {
    return Number.isFinite(val) ? String(val) : "0";
  }

  const raw = String(val ?? "")
    .replace(/\r?\n/g, " ")
    .trim();

  if (raw === "") return "";

  // Biarkan formula teks eksplisit untuk nomor telepon (="08...") agar angka 0 di depan tidak hilang
  if (/^=".*"$/.test(raw)) {
    return raw;
  }

  // Lindungi dari CSV formula injection tanpa mengubah tanda strip tunggal "-"
  const safe = raw.length > 1 && /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function formatPercentForCsv(part: number, total: number): string {
  if (!total || total <= 0) return "0%";
  const pct = (part / total) * 100;
  return `${pct.toLocaleString("id-ID", {
    minimumFractionDigits: pct === 0 || pct === 100 ? 0 : 1,
    maximumFractionDigits: 1,
  })}%`;
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>,
  footerRows: Array<Array<string | number | null | undefined>> = [],
  preambleRows: Array<Array<string | number | null | undefined>> = []
): void {
  const delimiter = ";";
  const allRows = [...preambleRows, headers, ...rows, ...footerRows];
  const csvContent = allRows
    .map((row) => row.map(escapeCsvCell).join(delimiter))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
