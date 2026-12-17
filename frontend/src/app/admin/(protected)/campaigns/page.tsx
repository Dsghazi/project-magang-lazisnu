"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Edit3,
  MessageSquarePlus,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { AdminRupiahInput } from "@/components/admin/AdminRupiahInput";
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Input,
  Modal,
  ProgressBar,
  Textarea,
} from "@/components/ui";
import { calcProgress, formatRupiah } from "@/lib/format";
import type { AdminCampaignItem } from "@/types";

const CATEGORIES = ["Yatim & Dhuafa", "Zakat", "Bencana", "UMKM", "Pendidikan", "Kesehatan"];

interface CampaignFormState {
  title: string;
  category: string;
  location: string;
  badge: string;
  image_url: string;
  story: string;
  target_amount: number;
  days_left: number;
  is_urgent: boolean;
  is_featured: boolean;
  status: "active" | "completed" | "draft";
}

const EMPTY_FORM: CampaignFormState = {
  title: "",
  category: "Yatim & Dhuafa",
  location: "Kabupaten Jombang",
  badge: "Program Resmi",
  image_url: "",
  story: "",
  target_amount: 50000000,
  days_left: 30,
  is_urgent: false,
  is_featured: false,
  status: "active",
};

export default function AdminCampaignsPage() {
  const { showToast } = useToast();

  const [campaigns, setCampaigns] = useState<AdminCampaignItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCampaignItem | null>(null);
  const [form, setForm] = useState<CampaignFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const [updateTarget, setUpdateTarget] = useState<AdminCampaignItem | null>(null);
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateContent, setUpdateContent] = useState("");
  const [updateDate, setUpdateDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [savingUpdate, setSavingUpdate] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminCampaignItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminCampaigns();
      setCampaigns(res.data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat daftar program donasi.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadCampaigns();
    }, 0);
    return () => clearTimeout(t);
  }, [loadCampaigns]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (c: AdminCampaignItem) => {
    setEditing(c);
    setForm({
      title: c.title,
      category: c.category,
      location: c.location,
      badge: c.badge || "",
      image_url: c.image_url || "",
      story: c.story,
      target_amount: c.target_amount,
      days_left: c.days_left,
      is_urgent: c.is_urgent,
      is_featured: c.is_featured,
      status: c.status,
    });
    setModalOpen(true);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const res = await api.uploadAdminCampaignImage(file);
      setForm((prev) => ({ ...prev, image_url: res.data.url }));
      showToast("Gambar banner program berhasil diunggah.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengunggah gambar banner.",
        "error"
      );
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.target_amount < 100000) {
      showToast("Target dana minimal Rp 100.000", "error");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const res = await api.updateAdminCampaign(editing.id, form);
        setCampaigns((prev) =>
          prev.map((c) => (c.id === editing.id ? res.data : c))
        );
        showToast("Program donasi berhasil diperbarui.", "success");
      } else {
        const res = await api.createAdminCampaign(form);
        setCampaigns((prev) => [res.data, ...prev]);
        showToast("Program donasi baru berhasil dibuat.", "success");
      }
      setModalOpen(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan program donasi.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateTarget) return;
    setSavingUpdate(true);
    try {
      const res = await api.addAdminCampaignUpdate(updateTarget.id, {
        title: updateTitle,
        content: updateContent || undefined,
        published_at: updateDate,
      });
      setCampaigns((prev) =>
        prev.map((c) => (c.id === updateTarget.id ? res.data : c))
      );
      setUpdateTarget(res.data);
      setUpdateTitle("");
      setUpdateContent("");
      showToast("Kabar penyaluran berhasil ditambahkan.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menambahkan kabar penyaluran.",
        "error"
      );
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteAdminCampaign(deleteTarget.id);
      setCampaigns((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      showToast("Program donasi berhasil dihapus.", "success");
      setDeleteTarget(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus program donasi.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-extrabold text-slate-900">
            Program Donasi &amp; Kampanye
          </h2>
          <p className="text-xs text-slate-500">
            Kelola program Idul Yatama, Santunan Yatim, Tanggap Bencana, UMKM, dan kabar penyaluran.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Tambah Program Baru
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {campaigns.map((c) => {
            const pct = calcProgress(c.collected_amount, c.target_amount);
            return (
              <Card key={c.id} className="overflow-hidden">
                <CardContent className="p-4 space-y-3">
                  <div className="flex gap-3.5">
                    <div className="w-24 h-24 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                      {c.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={c.image_url}
                          alt={c.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                          No Image
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={c.status === "active" ? "emerald" : c.status === "completed" ? "sky" : "slate"}>
                          {c.status}
                        </Badge>
                        <Badge variant="slate">{c.category}</Badge>
                        {c.is_urgent && <Badge variant="rose">Mendesak</Badge>}
                        {c.is_featured && <Badge variant="amber">Unggulan</Badge>}
                      </div>
                      <h3 className="font-heading font-bold text-sm text-slate-900 line-clamp-2 leading-snug">
                        {c.title}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {c.location} • {c.donors_count} donatur • {c.days_left} hari lagi
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <ProgressBar value={pct} size="xs" />
                    <div className="flex justify-between text-xs">
                      <strong className="text-[#006837]">
                        {formatRupiah(c.collected_amount)}
                      </strong>
                      <span className="text-slate-500">
                        Target: {formatRupiah(c.target_amount)} ({pct}%)
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setUpdateTarget(c)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#006837] hover:underline cursor-pointer"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      Kabar Penyaluran ({c.updates.length})
                    </button>

                    <div className="flex items-center gap-1.5">
                      <Button variant="outline" size="xs" onClick={() => openEdit(c)}>
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="xs"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeleteTarget(c)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Campaign Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        closeDisabled={saving || uploadingBanner}
        title={editing ? "Edit Program Donasi" : "Tambah Program Donasi Baru"}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Judul Program Donasi"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Kategori
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:border-[#006837]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Lokasi Penyaluran"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
            <Input
              label="Label Badge"
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
              placeholder="Program Resmi PCNU"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <AdminRupiahInput
              label="Target Dana (Rp)"
              value={form.target_amount}
              onChangeNumber={(next) => setForm({ ...form, target_amount: next })}
            />
            <Input
              label="Sisa Hari"
              type="number"
              min={0}
              value={form.days_left}
              onChange={(e) =>
                setForm({ ...form, days_left: Number(e.target.value || 0) })
              }
              required
            />
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Status Program
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as "active" | "completed" | "draft",
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:border-[#006837]"
              >
                <option value="active">Aktif</option>
                <option value="completed">Selesai</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Input
              label="URL Gambar Banner Program"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="https://... atau unggah file di bawah"
            />
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#006837] bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-emerald-100 transition">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingBanner ? "Mengunggah..." : "Unggah Gambar Banner"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerUpload}
                className="sr-only"
              />
            </label>
          </div>

          <Textarea
            label="Cerita & Deskripsi Penyaluran"
            rows={4}
            value={form.story}
            onChange={(e) => setForm({ ...form, story: e.target.value })}
            required
          />

          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_urgent}
                onChange={(e) => setForm({ ...form, is_urgent: e.target.checked })}
                className="rounded accent-[#006837]"
              />
              <span>Tandai Mendesak (Darurat)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="rounded accent-[#006837]"
              />
              <span>Tampilkan sebagai Unggulan</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Simpan Perubahan" : "Terbitkan Program"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Campaign Updates Modal */}
      <Modal
        open={Boolean(updateTarget)}
        onClose={() => setUpdateTarget(null)}
        closeDisabled={savingUpdate}
        title={`Kabar Penyaluran — ${updateTarget?.title || ""}`}
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {(updateTarget?.updates || []).length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada kabar penyaluran tercatat.</p>
            ) : (
              updateTarget?.updates.map((u) => (
                <div
                  key={u.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1"
                >
                  <div className="flex justify-between gap-2">
                    <strong className="text-slate-900">{u.title}</strong>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {u.published_at}
                    </span>
                  </div>
                  {u.content && <p className="text-slate-600">{u.content}</p>}
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddUpdate} className="pt-3 border-t border-slate-100 space-y-3">
            <p className="text-xs font-bold text-slate-800">Tambah Kabar Penyaluran Baru</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Input
                  label="Judul Kabar"
                  value={updateTitle}
                  onChange={(e) => setUpdateTitle(e.target.value)}
                  placeholder="Contoh: Penyaluran tahap 2 di Kec. Diwek"
                  required
                />
              </div>
              <Input
                label="Tanggal"
                type="date"
                value={updateDate}
                onChange={(e) => setUpdateDate(e.target.value)}
                required
              />
            </div>
            <Textarea
              label="Detail Penyaluran (Opsional)"
              rows={2}
              value={updateContent}
              onChange={(e) => setUpdateContent(e.target.value)}
            />
            <div className="flex justify-end">
              <Button type="submit" size="sm" loading={savingUpdate}>
                Tambah Kabar Penyaluran
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Program Donasi"
        description={`Anda yakin ingin menghapus program "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
