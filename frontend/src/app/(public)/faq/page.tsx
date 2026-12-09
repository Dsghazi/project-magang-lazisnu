"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ExternalLink, HelpCircle } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { api } from "@/lib/api";
import type { FaqItem } from "@/types";

const DEFAULT_FAQ_CATEGORIES = [
  "Layanan Zakat, Infak, Sedekah & Fidyah (ZIS)",
  "Proses Donasi & Akun Donatur",
  "Bukti Setor Zakat (BSZ) & Legalitas",
  "Transparansi & Kantor Layanan",
];

export default function FaqPage() {
  const { data } = usePublicData();
  const [liveFaqs, setLiveFaqs] = useState<FaqItem[] | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");

  useEffect(() => {
    let cancelled = false;
    api
      .getPublicFaqs()
      .then((res) => {
        if (!cancelled && res.success && Array.isArray(res.data)) {
          setLiveFaqs(res.data);
        }
      })
      .catch(() => {
        // Fallback ke data.faqs (bootstrap atau LAZISNU_FALLBACK_DATA)
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const faqs = useMemo(() => {
    const source = liveFaqs ?? data.faqs ?? [];
    return source.filter((item) => item.is_active !== false);
  }, [liveFaqs, data.faqs]);

  const [openId, setOpenId] = useState<number | null>(null);

  const effectiveOpenId = openId ?? faqs[0]?.id ?? null;

  const categories = useMemo(() => {
    const present = new Set(
      faqs.map((f) => f.category?.trim() || "Umum").filter(Boolean)
    );
    const ordered = DEFAULT_FAQ_CATEGORIES.filter((cat) => present.has(cat));
    present.forEach((cat) => {
      if (!ordered.includes(cat)) ordered.push(cat);
    });
    return ["Semua", ...ordered];
  }, [faqs]);

  const groupedFaqs = useMemo(() => {
    const visible =
      selectedCategory === "Semua"
        ? faqs
        : faqs.filter(
            (f) => (f.category?.trim() || "Umum") === selectedCategory
          );

    const groups = new Map<string, FaqItem[]>();
    visible.forEach((item) => {
      const cat = item.category?.trim() || "Umum";
      const list = groups.get(cat) || [];
      list.push(item);
      groups.set(cat, list);
    });
    return Array.from(groups.entries());
  }, [faqs, selectedCategory]);

  return (
    <div className="flex-1 p-4 pb-24 space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
          Pusat Bantuan • NU Care-LAZISNU Jombang
        </span>
        <h2 className="font-heading font-extrabold text-base sm:text-lg text-slate-900 mt-0.5">
          Pertanyaan yang Sering Diajukan (FAQ)
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Panduan lengkap layanan ZIS, akun donatur, Bukti Setor Zakat (BSZ), dan transparansi.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`cat-pill cursor-pointer ${
              selectedCategory === cat ? "active" : ""
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grouped Accordion Cards */}
      {groupedFaqs.length === 0 ? (
        <div className="bg-white rounded-2xl p-6 text-center border border-slate-100 text-xs text-slate-500">
          Belum ada pertanyaan FAQ pada kategori ini.
        </div>
      ) : (
        <div className="space-y-5">
          {groupedFaqs.map(([categoryTitle, items]) => (
            <section key={categoryTitle} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#006837]">
                  {categoryTitle}
                </h3>
                <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                  {items.length} tanya-jawab
                </span>
              </div>

              <div className="space-y-2.5">
                {items.map((faq) => {
                  const isOpen = effectiveOpenId === faq.id;
                  const isExternalCta = Boolean(
                    faq.cta_url && /^https?:\/\//i.test(faq.cta_url)
                  );

                  return (
                    <div
                      key={faq.id}
                      className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-colors ${
                        isOpen ? "border-emerald-200" : "border-slate-100"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? -1 : faq.id)}
                        aria-expanded={isOpen}
                        className="w-full p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-emerald-50/30 transition-colors"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="w-6 h-6 rounded-lg bg-emerald-50 text-[#006837] flex items-center justify-center shrink-0 mt-0.5">
                            <HelpCircle className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-heading font-bold text-xs text-slate-900 leading-snug">
                            {faq.question}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${
                            isOpen ? "rotate-180 text-[#006837]" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-3.5 pb-3.5 pt-2.5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 space-y-3">
                          <p>{faq.answer}</p>

                          {faq.cta_label && faq.cta_url && (
                            <div>
                              {isExternalCta ? (
                                <a
                                  href={faq.cta_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#006837] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/70 px-3 py-1.5 rounded-xl transition"
                                >
                                  <span>{faq.cta_label}</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              ) : (
                                <Link
                                  href={faq.cta_url}
                                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#006837] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/70 px-3 py-1.5 rounded-xl transition"
                                >
                                  <span>{faq.cta_label}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
