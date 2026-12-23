"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Images,
  IslamicDonation,
  Newspaper,
  Search,
  X,
} from "@/components/icons";
import {
  Badge,
  Card,
  CardContent,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import { usePublicData } from "@/context/PublicDataContext";
import { calcProgress, formatRupiah } from "@/lib/format";
import type { CampaignItem } from "@/types";

interface CampaignUpdateFeedItem {
  id: string;
  date: string;
  title: string;
  content: string;
  campaign: CampaignItem;
}

export default function KabarPage() {
  const { data, openCheckout } = usePublicData();
  const [activeTab, setActiveTab] = useState("berita");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(data.news.map((n) => n.category).filter(Boolean))
    );
    return ["Semua", ...unique];
  }, [data.news]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredNews = useMemo(() => {
    return data.news.filter((n) => {
      if (selectedCategory !== "Semua" && n.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      return `${n.title} ${n.summary} ${n.category}`
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [data.news, selectedCategory, normalizedQuery]);

  const disbursementFeed = useMemo<CampaignUpdateFeedItem[]>(() => {
    const items: CampaignUpdateFeedItem[] = [];
    for (const campaign of data.campaigns) {
      for (let i = 0; i < (campaign.updates || []).length; i++) {
        const u = campaign.updates[i];
        items.push({
          id: `${campaign.slug}-${i}-${u.date}`,
          date: u.date,
          title: u.title,
          content: u.content ?? "",
          campaign,
        });
      }
    }
    if (!normalizedQuery) return items;
    return items.filter((item) =>
      `${item.title} ${item.content} ${item.campaign.title} ${item.campaign.category}`
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [data.campaigns, normalizedQuery]);

  const featuredArticle =
    selectedCategory === "Semua" && !normalizedQuery && filteredNews.length > 0
      ? filteredNews[0]
      : null;
  const listArticles = featuredArticle ? filteredNews.slice(1) : filteredNews;

  return (
    <div className="flex-1 bg-surface pb-6">
      {/* Header + Search + Tabs ala Kitabisa */}
      <div className="bg-white border-b border-slate-200 px-4 pt-4 pb-3 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-heading font-bold text-lg text-slate-900 leading-tight">
              Kabar Terbaru
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Update penyaluran program &amp; berita resmi LAZISNU Jombang
            </p>
          </div>
          <Link
            href="/galeri"
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white text-nu-green border border-emerald-200 px-3 py-1.5 rounded-lg shrink-0 hover:bg-emerald-50 shadow-xs transition-colors"
          >
            <Images className="w-4 h-4" />
            <span>Galeri</span>
          </Link>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setSearchQuery("");
            }}
            placeholder="Cari kabar penyaluran atau berita..."
            aria-label="Cari kabar penyaluran atau berita"
            className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-9 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-nu-green focus:ring-2 focus:ring-nu-green/15 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian kabar"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {normalizedQuery && (
          <div className="flex items-start justify-between gap-2.5 rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2">
            <p className="min-w-0 flex-1 text-xs text-slate-600 wrap-anywhere">
              Hasil pencarian untuk{" "}
              <strong className="text-slate-900 wrap-anywhere">
                &ldquo;{searchQuery.trim()}&rdquo;
              </strong>
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md cursor-pointer transition shrink-0"
            >
              <X className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full">
            <TabsTrigger value="berita">
              <Newspaper filled={activeTab === "berita"} className="w-3.5 h-3.5" />
              <span>Berita &amp; Kabar</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100/80 text-nu-green tabular-nums">
                {filteredNews.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="penyaluran">
              <IslamicDonation
                filled={activeTab === "penyaluran"}
                className="w-3.5 h-3.5"
              />
              <span>Penyaluran</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-100/90 text-cta-amber-hover tabular-nums">
                {disbursementFeed.length}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: BERITA & KABAR ALA KITABISA */}
          <TabsContent value="berita" className="pt-2 space-y-3">
            {categories.length > 2 && (
              <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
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
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* FEED BODY */}
      {activeTab === "berita" ? (
        <div className="p-4 space-y-3.5">
          {filteredNews.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center space-y-2">
                <p className="font-heading font-semibold text-sm text-slate-800">
                  Kabar tidak ditemukan
                </p>
                <p className="text-xs text-slate-500">
                  Coba gunakan kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Featured Hero Kabar Card ala Kitabisa */}
              {featuredArticle && (
                <Link href={`/berita/${featuredArticle.slug}`} className="group block">
                  <Card className="overflow-hidden hover:border-nu-green/60 transition-colors">
                    <div className="relative aspect-[16/9] w-full bg-slate-100 overflow-hidden">
                      <img
                        src={featuredArticle.image}
                        alt={featuredArticle.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <span className="absolute top-3 left-3 bg-nu-green text-white text-[10.5px] font-semibold px-2.5 py-0.5 rounded-md shadow-xs">
                        {featuredArticle.category}
                      </span>
                    </div>
                    <CardContent className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <Image
                            src="/images/logo-lazisnu-jombang.webp"
                            alt="LAZISNU"
                            width={18}
                            height={18}
                            className="w-4 h-4 object-contain shrink-0"
                          />
                          <span className="font-semibold text-slate-700 truncate">
                            NU Care-LAZISNU Jombang
                          </span>
                          <BadgeCheck className="w-3.5 h-3.5 text-nu-green shrink-0" />
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <Calendar className="w-3 h-3" />
                          {featuredArticle.date}
                        </span>
                      </div>

                      <h2 className="font-editorial font-bold text-base text-slate-900 group-hover:text-nu-green leading-snug transition-colors wrap-anywhere">
                        {featuredArticle.title}
                      </h2>

                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {featuredArticle.summary}
                      </p>

                      <div className="pt-1 flex items-center justify-between text-xs font-semibold text-nu-green">
                        <span>Baca kabar selengkapnya</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )}

              {/* Compact Feed List Cards ala Kitabisa */}
              {listArticles.length > 0 && (
                <Card className="overflow-hidden">
                  <div className="divide-y divide-slate-100">
                    {listArticles.map((n) => (
                      <Link
                        key={n.slug}
                        href={`/berita/${n.slug}`}
                        className="group flex items-start gap-3 p-3.5 hover:bg-slate-50/80 transition-colors"
                      >
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <span className="font-semibold text-nu-green">
                              {n.category}
                            </span>
                            <span>•</span>
                            <span className="truncate">{n.date}</span>
                          </div>
                          <h3 className="font-heading font-bold text-[13.5px] text-slate-900 group-hover:text-nu-green leading-snug line-clamp-2 transition-colors">
                            {n.title}
                          </h3>
                          <p className="text-[11.5px] text-slate-500 line-clamp-2 leading-relaxed">
                            {n.summary}
                          </p>
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 pt-0.5">
                            <span className="truncate">NU Care-LAZISNU Jombang</span>
                            <BadgeCheck className="w-3.5 h-3.5 text-nu-green shrink-0" />
                          </div>
                        </div>
                        <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 mt-0.5">
                          <img
                            src={n.image}
                            alt={n.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>
                      </Link>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      ) : (
        /* TAB 2: TIMELINE PENYALURAN PROGRAM ALA KITABISA */
        <div className="p-4 space-y-3.5">
          {disbursementFeed.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center space-y-2">
                <p className="font-heading font-semibold text-sm text-slate-800">
                  Belum ada kabar penyaluran terbaru
                </p>
                <p className="text-xs text-slate-500">
                  Laporan penyaluran dari program aktif akan tampil otomatis di sini.
                </p>
              </CardContent>
            </Card>
          ) : (
            disbursementFeed.map((item) => {
              const pct = calcProgress(item.campaign.collected, item.campaign.target);
              return (
                <Card key={item.id} className="overflow-hidden">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
                          <Image
                            src="/images/logo-lazisnu-jombang.webp"
                            alt="LAZISNU"
                            width={24}
                            height={24}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                            <span className="truncate">NU Care-LAZISNU Jombang</span>
                            <BadgeCheck className="w-3.5 h-3.5 text-nu-green shrink-0" />
                          </p>
                          <p className="text-[11px] text-slate-500">{item.date}</p>
                        </div>
                      </div>
                      <Badge variant="emerald">Penyaluran</Badge>
                    </div>

                    <div className="space-y-1.5">
                      <h2 className="font-heading font-bold text-sm text-slate-900 leading-snug wrap-anywhere">
                        {item.title}
                      </h2>
                      {item.content && (
                        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line line-clamp-4">
                          {item.content}
                        </p>
                      )}
                    </div>

                    {/* Linked Mini Campaign Card ala Kitabisa */}
                    <Link
                      href={`/kampanye/${encodeURIComponent(item.campaign.slug)}`}
                      className="group flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-nu-green transition-colors"
                    >
                      <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-200 shrink-0">
                        {item.campaign.image ? (
                          <img
                            src={item.campaign.image}
                            alt={item.campaign.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full bg-nu-green-dark" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-nu-green truncate transition-colors">
                          {item.campaign.title}
                        </p>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="progress-fill h-full rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10.5px] text-slate-500 tabular-nums">
                          <span>
                            Terkumpul{" "}
                            <strong className="text-nu-green">
                              {formatRupiah(item.campaign.collected)}
                            </strong>
                          </span>
                          <span>{pct}%</span>
                        </div>
                      </div>
                    </Link>

                    <div className="flex items-center gap-2 pt-0.5">
                      <Link
                        href={`/kampanye/${encodeURIComponent(item.campaign.slug)}`}
                        className="flex-1 inline-flex items-center justify-center h-9 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        Lihat Program
                      </Link>
                      <button
                        type="button"
                        onClick={() => openCheckout(item.campaign)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-cta-amber hover:bg-cta-amber-hover text-white text-xs font-semibold cursor-pointer shadow-xs transition-colors"
                      >
                        <IslamicDonation className="w-3.5 h-3.5" />
                        <span>Bantu Lagi</span>
                      </button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
