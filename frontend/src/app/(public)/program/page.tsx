"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
          ZAKAT, INFAQ, SEDEKAH (ZIS)
        </span>
        <h2 className="font-heading font-bold text-base text-slate-900">
          Layanan &amp; Program ZIS LAZISNU Jombang
        </h2>
        <p className="text-xs text-slate-500">
          Pilihan layanan Zakat Fitrah, Zakat Maal, Sedekah, dan Fidyah resmi PCNU Jombang.
        </p>
      </div>

      <div className="space-y-3">
        {data.zis_services.map((s) => (
          <Link
            key={s.slug}
            href={`/zis/${s.slug}`}
            className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:border-emerald-200 transition"
          >
            <ZisBagIcon variant={toBagVariant(s.slug)} className="w-11 h-11 shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-heading font-bold text-sm text-slate-900">{s.name}</h3>
              <p className="text-xs text-slate-600 mt-0.5">{s.short_description}</p>
              {s.nisab_info && (
                <p className="text-[11px] font-semibold text-[#006837] mt-1.5">
                  {s.nisab_info}
                </p>
              )}
            </div>
            <ArrowRight className="w-4 h-4 text-[#006837] shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}
