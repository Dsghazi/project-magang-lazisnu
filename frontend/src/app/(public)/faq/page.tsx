"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export default function FaqPage() {
  const { data } = usePublicData();
  const faqs = data.faqs || [];
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

  return (
    <div className="flex-1 p-4 space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
          Modul Anggota 4 — Bantuan
        </span>
        <h2 className="font-heading font-bold text-base text-slate-900">
          Pertanyaan yang Sering Diajukan (FAQ)
        </h2>
        <p className="text-xs text-slate-500">
          Panduan seputar layanan zakat, donasi, dan Bukti Setor Zakat (BSZ).
        </p>
      </div>

      <div className="space-y-2.5">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div
              key={faq.id}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full p-3.5 text-left flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="font-heading font-bold text-xs text-slate-900 leading-snug">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    isOpen ? "rotate-180 text-[#006837]" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-3.5 pb-3.5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
