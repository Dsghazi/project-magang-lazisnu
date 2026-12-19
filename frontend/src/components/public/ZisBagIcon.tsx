import React from "react";
import {
  MaterialSymbol,
  type MaterialIconKey,
} from "@/components/icons";

export type ZisBagVariant = "zakat-fitrah" | "zakat-maal" | "sedekah" | "fidyah";

const ZIS_ICON_CONFIG: Record<
  ZisBagVariant,
  {
    iconKey: MaterialIconKey;
    containerClass: string;
    iconClass: string;
  }
> = {
  "zakat-fitrah": {
    iconKey: "ZisFitrahIcon",
    containerClass: "bg-[#006837] text-white",
    iconClass: "w-[56%] h-[56%]",
  },
  "zakat-maal": {
    iconKey: "ZisMaalIcon",
    containerClass: "bg-[#0A4D2E] text-white",
    iconClass: "w-[56%] h-[56%]",
  },
  sedekah: {
    iconKey: "ZisSedekahIcon",
    containerClass: "bg-[#C96A0A] text-white",
    iconClass: "w-[56%] h-[56%]",
  },
  fidyah: {
    iconKey: "ZisFidyahIcon",
    containerClass: "bg-[#155E4B] text-white",
    iconClass: "w-[56%] h-[56%]",
  },
};

export function ZisBagIcon({
  variant,
  className = "w-11 h-11",
}: {
  variant: ZisBagVariant;
  className?: string;
}) {
  const cfg = ZIS_ICON_CONFIG[variant];

  return (
    <span
      className={`${className} ${cfg.containerClass} rounded-xl inline-flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      <MaterialSymbol name={cfg.iconKey} className={cfg.iconClass} />
    </span>
  );
}
