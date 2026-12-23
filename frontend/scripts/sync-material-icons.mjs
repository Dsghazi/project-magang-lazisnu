import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const remixIcons = require("@iconify-json/ri/icons.json");
const materialSymbols = require("@iconify-json/material-symbols/icons.json");
const fluentFlat = require("@iconify-json/fluent-emoji-flat/icons.json");
const iconifyLogos = require("@iconify-json/logos/icons.json");
const skillIcons = require("@iconify-json/skill-icons/icons.json");
const simpleIcons = require("simple-icons");

/**
 * Crisp 24x24 custom Islamic vector icons (Flaticon Free License — attributed on /tentang).
 * Reference: https://www.flaticon.com/free-icon/donation_10403250 (two hands giving & receiving a pouch).
 */
const CUSTOM_VECTOR_ICONS = {
  "islamic-donation": {
    body: '<path fill="currentColor" d="M17.31 6.48C17.34 6.38 17.3 6.18 17.17 6.17C15.79 6.05 14.4 5.85 13 5.85C12.21 5.86 11.43 6.03 10.65 6.2C9.89 6.36 9.14 6.61 8.4 6.84C8.17 6.91 7.96 7.04 7.74 7.12C6.88 7.44 5.46 7.83 4.73 6.99C4.64 6.89 4.5 6.71 4.48 6.55C4.48 6.45 4.53 6.32 4.62 6.26C5.53 5.67 6.42 5.05 7.37 4.54C9.01 3.67 11.17 2.93 13 2.78C14.71 2.63 16.43 2.97 18.13 2.77C19.39 2.62 20.58 2.08 21.81 1.76C21.94 1.73 22.06 1.76 22.16 1.86C22.24 1.94 22.25 2.05 22.25 2.16L22.25 7.2C22.25 7.28 22.23 7.39 22.16 7.45C19.27 9.96 20.43 9.13 16.07 10.53C15.81 10.62 15.63 10.65 15.35 10.63C14.14 10.55 13.46 9.19 13.98 8.14C14.52 7.04 16.54 6.75 17.31 6.48ZM12.71 8.93C12.59 8.99 12.45 8.93 12.32 8.93C11.27 8.91 10.03 8.74 8.95 9.05C8.83 8.95 8.73 8.84 8.6 8.76C8.39 8.64 7.58 8.44 8.01 7.99C8.54 7.44 9.53 7.17 10.27 7.4C10.77 7.55 10.96 7.68 11.47 7.6C12.14 7.49 12.65 7.12 13.27 6.89C13.37 6.85 13.49 6.88 13.57 6.94C14.02 7.29 13.2 8.05 13.12 8.18L12.71 8.93ZM13.36 10.65C13.28 10.85 12.95 10.57 12.74 10.52C12.24 10.39 11.91 10.34 11.38 10.3C10.44 10.23 9.52 10.43 8.63 10.7C8.31 10.62 8.93 9.81 9.17 9.71C9.35 9.63 9.44 9.61 9.63 9.61L12.36 9.61C12.95 9.62 13.34 10.1 13.36 10.65ZM17.09 15.87C16.97 16.13 16.53 16.06 16.25 16.15C15.95 16.26 15.66 16.42 15.35 16.52C13.92 16.97 12.46 17.4 10.95 17.46C10.35 17.49 9.76 17.37 9.16 17.33L9.14 17.28C9.65 17.06 9.71 17.08 10.1 16.74C11.02 15.96 11.16 14.47 10.42 13.52C9.17 11.92 7.61 12.75 6.04 13.31L6.03 13.26C8.41 10.66 12.42 10.07 15.18 12.51C16.19 13.41 16.88 14.52 17.09 15.87ZM12.66 11.93C12.36 11.92 12.21 12.42 12.49 12.55C13 12.79 12.99 12.71 13.42 12.95L14 13.31C14.24 13.47 14.62 13.94 14.9 13.56C15.33 12.98 13.03 11.94 12.66 11.93ZM6.65 17.43C6.62 17.55 6.68 17.82 6.83 17.83C8.21 17.95 9.6 18.15 11 18.15C12.41 18.14 14.28 17.58 15.6 17.16C16.01 17.03 16.39 16.82 16.8 16.7C17.64 16.47 18.82 16.32 19.39 17.15C19.44 17.23 19.53 17.37 19.51 17.49C19.5 17.6 19.46 17.69 19.36 17.75C18.45 18.33 17.58 18.96 16.63 19.46C14.99 20.33 12.84 21.07 11 21.22C9.31 21.37 7.6 21.03 5.91 21.23C4.64 21.37 3.44 21.92 2.19 22.24C2.05 22.27 1.94 22.24 1.84 22.14C1.76 22.05 1.75 21.95 1.75 21.84L1.75 16.8C1.75 16.72 1.77 16.61 1.84 16.55C4.73 14.05 3.73 14.78 8.14 13.29C8.33 13.23 8.68 13.25 8.86 13.29C9.96 13.53 10.5 14.74 10.03 15.73C9.5 16.85 7.37 17.17 6.65 17.43ZM15.4 14.06C14.88 14.18 15.31 15.17 15.8 15.05C16.3 14.94 15.9 13.95 15.4 14.06Z"/>',
  },
};

