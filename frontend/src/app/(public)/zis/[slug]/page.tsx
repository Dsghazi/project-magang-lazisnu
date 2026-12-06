"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calculator, CheckCircle2, HeartHandshake } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { formatRupiah } from "@/lib/format";

export default function ZisServiceDetailPage() {
  const params = useParams<{ slug: string }>();
  const { data, openCheckout } = usePublicData();
  const service =
    data.zis_services.find((s) => s.slug === params.slug) || data.zis_services[0];

  const calcParam =
    service.slug === "zakat-fitrah"
      ? "fitrah"
      : service.slug === "zakat-maal"
      ? "maal"
      : service.slug === "fidyah"
      ? "fidyah"
      : "penghasilan";

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Link
          href="/"
          className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            Layanan ZIS — Modul Anggota 2
          </span>
          <h2 className="font-heading font-bold text-base text-slate-900 leading-tight">
            {service.name}
          </h2>
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#0A4D2E] to-[#006837] text-white rounded-2xl p-4 space-y-2 shadow-sm">
        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white/15 px-2.5 py-0.5 rounded-full">
          <CheckCircle2 className="w-3 h-3" /> Dikelola Amanah PCNU Kab. Jombang
        </span>
        <h3 className="font-heading text-lg font-extrabold">{service.name}</h3>
        <p className="text-xs text-emerald-100 leading-relaxed">
          {service.description || service.short_description}
        </p>
        {service.nisab_info && (
          <div className="mt-2 pt-2 border-t border-white/15 text-[11px] text-emerald-100">
            Ketentuan: <strong className="text-white">{service.nisab_info}</strong>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
        <p className="text-xs font-bold text-slate-800">Tunaikan {service.name} Sekarang</p>
        <p className="text-xs text-slate-500">
          Rekomendasi nominal awal:{" "}
          <strong className="text-[#006837]">{formatRupiah(service.default_amount || 50000)}</strong>
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/kalkulator?type=${calcParam}`}
            className="flex items-center justify-center gap-1.5 border border-[#006837] text-[#006837] font-bold text-xs py-2.5 rounded-xl hover:bg-emerald-50 transition"
          >
            <Calculator className="w-4 h-4" />
            Hitung Dulu
          </Link>
          <button
            type="button"
            onClick={() => openCheckout("zakat-fitrah-jombang", service.default_amount || 50000)}
            className="flex items-center justify-center gap-1.5 bg-[#D97706] hover:bg-amber-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm transition cursor-pointer"
          >
            <HeartHandshake className="w-4 h-4" />
            Tunaikan
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="font-heading font-bold text-xs text-slate-700">Layanan ZIS Lainnya</p>
        <div className="grid grid-cols-2 gap-2">
          {data.zis_services.map((item) => (
            <Link
              key={item.slug}
              href={`/zis/${item.slug}`}
              className={`p-3 rounded-xl border text-xs transition ${
                item.slug === service.slug
                  ? "border-[#006837] bg-emerald-50 font-bold text-[#006837]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
