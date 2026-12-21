export type RadiusScale = "compact" | "default" | "rounded";

export type FontChoice =
  | "Noto Sans"
  | "Source Serif 4"
  | "IBM Plex Sans"
  | "Source Sans 3";

export interface ThemeConfig {
  primaryColor: string;
  greenDark: string;
  greenDeep: string;
  greenLight: string;
  greenSoft: string;
  ctaAmber: string;
  ctaAmberHover: string;
  bgSurface: string;
  bgBackdrop: string;
  fontHeading: FontChoice;
  fontBody: FontChoice;
  radiusScale: RadiusScale;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  config: ThemeConfig;
}

export const THEME_STORAGE_KEY = "lazisnu_theme_v2";

export const DEFAULT_THEME: ThemeConfig = {
  primaryColor: "#006837",
  greenDark: "#0a4d2e",
  greenDeep: "#083d24",
  greenLight: "#15803d",
  greenSoft: "#edf7f1",
  ctaAmber: "#c96a0a",
  ctaAmberHover: "#a65506",
  bgSurface: "#f6f7f5",
  bgBackdrop: "#eaece8",
  fontHeading: "Noto Sans",
  fontBody: "Noto Sans",
  radiusScale: "default",
};

export const FONT_OPTIONS: { value: FontChoice; label: string; note: string }[] = [
  {
    value: "Noto Sans",
    label: "Noto Sans",
    note: "Jelas, ringan, nyaman dibaca di layar HP",
  },
  {
    value: "Source Serif 4",
    label: "Source Serif 4",
    note: "Serif editorial, formal untuk judul & publikasi",
  },
  {
    value: "IBM Plex Sans",
    label: "IBM Plex Sans",
    note: "Rapi dan terukur untuk angka & tabel laporan",
  },
  {
    value: "Source Sans 3",
    label: "Source Sans 3",
    note: "Humanis, netral, cocok untuk teks panjang",
  },
];

export const RADIUS_OPTIONS: {
  value: RadiusScale;
  label: string;
  description: string;
}[] = [
  {
    value: "compact",
    label: "Tegas",
    description: "Sudut lebih kotak dan formal (4-8 px)",
  },
  {
    value: "default",
    label: "Standar Resmi",
    description: "Proporsional untuk portal layanan (6-12 px)",
  },
  {
    value: "rounded",
    label: "Lembut",
    description: "Sudut sedikit lebih melengkung (8-16 px)",
  },
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "nu-official",
    name: "Hijau NU Resmi",
    description: "Warna standar PCNU & LAZISNU Jombang dengan permukaan netral hangat",
    config: { ...DEFAULT_THEME },
  },
  {
    id: "nu-editorial",
    name: "Editorial PCNU",
    description: "Judul serif formal dipadukan huruf isi Noto Sans yang mudah dibaca",
    config: {
      ...DEFAULT_THEME,
      fontHeading: "Source Serif 4",
      fontBody: "Noto Sans",
      radiusScale: "compact",
    },
  },
  {
    id: "ramadhan-gold",
    name: "Ramadhan Hangat",
    description: "Hijau tua yang tenang dengan aksen tombol donasi oranye keemasan",
    config: {
      primaryColor: "#046c4e",
      greenDark: "#06513b",
      greenDeep: "#043c2c",
      greenLight: "#15803d",
      greenSoft: "#edf7f1",
      ctaAmber: "#c2590c",
      ctaAmberHover: "#9a4408",
      bgSurface: "#f7f6f2",
      bgBackdrop: "#ebe9e2",
      fontHeading: "Noto Sans",
      fontBody: "Source Sans 3",
      radiusScale: "default",
    },
  },
  {
    id: "zamrud-formal",
    name: "Institusional Formal",
    description: "Hijau daun tegas dengan tipografi IBM Plex Sans untuk tampilan resmi",
    config: {
      primaryColor: "#146c35",
      greenDark: "#0f5329",
      greenDeep: "#0b3d1e",
      greenLight: "#1b8543",
      greenSoft: "#eef7f1",
      ctaAmber: "#b57407",
      ctaAmberHover: "#8f5b05",
      bgSurface: "#f6f7f5",
      bgBackdrop: "#e8eae6",
      fontHeading: "IBM Plex Sans",
      fontBody: "IBM Plex Sans",
      radiusScale: "compact",
    },
  },
];

const RADIUS_SCALE_MAP: Record<
  RadiusScale,
  { lg: string; xl: string; "2xl": string; "3xl": string }
