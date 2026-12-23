import React from "react";
import {
  MATERIAL_SYMBOLS,
  SOCIAL_BRAND_ICONS,
  type MaterialIconKey,
  type SocialBrandKey,
} from "./materialSymbolsData";

export type { MaterialIconKey, SocialBrandKey };
export { MATERIAL_SYMBOLS, SOCIAL_BRAND_ICONS };

export interface MaterialIconProps
  extends Omit<React.SVGProps<SVGSVGElement>, "strokeWidth" | "name"> {
  /** Retained as an optional no-op prop for compatibility; Remix Icons use crisp filled vector paths. */
  strokeWidth?: number | string;
  /** Switch to solid filled variant for active tabs, prominent CTAs, and badges. */
  filled?: boolean;
}

export function MaterialSymbol({
  name,
  className = "w-5 h-5",
  ...rest
}: { name: MaterialIconKey } & Omit<MaterialIconProps, "strokeWidth" | "filled">) {
  const icon = MATERIAL_SYMBOLS[name];
  const ariaHidden = rest["aria-label"] ? undefined : true;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={ariaHidden}
      data-icon={icon.symbol}
      {...rest}
    >
      {icon.paths.map((d, idx) => (
        <path key={idx} d={d} />
      ))}
    </svg>
  );
}

export function SocialBrandIcon({
  brand,
  className = "w-5 h-5",
  ...rest
}: { brand: SocialBrandKey } & React.SVGProps<SVGSVGElement>) {
  const icon = SOCIAL_BRAND_ICONS[brand];
  const ariaHidden = rest["aria-label"] ? undefined : true;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={ariaHidden}
      {...rest}
    >
      <path d={icon.path} />
    </svg>
  );
}

function createIcon(key: MaterialIconKey, filledKey?: MaterialIconKey) {
  const IconComponent = ({
    strokeWidth: _ignoredStrokeWidth,
    filled,
    className,
    ...props
  }: MaterialIconProps) => {
    void _ignoredStrokeWidth;
    const useFilled = Boolean(
      filledKey && (filled || className?.includes("fill-current"))
    );
    return (
      <MaterialSymbol
        name={useFilled && filledKey ? filledKey : key}
        className={className}
        {...props}
      />
    );
  };
  IconComponent.displayName = `RemixIcon(${key})`;
  return IconComponent;
}