/**
 * Official Remix Icon (https://remixicon.com/) via @iconify-json/ri (Apache-2.0)
 * Chosen for bold, crisp, unmistakable strokes (-line) and solid (-fill) pairs.
 */
const ICON_MAP = {
  // Navigation & actions
  ArrowLeft: "arrow-left-line",
  ArrowRight: "arrow-right-line",
  ArrowUpRight: "arrow-right-up-line",
  ArrowDownRight: "arrow-right-down-line",
  ChevronDown: "arrow-down-s-line",
  ChevronLeft: "arrow-left-s-line",
  ChevronRight: "arrow-right-s-line",
  ChevronUp: "arrow-up-s-line",
  ExternalLink: "external-link-line",
  Home: "home-4-line",
  HomeFilled: "home-4-fill",
  Menu: "menu-line",
  MoreHorizontal: "more-fill",
  Search: "search-line",
  Filter: "filter-3-line",
  Plus: "add-line",
  Minus: "subtract-line",
  X: "close-line",
  Check: "check-line",
  Copy: "file-copy-line",
  Link2: "link",
  Share2: "share-forward-line",
  Download: "download-2-line",
  Upload: "upload-2-line",
  Save: "save-3-line",
  Printer: "printer-line",
  RefreshCw: "refresh-line",
  RotateCcw: "restart-line",
  Undo2: "arrow-go-back-line",
  Pencil: "pencil-line",
  Edit3: "edit-2-line",
  Trash2: "delete-bin-6-line",
  Send: "send-plane-2-line",
  Reply: "reply-line",
  Power: "shut-down-line",
  LogIn: "login-box-line",
  LogOut: "logout-box-r-line",
  Loader2: "loader-4-line",

  // Philanthropy, ZIS, Confirmation & Organization
  Heart: "heart-3-line",
  HeartFilled: "heart-3-fill",
  HeartHandshake: "hand-heart-line",
  HeartHandshakeFilled: "hand-heart-fill",
  HandCoin: "hand-coin-line",
  HandCoinFilled: "hand-coin-fill",
  ChatCheck: "chat-check-line",
  ChatCheckFilled: "chat-check-fill",
  ZisFitrahIcon: "bowl-fill",
  ZisMaalIcon: "wallet-3-fill",
  ZisSedekahIcon: "hand-heart-fill",
  ZisFidyahIcon: "restaurant-2-fill",
  Building2: "bank-line",
  Building2Filled: "bank-fill",
  Calculator: "calculator-line",
  CalculatorFilled: "calculator-fill",
  Wallet: "wallet-3-line",
  CreditCard: "bank-card-line",
  QrCode: "qr-code-line",
  Receipt: "receipt-line",
  ReceiptFilled: "receipt-fill",
  ReceiptText: "bill-line",
  Flame: "fire-fill",
  Award: "award-fill",
  BadgeCheck: "verified-badge-fill",
  Coins: "coins-line",
  Gift: "gift-2-line",
  GiftFilled: "gift-2-fill",
  IslamicDonation: "custom:islamic-donation",
  Mosque: "ms:mosque-rounded",
  MosqueOutline: "ms:mosque-outline-rounded",
  MoonStars: "ms:moon-stars-rounded",

  // Status, Alerts & Security
  CheckCircle2: "checkbox-circle-fill",
  CheckSquare: "checkbox-line",
  XCircle: "close-circle-line",
  Ban: "forbid-line",
  AlertCircle: "error-warning-line",
  AlertTriangle: "alert-line",
  Info: "information-line",
  HelpCircle: "question-line",
  Shield: "shield-line",
  ShieldAlert: "shield-keyhole-line",
  ShieldCheck: "shield-check-fill",
  Lock: "lock-2-line",
  KeyRound: "key-2-line",
  Eye: "eye-line",
  EyeOff: "eye-off-line",
  WifiOff: "wifi-off-line",

  // People & Accounts
  User: "user-3-line",
  UserFilled: "user-3-fill",
  Users: "group-line",
  UserCheck: "user-follow-line",
  UserCog: "user-settings-line",
  UserPlus: "user-add-line",
  UserX: "user-unfollow-line",

  // Content, Communication & Reminders
  Newspaper: "newspaper-line",
  NewspaperFilled: "newspaper-fill",
  BookOpen: "book-open-line",
  FileText: "file-text-line",
  FileCheck2: "file-check-line",
  FileSpreadsheet: "file-excel-2-line",
  FolderOpen: "folder-open-line",
  Images: "gallery-line",
  Camera: "camera-line",
  Film: "film-line",
  Mail: "mail-line",
  Phone: "phone-line",
  MapPin: "map-pin-2-line",
  Globe: "global-line",
  Smartphone: "smartphone-line",
  MessageCircle: "chat-3-line",
  MessageSquare: "message-2-line",
  MessageSquarePlus: "chat-new-line",
  MessageSquareReply: "chat-check-line",
  Bell: "notification-3-line",
  BellFilled: "notification-3-fill",
  BellRing: "notification-badge-fill",
  AlarmClock: "alarm-line",
  Calendar: "calendar-line",
  CalendarClock: "calendar-schedule-line",
  Clock: "time-line",

  // Admin Dashboard & Settings
  LayoutDashboard: "dashboard-line",
  BarChart3: "bar-chart-2-line",
  TrendingUp: "line-chart-line",
  Activity: "pulse-line",
  Layers: "stack-line",
  Settings: "settings-3-line",
  Palette: "palette-line",
  Type: "font-size",
};

