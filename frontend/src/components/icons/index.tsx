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
  /** Retained as an optional no-op prop for compatibility; Material Symbols use filled vector outlines. */
  strokeWidth?: number | string;
  /** Optional filled variant (currently used by Heart). */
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
      data-material-symbol={icon.symbol}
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

function createMaterialIcon(key: MaterialIconKey) {
  const IconComponent = ({
    strokeWidth: _ignoredStrokeWidth,
    filled: _ignoredFilled,
    ...props
  }: MaterialIconProps) => {
    void _ignoredStrokeWidth;
    void _ignoredFilled;
    return <MaterialSymbol name={key} {...props} />;
  };
  IconComponent.displayName = `MaterialSymbol(${key})`;
  return IconComponent;
}

export const Heart = ({
  strokeWidth: _ignoredStrokeWidth,
  filled,
  className,
  ...props
}: MaterialIconProps) => {
  void _ignoredStrokeWidth;
  const useFilled = Boolean(filled || className?.includes("fill-current"));
  return (
    <MaterialSymbol
      name={useFilled ? "HeartFilled" : "Heart"}
      className={className}
      {...props}
    />
  );
};
Heart.displayName = "MaterialSymbol(Heart)";

export const Activity = createMaterialIcon("Activity");
export const AlertCircle = createMaterialIcon("AlertCircle");
export const AlertTriangle = createMaterialIcon("AlertTriangle");
export const ArrowDownRight = createMaterialIcon("ArrowDownRight");
export const ArrowLeft = createMaterialIcon("ArrowLeft");
export const ArrowRight = createMaterialIcon("ArrowRight");
export const ArrowUpRight = createMaterialIcon("ArrowUpRight");
export const Award = createMaterialIcon("Award");
export const BadgeCheck = createMaterialIcon("BadgeCheck");
export const Ban = createMaterialIcon("Ban");
export const BarChart3 = createMaterialIcon("BarChart3");
export const Bell = createMaterialIcon("Bell");
export const BellRing = createMaterialIcon("BellRing");
export const BookOpen = createMaterialIcon("BookOpen");
export const Building2 = createMaterialIcon("Building2");
export const Calculator = createMaterialIcon("Calculator");
export const Calendar = createMaterialIcon("Calendar");
export const CalendarClock = createMaterialIcon("CalendarClock");
export const Camera = createMaterialIcon("Camera");
export const Check = createMaterialIcon("Check");
export const CheckCircle2 = createMaterialIcon("CheckCircle2");
export const CheckSquare = createMaterialIcon("CheckSquare");
export const ChevronDown = createMaterialIcon("ChevronDown");
export const ChevronLeft = createMaterialIcon("ChevronLeft");
export const ChevronRight = createMaterialIcon("ChevronRight");
export const ChevronUp = createMaterialIcon("ChevronUp");
export const Clock = createMaterialIcon("Clock");
export const Copy = createMaterialIcon("Copy");
export const CreditCard = createMaterialIcon("CreditCard");
export const Download = createMaterialIcon("Download");
export const Edit3 = createMaterialIcon("Edit3");
export const ExternalLink = createMaterialIcon("ExternalLink");
export const Eye = createMaterialIcon("Eye");
export const EyeOff = createMaterialIcon("EyeOff");
export const FileCheck2 = createMaterialIcon("FileCheck2");
export const FileSpreadsheet = createMaterialIcon("FileSpreadsheet");
export const FileText = createMaterialIcon("FileText");
export const Film = createMaterialIcon("Film");
export const Filter = createMaterialIcon("Filter");
export const Flame = createMaterialIcon("Flame");
export const FolderOpen = createMaterialIcon("FolderOpen");
export const Globe = createMaterialIcon("Globe");
export const HeartFilled = createMaterialIcon("HeartFilled");
export const HeartHandshake = createMaterialIcon("HeartHandshake");
export const HelpCircle = createMaterialIcon("HelpCircle");
export const Images = createMaterialIcon("Images");
export const Info = createMaterialIcon("Info");
export const KeyRound = createMaterialIcon("KeyRound");
export const Layers = createMaterialIcon("Layers");
export const LayoutDashboard = createMaterialIcon("LayoutDashboard");
export const Link2 = createMaterialIcon("Link2");
export const Loader2 = createMaterialIcon("Loader2");
export const Lock = createMaterialIcon("Lock");
export const LogIn = createMaterialIcon("LogIn");
export const LogOut = createMaterialIcon("LogOut");
export const Mail = createMaterialIcon("Mail");
export const MapPin = createMaterialIcon("MapPin");
export const Menu = createMaterialIcon("Menu");
export const MoreHorizontal = createMaterialIcon("MoreHorizontal");
export const MessageCircle = createMaterialIcon("MessageCircle");
export const MessageSquare = createMaterialIcon("MessageSquare");
export const MessageSquarePlus = createMaterialIcon("MessageSquarePlus");
export const MessageSquareReply = createMaterialIcon("MessageSquareReply");
export const Minus = createMaterialIcon("Minus");
export const Newspaper = createMaterialIcon("Newspaper");
export const Palette = createMaterialIcon("Palette");
export const Pencil = createMaterialIcon("Pencil");
export const Phone = createMaterialIcon("Phone");
export const Plus = createMaterialIcon("Plus");
export const Power = createMaterialIcon("Power");
export const Printer = createMaterialIcon("Printer");
export const QrCode = createMaterialIcon("QrCode");
export const Receipt = createMaterialIcon("Receipt");
export const ReceiptText = createMaterialIcon("ReceiptText");
export const RefreshCw = createMaterialIcon("RefreshCw");
export const Reply = createMaterialIcon("Reply");
export const RotateCcw = createMaterialIcon("RotateCcw");
export const Save = createMaterialIcon("Save");
export const Search = createMaterialIcon("Search");
export const Send = createMaterialIcon("Send");
export const Settings = createMaterialIcon("Settings");
export const Share2 = createMaterialIcon("Share2");
export const Shield = createMaterialIcon("Shield");
export const ShieldAlert = createMaterialIcon("ShieldAlert");
export const ShieldCheck = createMaterialIcon("ShieldCheck");
export const Smartphone = createMaterialIcon("Smartphone");
export const Trash2 = createMaterialIcon("Trash2");
export const TrendingUp = createMaterialIcon("TrendingUp");
export const Type = createMaterialIcon("Type");
export const Undo2 = createMaterialIcon("Undo2");
export const Upload = createMaterialIcon("Upload");
export const User = createMaterialIcon("User");
export const UserCheck = createMaterialIcon("UserCheck");
export const UserCog = createMaterialIcon("UserCog");
export const UserPlus = createMaterialIcon("UserPlus");
export const Users = createMaterialIcon("Users");
export const UserX = createMaterialIcon("UserX");
export const Wallet = createMaterialIcon("Wallet");
export const WifiOff = createMaterialIcon("WifiOff");
export const X = createMaterialIcon("X");
export const XCircle = createMaterialIcon("XCircle");
export const ZisFitrahIcon = createMaterialIcon("ZisFitrahIcon");
export const ZisMaalIcon = createMaterialIcon("ZisMaalIcon");
export const ZisSedekahIcon = createMaterialIcon("ZisSedekahIcon");
export const ZisFidyahIcon = createMaterialIcon("ZisFidyahIcon");
