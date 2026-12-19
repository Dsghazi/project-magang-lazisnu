"use client";

import React, { useMemo } from "react";
import { Award, Users } from "@/components/icons";
import { usePublicData } from "@/context/PublicDataContext";

const LEADER_POSITIONS = new Set([
  "Ketua",
  "Sekretaris",
  "Bendahara",
  "Koordinator",
]);

function getInitials(name: string): string {
  const clean = name
    .replace(/^(KH\.|K\.H\.|Dr\.|Hj\.|H\.)\s+/i, "")
    .trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }
  return clean.charAt(0).toUpperCase() || "N";
}

export default function ProfilPage() {
  const { data } = usePublicData();
  const profiles = data.organization_profiles || {};

  const groupedDivisions = useMemo(() => {
    const members = data.organization_members || [];
    const groups: { division: string; items: typeof members }[] = [];
    const map = new Map<string, typeof members>();

    for (const m of members) {
      const div = m.division?.trim() || "Pengurus LAZISNU";
      let bucket = map.get(div);
      if (!bucket) {
        bucket = [];
        map.set(div, bucket);
        groups.push({ division: div, items: bucket });
      }
      bucket.push(m);
    }

    return groups;
  }, [data.organization_members]);

  const totalMembers = (data.organization_members || []).length;

  const tentang = profiles.tentang?.content;
  const visi =
    profiles.visi?.content ||
    "Menjadi lembaga pengelola Zakat, Infak, dan Sedekah yang amanah, profesional, modern, dan terpercaya demi terwujudnya kemandirian serta kesejahteraan umat di Kabupaten Jombang.";
  const misi =
    profiles.misi?.content ||
    "1. Menghimpun dana ZIS secara mudah dan transparan melalui jaringan UPZ MWC NU, JPZIS Ranting, dan layanan digital.\n2. Menyalurkan dana ZIS tepat sasaran pada bidang sosial, pendidikan, kesehatan, ekonomi UMKM, dan tanggap bencana.\n3. Meningkatkan kapasitas amil yang berintegritas dan akuntabel.";

  return (
    <div className="flex-1 bg-surface p-4 space-y-4">
      <div className="pb-2 border-b border-slate-200">
        <h1 className="font-editorial font-bold text-xl text-slate-900">
          Profil, Visi-Misi &amp; Struktur Organisasi
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          NU Care-LAZISNU PCNU Kabupaten Jombang
        </p>
      </div>

      {tentang && (
        <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
          <h2 className="font-heading font-bold text-sm text-nu-green">
            {profiles.tentang?.title || "Tentang Lembaga"}
          </h2>
          <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed whitespace-pre-line">
            {tentang}
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
        <h2 className="font-heading font-bold text-sm text-nu-green">
          {profiles.visi?.title || "Visi Lembaga"}
        </h2>
        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed whitespace-pre-line">
          {visi}
        </p>
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
        <h2 className="font-heading font-bold text-sm text-nu-green">
          {profiles.misi?.title || "Misi Lembaga"}
        </h2>
        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed whitespace-pre-line">
          {misi}
        </p>
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-nu-green shrink-0" strokeWidth={1.9} />
              <h2 className="font-heading font-bold text-sm text-slate-900">
                Struktur Organisasi
              </h2>
            </div>
            <span className="text-[11px] font-medium tabular-nums bg-emerald-50 border border-emerald-200 text-nu-green px-2 py-0.5 rounded-md">
              {totalMembers} Pengurus
            </span>
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-nu-green shrink-0" strokeWidth={1.9} />
            <span>
              Susunan Pengurus LAZISNU PCNU Kab. Jombang (SK No.
              826/PC.01/A.II.01.25/1620/10/2026)
            </span>
          </p>
        </div>

        <div className="space-y-4">
          {groupedDivisions.map((group) => (
            <div key={group.division} className="space-y-2">
              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200">
                <h3 className="font-heading font-semibold text-xs text-nu-green">
                  {group.division}
                </h3>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {group.items.length} orang
                </span>
              </div>

              <div className="space-y-1.5">
                {group.items.map((m) => {
                  const isLeader = LEADER_POSITIONS.has(m.position);
                  return (
                    <div
                      key={m.id}
                      className={`flex items-center gap-3 p-2.5 rounded-lg border ${
                        isLeader
                          ? "bg-emerald-50/70 border-emerald-200"
                          : "bg-slate-50 border-slate-200/80"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full font-heading font-semibold text-xs flex items-center justify-center shrink-0 ${
                          isLeader
                            ? "bg-nu-green text-white"
                            : "bg-white border border-slate-200 text-nu-green"
                        }`}
                      >
                        {getInitials(m.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-xs text-slate-900 leading-snug">
                          {m.name}
                        </p>
                        <p
                          className={`text-[11px] font-medium mt-0.5 ${
                            isLeader ? "text-cta-amber-hover" : "text-slate-600"
                          }`}
                        >
                          {m.position}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
