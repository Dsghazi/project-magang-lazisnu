"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";

export default function KontakPage() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
      showToast("Pesan dicatat (pastikan server API Laravel berjalan untuk menyimpan ke DB).", "info");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-4 space-y-4">
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#006837]">
            Modul Anggota 4 — Layanan Pengunjung
          </span>
          <h2 className="font-heading font-bold text-base text-slate-900">
            Hubungi NU Care-LAZISNU Jombang
          </h2>
          <p className="text-xs text-slate-500">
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
          <div className="grid grid-cols-2 gap-2.5">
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
    </div>
  );
}