export const Activity = createIcon("Activity");
export const AlarmClock = createIcon("AlarmClock");
export const AlertCircle = createIcon("AlertCircle");
export const AlertTriangle = createIcon("AlertTriangle");
export const ArrowDownRight = createIcon("ArrowDownRight");
export const ArrowLeft = createIcon("ArrowLeft");
export const ArrowRight = createIcon("ArrowRight");
export const ArrowUpRight = createIcon("ArrowUpRight");
export const Award = createIcon("Award");
export const BadgeCheck = createIcon("BadgeCheck");
export const Ban = createIcon("Ban");
export const BarChart3 = createIcon("BarChart3");
export const Bell = createIcon("Bell", "BellFilled");
export const BellRing = createIcon("BellRing");
export const BookOpen = createIcon("BookOpen");
export const Building2 = createIcon("Building2", "Building2Filled");
export const Calculator = createIcon("Calculator", "CalculatorFilled");
export const Calendar = createIcon("Calendar");
export const CalendarClock = createIcon("CalendarClock");
export const Camera = createIcon("Camera");
export const ChatCheck = createIcon("ChatCheck", "ChatCheckFilled");
export const Check = createIcon("Check");
export const CheckCircle2 = createIcon("CheckCircle2");
export const CheckSquare = createIcon("CheckSquare");
export const ChevronDown = createIcon("ChevronDown");
export const ChevronLeft = createIcon("ChevronLeft");
export const ChevronRight = createIcon("ChevronRight");
export const ChevronUp = createIcon("ChevronUp");
export const Clock = createIcon("Clock");
export const Coins = createIcon("Coins");
export const Copy = createIcon("Copy");
export const CreditCard = createIcon("CreditCard");
export const Download = createIcon("Download");
export const Edit3 = createIcon("Edit3");
export const ExternalLink = createIcon("ExternalLink");
export const Eye = createIcon("Eye");
export const EyeOff = createIcon("EyeOff");
export const FileCheck2 = createIcon("FileCheck2");
export const FileSpreadsheet = createIcon("FileSpreadsheet");
export const FileText = createIcon("FileText");
export const Film = createIcon("Film");
export const Filter = createIcon("Filter");
export const Flame = createIcon("Flame");
export const FolderOpen = createIcon("FolderOpen");
export const Gift = createIcon("Gift", "GiftFilled");
export const Globe = createIcon("Globe");
export const HandCoin = createIcon("HandCoin", "HandCoinFilled");
export const Heart = createIcon("Heart", "HeartFilled");
export const HeartFilled = createIcon("HeartFilled");
export const HeartHandshake = createIcon("HeartHandshake", "HeartHandshakeFilled");
export const HelpCircle = createIcon("HelpCircle");
export const Home = createIcon("Home", "HomeFilled");
export const Images = createIcon("Images");
export const Info = createIcon("Info");
export const IslamicDonation = createIcon("IslamicDonation");
export const KeyRound = createIcon("KeyRound");
export const Layers = createIcon("Layers");
export const LayoutDashboard = createIcon("LayoutDashboard");
export const Link2 = createIcon("Link2");
export const Loader2 = createIcon("Loader2");
export const Lock = createIcon("Lock");
export const LogIn = createIcon("LogIn");
export const LogOut = createIcon("LogOut");
export const Mail = createIcon("Mail");
export const MapPin = createIcon("MapPin");
export const Menu = createIcon("Menu");
export const MoonStars = createIcon("MoonStars");
export const Mosque = createIcon("MosqueOutline", "Mosque");
export const MessageCircle = createIcon("MessageCircle");
export const MessageSquare = createIcon("MessageSquare");
export const MessageSquarePlus = createIcon("MessageSquarePlus");
export const MessageSquareReply = createIcon("MessageSquareReply");
export const Minus = createIcon("Minus");
export const MoreHorizontal = createIcon("MoreHorizontal");
export const Newspaper = createIcon("Newspaper", "NewspaperFilled");
export const Palette = createIcon("Palette");
export const Pencil = createIcon("Pencil");
export const Phone = createIcon("Phone");
export const Plus = createIcon("Plus");
export const Power = createIcon("Power");
export const Printer = createIcon("Printer");
export const QrCode = createIcon("QrCode");
export const Receipt = createIcon("Receipt", "ReceiptFilled");
export const ReceiptText = createIcon("ReceiptText");
export const RefreshCw = createIcon("RefreshCw");
export const Reply = createIcon("Reply");
export const RotateCcw = createIcon("RotateCcw");
export const Save = createIcon("Save");
export const Search = createIcon("Search");
export const Send = createIcon("Send");
export const Settings = createIcon("Settings");
export const Share2 = createIcon("Share2");
export const Shield = createIcon("Shield");
export const ShieldAlert = createIcon("ShieldAlert");
export const ShieldCheck = createIcon("ShieldCheck");
export const Smartphone = createIcon("Smartphone");
export const Trash2 = createIcon("Trash2");
export const TrendingUp = createIcon("TrendingUp");
export const Type = createIcon("Type");
export const Undo2 = createIcon("Undo2");
export const Upload = createIcon("Upload");
export const User = createIcon("User", "UserFilled");
export const UserCheck = createIcon("UserCheck");
export const UserCog = createIcon("UserCog");
export const UserPlus = createIcon("UserPlus");
export const Users = createIcon("Users");
export const UserX = createIcon("UserX");
export const Wallet = createIcon("Wallet");
export const WifiOff = createIcon("WifiOff");
export const X = createIcon("X");
export const XCircle = createIcon("XCircle");
export const ZisFitrahIcon = createIcon("ZisFitrahIcon");
export const ZisMaalIcon = createIcon("ZisMaalIcon");
export const ZisSedekahIcon = createIcon("ZisSedekahIcon");
export const ZisFidyahIcon = createIcon("ZisFidyahIcon");
