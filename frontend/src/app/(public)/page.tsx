"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  HelpCircle,
  MapPin,
  Newspaper,
  Search,
  X,
} from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { ZisBagIcon, type ZisBagVariant } from "@/components/public/ZisBagIcon";
import { Pagination } from "@/components/ui";
import { calcProgress, formatRupiah, normalizeThemeClasses } from "@/lib/format";
import { buildLocationMapsUrl } from "@/lib/maps";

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
    label: "ZAKAT FITRAH",
    subtitle: "Tunaikan kewajiban zakat fitrah Ramadhan per jiwa",
    keywords: "zakat fitrah beras ramadhan jiwa makanan pokok",
    href: "/form-sedekah?jenis=zakat%20fitrah",
  },
  {
    slug: "zakat-maal",
    label: "ZAKAT MAAL",
    subtitle: "Zakat harta, penghasilan, emas & perdagangan 2,5%",
    keywords: "zakat maal mal harta penghasilan profesi emas tabungan perdagangan 2.5% nisab",
    href: "/form-sedekah?jenis=zakat%20maal",
  },
  {
    slug: "sedekah",
    label: "SEDEKAH",
    subtitle: "Berbagi infak & sedekah kebaikan kapan saja",
    keywords: "sedekah infak infaq shodaqoh shadaqah amal jariyah donasi umum",
    href: "/form-sedekah?jenis=sedekah",
  },
  {
    slug: "fidyah",
    label: "FIDYAH",
    subtitle: "Tunaikan fidyah pengganti puasa untuk kaum dhuafa",
    keywords: "fidyah puasa pengganti makan dhuafa fakir miskin",
    href: "/form-sedekah?jenis=fidyah",
  },
];

const QUICK_SEARCH_SUGGESTIONS = [
  "Zakat Fitrah",
  "Zakat Maal",
  "Sedekah",
  "Fidyah",
  "Kalkulator",
  "UMKM",
];

