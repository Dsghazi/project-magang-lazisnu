"use client";

import React, { useState } from "react";
import { Camera, ExternalLink, Film } from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";

function toYoutubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith("/embed/")) return url;
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.replace("/shorts/", "").split("/")[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export default function GaleriPage() {
  const { data } = usePublicData();
  const [tab, setTab] = useState<"photo" | "video">("photo");

  const galleryItems = data.galleries || [];
  const photos =
    galleryItems.filter((g) => g.type === "photo").length > 0
      ? galleryItems
          .filter((g) => g.type === "photo")
          .map((g) => ({
            id: String(g.id),
            title: g.title,
            category: g.category || "Dokumentasi",
            image: g.media_url,
          }))
      : data.campaigns.map((c) => ({
          id: c.slug,
          title: c.title,
          category: c.category,
          image: c.image,
        }));

  const videos = galleryItems.filter((g) => g.type === "video");

  return (
    <div className="flex-1 bg-white p-4 pb-24 space-y-4">
      <div className="pb-3 border-b border-slate-200">
        <h1 className="font-editorial font-bold text-xl text-slate-900">
          Galeri Foto &amp; Video Penyaluran
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Dokumentasi aksi sosial dan penyaluran ZIS NU Care-LAZISNU Kabupaten Jombang.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab("photo")}
          className={`py-2 rounded-md flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            tab === "photo" ? "bg-white text-nu-green border border-slate-200" : "text-slate-600"
          }`}
        >
          <Camera className="w-3.5 h-3.5" strokeWidth={1.9} /> Foto ({photos.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("video")}
          className={`py-2 rounded-md flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            tab === "video" ? "bg-white text-nu-green border border-slate-200" : "text-slate-600"
          }`}
        >
          <Film className="w-3.5 h-3.5" strokeWidth={1.9} /> Video ({videos.length})
        </button>
      </div>

      {tab === "photo" ? (
        <div className="grid grid-cols-2 gap-2.5">
          {photos.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-lg overflow-hidden border border-slate-200"
            >
              <img src={item.image} alt={item.title} className="w-full h-28 object-cover" />
              <div className="p-2.5">
                <span className="text-[10px] font-medium text-nu-green bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                  {item.category}
                </span>
                <p className="text-xs font-semibold text-slate-800 line-clamp-2 mt-1.5 leading-snug">
                  {item.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="bg-slate-50 rounded-lg p-6 text-center border border-dashed border-slate-300">
          <Film className="w-7 h-7 text-slate-400 mx-auto mb-2" strokeWidth={1.75} />
          <p className="font-heading font-semibold text-xs text-slate-700">
            Belum ada video kegiatan
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Dokumentasi video kegiatan akan ditampilkan di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {videos.map((v) => {
            const embedUrl = toYoutubeEmbedUrl(v.media_url);
            return (
              <div
                key={v.id}
                className="bg-white rounded-lg overflow-hidden border border-slate-200"
              >
                {embedUrl ? (
                  <div className="aspect-video bg-slate-900">
                    <iframe
                      src={embedUrl}
                      title={v.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      className="w-full h-full"
                      allowFullScreen
                    />
                  </div>
                ) : null}
                <div className="p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium text-nu-green bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      {v.category || "Video"}
                    </span>
                    <a
                      href={v.media_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-nu-green hover:underline"
                    >
                      YouTube <ExternalLink className="w-3 h-3" strokeWidth={1.9} />
                    </a>
                  </div>
                  <p className="font-heading font-semibold text-xs text-slate-900">
                    {v.title}
                  </p>
                  {v.caption && (
                    <p className="text-[11px] text-slate-500">{v.caption}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
