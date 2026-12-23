import React from "react";

export type ZisBagVariant = "zakat-fitrah" | "zakat-maal" | "sedekah" | "fidyah";

const ZIS_ICON_CONFIG: Record<
  ZisBagVariant,
  {
    src: string;
    containerClass: string;
    imgClass: string;
  }
> = {
  "zakat-fitrah": {
    src: "/icons/islamic/zakat-fitrah.svg",
    containerClass: "bg-emerald-50 border border-emerald-200",
    imgClass: "w-[68%] h-[68%]",
  },
  "zakat-maal": {
    src: "/icons/islamic/zakat-maal.svg",
    containerClass: "bg-amber-50 border border-amber-200",
    imgClass: "w-[68%] h-[68%]",
  },
  sedekah: {
    src: "/icons/islamic/sedekah.svg",
    containerClass: "bg-orange-50 border border-orange-200",
    imgClass: "w-[68%] h-[68%]",
  },
  fidyah: {
    src: "/icons/islamic/fidyah.svg",
    containerClass: "bg-teal-50 border border-teal-200",
    imgClass: "w-[68%] h-[68%]",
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
      <img
        src={cfg.src}
        alt=""
        aria-hidden="true"
        className={`${cfg.imgClass} object-contain`}
      />
    </span>
  );
}