function resolveIconBody(iconId) {
  if (iconId.startsWith("custom:")) {
    const key = iconId.slice(7);
    return { entry: CUSTOM_VECTOR_ICONS[key], prefix: "islamic", key };
  }
  if (iconId.startsWith("ms:")) {
    const key = iconId.slice(3);
    let entry = materialSymbols.icons[key];
    if (!entry && materialSymbols.aliases?.[key]) {
      entry = materialSymbols.icons[materialSymbols.aliases[key].parent];
    }
    return { entry, prefix: "material-symbols", key };
  }
  let entry = remixIcons.icons[iconId];
  if (!entry && remixIcons.aliases?.[iconId]) {
    const parent = remixIcons.aliases[iconId].parent;
    entry = remixIcons.icons[parent];
  }
  return { entry, prefix: "ri", key: iconId };
}

const missing = [];
const resolvedEntries = {};

for (const [componentName, symbolId] of Object.entries(ICON_MAP)) {
  const { entry, prefix, key } = resolveIconBody(symbolId);
  if (!entry) {
    missing.push(`${componentName} -> ${symbolId}`);
    continue;
  }
  const paths = [...entry.body.matchAll(/<path[^>]*d="([^"]+)"[^>]*\/?>/g)].map(
    (m) => m[1]
  );
  if (paths.length === 0) {
    missing.push(`${componentName} -> ${symbolId} (no path found)`);
    continue;
  }
  resolvedEntries[componentName] = {
    symbol: `${prefix}:${key}`,
    paths,
  };
}

if (missing.length > 0) {
  console.error("Missing Remix Icons:\n" + missing.join("\n"));
  process.exit(1);
}

const brandEntries = {
  whatsapp: {
    title: simpleIcons.siWhatsapp.title,
    hex: `#${simpleIcons.siWhatsapp.hex}`,
    path: simpleIcons.siWhatsapp.path,
  },
  facebook: {
    title: simpleIcons.siFacebook.title,
    hex: `#${simpleIcons.siFacebook.hex}`,
    path: simpleIcons.siFacebook.path,
  },
  instagram: {
    title: simpleIcons.siInstagram.title,
    hex: `#${simpleIcons.siInstagram.hex}`,
    path: simpleIcons.siInstagram.path,
  },
  telegram: {
    title: simpleIcons.siTelegram.title,
    hex: `#${simpleIcons.siTelegram.hex}`,
    path: simpleIcons.siTelegram.path,
  },
  tiktok: {
    title: simpleIcons.siTiktok.title,
    hex: `#${simpleIcons.siTiktok.hex}`,
    path: simpleIcons.siTiktok.path,
  },
  x: {
    title: simpleIcons.siX.title,
    hex: `#${simpleIcons.siX.hex}`,
    path: simpleIcons.siX.path,
  },
};

