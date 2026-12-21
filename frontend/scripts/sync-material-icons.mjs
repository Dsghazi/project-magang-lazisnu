import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const materialSymbols = require("@iconify-json/material-symbols/icons.json");
const iconifyLogos = require("@iconify-json/logos/icons.json");
const skillIcons = require("@iconify-json/skill-icons/icons.json");
const simpleIcons = require("simple-icons");

/**
 * Official Google Material Symbols (fonts.google.com/icons)
 * Source: @iconify-json/material-symbols (Google material-design-icons, Apache-2.0)
 *
 * Keys are exported React component names; values are exact Google Material Symbols icon IDs.
 */
const ICON_MAP = {
  // Navigation & actions
  ArrowLeft: "arrow-back-rounded",
  ArrowRight: "arrow-forward-rounded",
  ArrowUpRight: "north-east-rounded",
  ArrowDownRight: "south-east-rounded",
  ChevronDown: "keyboard-arrow-down-rounded",
  ChevronLeft: "chevron-left-rounded",
  ChevronRight: "chevron-right-rounded",
  ChevronUp: "keyboard-arrow-up-rounded",
  ExternalLink: "open-in-new-rounded",
  Menu: "menu-rounded",
  MoreHorizontal: "more-horiz-rounded",
  Search: "search-rounded",
  Filter: "filter-list-rounded",
  Plus: "add-rounded",
  Minus: "remove-rounded",
  X: "close-rounded",
  Check: "check-rounded",
  Copy: "content-copy-outline-rounded",
  Link2: "link-rounded",
  Share2: "share-outline",
  Download: "download-rounded",
  Upload: "upload-rounded",
  Save: "save-outline-rounded",
  Printer: "print-outline-rounded",
  RefreshCw: "refresh-rounded",
  RotateCcw: "restart-alt-rounded",
  Undo2: "undo-rounded",
  Pencil: "edit-outline-rounded",
  Edit3: "edit-note-outline-rounded",
  Trash2: "delete-outline-rounded",
  Send: "send-outline-rounded",
  Reply: "reply-rounded",
  Power: "power-settings-new-rounded",
  LogIn: "login-rounded",
  LogOut: "logout-rounded",
  Loader2: "progress-activity",

  // Philanthropy, ZIS & Organization
  Heart: "favorite-outline-rounded",
  HeartFilled: "favorite-rounded",
  HeartHandshake: "volunteer-activism-outline-rounded",
  ZisFitrahIcon: "rice-bowl-rounded",
  ZisMaalIcon: "account-balance-wallet-rounded",
  ZisSedekahIcon: "volunteer-activism-rounded",
  ZisFidyahIcon: "food-bank-rounded",
  Building2: "account-balance-outline-rounded",
  Calculator: "calculate-outline-rounded",
  Wallet: "account-balance-wallet-outline-rounded",
  CreditCard: "credit-card-outline-rounded",
  QrCode: "qr-code-2-rounded",
  Receipt: "receipt-long-outline-rounded",
  ReceiptText: "receipt-outline-rounded",
  Flame: "local-fire-department-outline-rounded",
  Award: "workspace-premium-outline-rounded",
  BadgeCheck: "verified-outline-rounded",

  // Status, Alerts & Security
  CheckCircle2: "check-circle-outline-rounded",
  CheckSquare: "check-box-outline-rounded",
  XCircle: "cancel-outline-rounded",
  Ban: "block",
  AlertCircle: "error-outline-rounded",
  AlertTriangle: "warning-outline-rounded",
  Info: "info-outline-rounded",
  HelpCircle: "help-outline-rounded",
  Shield: "shield-outline-rounded",
  ShieldAlert: "gpp-maybe-outline-rounded",
  ShieldCheck: "verified-user-outline-rounded",
  Lock: "lock-outline-rounded",
  KeyRound: "key-outline-rounded",
  Eye: "visibility-outline-rounded",
  EyeOff: "visibility-off-outline-rounded",
  WifiOff: "wifi-off-rounded",

  // People & Accounts
  User: "person-outline-rounded",
  Users: "group-outline-rounded",
  UserCheck: "how-to-reg-outline-rounded",
  UserCog: "manage-accounts-outline-rounded",
  UserPlus: "person-add-outline-rounded",
  UserX: "person-off-outline-rounded",

  // Content, Communication & Analytics
  Newspaper: "newspaper-outline-rounded",
  BookOpen: "menu-book-outline-rounded",
  FileText: "description-outline-rounded",
  FileCheck2: "fact-check-outline-rounded",
  FileSpreadsheet: "table-view-outline-rounded",
  FolderOpen: "folder-open-outline-rounded",
  Images: "photo-library-outline-rounded",
  Camera: "photo-camera-outline-rounded",
  Film: "movie-outline-rounded",
  Mail: "mail-outline-rounded",
  Phone: "call-outline-rounded",
  MapPin: "location-on-outline-rounded",
  Globe: "language",
  Smartphone: "phone-android-outline-rounded",
  MessageCircle: "chat-bubble-outline-rounded",
  MessageSquare: "chat-outline-rounded",
  MessageSquarePlus: "add-comment-outline-rounded",
  MessageSquareReply: "mark-chat-read-outline-rounded",
  Bell: "notifications-outline-rounded",
  BellRing: "notifications-active-outline-rounded",
  Calendar: "calendar-today-outline-rounded",
  CalendarClock: "event-upcoming-outline-rounded",
  Clock: "schedule-outline-rounded",

  // Admin Dashboard & Settings
  LayoutDashboard: "dashboard-outline-rounded",
  BarChart3: "bar-chart-rounded",
  TrendingUp: "trending-up-rounded",
  Activity: "monitoring-rounded",
  Layers: "layers-outline-rounded",
  Settings: "settings-outline-rounded",
  Palette: "palette-outline-rounded",
  Type: "text-fields-rounded",
};

function resolveIconBody(iconId) {
  let entry = materialSymbols.icons[iconId];
  if (!entry && materialSymbols.aliases?.[iconId]) {
    const parent = materialSymbols.aliases[iconId].parent;
    entry = materialSymbols.icons[parent];
  }
  return entry;
}

const missing = [];
const resolvedEntries = {};

for (const [componentName, symbolId] of Object.entries(ICON_MAP)) {
  const entry = resolveIconBody(symbolId);
  if (!entry) {
    missing.push(`${componentName} -> ${symbolId}`);
    continue;
  }
  // Extract single or multiple <path .../> d attributes cleanly
  const paths = [...entry.body.matchAll(/<path[^>]*d="([^"]+)"[^>]*\/?>/g)].map(
    (m) => m[1]
  );
  if (paths.length === 0) {
    missing.push(`${componentName} -> ${symbolId} (no path found)`);
    continue;
  }
  resolvedEntries[componentName] = {
    symbol: symbolId,
    paths,
  };
}

if (missing.length > 0) {
  console.error("Missing Material Symbols:\n" + missing.join("\n"));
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

const content = `// AUTO-GENERATED by scripts/sync-material-icons.mjs
// Official Google Material Symbols (fonts.google.com/icons) via @iconify-json/material-symbols (Apache-2.0)
// Brand icons (WhatsApp, Facebook) via simple-icons (CC0-1.0)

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
  `Generated ${Object.keys(resolvedEntries).length} official Google Material Symbols + ${Object.keys(brandEntries).length} brand icons -> ${outPath}`
);