export default function HomePage() {
  const router = useRouter();
  const {
    data,
    selectedCategory,
    setSelectedCategory,
    openCampaignDetail,
  } = usePublicData();

  const [carouselIdx, setCarouselIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [campaignPageState, setCampaignPageState] = useState({
    category: "Semua",
    page: 1,
  });
  const programSectionRef = useRef<HTMLElement>(null);

  // Auto-slide banner tiap 5 detik (sama seperti prototipe tim)
  useEffect(() => {
    if (data.banners.length <= 1) return;
    const timer = setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % data.banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [data.banners.length]);

  const trimmedQuery = searchQuery.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const searchResults = useMemo(() => {
    if (!normalizedQuery) {
      return {
        zis: [],
        showCalculator: false,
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
      campaigns.length +
      news.length +
      faqs.length;

    return { zis, showCalculator, campaigns, news, faqs, total };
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

  const handleBannerAction = (actionType: string, campaignSlug?: string | null) => {
    if (actionType === "kalkulator") {
      router.push("/kalkulator");
    } else if (campaignSlug) {
      openCampaignDetail(campaignSlug);
    }
  };

  return (
    <div className="flex-1">
      {/* Pencarian Beranda Awal */}
      <section className="living-emerald-surface px-3 sm:px-4 pt-0.5 pb-3">
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="relative"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setSearchQuery("");
            }}
            placeholder="Cari program zakat, infak, sedekah, atau fidyah..."
            aria-label="Cari program zakat, infak, sedekah, atau fidyah"
            className="w-full bg-white/95 backdrop-blur-sm text-slate-800 placeholder-slate-400 text-xs rounded-full pl-9 pr-9 py-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-400/90 shadow-inner transition-all duration-300"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
              aria-label="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </section>

      {isSearching ? (
        /* Panel Hasil Pencarian Langsung */
        <section className="px-4 py-4 space-y-4 bg-slate-50 min-h-[60vh]">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] text-slate-500">
                Hasil pencarian untuk{" "}
                <strong className="text-slate-900">&ldquo;{trimmedQuery}&rdquo;</strong>
              </p>
              <p className="text-[11px] font-semibold text-nu-green">
                {searchResults.total} hasil ditemukan
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-emerald-300 hover:text-nu-green px-3 py-1.5 rounded-xl cursor-pointer transition shrink-0"
            >
              Reset
            </button>
          </div>

          {searchResults.total === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center border border-dashed border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <p className="font-heading font-bold text-sm text-slate-800">
                  Program atau layanan tidak ditemukan
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Coba kata kunci lain seperti zakat, sedekah, fidyah, atau pilih saran di bawah:
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSearchQuery(term)}
                    className="px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-nu-green hover:bg-emerald-100 border border-emerald-200/70 cursor-pointer transition"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Hasil Layanan ZIS & Kalkulator */}
              {(searchResults.zis.length > 0 || searchResults.showCalculator) && (
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-nu-green">
                    Layanan ZIS &amp; Fitur
                  </h3>
                  <div className="space-y-2">
                    {searchResults.zis.map((item) => (
                      <Link
                        key={item.slug}
                        href={item.href}
                        className="zis-card flex items-center gap-3 p-3 rounded-2xl"
                      >
                        <div className="zis-icon-wrap shrink-0 relative z-10">
                          <ZisBagIcon variant={item.slug} className="w-10 h-10 relative z-10" />
                        </div>
                        <div className="flex-1 min-w-0 relative z-10">
                          <p className="font-heading font-extrabold text-xs text-nu-green">
                            {item.label}
                          </p>
                          <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-nu-green shrink-0 relative z-10" />
                      </Link>
                    ))}
                    {searchResults.showCalculator && (
                      <Link
                        href="/kalkulator"
                        className="bg-white flex items-center gap-3 p-3 rounded-2xl border border-emerald-100 hover:border-emerald-300 shadow-sm transition"
                      >
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-nu-green flex items-center justify-center shrink-0">
                          <Calculator className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-heading font-extrabold text-xs text-slate-900">
                            Kalkulator Zakat Maal &amp; Penghasilan
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Hitung kewajiban zakat 2,5% otomatis sesuai nisab emas
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-nu-green shrink-0" />
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {/* Hasil Program / Kampanye Donasi */}
              {searchResults.campaigns.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-nu-green">
                    Program &amp; Kampanye Donasi ({searchResults.campaigns.length})
                  </h3>
                  <div className="space-y-2.5">
                    {searchResults.campaigns.map((c) => {
                      const pct = calcProgress(c.collected, c.target);
                      return (
                        <div
                          key={c.slug}
                          onClick={() => openCampaignDetail(c)}
                          className="campaign-card group flex gap-3 bg-white p-2.5 rounded-2xl border border-slate-100 shadow-sm cursor-pointer"
                        >
                          <div className="w-24 h-22 rounded-xl overflow-hidden bg-slate-200 shrink-0 relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={c.image}
                              alt={c.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                            <span className="absolute bottom-1 left-1 bg-black/65 text-white text-[9px] px-1.5 py-0.5 rounded">
                              {c.category}
                            </span>
                          </div>
                          <div className="flex-1 flex flex-col justify-between min-w-0">
                            <div>
                              <a
                                href={buildLocationMapsUrl(c.location)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 max-w-full text-[10px] text-slate-500 hover:text-nu-green hover:underline"
                              >
                                <MapPin className="w-3 h-3 text-nu-green shrink-0" />
                                <span className="truncate">{c.location}</span>
                              </a>
                              <h4 className="font-heading font-bold text-xs text-slate-900 line-clamp-2 leading-snug mt-0.5">
                                {c.title}
                              </h4>
                            </div>
                            <div>
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className="progress-fill bg-nu-green h-full rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <div className="flex items-center justify-between mt-1 text-[11px]">
                                <strong className="text-nu-green">
                                  {formatRupiah(c.collected)}
                                </strong>
                                <span className="text-slate-400 text-[10px]">
                                  {c.days_left} hari lagi
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Hasil Kabar & Berita */}
              {searchResults.news.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-nu-green">
                    Kabar &amp; Berita ({searchResults.news.length})
                  </h3>
                  <div className="space-y-2">
                    {searchResults.news.map((n) => (
                      <Link
                        key={n.slug}
                        href={`/berita/${n.slug}`}
                        className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-100 hover:border-emerald-200 shadow-sm transition"
                      >
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-nu-green flex items-center justify-center shrink-0">
                          <Newspaper className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-heading font-bold text-xs text-slate-900 line-clamp-1">
                            {n.title}
                          </p>
                          <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                            {n.category} • {n.date}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Hasil FAQ / Bantuan */}
              {searchResults.faqs.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-nu-green">
                    Pertanyaan Umum (FAQ)
                  </h3>
                  <div className="space-y-2">
                    {searchResults.faqs.map((faq) => (
                      <Link
                        key={faq.id}
                        href="/faq"
                        className="flex items-start gap-2.5 bg-white p-3 rounded-2xl border border-slate-100 hover:border-emerald-200 shadow-sm transition"
                      >
                        <HelpCircle className="w-4 h-4 text-nu-green shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="font-heading font-bold text-xs text-slate-900 leading-snug">
                            {faq.question}
                          </p>
                          <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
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
          {/* Hero Carousel Banner */}
          <section className="bg-gradient-to-b from-nu-green to-slate-50 pt-1 pb-3 px-4">
        <div className="relative overflow-hidden rounded-2xl shadow-lg bg-emerald-900 ring-1 ring-white/15">
          <div
            className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${carouselIdx * 100}%)` }}
          >
            {data.banners.map((b) => (
              <div
                key={b.id}
                className={`relative isolate w-full shrink-0 overflow-hidden bg-gradient-to-r ${normalizeThemeClasses(b.bg_gradient)} text-white p-4 flex flex-col justify-between min-h-[156px]`}
              >
                {b.image_url && (
                  <img
                    src={b.image_url}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/35 to-black/20" />
                <div className="relative z-10">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-xs px-2.5 py-0.5 rounded-full mb-1.5">
                    {b.tag}
                  </span>
                  <h2 className="font-heading font-extrabold text-base leading-snug">
                    {b.title}
                  </h2>
                  <p className="text-xs text-emerald-100 mt-1 line-clamp-2">
                    {b.subtitle}
                  </p>
                </div>
                <div className="relative z-10 mt-3">
                  <button
                    type="button"
                    onClick={() => handleBannerAction(b.action_type, b.campaign_slug)}
                    className="cta-glow-btn bg-cta-amber hover:bg-amber-600 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-md cursor-pointer"
                  >
                    {b.cta_text} →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Carousel Dots */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
            {data.banners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setCarouselIdx(idx)}
                className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                  idx === carouselIdx ? "w-5 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Layanan ZIS (4 Kategori Utama sesuai lazisnujombang.org) */}
      <section className="px-4 py-5 bg-gradient-to-b from-white to-emerald-50/30 border-b border-slate-100">
        <div className="text-center mb-4">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-nu-green bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-cta-amber" />
            ZAKAT, INFAQ, SEDEKAH (ZIS)
          </span>
          <h2 className="font-heading font-extrabold text-sm sm:text-base text-slate-900 mt-1.5 leading-snug">
            Yuk Zakat, Infaq, Sedekah, dan Donasi di LAZISNU Jombang!
          </h2>
        </div>

        <div className="grid grid-cols-2 min-[360px]:grid-cols-4 gap-2.5 text-center">
          {HOME_ZIS_MENU.map((item) => (
            <Link
              key={item.slug}
              href={item.href}
              className="quick-menu-btn zis-card group flex flex-col items-center justify-between px-1.5 py-3 rounded-2xl"
            >
              <div className="zis-icon-wrap relative z-10">
                <ZisBagIcon variant={item.slug} className="w-11 h-11 relative z-10" />
              </div>
              <span className="font-heading text-[10.5px] min-[400px]:text-[11px] font-extrabold tracking-tight text-nu-green group-hover:text-nu-green-dark leading-tight block mt-2.5 relative z-10 transition-colors">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Program Mendesak (Horizontal Scroll ala Kitabisa) */}
      <section className="py-4 bg-white mt-2 border-y border-slate-100">
        <div className="px-4 flex items-center justify-between mb-3">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full mb-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping" /> Mendesak
            </span>
            <h2 className="font-heading font-bold text-base text-slate-900">
              Penggalangan Dana Darurat
            </h2>
          </div>
          <Link
            href="/kampanye"
            className="text-xs font-semibold text-nu-green hover:underline"
          >
            Lihat semua
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto px-4 pb-2 no-scrollbar snap-x">
          {urgentCampaigns.map((c) => {
            const pct = calcProgress(c.collected, c.target);
            return (
              <div
                key={c.slug}
                onClick={() => openCampaignDetail(c)}
                className="campaign-card group w-[245px] shrink-0 snap-start bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden cursor-pointer"
              >
                <div className="relative h-28 bg-slate-200 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.image}
                    alt={c.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute top-2 left-2 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {c.days_left} hari lagi
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-[10px] font-semibold text-nu-green flex items-center gap-1">
                    <span>NU Care-LAZISNU Jombang</span> ✓
                  </p>
                  <h3 className="font-heading font-bold text-xs text-slate-900 line-clamp-2 mt-0.5 min-h-[32px]">
                    {c.title}
                  </h3>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                    <div
                      className="progress-fill bg-nu-green h-full rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-end mt-2">
                    <div>
                      <p className="text-[10px] text-slate-400">Terkumpul</p>
                      <p className="font-bold text-xs text-nu-green">
                        {formatRupiah(c.collected)}
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {pct}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dampak & Transparansi Penyaluran Jombang */}
      <section className="mx-4 my-3 p-4 rounded-2xl living-emerald-surface text-white shadow-md ring-1 ring-white/15">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
            Jangkauan Manfaat Jombang
          </span>
          <span className="text-[10px] bg-white/15 px-2 py-0.5 rounded-full">
            {data.settings.legal_badge || "Terverifikasi Baznas & Kemenag"}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center divide-x divide-white/15">
          {data.statistics.slice(0, 3).map((stat) => (
            <div key={stat.id}>
              <p className="font-heading font-extrabold text-base">{stat.value}</p>
              <p className="text-[10px] text-emerald-100">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Filter Kategori + Daftar Program Pilihan */}
      <section
        id="program-kebaikan"
        ref={programSectionRef}
        className="py-4 bg-white border-t border-slate-100 scroll-mt-16"
      >
        <div className="px-4 mb-3 flex items-end justify-between gap-2">
          <div>
            <h2 className="font-heading font-bold text-base text-slate-900">
              Pilih Program Kebaikan
            </h2>
            <p className="text-xs text-slate-500">
              Salurkan ZIS Anda tepat sasaran ke seluruh kecamatan di Jombang
            </p>
          </div>
          <Link
            href="/kampanye"
            className="text-[11px] font-semibold text-nu-green hover:underline shrink-0"
          >
            Lihat Semua →
          </Link>
        </div>

        {/* Category Pills */}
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

        {/* Vertical Campaign Cards */}
        <div className="px-4 space-y-3">
          {filteredCampaigns.length === 0 ? (
            <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <p className="text-sm font-semibold text-slate-600">
                Program tidak ditemukan
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Coba pilih kategori lainnya
              </p>
            </div>
          ) : (
            <>
              {paginatedCampaigns.map((c) => {
                const pct = calcProgress(c.collected, c.target);
                return (
                  <div
                    key={c.slug}
                    onClick={() => openCampaignDetail(c)}
                    className="campaign-card group flex gap-3 bg-white p-2.5 rounded-2xl border border-slate-100 shadow-sm cursor-pointer"
                  >
                    <div className="w-28 h-24 rounded-xl overflow-hidden bg-slate-200 shrink-0 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.image}
                        alt={c.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        loading="lazy"
                      />
                      <span className="absolute bottom-1 left-1 bg-black/65 text-white text-[9px] px-1.5 py-0.5 rounded">
                        {c.category}
                      </span>
                    </div>
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <a
                          href={buildLocationMapsUrl(c.location)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title={`Buka lokasi ${c.location} di Google Maps`}
                          className="inline-flex items-center gap-1 max-w-full text-[10px] text-slate-500 hover:text-nu-green hover:underline transition"
                        >
                          <MapPin className="w-3 h-3 text-nu-green shrink-0" />
                          <span className="truncate">{c.location}</span>
                        </a>
                        <h3 className="font-heading font-bold text-xs text-slate-900 line-clamp-2 leading-snug mt-0.5">
                          {c.title}
                        </h3>
                      </div>
                      <div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="progress-fill bg-nu-green h-full rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between mt-1.5 text-[11px]">
                          <div>
                            <span className="text-slate-400 text-[10px]">Terkumpul </span>
                            <strong className="text-nu-green">
                              {formatRupiah(c.collected)}
                            </strong>
                          </div>
                          <span className="text-slate-400 text-[10px]">
                            {c.days_left} hari
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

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
        </>
      )}
    </div>
  );
}