> = {
  compact: { lg: "0.25rem", xl: "0.375rem", "2xl": "0.5rem", "3xl": "0.625rem" },
  default: { lg: "0.375rem", xl: "0.5rem", "2xl": "0.75rem", "3xl": "0.875rem" },
  rounded: { lg: "0.5rem", xl: "0.75rem", "2xl": "1rem", "3xl": "1.25rem" },
};

const FONT_STACK_MAP: Record<FontChoice, string> = {
  "Noto Sans":
    'var(--font-noto-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  "Source Serif 4":
    'var(--font-source-serif), Georgia, "Times New Roman", serif',
  "IBM Plex Sans":
    'var(--font-ibm-plex), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  "Source Sans 3":
    'var(--font-source-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

const VALID_FONTS = new Set<FontChoice>([
  "Noto Sans",
  "Source Serif 4",
  "IBM Plex Sans",
  "Source Sans 3",
]);

const VALID_RADII = new Set<RadiusScale>(["compact", "default", "rounded"]);

export function isValidHexColor(val?: string | null): boolean {
  return Boolean(val && /^#[0-9a-fA-F]{6}$/.test(val.trim()));
}

function pickHex(val: string | undefined, fallback: string): string {
  return val && isValidHexColor(val) ? val.trim().toLowerCase() : fallback;
}

function pickFont(val: string | undefined, fallback: FontChoice): FontChoice {
  const trimmed = val?.trim() as FontChoice | undefined;
  return trimmed && VALID_FONTS.has(trimmed) ? trimmed : fallback;
}

function pickRadius(val: string | undefined, fallback: RadiusScale): RadiusScale {
  const trimmed = val?.trim() as RadiusScale | undefined;
  return trimmed && VALID_RADII.has(trimmed) ? trimmed : fallback;
}

function isLegacyDefaultSettings(
  s: Record<string, string | undefined>
): boolean {
  const legacyHeading = s.theme_font_heading?.trim();
  const legacyBody = s.theme_font_body?.trim();
  const legacySurface = s.theme_bg_surface?.trim().toLowerCase();
  return (
    (legacyHeading === "Plus Jakarta Sans" || !legacyHeading) &&
    (legacyBody === "Inter" || !legacyBody) &&
    (!legacySurface || legacySurface === "#f8fafc") &&
    (!s.primary_color || s.primary_color.trim().toLowerCase() === "#006837")
  );
}

export function extractThemeFromSettings(
  settings: Record<string, string | undefined> | null | undefined
): ThemeConfig {
  const s = settings || {};
  if (isLegacyDefaultSettings(s)) {
    return { ...DEFAULT_THEME };
  }
  return {
    primaryColor: pickHex(s.primary_color, DEFAULT_THEME.primaryColor),
    greenDark: pickHex(s.theme_green_dark, DEFAULT_THEME.greenDark),
    greenDeep: pickHex(s.theme_green_deep, DEFAULT_THEME.greenDeep),
    greenLight: pickHex(s.theme_green_light, DEFAULT_THEME.greenLight),
    greenSoft: pickHex(s.theme_green_soft, DEFAULT_THEME.greenSoft),
    ctaAmber: pickHex(s.theme_cta_amber, DEFAULT_THEME.ctaAmber),
    ctaAmberHover: pickHex(s.theme_cta_amber_hover, DEFAULT_THEME.ctaAmberHover),
    bgSurface: pickHex(s.theme_bg_surface, DEFAULT_THEME.bgSurface),
    bgBackdrop: pickHex(s.theme_bg_backdrop, DEFAULT_THEME.bgBackdrop),
    fontHeading: pickFont(s.theme_font_heading, DEFAULT_THEME.fontHeading),
    fontBody: pickFont(s.theme_font_body, DEFAULT_THEME.fontBody),
    radiusScale: pickRadius(s.theme_radius_scale, DEFAULT_THEME.radiusScale),
  };
}

export function themeToSettingsPayload(
  theme: ThemeConfig
): { key: string; value: string }[] {
  return [
    { key: "primary_color", value: theme.primaryColor },
    { key: "theme_green_dark", value: theme.greenDark },
    { key: "theme_green_deep", value: theme.greenDeep },
    { key: "theme_green_light", value: theme.greenLight },
    { key: "theme_green_soft", value: theme.greenSoft },
    { key: "theme_cta_amber", value: theme.ctaAmber },
    { key: "theme_cta_amber_hover", value: theme.ctaAmberHover },
    { key: "theme_bg_surface", value: theme.bgSurface },
    { key: "theme_bg_backdrop", value: theme.bgBackdrop },
    { key: "theme_font_heading", value: theme.fontHeading },
    { key: "theme_font_body", value: theme.fontBody },
    { key: "theme_radius_scale", value: theme.radiusScale },
  ];
}

export function themesEqual(a: ThemeConfig, b: ThemeConfig): boolean {
  return (
    a.primaryColor.toLowerCase() === b.primaryColor.toLowerCase() &&
    a.greenDark.toLowerCase() === b.greenDark.toLowerCase() &&
    a.greenDeep.toLowerCase() === b.greenDeep.toLowerCase() &&
    a.greenLight.toLowerCase() === b.greenLight.toLowerCase() &&
    a.greenSoft.toLowerCase() === b.greenSoft.toLowerCase() &&
    a.ctaAmber.toLowerCase() === b.ctaAmber.toLowerCase() &&
    a.ctaAmberHover.toLowerCase() === b.ctaAmberHover.toLowerCase() &&
    a.bgSurface.toLowerCase() === b.bgSurface.toLowerCase() &&
    a.bgBackdrop.toLowerCase() === b.bgBackdrop.toLowerCase() &&
    a.fontHeading === b.fontHeading &&
    a.fontBody === b.fontBody &&
    a.radiusScale === b.radiusScale
  );
}

function buildFontStack(font: FontChoice): string {
  return FONT_STACK_MAP[font] || FONT_STACK_MAP["Noto Sans"];
}

export function applyThemeToDocument(theme: ThemeConfig): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const radii = RADIUS_SCALE_MAP[theme.radiusScale] || RADIUS_SCALE_MAP.default;

  root.style.setProperty("--nu-green", theme.primaryColor);
  root.style.setProperty("--nu-green-dark", theme.greenDark);
  root.style.setProperty("--nu-green-deep", theme.greenDeep);
  root.style.setProperty("--nu-green-light", theme.greenLight);
  root.style.setProperty("--nu-green-soft", theme.greenSoft);
  root.style.setProperty("--cta-amber", theme.ctaAmber);
  root.style.setProperty(
    "--cta-amber-light",
    `color-mix(in srgb, ${theme.ctaAmber} 78%, #ffffff)`
  );
  root.style.setProperty("--cta-amber-hover", theme.ctaAmberHover);
  root.style.setProperty("--bg-surface", theme.bgSurface);
  root.style.setProperty("--bg-backdrop", theme.bgBackdrop);

  root.style.setProperty("--font-heading-family", buildFontStack(theme.fontHeading));
  root.style.setProperty("--font-sans-family", buildFontStack(theme.fontBody));

  root.style.setProperty("--radius-lg", radii.lg);
  root.style.setProperty("--radius-xl", radii.xl);
  root.style.setProperty("--radius-2xl", radii["2xl"]);
  root.style.setProperty("--radius-3xl", radii["3xl"]);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", theme.primaryColor);
  }
}

