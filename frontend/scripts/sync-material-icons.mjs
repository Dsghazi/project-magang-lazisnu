import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const remixIcons = require("@iconify-json/ri/icons.json");
const iconifyLogos = require("@iconify-json/logos/icons.json");
const skillIcons = require("@iconify-json/skill-icons/icons.json");
const simpleIcons = require("simple-icons");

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
  let entry = remixIcons.icons[iconId];
  if (!entry && remixIcons.aliases?.[iconId]) {
    const parent = remixIcons.aliases[iconId].parent;
    entry = remixIcons.icons[parent];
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
  const paths = [...entry.body.matchAll(/<path[^>]*d="([^"]+)"[^>]*\/?>/g)].map(
    (m) => m[1]
  );
  if (paths.length === 0) {
    missing.push(`${componentName} -> ${symbolId} (no path found)`);
    continue;
  }
  resolvedEntries[componentName] = {
    symbol: `ri:${symbolId}`,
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
