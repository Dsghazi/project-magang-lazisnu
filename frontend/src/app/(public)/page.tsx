"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  CheckCircle2,
  ExternalLink,
  Heart,
  HeartHandshake,
  HelpCircle,
  Newspaper,
  Search,
  X,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import {
  DailyUtilityRetentionCard,
  PwaInstallBanner,
} from "@/components/public/PwaInstallProvider";
import { ZisBagIcon, type ZisBagVariant } from "@/components/public/ZisBagIcon";
import { Pagination } from "@/components/ui";
import { calcProgress, formatRupiah, normalizeThemeClasses } from "@/lib/format";
import type { BannerItem } from "@/types";

const HOME_CAMPAIGNS_PER_PAGE = 4;

const HOME_ZIS_MENU: {
  slug: ZisBagVariant;
  label: string;
  subtitle: string;
  keywords: string;
  href: string;
}[] = [
  {
    slug: "zakat-fitrah",
    label: "Zakat Fitrah",
    subtitle: "Tunaikan kewajiban zakat fitrah Ramadhan per jiwa",
    keywords: "zakat fitrah beras ramadhan jiwa makanan pokok",
    href: "/form-sedekah?jenis=zakat%20fitrah",
  },
  {
    slug: "zakat-maal",
    label: "Zakat Maal",
    subtitle: "Zakat harta, penghasilan, emas & perdagangan 2,5%",
    keywords: "zakat maal mal harta penghasilan profesi emas tabungan perdagangan 2.5% nisab",
    href: "/form-sedekah?jenis=zakat%20maal",
  },
  {
    slug: "sedekah",
    label: "Sedekah",
    subtitle: "Berbagi infak & sedekah kebaikan kapan saja",
    keywords: "sedekah infak infaq shodaqoh shadaqah amal jariyah donasi umum",
    href: "/form-sedekah?jenis=sedekah",
  },
  {
    slug: "fidyah",
    label: "Fidyah",
    subtitle: "Tunaikan fidyah pengganti puasa untuk kaum dhuafa",
    keywords: "fidyah puasa pengganti makan dhuafa fakir miskin",
    href: "/form-sedekah?jenis=fidyah",
  },
];

const HOME_FEATURE_MENU = [
  {
    label: "Kalkulator",
    href: "/kalkulator",
    icon: Calculator,
    bgClass: "bg-emerald-50 text-nu-green border border-emerald-200/80",
  },
  {
    label: "Cek NPWZ",
    href: "/npwz",
    icon: BadgeCheck,
    bgClass: "bg-nu-green text-white",
  },
  {
    label: "Program",
    href: "/kampanye",
    icon: HeartHandshake,
    bgClass: "bg-amber-50 text-cta-amber-hover border border-amber-200/80",
  },
  {
    label: "Kabar",
    href: "/kabar",
    icon: Newspaper,
    bgClass: "bg-sky-50 text-sky-700 border border-sky-200/80",
  },
];

const QUICK_SEARCH_SUGGESTIONS = [
  "Zakat Fitrah",
  "Zakat Maal",
  "Sedekah",
  "Fidyah",
  "NPWZ",
  "Kalkulator",
];

function resolveBannerHref(banner: BannerItem): string {
  const direct = banner.cta_link?.trim();
  if (direct) return direct;
  if (banner.action_type === "kalkulator") return "/kalkulator";
  if (banner.campaign_slug) {
    return `/kampanye/${encodeURIComponent(banner.campaign_slug)}`;
  }
  return "/kampanye";
}

