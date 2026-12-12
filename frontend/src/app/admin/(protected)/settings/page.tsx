"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Edit3,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Mail,
  MessageSquare,
  Palette,
  Plus,
  Reply,
  Save,
  Send,
  Trash2,
  Upload,
  UserCog,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { AdminRupiahInput } from "@/components/admin/AdminRupiahInput";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
} from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import type {
  ContactMessageItem,
  PaymentMethodItem,
  WebsiteSettingGroup,
} from "@/types";

const DEFAULT_PAYMENT_METHODS: PaymentMethodItem[] = [
  {
    id: "qris",
    name: "QRIS (Semua E-Wallet & M-Banking)",
    code: "QRIS-LAZISNU-JBG",
    badge: "QRIS",
    qr_image: "/images/qris-lazisnu-jombang.svg",
  },
  {
    id: "bsi",
    name: "Bank BSI (Bank Syariah Indonesia)",
    code: "7019992211",
    badge: "Syariah",
  },
  {
    id: "bri",
    name: "Bank BRI",
    code: "002301001234301",
    badge: "Transfer",
  },
  {
    id: "mandiri",
    name: "Bank Mandiri",
    code: "1420012345678",
    badge: "Transfer",
  },
  {
    id: "bca",
    name: "Bank BCA",
    code: "1130123456",
    badge: "Transfer",
  },
];

