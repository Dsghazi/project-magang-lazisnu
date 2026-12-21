export const DEFAULT_OFFICE_ADDRESS =
  "Gedung PC. NU CARE (eks Kantor PCNU Jombang), Jl. Gatot Subroto, Jelakombo, Kec. Jombang, Kab. Jombang, Jawa Timur 61481";

const DEFAULT_OFFICE_MAPS_QUERY =
  "Gedung PC. NU CARE (eks Kantor PCNU Jombang), Jl. Gatot Subroto, Jelakombo, Kec. Jombang, Kab. Jombang, Jawa Timur 61481";

export function buildOfficeMapsUrl(
  address?: string | null,
  customMapsUrl?: string | null
): string {
  if (customMapsUrl && /^https?:\/\//i.test(customMapsUrl.trim())) {
    return customMapsUrl.trim();
  }
  const query = address?.trim() || DEFAULT_OFFICE_MAPS_QUERY;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildLocationMapsUrl(location: string): string {
  const trimmed = location.trim();
  if (!trimmed) {
    return buildOfficeMapsUrl();
  }
  const lower = trimmed.toLowerCase();
  const query = lower.includes("jombang")
    ? `${trimmed}, Jawa Timur`
    : `${trimmed}, Jombang, Jawa Timur`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
