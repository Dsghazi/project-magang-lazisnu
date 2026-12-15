"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { ZisBagIcon, type ZisBagVariant } from "@/components/public/ZisBagIcon";
import {
  FidyahPanel,
  SedekahPanel,
  ZakatFitrahPanel,
  ZakatMaalPanel,
} from "@/components/public/zis/ZisPanels";

const ZIS_TABS: {
  slug: ZisBagVariant;
  label: string;
  title: string;
  subtitle: string;
}[] = [
  {
    slug: "zakat-fitrah",
    label: "Zakat Fitrah",
    title: "Zakat Fitrah",
    subtitle:
      "Kewajiban zakat jiwa menjelang Idul Fitri untuk menyucikan diri & membantu fakir miskin.",
  },
  {
    slug: "zakat-maal",
    label: "Zakat Maal",
    title: "Zakat Maal",
    subtitle:
      "Zakat harta simpanan, tabungan, emas, aset niaga, dan penghasilan/profesi (2,5%).",
  },
  {
    slug: "sedekah",
    label: "Sedekah",
    title: "Sedekah",
    subtitle:
      "Berbagi kebaikan tanpa batas nishab untuk yatim, dhuafa, dan kemanusiaan di Jombang.",
  },
  {
    slug: "fidyah",
    label: "Fidyah",
    title: "Fidyah",
    subtitle:
      "Tebusan puasa dengan memberi makan fakir miskin bagi yang uzur syar'i.",
  },
];

function normalizeSlug(raw?: string): ZisBagVariant {
  if (
    raw === "zakat-fitrah" ||
    raw === "zakat-maal" ||
    raw === "sedekah" ||
    raw === "fidyah"
  ) {
    return raw;
  }
  return "zakat-fitrah";
}

export default function ZisServiceDetailPage() {
  const params = useParams<{ slug: string }>();
  const { data } = usePublicData();
  const activeSlug = normalizeSlug(params.slug);
  const tabMeta = ZIS_TABS.find((t) => t.slug === activeSlug) || ZIS_TABS[0];
  const apiService = data.zis_services.find((s) => s.slug === activeSlug);

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="flex items-center gap-2.5">
        <Link
          href="/"
          className="p-2 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          aria-label="Kembali ke beranda"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2.4} />
        </Link>
        <div>
          <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight">
            {apiService?.name || tabMeta.title}
          </h1>
          <p className="text-xs text-slate-500">NU Care-LAZISNU Kab. Jombang</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
        {ZIS_TABS.map((t) => {
          const active = t.slug === activeSlug;
          return (
            <Link
              key={t.slug}
              href={`/zis/${t.slug}`}
              className={`py-2 px-1 text-center rounded-lg transition truncate ${
                active
                  ? "bg-white text-nu-green shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      <div className="bg-nu-green text-white rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
        <div className="shrink-0 bg-white rounded-2xl p-1 shadow-xs">
          <ZisBagIcon variant={activeSlug} className="w-12 h-12" />
        </div>
        <div className="min-w-0 space-y-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-white/15 px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.4} /> Amanah &amp; Transparan PCNU Jombang
          </span>
          <h2 className="font-heading text-base font-bold leading-snug">
            {apiService?.name || tabMeta.title}
          </h2>
          <p className="text-xs text-emerald-100 leading-relaxed">
            {apiService?.description || apiService?.short_description || tabMeta.subtitle}
          </p>
        </div>
      </div>

      {activeSlug === "zakat-fitrah" && <ZakatFitrahPanel key="zakat-fitrah" />}
      {activeSlug === "zakat-maal" && <ZakatMaalPanel key="zakat-maal" />}
      {activeSlug === "sedekah" && <SedekahPanel key="sedekah" />}
      {activeSlug === "fidyah" && <FidyahPanel key="fidyah" />}
    </div>
  );
}