export default function AdminSettingsPage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<"messages" | "website" | "account">("messages");

  // Contact Messages
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [msgFilter, setMsgFilter] = useState<string>("all");
  const [loadingMsgs, setLoadingMsgs] = useState(true);
  const [replyingId, setReplyingId] = useState<number | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [replyIsPublic, setReplyIsPublic] = useState(true);
  const [sendingReply, setSendingReply] = useState(false);

  // Website Settings & Payment Methods
  const [groups, setGroups] = useState<WebsiteSettingGroup[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodItem[]>(
    DEFAULT_PAYMENT_METHODS
  );
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  // Admin Profile & Password
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });
  const [savingPwd, setSavingPwd] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoadingMsgs(true);
    try {
      const res = await api.getAdminContactMessages(msgFilter);
      setMessages(res.data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat pesan masuk.",
        "error"
      );
    } finally {
      setLoadingMsgs(false);
    }
  }, [msgFilter, showToast]);

  const loadSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const res = await api.getSettings();
      setGroups(
        res.data.grouped
          .filter(
            (g) =>
              g.group !== "zakat" &&
              g.group !== "payment" &&
              g.group !== "appearance"
          )
          .map((g) => ({
            ...g,
            items: g.items.filter((item) => item.key !== "primary_color"),
          }))
          .filter((g) => g.items.length > 0)
      );
      const map: Record<string, string> = {};
      Object.entries(res.data.flat).forEach(([k, v]) => {
        map[k] = v ?? "";
      });
      setValues(map);
      if (map.payment_methods_json) {
        try {
          const parsed = JSON.parse(map.payment_methods_json);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setPaymentMethods(parsed);
          }
        } catch {
          // keep defaults
        }
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat pengaturan website.",
        "error"
      );
    } finally {
      setLoadingSettings(false);
    }
  }, [showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadMessages();
      void loadSettings();
    }, 0);
    return () => clearTimeout(t);
  }, [loadMessages, loadSettings]);

  const handleMessageStatus = async (
    id: number,
    status: "unread" | "read" | "replied"
  ) => {
    try {
      const res = await api.updateAdminContactMessageStatus(id, status);
      setMessages((prev) => {
        const updated = prev.map((m) => (m.id === id ? res.data : m));
        if (msgFilter !== "all" && msgFilter !== status) {
          return updated.filter((m) => m.status === msgFilter);
        }
        return updated;
      });
      showToast("Status pesan diperbarui.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengubah status pesan.",
        "error"
      );
    }
  };

  const openReplyBox = (msg: ContactMessageItem) => {
    setReplyingId(msg.id);
    setReplyDraft(msg.admin_reply || "");
    setReplyIsPublic(msg.is_public !== false);
  };

  const closeReplyBox = () => {
    setReplyingId(null);
    setReplyDraft("");
    setReplyIsPublic(true);
  };

  const handleSendReply = async (e: React.FormEvent, id: number) => {
    e.preventDefault();
    if (!replyDraft.trim()) {
      showToast("Mohon tulis isi balasan terlebih dahulu.", "error");
      return;
    }
    setSendingReply(true);
    try {
      const res = await api.replyAdminContactMessage(id, {
        admin_reply: replyDraft.trim(),
        is_public: replyIsPublic,
      });
      setMessages((prev) => {
        const updated = prev.map((m) => (m.id === id ? res.data : m));
        if (msgFilter === "unread" || msgFilter === "read") {
          return updated.filter((m) => m.status === msgFilter);
        }
        return updated;
      });
      showToast(
        replyIsPublic
          ? "Balasan terkirim dan dipublikasikan ke Kontak & Tanggapan!"
          : "Balasan internal berhasil disimpan.",
        "success"
      );
      closeReplyBox();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengirim balasan pesan.",
        "error"
      );
    } finally {
      setSendingReply(false);
    }
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      await api.deleteAdminContactMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast("Pesan dihapus.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus pesan.",
        "error"
      );
    }
  };

  const handleSaveWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const cleanedMethods = paymentMethods
        .filter((m) => m.name.trim() && m.code.trim())
        .map((m, idx) => ({
          id: m.id.trim() || `bank-${idx + 1}`,
          name: m.name.trim(),
          code: m.code.trim(),
          badge: m.badge.trim() || "Transfer",
          ...(m.qr_image?.trim() ? { qr_image: m.qr_image.trim() } : {}),
        }));

      const payload: { key: string; value: string }[] = groups
        .flatMap((g) => g.items)
        .map((item) => ({ key: item.key, value: values[item.key] ?? "" }));

      payload.push({
        key: "payment_methods_json",
        value: JSON.stringify(cleanedMethods),
      });

      await api.updateSettings(payload);
      showToast(
        "Pengaturan website dan daftar rekening resmi berhasil disimpan.",
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
        "error"
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.updateProfile(profileForm);
      await refreshUser();
      showToast("Profil administrator berhasil diperbarui.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memperbarui profil.",
        "error"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPwd(true);
    try {
      await api.updatePassword(pwdForm);
      setPwdForm({ current_password: "", password: "", password_confirmation: "" });
      showToast("Kata sandi administrator berhasil diubah.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengubah kata sandi.",
        "error"
      );
    } finally {
      setSavingPwd(false);
    }
  };

  const unreadCount = messages.filter((m) => m.status === "unread").length;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-extrabold text-slate-900">
          Pesan Kontak Masuk &amp; Pengaturan Website
        </h2>
        <p className="text-xs text-slate-500">
          Pantau pesan pengunjung, kelola rekening resmi LAZISNU Jombang, kontak WhatsApp, dan akun Administrator tunggal.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("messages")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            tab === "messages"
              ? "bg-nu-green text-white border-nu-green"
              : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Pesan Kontak Masuk ({messages.length})
          {unreadCount > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-900 text-[10px]">
              {unreadCount} baru
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab("website")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            tab === "website"
              ? "bg-nu-green text-white border-nu-green"
              : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          Pengaturan Website &amp; Rekening
        </button>

        <button
          type="button"
          onClick={() => setTab("account")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            tab === "account"
              ? "bg-nu-green text-white border-nu-green"
              : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
          }`}
        >
          <UserCog className="w-3.5 h-3.5" />
          Akun Administrator
        </button>
      </div>

      {/* Tab 1: Contact Messages */}
      {tab === "messages" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", "Semua"],
                ["unread", "Belum Dibaca"],
                ["read", "Sudah Dibaca"],
                ["replied", "Sudah Dibalas"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMsgFilter(id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  msgFilter === id
                    ? "bg-cta-amber text-white border-cta-amber"
                    : "bg-white text-slate-600 border-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {loadingMsgs ? (
            <div className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ) : messages.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-xs text-slate-500">
                Belum ada pesan kontak pada kategori ini.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {messages.map((m) => {
                const isReplying = replyingId === m.id;
                return (
                  <Card key={m.id}>
                    <CardContent className="p-4 space-y-3 text-xs">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="text-sm text-slate-900">{m.subject}</strong>
                            <Badge
                              variant={
                                m.status === "replied"
                                  ? "emerald"
                                  : m.status === "read"
                                  ? "sky"
                                  : "amber"
                              }
                            >
                              {m.status === "replied"
                                ? "Sudah Dibalas"
                                : m.status === "read"
                                ? "Dibaca"
                                : "Baru"}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Dari: <strong>{m.name}</strong> • {m.phone || "-"} •{" "}
                            {m.email || "-"} • {formatDateTime(m.created_at)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {m.status === "unread" && (
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => handleMessageStatus(m.id, "read")}
                            >
                              Tandai Dibaca
                            </Button>
                          )}
                          {!isReplying && (
                            <Button
                              size="xs"
                              variant={m.admin_reply ? "outline" : "primary"}
                              onClick={() => openReplyBox(m)}
                            >
                              {m.admin_reply ? (
                                <>
                                  <Edit3 className="w-3.5 h-3.5" />
                                  Edit Balasan
                                </>
                              ) : (
                                <>
                                  <Reply className="w-3.5 h-3.5" />
                                  Balas Pesan
                                </>
                              )}
                            </Button>
                          )}
                          <Button
                            size="xs"
                            variant="ghost"
                            className="text-rose-600 hover:bg-rose-50"
                            onClick={() => handleDeleteMessage(m.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>

                      <p className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-700 leading-relaxed">
                        {m.message}
                      </p>

                      {/* Tampilan Balasan Tersimpan */}
                      {m.admin_reply && !isReplying && (
                        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-heading font-bold text-xs text-nu-green">
                                Tanggapan Admin
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                  m.is_public !== false
                                    ? "bg-white text-nu-green border border-emerald-200"
                                    : "bg-slate-100 text-slate-600 border border-slate-200"
                                }`}
                              >
                                {m.is_public !== false ? (
                                  <>
                                    <Eye className="w-3 h-3" />
                                    Tampil di Publik
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="w-3 h-3" />
                                    Hanya Internal
                                  </>
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {m.replied_at && (
                                <span className="text-[10.5px] text-emerald-700">
                                  {formatDateTime(m.replied_at)}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => openReplyBox(m)}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-nu-green hover:underline cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                Edit Balasan
                              </button>
                            </div>
                          </div>
                          <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                            {m.admin_reply}
                          </p>
                        </div>
                      )}

                      {/* Form Balas Pesan Interaktif */}
                      {isReplying && (
                        <form
                          onSubmit={(e) => handleSendReply(e, m.id)}
                          className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-3"
                        >
                          <Textarea
                            label={m.admin_reply ? "Perbarui Tanggapan Admin" : "Tulis Balasan Admin"}
                            rows={3}
                            required
                            placeholder="Tulis tanggapan resmi Admin NU Care-LAZISNU Jombang..."
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                          />

                          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={replyIsPublic}
                              onChange={(e) => setReplyIsPublic(e.target.checked)}
                              className="w-4 h-4 accent-nu-green rounded cursor-pointer"
                            />
                            <span>
                              Tampilkan tanggapan ini di halaman publik{" "}
                              <strong>Kontak &amp; Tanggapan</strong>
                            </span>
                          </label>

                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              disabled={sendingReply}
                              onClick={closeReplyBox}
                            >
                              Batal
                            </Button>
                            <Button
                              type="submit"
                              size="xs"
                              variant="primary"
                              loading={sendingReply}
                            >
                              <Send className="w-3.5 h-3.5" />
                              Kirim &amp; Publikasikan Balasan
                            </Button>
                          </div>
                        </form>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Website Settings & Bank Accounts */}
      {tab === "website" && (
        <form onSubmit={handleSaveWebsite} className="space-y-5">
          <div className="flex justify-end">
            <Button type="submit" size="sm" loading={savingSettings}>
              <Save className="w-4 h-4" />
              Simpan Semua Pengaturan &amp; Rekening
            </Button>
          </div>

          {/* Shortcut to Appearance / Design System */}
          <Card className="border-emerald-200/80 bg-emerald-50/50">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-nu-green text-white flex items-center justify-center shrink-0">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-heading font-bold text-xs sm:text-sm text-slate-900">
                    Ingin mengubah warna tema, font, atau tampilan website?
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Buka menu Design System &amp; Tampilan untuk mengatur warna brand, preset tema,
                    dan gaya sudut website secara langsung.
                  </p>
                </div>
              </div>
              <Link href="/admin/design-system" className="shrink-0">
                <Button type="button" size="xs" variant="secondary">
                  <span>Buka Design System</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Official Bank & QRIS Accounts */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-nu-green" />
                  Rekening Bank &amp; QRIS Resmi LAZISNU Jombang
                </CardTitle>
                <CardDescription>
                  Ditampilkan langsung sebagai pilihan pembayaran pada halaman /form-sedekah dan donasi publik.
                </CardDescription>
              </div>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() =>
                  setPaymentMethods((prev) => [
                    ...prev,
                    {
                      id: `rek-${Date.now()}`,
                      name: "",
                      code: "",
                      badge: "Transfer",
                    },
                  ])
                }
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Rekening
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {paymentMethods.map((pm, idx) => {
                const isQrisRow =
                  pm.id === "qris" ||
                  pm.name.toLowerCase().includes("qris") ||
                  Boolean(pm.qr_image);
                return (
                  <div
                    key={`${pm.id}-${idx}`}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                      <div className="md:col-span-5">
                        <Input
                          label="Nama Bank / Kanal Pembayaran"
                          value={pm.name}
                          onChange={(e) =>
                            setPaymentMethods((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, name: e.target.value } : row
                              )
                            )
                          }
                          placeholder="Bank BSI / Bank BCA / QRIS"
                          required
                        />
                      </div>
                      <div className="md:col-span-4">
                        <Input
                          label={isQrisRow ? "Kode / ID QRIS" : "Nomor Rekening"}
                          value={pm.code}
                          onChange={(e) =>
                            setPaymentMethods((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, code: e.target.value } : row
                              )
                            )
                          }
                          required
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Input
                          label="Badge"
                          value={pm.badge}
                          onChange={(e) =>
                            setPaymentMethods((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, badge: e.target.value } : row
                              )
                            )
                          }
                        />
                      </div>
                      <div className="md:col-span-1 flex justify-end">
                        <Button
                          type="button"
                          size="xs"
                          variant="ghost"
                          className="text-rose-600 hover:bg-rose-50"
                          disabled={paymentMethods.length <= 1}
                          onClick={() =>
                            setPaymentMethods((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {isQrisRow && (
                      <div className="pt-2 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-end gap-3">
                        <div className="flex-1">
                          <Input
                            label="URL Foto QRIS Resmi"
                            value={pm.qr_image || ""}
                            onChange={(e) =>
                              setPaymentMethods((prev) =>
                                prev.map((row, i) =>
                                  i === idx ? { ...row, qr_image: e.target.value } : row
                                )
                              )
                            }
                            placeholder="/images/qris-lazisnu-jombang.svg"
                          />
                        </div>
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-nu-green bg-emerald-50 border border-emerald-200 px-3 py-2.5 rounded-xl cursor-pointer hover:bg-emerald-100 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Unggah Foto QRIS</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const res = await api.uploadAdminPublicationImage(
                                  file,
                                  "galleries"
                                );
                                setPaymentMethods((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, qr_image: res.data.url } : row
                                  )
                                );
                                showToast("Foto QRIS berhasil diunggah. Klik Simpan untuk menerapkan.", "success");
                              } catch (err) {
                                showToast(
                                  err instanceof Error ? err.message : "Gagal mengunggah foto QRIS.",
                                  "error"
                                );
                              }
                            }}
                            className="sr-only"
                          />
                        </label>
                        {pm.qr_image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={pm.qr_image}
                            alt="Preview QRIS"
                            className="w-12 h-12 rounded-lg border border-slate-200 object-contain bg-white shrink-0"
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Website Settings Groups */}
          {loadingSettings ? (
            <div className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ) : (
            <div className="space-y-4">
              {groups.map((group) => (
                <Card key={group.group}>
                  <CardHeader>
                    <CardTitle>{group.label}</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {group.items.map((item) => {
                      const val = values[item.key] ?? "";
                      return (
                        <div key={item.key}>
                          {item.type === "textarea" ? (
                            <Textarea
                              label={item.label}
                              rows={2}
                              value={val}
                              onChange={(e) =>
                                setValues((prev) => ({
                                  ...prev,
                                  [item.key]: e.target.value,
                                }))
                              }
                              hint={item.description || undefined}
                            />
                          ) : item.type === "number" ? (
                            <AdminRupiahInput
                              label={item.label}
                              value={Number(val || 0)}
                              onChangeNumber={(next) =>
                                setValues((prev) => ({
                                  ...prev,
                                  [item.key]: String(next),
                                }))
                              }
                              hint={item.description || undefined}
                            />
                          ) : (
                            <Input
                              label={item.label}
                              type={
                                item.type === "email"
                                  ? "email"
                                  : item.type === "url"
                                  ? "url"
                                  : "text"
                              }
                              value={val}
                              onChange={(e) =>
                                setValues((prev) => ({
                                  ...prev,
                                  [item.key]: e.target.value,
                                }))
                              }
                              hint={item.description || undefined}
                            />
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </form>
      )}

      {/* Tab 3: Single Administrator Profile & Password */}
      {tab === "account" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-nu-green" />
                Profil Akun Administrator
              </CardTitle>
              <CardDescription>
                Pengaturan akun administrator tunggal portal NU Care-LAZISNU Jombang.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <Input
                  label="Nama Lengkap"
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, name: e.target.value })
                  }
                  required
                />
                <Input
                  label="Email Administrator"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                  required
                />
                <Input
                  label="Nomor Telepon / WhatsApp"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                />
                <Button type="submit" size="sm" loading={savingProfile}>
                  <Save className="w-4 h-4" />
                  Simpan Profil
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-cta-amber" />
                Ubah Kata Sandi Administrator
              </CardTitle>
              <CardDescription>
                Gunakan kata sandi yang kuat minimal 8 karakter.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSavePassword} className="space-y-3">
                <Input
                  label="Kata Sandi Saat Ini"
                  type="password"
                  value={pwdForm.current_password}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, current_password: e.target.value })
                  }
                  required
                />
                <Input
                  label="Kata Sandi Baru"
                  type="password"
                  value={pwdForm.password}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, password: e.target.value })
                  }
                  required
                />
                <Input
                  label="Konfirmasi Kata Sandi Baru"
                  type="password"
                  value={pwdForm.password_confirmation}
                  onChange={(e) =>
                    setPwdForm({
                      ...pwdForm,
                      password_confirmation: e.target.value,
                    })
                  }
                  required
                />
                <Button type="submit" size="sm" variant="amber" loading={savingPwd}>
                  Perbarui Kata Sandi
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
