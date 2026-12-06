"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export default function ProgramPage() {
  const { data } = usePublicData();

  return (
    <div className="flex-1 p-4 space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
          Modul Anggota 2 — Homepage &amp; ZIS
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
            className="block bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:border-emerald-200 transition"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-heading font-bold text-sm text-slate-900">{s.name}</h3>
                <p className="text-xs text-slate-600 mt-1">{s.short_description}</p>
                {s.nisab_info && (
                  <p className="text-[11px] font-semibold text-[#006837] mt-2">
                    {s.nisab_info}
                  </p>
                )}
              </div>
              <ArrowRight className="w-4 h-4 text-[#006837] shrink-0 mt-1" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