function isExternalUrl(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export default function HomePage() {
  const {
    data,
    selectedCategory,
    setSelectedCategory,
    homeSearchQuery,
    setHomeSearchQuery,
    aamiinLiked,
    toggleAamiin,
  } = usePublicData();

  const [carouselIdx, setCarouselIdx] = useState(0);
  const [campaignPageState, setCampaignPageState] = useState({
    category: "Semua",
    page: 1,
  });
  const programSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (data.banners.length <= 1) return;
    const timer = setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % data.banners.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [data.banners.length]);

  const trimmedQuery = homeSearchQuery.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const searchResults = useMemo(() => {
    if (!normalizedQuery) {
      return {
        zis: [],
        showCalculator: false,
        showNpwz: false,
        campaigns: [],
        news: [],
        faqs: [],
        total: 0,
      };
    }

    const terms = normalizedQuery.split(/\s+/).filter(Boolean);
    const matchesText = (haystack: string) => {
      const lower = haystack.toLowerCase();
      return terms.every((term) => lower.includes(term));
    };

    const zis = HOME_ZIS_MENU.filter((item) =>
      matchesText(`${item.label} ${item.subtitle} ${item.keywords}`)
    );

    const showCalculator = matchesText(
      "kalkulator zakat hitung nisab haul penghasilan emas maal fitrah fidyah"
    );

    const showNpwz = matchesText(
      "npwz mpwz nomor pokok wajib zakat kartu muzakki pajak spt bsz"
    );

    const campaigns = data.campaigns.filter((c) =>
      matchesText(
        `${c.title} ${c.category} ${c.location} ${c.badge || ""} ${c.story || ""}`
      )
    );

    const news = (data.news || []).filter((n) =>
      matchesText(`${n.title} ${n.category} ${n.summary}`)
    );

    const faqs = (data.faqs || [])
      .filter((f) => f.is_active !== false)
      .filter((f) =>
        matchesText(`${f.question} ${f.answer} ${f.category || ""}`)
      )
      .slice(0, 4);

    const total =
      zis.length +
      (showCalculator ? 1 : 0) +
      (showNpwz ? 1 : 0) +
      campaigns.length +
      news.length +
      faqs.length;

    return { zis, showCalculator, showNpwz, campaigns, news, faqs, total };
  }, [normalizedQuery, data.campaigns, data.news, data.faqs]);

  const urgentCampaigns = data.campaigns.filter((c) => c.urgent);

  const filteredCampaigns = data.campaigns.filter(
    (c) => selectedCategory === "Semua" || c.category === selectedCategory
  );

  const totalCampaignPages = Math.max(
    1,
    Math.ceil(filteredCampaigns.length / HOME_CAMPAIGNS_PER_PAGE)
  );
  const rawCampaignPage =
    campaignPageState.category === selectedCategory ? campaignPageState.page : 1;
  const currentCampaignPage = Math.min(rawCampaignPage, totalCampaignPages);
  const paginatedCampaigns = filteredCampaigns.slice(
    (currentCampaignPage - 1) * HOME_CAMPAIGNS_PER_PAGE,
    currentCampaignPage * HOME_CAMPAIGNS_PER_PAGE
  );

  const handleCampaignPageChange = (page: number) => {
    setCampaignPageState({ category: selectedCategory, page });
    programSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex-1 bg-white">
      {isSearching ? (
        <section className="px-4 py-4 space-y-4 bg-white min-h-[60vh]">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="min-w-0">
              <p className="text-xs text-slate-600">
                Hasil pencarian untuk{" "}
                <strong className="text-slate-900">&ldquo;{trimmedQuery}&rdquo;</strong>
              </p>
              <p className="text-xs font-semibold text-nu-green mt-0.5">
                {searchResults.total} hasil ditemukan
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHomeSearchQuery("")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg cursor-pointer transition shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {searchResults.total === 0 ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
                <Search className="w-5 h-5" strokeWidth={2.2} />
              </div>
              <div>
                <p className="font-heading font-bold text-sm text-slate-900">
                  Program atau layanan tidak ditemukan
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Coba kata kunci lain atau pilih saran di bawah ini:
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setHomeSearchQuery(term)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-50 text-nu-green hover:bg-emerald-100 border border-emerald-200 cursor-pointer transition"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {(searchResults.zis.length > 0 ||
                searchResults.showCalculator ||
                searchResults.showNpwz) && (
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-sm text-slate-900">
                    Layanan ZIS
                  </h3>
                  <div className="divide-y divide-slate-100">
                    {searchResults.zis.map((item) => (
                      <Link
                        key={item.slug}
                        href={item.href}
                        className="flex items-center gap-3 py-3 hover:bg-slate-50 transition"
                      >
                        <ZisBagIcon variant={item.slug} className="w-10 h-10 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-slate-900">
                            {item.label}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-nu-green shrink-0" strokeWidth={2.2} />
                      </Link>
                    ))}
                    {searchResults.showNpwz && (
                      <Link
                        href="/npwz"
                        className="flex items-center gap-3 py-3 hover:bg-slate-50 transition"
                      >
                        <div className="w-10 h-10 rounded-xl bg-nu-green text-white flex items-center justify-center shrink-0">
                          <BadgeCheck className="w-5 h-5" strokeWidth={2.2} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-slate-900">
                            Kartu &amp; Layanan NPWZ
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Nomor Pokok Wajib Zakat &amp; Bukti Setor Zakat
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-nu-green shrink-0" strokeWidth={2.2} />
                      </Link>
                    )}
                    {searchResults.showCalculator && (
                      <Link
                        href="/kalkulator"
                        className="flex items-center gap-3 py-3 hover:bg-slate-50 transition"
                      >
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-nu-green flex items-center justify-center shrink-0">
                          <Calculator className="w-5 h-5" strokeWidth={2.2} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-slate-900">
                            Kalkulator Zakat
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Hitung zakat penghasilan &amp; maal sesuai nisab
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-nu-green shrink-0" strokeWidth={2.2} />
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {searchResults.campaigns.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-sm text-slate-900">
                    Program Kebaikan ({searchResults.campaigns.length})
                  </h3>
                  <div className="divide-y divide-slate-100">
                    {searchResults.campaigns.map((c) => {
                      const pct = calcProgress(c.collected, c.target);
                      return (
                        <Link
                          key={c.slug}
                          href={`/kampanye/${encodeURIComponent(c.slug)}`}
                          className="flex gap-3 py-3 group"
                        >
                          <div className="w-[120px] h-[86px] rounded-lg overflow-hidden bg-slate-100 shrink-0">
                            <img
                              src={c.image}
                              alt={c.title}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </div>
                          <div className="flex-1 flex flex-col justify-between min-w-0">
                            <div>
                              <p className="text-[11px] text-slate-500 inline-flex items-center gap-1 max-w-full">
                                <span className="truncate">NU Care-LAZISNU Jombang</span>
                                <CheckCircle2 className="w-3 h-3 text-nu-green shrink-0" strokeWidth={2.4} />
                              </p>
                              <h4 className="font-heading font-semibold text-sm text-slate-900 group-hover:text-nu-green line-clamp-2 leading-snug mt-0.5 transition">
                                {c.title}
                              </h4>
                            </div>
                            <div className="space-y-1.5">
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className="progress-fill h-full rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <div className="flex items-end justify-between gap-2">
                                <div>
                                  <p className="text-[11px] text-slate-500">Terkumpul</p>
                                  <p className="text-[13px] font-bold text-slate-900">
                                    {formatRupiah(c.collected)}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[11px] text-slate-500">Sisa hari</p>
                                  <p className="text-[13px] font-semibold text-slate-700">
                                    {c.days_left > 0 ? c.days_left : "Selesai"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {searchResults.news.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-sm text-slate-900">
                    Kabar Terbaru ({searchResults.news.length})
                  </h3>
                  <div className="divide-y divide-slate-100">
                    {searchResults.news.map((n) => (
                      <Link
                        key={n.slug}
                        href={`/berita/${n.slug}`}
                        className="flex items-center gap-3 py-3 hover:bg-slate-50 transition"
                      >
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-nu-green flex items-center justify-center shrink-0">
                          <Newspaper className="w-4 h-4" strokeWidth={2.2} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-slate-900 line-clamp-1">
                            {n.title}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {n.category} - {n.date}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.faqs.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-sm text-slate-900">
                    Bantuan
                  </h3>
                  <div className="divide-y divide-slate-100">
                    {searchResults.faqs.map((faq) => (
                      <Link
                        key={faq.id}
                        href="/faq"
                        className="flex items-start gap-2.5 py-3 hover:bg-slate-50 transition"
                      >
                        <HelpCircle className="w-4 h-4 text-nu-green shrink-0 mt-0.5" strokeWidth={2.2} />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm text-slate-900 leading-snug">
                            {faq.question}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                            {faq.answer}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        <>
          <PwaInstallBanner />

          <section className="px-4 pt-3.5 pb-3 bg-white">
            <div className="relative overflow-hidden rounded-xl bg-nu-green-dark">
              <div
                className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateX(-${carouselIdx * 100}%)` }}
              >
                {data.banners.map((b) => {
                  const href = resolveBannerHref(b);
                  const external = isExternalUrl(href);
                  const showText = b.show_text !== false;
                  const cleanGradient = normalizeThemeClasses(
                    b.bg_gradient || "from-nu-green-dark to-nu-green"
                  );

                  const slideBody =
                    !showText && b.image_url ? (
                      <img
                        src={b.image_url}
                        alt={b.title || ""}
                        className="h-[164px] w-full object-cover block"
                      />
                    ) : (
                      <div
                        className={`relative isolate w-full h-[164px] overflow-hidden bg-gradient-to-br ${cleanGradient} text-white p-4 flex flex-col justify-between`}
                      >
                        {b.image_url && (
                          <>
                            <img
                              src={b.image_url}
                              alt=""
                              aria-hidden="true"
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-slate-950/55" />
                          </>
                        )}
                        <div className="relative z-10 space-y-1">
                          {b.tag && (
                            <span className="inline-block text-[11px] font-semibold bg-white/20 px-2.5 py-0.5 rounded-full">
                              {b.tag}
                            </span>
                          )}
                          <h2 className="font-heading font-bold text-base sm:text-lg leading-snug line-clamp-2">
                            {b.title}
                          </h2>
                          {b.subtitle && (
                            <p className="text-xs text-emerald-50/95 line-clamp-1">
                              {b.subtitle}
                            </p>
                          )}
                        </div>
                        <div className="relative z-10">
                          <span className="inline-flex items-center gap-1.5 bg-cta-amber text-white text-xs font-semibold px-3.5 py-1.5 rounded-full">
                            <span>{b.cta_text || "Selengkapnya"}</span>
                            {external ? (
                              <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.2} />
                            ) : (
                              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.3} />
                            )}
                          </span>
                        </div>
                      </div>
                    );

                  return external ? (
                    <a
                      key={b.id}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={b.title || "Banner NU Care-LAZISNU"}
                      className="w-full shrink-0 block"
                    >
                      {slideBody}
                    </a>
                  ) : (
                    <Link
                      key={b.id}
                      href={href}
                      aria-label={b.title || "Banner NU Care-LAZISNU"}
                      className="w-full shrink-0 block"
                    >
                      {slideBody}
                    </Link>
                  );
                })}
              </div>
            </div>

            {data.banners.length > 1 && (
              <div className="mt-2.5 flex justify-center gap-1.5">
                {data.banners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setCarouselIdx(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === carouselIdx
                        ? "w-4 bg-nu-green"
                        : "w-1.5 bg-slate-300 hover:bg-slate-400"
                    }`}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="px-4 py-3 bg-white">
            <div className="grid grid-cols-4 gap-y-4 gap-x-2 text-center">
              {HOME_ZIS_MENU.map((item) => (
                <Link
                  key={item.slug}
                  href={item.href}
                  className="group flex flex-col items-center"
                >
                  <ZisBagIcon variant={item.slug} className="w-11 h-11 mx-auto" />
                  <span className="text-xs font-medium text-slate-700 group-hover:text-nu-green mt-1.5 block leading-tight transition-colors">
                    {item.label}
                  </span>
                </Link>
              ))}

              {HOME_FEATURE_MENU.map((feat) => {
                const Icon = feat.icon;
                return (
                  <Link
                    key={feat.href}
                    href={feat.href}
                    className="group flex flex-col items-center"
                  >
                    <div
                      className={`w-11 h-11 mx-auto rounded-2xl flex items-center justify-center ${feat.bgClass}`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2.2} />
                    </div>
                    <span className="text-xs font-medium text-slate-700 group-hover:text-nu-green mt-1.5 block leading-tight transition-colors">
                      {feat.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <div className="ktb-divider" />

          <section className="py-4 bg-white">
            <div className="px-4 flex items-center justify-between mb-3 gap-2">
              <h2 className="font-heading font-bold text-base text-slate-900">
                Mendesak Dibantu
              </h2>
              <Link
                href="/kampanye"
                className="text-xs font-semibold text-nu-green hover:underline shrink-0"
              >
                Lihat semua
              </Link>
            </div>

            <div className="flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
              {urgentCampaigns.map((c) => {
                const pct = calcProgress(c.collected, c.target);
                const showOverlay = c.show_overlay_text !== false;
                return (
                  <Link
                    key={c.slug}
                    href={`/kampanye/${encodeURIComponent(c.slug)}`}
                    className="w-[212px] shrink-0 snap-start rounded-xl border border-slate-200 overflow-hidden bg-white block group"
                  >
                    <div className="relative h-28 bg-slate-100 overflow-hidden">
                      <img
                        src={c.image}
                        alt={c.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      {showOverlay && (
                        <span className="absolute bottom-2 left-2 bg-slate-900/75 text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                          Sisa {c.days_left} hari
                        </span>
                      )}
                    </div>
                    <div className="p-3 space-y-2">
                      <div>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <span className="truncate">NU Care-LAZISNU Jombang</span>
                          <CheckCircle2 className="w-3 h-3 text-nu-green shrink-0" strokeWidth={2.4} />
                        </p>
                        <h3 className="font-heading font-semibold text-[13px] text-slate-900 group-hover:text-nu-green line-clamp-2 leading-snug min-h-[36px] mt-0.5 transition">
                          {c.title}
                        </h3>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="progress-fill h-full rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500">Terkumpul</p>
                        <p className="font-heading font-bold text-[13px] text-slate-900">
                          {formatRupiah(c.collected)}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <div className="ktb-divider" />

          <DailyUtilityRetentionCard />

          <div className="ktb-divider" />

          <section
            id="program-kebaikan"
            ref={programSectionRef}
            className="py-4 bg-white scroll-mt-14"
          >
            <div className="px-4 mb-3 flex items-center justify-between gap-2">
              <h2 className="font-heading font-bold text-base text-slate-900">
                Program Kebaikan
              </h2>
              <Link
                href="/kampanye"
                className="text-xs font-semibold text-nu-green hover:underline shrink-0"
              >
                Lihat semua
              </Link>
            </div>

            <div className="flex gap-2 overflow-x-auto px-4 pb-3 no-scrollbar">
              {data.categories.map((cat) => (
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

            <div className="px-4">
              {filteredCampaigns.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-xl border border-slate-200/80">
                  <p className="text-sm font-semibold text-slate-700">
                    Program tidak ditemukan
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Coba pilih kategori lainnya
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-slate-100">
                    {paginatedCampaigns.map((c) => {
                      const pct = calcProgress(c.collected, c.target);
                      return (
                        <Link
                          key={c.slug}
                          href={`/kampanye/${encodeURIComponent(c.slug)}`}
                          className="group flex gap-3 py-3.5 first:pt-1"
                        >
                          <div className="w-[120px] h-[86px] rounded-lg overflow-hidden bg-slate-100 shrink-0">
                            <img
                              src={c.image}
                              alt={c.title}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </div>
                          <div className="flex-1 flex flex-col justify-between min-w-0">
                            <div>
                              <p className="text-[11px] text-slate-500 flex items-center gap-1 max-w-full">
                                <span className="truncate">NU Care-LAZISNU Jombang</span>
                                <CheckCircle2 className="w-3 h-3 text-nu-green shrink-0" strokeWidth={2.4} />
                              </p>
                              <h3 className="font-heading font-semibold text-sm text-slate-900 group-hover:text-nu-green line-clamp-2 leading-snug mt-0.5 transition">
                                {c.title}
                              </h3>
                            </div>
                            <div className="space-y-1.5">
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className="progress-fill h-full rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <div className="flex items-end justify-between gap-2">
                                <div>
                                  <p className="text-[11px] text-slate-500">Terkumpul</p>
                                  <p className="text-[13px] font-bold text-slate-900">
                                    {formatRupiah(c.collected)}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[11px] text-slate-500">Sisa hari</p>
                                  <p className="text-[13px] font-semibold text-slate-700">
                                    {c.days_left > 0 ? c.days_left : "Selesai"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  <Pagination
                    currentPage={currentCampaignPage}
                    totalPages={totalCampaignPages}
                    totalItems={filteredCampaigns.length}
                    itemsPerPage={HOME_CAMPAIGNS_PER_PAGE}
                    itemLabel="program"
                    compact
                    onPageChange={handleCampaignPageChange}
                  />
                </>
              )}
            </div>
          </section>

          {data.prayers.length > 0 && (
            <>
              <div className="ktb-divider" />

              <section className="py-4 bg-white">
                <div className="px-4 mb-3">
                  <h2 className="font-heading font-bold text-base text-slate-900">
                    Doa-doa Donatur
                  </h2>
                </div>

                <div className="flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                  {data.prayers.map((p) => {
                    const liked = Boolean(aamiinLiked[p.id]);
                    const count = p.aamiin_count + (liked ? 1 : 0);
                    return (
                      <div
                        key={p.id}
                        className="w-[252px] shrink-0 snap-start rounded-xl border border-slate-200 p-3.5 flex flex-col justify-between bg-white"
                      >
                        <div>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-emerald-50 text-nu-green font-bold text-xs flex items-center justify-center shrink-0">
                              {p.name.trim().charAt(0).toUpperCase() || "H"}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-xs text-slate-900 truncate">
                                {p.name}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {p.time} - {p.campaign_title}
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed line-clamp-3 my-2.5">
                            &ldquo;{p.message}&rdquo;
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => void toggleAamiin(p.id)}
                          className={`inline-flex items-center gap-1.5 text-xs pt-2 border-t border-slate-100 cursor-pointer transition ${
                            liked
                              ? "text-nu-green font-semibold"
                              : "text-slate-600 hover:text-nu-green font-medium"
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`}
                            strokeWidth={2.2}
                          />
                          <span>Aamiin ({count})</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {data.statistics.length > 0 && (
            <>
              <div className="ktb-divider" />

              <section className="px-4 py-4 bg-white space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading font-bold text-base text-slate-900">
                    Ringkasan Penyaluran
                  </h2>
                  <span className="text-[11px] text-slate-500">
                    {data.settings.legal_badge || "Terverifikasi Baznas & Kemenag"}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 grid grid-cols-3 gap-2 text-center divide-x divide-slate-200">
                  {data.statistics.slice(0, 3).map((stat) => (
                    <div key={stat.id} className="px-1">
                      <p className="font-heading font-bold text-base text-nu-green">
                        {stat.value}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
