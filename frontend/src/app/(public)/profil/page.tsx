"use client";

import React, { useMemo } from "react";
import { Award, Users } from "lucide-react";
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
    <div className="flex-1 p-4 space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-nu-green">
          Tentang Kami • NU Care-LAZISNU Jombang
        </span>
        <h2 className="font-heading font-bold text-base text-slate-900">
          Profil, Visi-Misi &amp; Struktur Organisasi
        </h2>
      </div>

      {tentang && (
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2">
          <h3 className="font-heading font-bold text-sm text-nu-green">
            {profiles.tentang?.title || "Tentang Lembaga"}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
            {tentang}
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2">
        <h3 className="font-heading font-bold text-sm text-nu-green">
          {profiles.visi?.title || "Visi Lembaga"}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
          {visi}
        </p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2">
        <h3 className="font-heading font-bold text-sm text-nu-green">
          {profiles.misi?.title || "Misi Lembaga"}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
          {misi}
        </p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-nu-green shrink-0" />
              <h3 className="font-heading font-bold text-sm text-slate-900">
                Struktur Organisasi
              </h3>
            </div>
            <span className="text-[10px] font-bold bg-emerald-50 text-nu-green px-2.5 py-0.5 rounded-full">
              {totalMembers} Pengurus
            </span>
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-cta-amber shrink-0" />
            <span>
              Susunan Pengurus LAZISNU PCNU Kab. Jombang • SK No.
              826/PC.01/A.II.01.25/1620/10/2026
            </span>
          </p>
        </div>

        <div className="space-y-4">
          {groupedDivisions.map((group) => (
            <div key={group.division} className="space-y-2">
              <div className="flex items-center justify-between gap-2 px-1 pt-2 border-t border-slate-100">
                <h4 className="font-heading font-bold text-xs text-nu-green uppercase tracking-wide">
                  {group.division}
                </h4>
                <span className="text-[10px] font-semibold text-slate-400">
                  {group.items.length} orang
                </span>
              </div>

              <div className="space-y-2">
                {group.items.map((m) => {
                  const isLeader = LEADER_POSITIONS.has(m.position);
                  return (
                    <div
                      key={m.id}
                      className={`flex items-center gap-3 p-3 rounded-xl border ${
                        isLeader
                          ? "bg-emerald-50/60 border-emerald-200/80"
                          : "bg-slate-50 border-slate-100"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full font-heading font-bold text-xs flex items-center justify-center shrink-0 ${
                          isLeader
                            ? "bg-nu-green text-white shadow-xs"
                            : "bg-emerald-100 text-nu-green"
                        }`}
                      >
                        {getInitials(m.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-xs text-slate-900 leading-snug">
                          {m.name}
                        </p>
                        <p
                          className={`text-[11px] font-semibold mt-0.5 ${
                            isLeader ? "text-cta-amber-hover" : "text-nu-green"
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
