"use client";

import React from "react";
import { Users } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";

export default function ProfilPage() {
  const { data } = usePublicData();
  const members = data.organization_members || [];
  const profiles = data.organization_profiles || {};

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
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
          Tentang Kami • NU Care-LAZISNU Jombang
        </span>
        <h2 className="font-heading font-bold text-base text-slate-900">
          Profil, Visi-Misi &amp; Struktur Organisasi
        </h2>
      </div>

      {tentang && (
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2">
          <h3 className="font-heading font-bold text-sm text-[#006837]">
            {profiles.tentang?.title || "Tentang Lembaga"}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
            {tentang}
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2">
        <h3 className="font-heading font-bold text-sm text-[#006837]">
          {profiles.visi?.title || "Visi Lembaga"}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
          {visi}
        </p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2">
        <h3 className="font-heading font-bold text-sm text-[#006837]">
          {profiles.misi?.title || "Misi Lembaga"}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
          {misi}
        </p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#006837]" />
          <h3 className="font-heading font-bold text-sm text-slate-900">
            Struktur Pengurus Inti
          </h3>
        </div>
        <div className="space-y-2.5">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
            >
              <div className="w-10 h-10 rounded-full bg-[#006837] text-white font-heading font-bold text-xs flex items-center justify-center shrink-0">
                {m.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-xs text-slate-900">{m.name}</p>
                <p className="text-[11px] text-[#006837] font-medium">{m.position}</p>
                {m.division && (
                  <p className="text-[10px] text-slate-400">{m.division}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
