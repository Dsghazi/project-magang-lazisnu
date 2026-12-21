"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";
import { ZisBagIcon, type ZisBagVariant } from "@/components/public/ZisBagIcon";

function toBagVariant(slug: string): ZisBagVariant {
  if (
    slug === "zakat-fitrah" ||
    slug === "zakat-maal" ||
    slug === "sedekah" ||
    slug === "fidyah"
  ) {
    return slug;
  }
  return "zakat-fitrah";
}

export default function ProgramPage() {
  const { data } = usePublicData();

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="space-y-1">
        <h1 className="font-heading font-bold text-lg text-slate-900 leading-snug">
          Layanan ZIS LAZISNU Jombang
        </h1>
        <p className="text-sm text-slate-600">
          Pilihan layanan Zakat Fitrah, Zakat Maal, Sedekah, dan Fidyah resmi PCNU Jombang.
        </p>
      </div>

      <div className="space-y-3">
        {data.zis_services.map((s) => (
          <Link
            key={s.slug}
            href={`/zis/${s.slug}`}
            className="zis-card group flex items-center gap-3.5 p-4 rounded-2xl"
          >
            <div className="zis-icon-wrap shrink-0">
              <ZisBagIcon variant={toBagVariant(s.slug)} className="w-12 h-12" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-heading font-bold text-[15px] text-slate-900 group-hover:text-nu-green transition-colors">
                {s.name}
              </h2>
              <p className="text-xs sm:text-[13px] text-slate-600 mt-0.5 leading-relaxed">
                {s.short_description}
              </p>
              {s.nisab_info && (
                <p className="text-xs font-semibold text-nu-green mt-1.5">
                  {s.nisab_info}
                </p>
              )}
            </div>
            <ArrowRight className="w-5 h-5 text-nu-green shrink-0 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.4} />
          </Link>
        ))}
      </div>
    </div>
  );
}
