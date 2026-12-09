"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  MessageSquareReply,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { buildOfficeMapsUrl, DEFAULT_OFFICE_ADDRESS } from "@/lib/maps";
import type { PublicContactResponseItem } from "@/types";

export default function KontakPage() {
  const { data } = usePublicData();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [liveResponses, setLiveResponses] = useState<
    PublicContactResponseItem[] | null
  >(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getPublicContactResponses()
      .then((res) => {
        if (!cancelled && res.success && Array.isArray(res.data)) {
          setLiveResponses(res.data);
        }
      })
      .catch(() => {
        // Fallback ke data.contact_responses (bootstrap atau LAZISNU_FALLBACK_DATA)
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const responses = liveResponses ?? data.contact_responses ?? [];
  const s = data.settings;
  const waNumber = s.whatsapp_number || "628986045000";
  const waDisplay = s.whatsapp_display || "+62 898-6045-000";
  const officeAddress = s.office_address || DEFAULT_OFFICE_ADDRESS;
  const officeMapsHref = buildOfficeMapsUrl(officeAddress, s.office_maps_url);
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    "Assalamualaikum Admin NU Care-LAZISNU Jombang, saya ingin konsultasi layanan ZIS"
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.submitContactMessage({
        name,
        email: email || undefined,
        phone: phone || undefined,
        subject,
        message,
      });
      showToast("Pesan Anda berhasil terkirim ke admin LAZISNU Jombang!", "success");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      showToast(
        "Pesan dicatat (pastikan server API Laravel berjalan untuk menyimpan ke DB).",
        "info"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-4 pb-24 space-y-4">
      {/* Header Judul */}
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
          Layanan Pengunjung • NU Care-LAZISNU Jombang
        </span>
        <h2 className="font-heading font-extrabold text-base sm:text-lg text-slate-900 mt-0.5">
          Kontak &amp; Tanggapan
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Hubungi sekretariat kami, kirim pesan langsung, atau pantau tanggapan resmi Admin.
        </p>
      </div>

      {/* Info Sekretariat & WhatsApp */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
        <div className="space-y-2 text-xs">
          <a
            href={officeMapsHref}
            target="_blank"
            rel="noopener noreferrer"
            title="Buka lokasi kantor di Google Maps"
            className="group flex items-start gap-2.5 text-slate-700 hover:text-[#006837] transition"
          >
            <MapPin className="w-4 h-4 text-[#006837] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
            <span className="leading-relaxed group-hover:underline">
              {officeAddress}
              <ExternalLink className="w-3 h-3 inline-block ml-1 opacity-60 group-hover:opacity-100 align-text-top" />
            </span>
          </a>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#006837] shrink-0" />
            <span className="text-slate-700 font-medium">
              WhatsApp Resmi: {waDisplay}
            </span>
          </div>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#006837] font-bold text-xs transition"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Konsultasi Cepat via WhatsApp</span>
        </a>
      </div>

      {/* Formulir Kirim Pesan Langsung */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-4">
        <div>
          <h3 className="font-heading font-bold text-sm text-slate-900">
            Kirim Pesan Langsung
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Kirim pertanyaan, konsultasi zakat, atau permintaan layanan jemput zakat.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="Nama Lengkap"
            placeholder="Masukkan nama Anda"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
            <Input
              label="Email"
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="No. WhatsApp"
              type="tel"
              placeholder="081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <Input
            label="Subjek Pesan"
            placeholder="Contoh: Jadwal Jemput Zakat Maal"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
          <Textarea
            label="Isi Pesan"
            rows={4}
            placeholder="Tuliskan pesan atau pertanyaan Anda..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
          <Button type="submit" loading={loading} fullWidth>
            <Send className="w-4 h-4" />
            Kirim Pesan Sekarang
          </Button>
        </form>
      </div>

      {/* Sub-bagian Tanggapan Resmi Admin */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquareReply className="w-4 h-4 text-[#006837] shrink-0" />
            <h3 className="font-heading font-bold text-sm text-slate-900">
              Tanggapan Resmi Admin
            </h3>
          </div>
          {responses.length > 0 && (
            <span className="text-[10px] font-bold text-[#006837] bg-emerald-50 px-2 py-0.5 rounded-full">
              {responses.length} terjawab
            </span>
          )}
        </div>

        {responses.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-dashed border-slate-200 text-xs text-slate-500">
            Belum ada tanggapan publik. Silakan kirim pertanyaan Anda melalui formulir di atas.
          </div>
        ) : (
          <div className="space-y-3">
            {responses.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3"
              >
                {/* Pesan Pengunjung */}
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 font-heading font-bold text-xs flex items-center justify-center shrink-0">
                        {item.name.trim().charAt(0).toUpperCase() || "P"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-heading font-bold text-xs text-slate-900 truncate">
                          {item.name}
                        </p>
                        {item.created_at && (
                          <p className="text-[10px] text-slate-400">
                            {formatDateTime(item.created_at)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="font-heading font-bold text-xs text-[#006837]">
                    {item.subject}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {item.message}
                  </p>
                </div>

                {/* Kotak Balasan Resmi Admin */}
                <div className="bg-emerald-50/80 border-l-4 border-[#006837] rounded-r-xl p-3 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#006837]">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      Admin NU Care-LAZISNU Jombang
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white text-[#006837] border border-emerald-200 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Terjawab
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                    {item.admin_reply}
                  </p>
                  {item.replied_at && (
                    <p className="text-[10px] text-emerald-700/80">
                      Dibalas pada {formatDateTime(item.replied_at)}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
