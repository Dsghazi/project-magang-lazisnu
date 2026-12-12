export type RadiusScale = "compact" | "default" | "rounded";

export type FontChoice = "Plus Jakarta Sans" | "Inter" | "Poppins" | "Nunito";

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

export const THEME_STORAGE_KEY = "lazisnu_theme_v1";

export const DEFAULT_THEME: ThemeConfig = {
  primaryColor: "#006837",
  greenDark: "#0a4d2e",
  greenDeep: "#064e3b",
  greenLight: "#10b981",
  greenSoft: "#ecfdf5",
  ctaAmber: "#d97706",
  ctaAmberHover: "#b45309",
  bgSurface: "#f8fafc",
  bgBackdrop: "#e2e8f0",
  fontHeading: "Plus Jakarta Sans",
  fontBody: "Inter",
  radiusScale: "default",
};

export const FONT_OPTIONS: { value: FontChoice; label: string; note: string }[] = [
  {
    value: "Plus Jakarta Sans",
    label: "Plus Jakarta Sans",
    note: "Modern & tegas (bawaan LAZISNU)",
  },
  {
    value: "Inter",
    label: "Inter",
    note: "Bersih, netral & sangat mudah dibaca",
  },
  {
    value: "Poppins",
    label: "Poppins",
    note: "Ramah, geometris & modern",
  },
  {
    value: "Nunito",
    label: "Nunito",
    note: "Hangat, bersahabat & humanis",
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
    description: "Sudut lebih kotak & formal",
  },
  {
    value: "default",
    label: "Seimbang",
    description: "Standar aplikasi mobile modern",
  },
  {
    value: "rounded",
    label: "Membulat",
    description: "Sudut lembut & ramah pengguna",
  },
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "nu-official",
    name: "Hijau NU Resmi",
    description: "Identitas resmi PCNU & LAZISNU Jombang dengan aksen emas amber",
    config: { ...DEFAULT_THEME },
  },
  {
    id: "ramadhan-gold",
    name: "Ramadhan Emas",
    description: "Nuansa hijau zamrud hangat dengan tombol emas terang untuk kampanye Ramadhan",
    config: {
      primaryColor: "#047857",
      greenDark: "#065f46",
      greenDeep: "#064e3b",
      greenLight: "#34d399",
      greenSoft: "#ecfdf5",
      ctaAmber: "#ea580c",
      ctaAmberHover: "#c2410c",
      bgSurface: "#fafaf9",
      bgBackdrop: "#e7e5e4",
      fontHeading: "Poppins",
      fontBody: "Inter",
      radiusScale: "rounded",
    },
  },
  {
    id: "teal-modern",
    name: "Teal Modern",
    description: "Sentuhan biru-hijau toska yang segar dan kontemporer",
    config: {
      primaryColor: "#0f766e",
      greenDark: "#115e59",
      greenDeep: "#134e4a",
      greenLight: "#14b8a6",
      greenSoft: "#f0fdfa",
      ctaAmber: "#d97706",
      ctaAmberHover: "#b45309",
      bgSurface: "#f8fafc",
      bgBackdrop: "#e2e8f0",
      fontHeading: "Plus Jakarta Sans",
      fontBody: "Nunito",
      radiusScale: "default",
    },
  },
  {
    id: "zamrud-klasik",
    name: "Zamrud Klasik",
    description: "Hijau tua berwibawa dengan sudut lebih tegas untuk tampilan institusional",
    config: {
      primaryColor: "#15803d",
      greenDark: "#166534",
      greenDeep: "#14532d",
      greenLight: "#22c55e",
      greenSoft: "#f0fdf4",
      ctaAmber: "#ca8a04",
      ctaAmberHover: "#a16207",
      bgSurface: "#f8fafc",
      bgBackdrop: "#e2e8f0",
      fontHeading: "Inter",
      fontBody: "Inter",
      radiusScale: "compact",
    },
  },
];

const RADIUS_SCALE_MAP: Record<
  RadiusScale,
  { lg: string; xl: string; "2xl": string; "3xl": string }
> = {
  compact: { lg: "0.35rem", xl: "0.5rem", "2xl": "0.75rem", "3xl": "1rem" },
  default: { lg: "0.5rem", xl: "0.75rem", "2xl": "1rem", "3xl": "1.5rem" },
  rounded: { lg: "0.75rem", xl: "1rem", "2xl": "1.35rem", "3xl": "1.85rem" },
};

const VALID_FONTS = new Set<FontChoice>([
  "Plus Jakarta Sans",
  "Inter",
  "Poppins",
  "Nunito",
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

export function extractThemeFromSettings(
  settings: Record<string, string | undefined> | null | undefined
): ThemeConfig {
  const s = settings || {};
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

function buildFontStack(font: FontChoice, withUiFallback = false): string {
  const quote = font.includes(" ") ? `"${font}"` : font;
  return withUiFallback
    ? `${quote}, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
    : `${quote}, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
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

  root.style.setProperty(
    "--font-heading-family",
    buildFontStack(theme.fontHeading, false)
  );
  root.style.setProperty(
    "--font-sans-family",
    buildFontStack(theme.fontBody, true)
  );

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
    // ignore storage quota errors
  }
}
