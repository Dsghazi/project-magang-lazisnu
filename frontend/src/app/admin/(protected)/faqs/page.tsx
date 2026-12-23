"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Edit3,
  Eye,
  EyeOff,
  HelpCircle,
  Link2,
  Plus,
  Search,
  Trash2,
  X,
} from "@/components/icons";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";
import type { FaqItem } from "@/types";

const PRESET_CATEGORIES = [
  "Layanan Zakat, Infak, Sedekah & Fidyah (ZIS)",
  "Proses Donasi & Akun Donatur",
  "Bukti Setor Zakat (BSZ) & Legalitas",
  "Transparansi & Kantor Layanan",
];

const CUSTOM_CATEGORY_VALUE = "__custom__";

interface FaqFormState {
  categoryChoice: string;
  customCategory: string;
  question: string;
  answer: string;
  cta_label: string;
  cta_url: string;
  sort_order: string;
  is_active: boolean;
}

const EMPTY_FORM: FaqFormState = {
  categoryChoice: PRESET_CATEGORIES[0],
  customCategory: "",
  question: "",
  answer: "",
  cta_label: "",
  cta_url: "",
  sort_order: "0",
  is_active: true,
};

function FaqManagerContent() {
  const { showToast } = useToast();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [form, setForm] = useState<FaqFormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<FaqItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .getAdminFaqs()
      .then((res) => {
        if (!cancelled) {
          setFaqs(res.data || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(
            err instanceof ApiError ? err.message : "Gagal memuat daftar FAQ.",
            "error"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const filterCategories = useMemo(() => {
    const set = new Set<string>(PRESET_CATEGORIES);
    faqs.forEach((f) => {
      if (f.category?.trim()) set.add(f.category.trim());
    });
    return ["Semua", ...Array.from(set)];
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return faqs.filter((item) => {
      const cat = item.category?.trim() || "Umum";
      const matchCat = categoryFilter === "Semua" || cat === categoryFilter;
      const matchQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [faqs, categoryFilter, searchTerm]);

  const openCreateModal = () => {
    setEditingFaq(null);
    const nextOrder =
      faqs.length > 0
        ? Math.max(...faqs.map((f) => f.sort_order ?? 0)) + 1
        : 1;
    setForm({
      ...EMPTY_FORM,
      sort_order: String(nextOrder),
    });
    setModalOpen(true);
  };

  const openEditModal = (faq: FaqItem) => {
    setEditingFaq(faq);
    const cat = faq.category?.trim() || "";
    const isPreset = PRESET_CATEGORIES.includes(cat);
    setForm({
      categoryChoice: isPreset ? cat : CUSTOM_CATEGORY_VALUE,
      customCategory: isPreset ? "" : cat,
      question: faq.question,
      answer: faq.answer,
      cta_label: faq.cta_label || "",
      cta_url: faq.cta_url || "",
      sort_order: String(faq.sort_order ?? 0),
      is_active: faq.is_active !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCategory =
      form.categoryChoice === CUSTOM_CATEGORY_VALUE
        ? form.customCategory.trim()
        : form.categoryChoice.trim();

    if (!form.question.trim()) {
      showToast("Pertanyaan wajib diisi.", "error");
      return;
    }
    if (!form.answer.trim()) {
      showToast("Jawaban wajib diisi.", "error");
      return;
    }

    const payload = {
      category: resolvedCategory || null,
      question: form.question.trim(),
      answer: form.answer.trim(),
      cta_label: form.cta_label.trim() || null,
      cta_url: form.cta_url.trim() || null,
      sort_order: Math.max(0, Number(form.sort_order) || 0),
      is_active: form.is_active,
    };

    setSubmitting(true);
    try {
      if (editingFaq) {
        const res = await api.updateAdminFaq(editingFaq.id, payload);
        setFaqs((prev) =>
          prev
            .map((item) => (item.id === editingFaq.id ? res.data : item))
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id)
        );
        showToast("FAQ berhasil diperbarui.", "success");
      } else {
        const res = await api.createAdminFaq(payload);
        setFaqs((prev) =>
          [...prev, res.data].sort(
            (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id
          )
        );
        showToast("FAQ baru berhasil ditambahkan.", "success");
      }
      setModalOpen(false);
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : "Gagal menyimpan FAQ.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (faq: FaqItem) => {
    const nextActive = faq.is_active === false;
    try {
      const res = await api.updateAdminFaq(faq.id, { is_active: nextActive });
      setFaqs((prev) =>
        prev.map((item) => (item.id === faq.id ? res.data : item))
      );
      showToast(
        nextActive ? "FAQ diaktifkan di website." : "FAQ dinonaktifkan.",
        "info"
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : "Gagal mengubah status FAQ.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteAdminFaq(deleteTarget.id);
      setFaqs((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast("FAQ berhasil dihapus.", "success");
      setDeleteTarget(null);
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : "Gagal menghapus FAQ.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-xl text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-nu-green" />
            Kelola FAQ (Pertanyaan Umum)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Tambah, ubah, urutkan, dan atur visibilitas tanya-jawab yang tampil di halaman publik `/faq`.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          Tambah FAQ
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari pertanyaan, jawaban, atau kategori..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-10 pr-9 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-nu-green focus:ring-2 focus:ring-emerald-600/15"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="w-full md:w-72">
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {filterCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "Semua" ? "Semua Kategori" : cat}
                </option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Memuat daftar FAQ...
            </div>
          ) : filteredFaqs.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="font-heading font-bold text-sm text-slate-700">
                Tidak ada FAQ yang ditemukan
              </p>
              <p className="text-xs text-slate-400">
                Ubah kata kunci/kategori filter atau tambahkan FAQ baru.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4 w-16 text-center">Urutan</th>
                    <th className="py-3 px-4 w-56">Kategori</th>
                    <th className="py-3 px-4">Pertanyaan &amp; Cuplikan Jawaban</th>
                    <th className="py-3 px-4 w-28 text-center">Status</th>
                    <th className="py-3 px-4 w-44 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredFaqs.map((faq) => {
                    const isActive = faq.is_active !== false;
                    return (
                      <tr
                        key={faq.id}
                        className="hover:bg-slate-50/60 transition-colors align-top"
                      >
                        <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-600">
                          {faq.sort_order ?? 0}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant="emerald">
                            {faq.category || "Umum"}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 space-y-1 max-w-md wrap-anywhere">
                          <p className="font-heading font-bold text-slate-900 leading-snug wrap-anywhere">
                            {faq.question}
                          </p>
                          <p className="text-slate-500 line-clamp-2 leading-relaxed">
                            {faq.answer}
                          </p>
                          {faq.cta_label && faq.cta_url && (
                            <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-nu-green bg-emerald-50 px-2 py-0.5 rounded-md">
                              <Link2 className="w-3 h-3" />
                              {faq.cta_label} ({faq.cta_url})
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <Badge variant={isActive ? "emerald" : "slate"}>
                            {isActive ? "Aktif" : "Nonaktif"}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(faq)}
                              title={isActive ? "Nonaktifkan FAQ" : "Aktifkan FAQ"}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer transition"
                            >
                              {isActive ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5 text-nu-green" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(faq)}
                              title="Edit FAQ"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-nu-green hover:border-emerald-200 cursor-pointer transition"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(faq)}
                              title="Hapus FAQ"
                              className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200 cursor-pointer transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => {
          if (!submitting) setModalOpen(false);
        }}
        closeDisabled={submitting}
        title={editingFaq ? "Edit FAQ" : "Tambah FAQ Baru"}
        subtitle="Tanya-jawab aktif akan otomatis ditampilkan di halaman FAQ publik."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <Select
              label="Kategori FAQ"
              value={form.categoryChoice}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, categoryChoice: e.target.value }))
              }
            >
              {PRESET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value={CUSTOM_CATEGORY_VALUE}>+ Ketik Kategori Baru...</option>
            </Select>

            {form.categoryChoice === CUSTOM_CATEGORY_VALUE && (
              <Input
                label="Nama Kategori Baru"
                placeholder="Misal: Zakat Perusahaan & Lembaga"
                value={form.customCategory}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, customCategory: e.target.value }))
                }
              />
            )}
          </div>

          <Input
            label="Pertanyaan"
            required
            placeholder="Tulis pertanyaan yang sering diajukan..."
            value={form.question}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, question: e.target.value }))
            }
          />

          <Textarea
            label="Jawaban"
            required
            rows={4}
            placeholder="Tulis jawaban lengkap dan jelas..."
            value={form.answer}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, answer: e.target.value }))
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Teks Tombol Aksi (Opsional)"
              placeholder="Contoh: Gunakan Kalkulator Zakat"
              value={form.cta_label}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, cta_label: e.target.value }))
              }
            />
            <Input
              label="Tautan Tujuan (Opsional)"
              placeholder="Contoh: /kalkulator atau https://wa.me/..."
              value={form.cta_url}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, cta_url: e.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <Input
              label="Urutan Tampil"
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, sort_order: e.target.value }))
              }
            />

            <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 cursor-pointer bg-slate-50/60">
              <span className="text-xs font-semibold text-slate-700">
                Tampilkan di Website
              </span>
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                }
                className="w-4 h-4 accent-nu-green cursor-pointer"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={submitting}
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              {editingFaq ? "Simpan Perubahan" : "Simpan FAQ"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus FAQ?"
        description={`FAQ "${deleteTarget?.question || ""}" akan dihapus permanen dari database.`}
        confirmLabel="Ya, Hapus"
        variant="danger"
        loading={deleting}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function AdminFaqsPage() {
  return (
    <PermissionGuard permission="content.manage">
      <FaqManagerContent />
    </PermissionGuard>
  );
}
