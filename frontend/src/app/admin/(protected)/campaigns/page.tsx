"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Edit3,
  Filter,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from "@/components/icons";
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
  Pagination,
  ProgressBar,
  Textarea,
} from "@/components/ui";
import { calcProgress, formatRupiah } from "@/lib/format";
import type { AdminCampaignItem } from "@/types";

const CATEGORIES = ["Yatim & Dhuafa", "Zakat", "Bencana", "UMKM", "Pendidikan", "Kesehatan"];
const ITEMS_PER_PAGE = 6;

type StatusFilter = "all" | "active" | "inactive" | "completed" | "draft";

const STATUS_LABELS: Record<AdminCampaignItem["status"], string> = {
  active: "Aktif",
  completed: "Selesai",
  draft: "Draft",
};

interface CampaignFormState {
  title: string;
  category: string;
  location: string;
  badge: string;
  image_url: string;
  show_overlay_text: boolean;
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
  show_overlay_text: true,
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

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [pageState, setPageState] = useState({ key: "all|Semua|", page: 1 });
  const listTopRef = useRef<HTMLDivElement>(null);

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
      show_overlay_text: c.show_overlay_text !== false,
      story: c.story || "",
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

  const filterKey = `${statusFilter}|${categoryFilter}|${searchQuery.trim().toLowerCase()}`;
  const rawPage = pageState.key === filterKey ? pageState.page : 1;

  const availableCategories = useMemo(() => {
    const set = new Set<string>(CATEGORIES);
    campaigns.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return ["Semua", ...Array.from(set)];
  }, [campaigns]);

  const statusCounts = useMemo(() => {
    const active = campaigns.filter((c) => c.status === "active").length;
    const completed = campaigns.filter((c) => c.status === "completed").length;
    const draft = campaigns.filter((c) => c.status === "draft").length;
    return {
      all: campaigns.length,
      active,
      inactive: completed + draft,
      completed,
      draft,
    };
  }, [campaigns]);

  const statusMatchedCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      if (statusFilter === "active") return c.status === "active";
      if (statusFilter === "inactive") return c.status !== "active";
      if (statusFilter === "completed") return c.status === "completed";
      if (statusFilter === "draft") return c.status === "draft";
      return true;
    });
  }, [campaigns, statusFilter]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return statusMatchedCampaigns.filter((c) => {
      if (categoryFilter !== "Semua" && c.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return `${c.title} ${c.location} ${c.category} ${c.badge || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [statusMatchedCampaigns, categoryFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredCampaigns.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(rawPage, totalPages);
  const paginatedCampaigns = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCampaigns.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCampaigns, currentPage]);

  const hasActiveFilters =
    statusFilter !== "all" || categoryFilter !== "Semua" || searchQuery.trim().length > 0;

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("Semua");
    setPageState({ key: "all|Semua|", page: 1 });
  };

  const handlePageChange = (page: number) => {
    setPageState({ key: filterKey, page });
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-slate-900">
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

      <div ref={listTopRef} className="scroll-mt-20">
        <Card>
          <CardContent className="p-4 space-y-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mr-1">
                  <Filter className="w-3.5 h-3.5 text-nu-green" />
                  Status:
                </span>
                {(
                  [
                    { id: "all", label: "Semua", count: statusCounts.all },
                    { id: "active", label: "Aktif", count: statusCounts.active },
                    { id: "inactive", label: "Tidak Aktif", count: statusCounts.inactive },
                    { id: "completed", label: "Selesai", count: statusCounts.completed },
                    { id: "draft", label: "Draft", count: statusCounts.draft },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-nu-green text-white border-nu-green shadow-xs"
                          : "bg-white text-slate-600 border-slate-200 hover:border-nu-green hover:text-nu-green"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 w-full lg:w-72">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari judul atau lokasi..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white pl-9 pr-8 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-nu-green transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Hapus pencarian"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {hasActiveFilters && (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={resetFilters}
                    title="Reset semua filter"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </Button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-500 shrink-0">
                Kategori:
              </span>
              {availableCategories.map((cat) => {
                const count =
                  cat === "Semua"
                    ? statusMatchedCampaigns.length
                    : statusMatchedCampaigns.filter((c) => c.category === cat).length;
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`cat-pill inline-flex items-center gap-1.5 cursor-pointer ${
                      active ? "active" : ""
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 rounded-full ${
                        active
                          ? "bg-white/25 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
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
      ) : filteredCampaigns.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-2.5">
            <p className="font-heading font-bold text-sm text-slate-700">
              Tidak ada program donasi yang sesuai filter
            </p>
            <p className="text-xs text-slate-500">
              Ubah kategori, status aktif/tidak aktif, atau kata kunci pencarian Anda.
            </p>
            {hasActiveFilters && (
              <div className="pt-1">
                <Button size="xs" variant="secondary" onClick={resetFilters}>
                  <RotateCcw className="w-3.5 h-3.5" />
                  Tampilkan Semua Program
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {paginatedCampaigns.map((c) => {
              const pct = calcProgress(c.collected_amount, c.target_amount);
              return (
                <Card key={c.id} className="overflow-hidden">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex gap-3.5">
                      <div className="w-24 h-24 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                        {c.image_url ? (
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
                          <Badge
                            variant={
                              c.status === "active"
                                ? "emerald"
                                : c.status === "completed"
                                  ? "sky"
                                  : "slate"
                            }
                          >
                            {STATUS_LABELS[c.status] || c.status}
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
                        <strong className="text-nu-green">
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
                        className="inline-flex items-center gap-1 text-xs font-semibold text-nu-green hover:underline cursor-pointer"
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

          <Card>
            <CardContent className="px-4 py-3">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredCampaigns.length}
                itemsPerPage={ITEMS_PER_PAGE}
                itemLabel="program donasi"
                onPageChange={handlePageChange}
                className="pt-0"
              />
            </CardContent>
          </Card>
        </div>
      )}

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
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:border-nu-green"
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
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:border-nu-green"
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
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-nu-green bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-emerald-100 transition">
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
            label="Cerita & Deskripsi Penyaluran (Opsional)"
            rows={4}
            value={form.story}
            onChange={(e) => setForm({ ...form, story: e.target.value })}
            placeholder="Boleh dikosongkan apabila informasi program sudah cukup jelas pada poster/gambar kampanye..."
          />

          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.show_overlay_text}
                onChange={(e) =>
                  setForm({ ...form, show_overlay_text: e.target.checked })
                }
                className="rounded accent-nu-green"
              />
              <span>Tampilkan badge/teks di atas gambar kampanye</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_urgent}
                onChange={(e) => setForm({ ...form, is_urgent: e.target.checked })}
                className="rounded accent-nu-green"
              />
              <span>Tandai Mendesak (Darurat)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="rounded accent-nu-green"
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

      <Modal
        open={Boolean(updateTarget)}
        onClose={() => setUpdateTarget(null)}
        closeDisabled={savingUpdate}
        title={`Kabar Penyaluran - ${updateTarget?.title || ""}`}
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