export function readCachedTheme(): ThemeConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ThemeConfig>;
    return {
      primaryColor: pickHex(parsed.primaryColor, DEFAULT_THEME.primaryColor),
      greenDark: pickHex(parsed.greenDark, DEFAULT_THEME.greenDark),
      greenDeep: pickHex(parsed.greenDeep, DEFAULT_THEME.greenDeep),
      greenLight: pickHex(parsed.greenLight, DEFAULT_THEME.greenLight),
      greenSoft: pickHex(parsed.greenSoft, DEFAULT_THEME.greenSoft),
      ctaAmber: pickHex(parsed.ctaAmber, DEFAULT_THEME.ctaAmber),
      ctaAmberHover: pickHex(parsed.ctaAmberHover, DEFAULT_THEME.ctaAmberHover),
      bgSurface: pickHex(parsed.bgSurface, DEFAULT_THEME.bgSurface),
      bgBackdrop: pickHex(parsed.bgBackdrop, DEFAULT_THEME.bgBackdrop),
      fontHeading: pickFont(parsed.fontHeading, DEFAULT_THEME.fontHeading),
      fontBody: pickFont(parsed.fontBody, DEFAULT_THEME.fontBody),
      radiusScale: pickRadius(parsed.radiusScale, DEFAULT_THEME.radiusScale),
    };
  } catch {
    return null;
  }
}

export function writeCachedTheme(theme: ThemeConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
  } catch {
  }
}