const outPath = path.resolve(
  process.cwd(),
  "src/components/icons/materialSymbolsData.ts"
);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

// Export official full-color social media SVG icons from Iconify (logos & skill-icons)
const FULL_COLOR_SOCIAL_SOURCES = [
  { filename: "whatsapp.svg", set: iconifyLogos, icon: "whatsapp-icon" },
  { filename: "facebook.svg", set: iconifyLogos, icon: "facebook" },
  { filename: "telegram.svg", set: iconifyLogos, icon: "telegram" },
  { filename: "instagram.svg", set: skillIcons, icon: "instagram" },
  { filename: "tiktok.svg", set: iconifyLogos, icon: "tiktok-icon" },
  { filename: "x.svg", set: iconifyLogos, icon: "x" },
];

const socialIconsDir = path.resolve(process.cwd(), "public/icons/social");
fs.mkdirSync(socialIconsDir, { recursive: true });

for (const item of FULL_COLOR_SOCIAL_SOURCES) {
  const iconData = item.set.icons[item.icon];
  if (!iconData) {
    console.error(`Missing full-color social icon: ${item.icon}`);
    process.exit(1);
  }
  const width = iconData.width ?? item.set.width ?? 256;
  const height = iconData.height ?? item.set.height ?? 256;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${iconData.body}</svg>\n`;
  fs.writeFileSync(path.join(socialIconsDir, item.filename), svg, "utf8");
}

// Export official full-color flat Islamic & ZIS SVG icons (Fluent Emoji Flat, MIT)
const ISLAMIC_FLAT_SOURCES = [
  { filename: "zakat-fitrah.svg", icon: "sheaf-of-rice" },
  { filename: "zakat-maal.svg", icon: "coin" },
  { filename: "sedekah.svg", icon: "palms-up-together" },
  { filename: "fidyah.svg", icon: "cooked-rice" },
  { filename: "mosque.svg", icon: "mosque" },
  { filename: "star-and-crescent.svg", icon: "star-and-crescent" },
  { filename: "prayer-beads.svg", icon: "prayer-beads" },
  { filename: "donation-gift.svg", icon: "wrapped-gift" },
];

const islamicIconsDir = path.resolve(process.cwd(), "public/icons/islamic");
fs.mkdirSync(islamicIconsDir, { recursive: true });

for (const item of ISLAMIC_FLAT_SOURCES) {
  const iconData = fluentFlat.icons[item.icon];
  if (!iconData) {
    console.error(`Missing Islamic flat icon: ${item.icon}`);
    process.exit(1);
  }
  const width = iconData.width ?? fluentFlat.width ?? 32;
  const height = iconData.height ?? fluentFlat.height ?? 32;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${iconData.body}</svg>\n`;
  fs.writeFileSync(path.join(islamicIconsDir, item.filename), svg, "utf8");
}

fs.writeFileSync(
  path.join(islamicIconsDir, "islamic-donation.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">${CUSTOM_VECTOR_ICONS["islamic-donation"].body}</svg>\n`,
  "utf8"
);

const content = `// AUTO-GENERATED by scripts/sync-material-icons.mjs
// Official Remix Icon (https://remixicon.com/) via @iconify-json/ri (Apache-2.0)
// Brand icons via Iconify Logos, Skill Icons & simple-icons

export interface MaterialSymbolDefinition {
  readonly symbol: string;
  readonly paths: readonly string[];
}

export const MATERIAL_SYMBOLS = ${JSON.stringify(resolvedEntries, null, 2)} as const;

export type MaterialIconKey = keyof typeof MATERIAL_SYMBOLS;

export const SOCIAL_BRAND_ICONS = ${JSON.stringify(brandEntries, null, 2)} as const;

export type SocialBrandKey = keyof typeof SOCIAL_BRAND_ICONS;
`;

fs.writeFileSync(outPath, content, "utf8");
console.log(
  `Generated ${Object.keys(resolvedEntries).length} official Remix Icons + ${FULL_COLOR_SOCIAL_SOURCES.length} full-color social SVGs -> ${outPath}`
);
