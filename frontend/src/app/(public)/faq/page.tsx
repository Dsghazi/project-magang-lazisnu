"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ExternalLink } from "@/components/icons";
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
    <div className="flex-1 bg-surface p-4 pb-24 space-y-4">
      <div className="pb-2 border-b border-slate-200">
        <h1 className="font-editorial font-bold text-xl text-slate-900">
          Bantuan &amp; Pertanyaan Umum
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Informasi layanan ZIS, akun donatur, Bukti Setor Zakat (BSZ), dan penyaluran.
        </p>
      </div>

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

      {groupedFaqs.length === 0 ? (
        <div className="bg-white rounded-xl p-6 text-center border border-slate-200 text-xs text-slate-500">
          Belum ada pertanyaan FAQ pada kategori ini.
        </div>
      ) : (
        <div className="space-y-5">
          {groupedFaqs.map(([categoryTitle, items]) => (
            <section key={categoryTitle} className="space-y-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="font-heading font-semibold text-sm text-nu-green min-w-0 wrap-anywhere">
                  {categoryTitle}
                </h2>
                <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                  {items.length} tanya-jawab
                </span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200 overflow-hidden">
                {items.map((faq) => {
                  const isOpen = effectiveOpenId === faq.id;
                  const isExternalCta = Boolean(
                    faq.cta_url && /^https?:\/\//i.test(faq.cta_url)
                  );

                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? -1 : faq.id)}
                        aria-expanded={isOpen}
                        className="w-full p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <span className="font-heading font-semibold text-xs sm:text-[13px] text-slate-900 leading-snug min-w-0 wrap-anywhere">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                            isOpen ? "rotate-180 text-nu-green" : ""
                          }`}
                          strokeWidth={1.9}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-3.5 pb-3.5 pt-1 text-xs sm:text-[13px] text-slate-600 leading-relaxed space-y-3 bg-slate-50/50 wrap-anywhere">
                          <p className="whitespace-pre-line">{faq.answer}</p>

                          {faq.cta_label && faq.cta_url && (
                            <div>
                              {isExternalCta ? (
                                <a
                                  href={faq.cta_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-nu-green bg-white hover:bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg transition-colors"
                                >
                                  <span>{faq.cta_label}</span>
                                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.9} />
                                </a>
                              ) : (
                                <Link
                                  href={faq.cta_url}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-nu-green bg-white hover:bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg transition-colors"
                                >
                                  <span>{faq.cta_label}</span>
                                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.9} />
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
