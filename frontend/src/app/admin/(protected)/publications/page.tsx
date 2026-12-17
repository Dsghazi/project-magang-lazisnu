"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Camera,
  Edit3,
  Film,
  FolderOpen,
  Newspaper,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Input,
  Modal,
  Textarea,
} from "@/components/ui";
import type { AdminNewsItem, GalleryItem, NewsCategoryItem } from "@/types";

export default function AdminPublicationsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"news" | "categories" | "photo" | "video">("news");

  const [newsList, setNewsList] = useState<AdminNewsItem[]>([]);
  const [categories, setCategories] = useState<NewsCategoryItem[]>([]);
  const [galleries, setGalleries] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // News modal state
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<AdminNewsItem | null>(null);
  const [newsForm, setNewsForm] = useState({
    title: "",
    news_category_id: "" as string,
    summary: "",
    content: "",
    image_url: "",
    status: "published" as "published" | "draft",
    published_at: new Date().toISOString().slice(0, 10),
  });
  const [savingNews, setSavingNews] = useState(false);
  const [uploadingNewsImg, setUploadingNewsImg] = useState(false);

  // Category state
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  // Gallery modal state
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
  const [galleryForm, setGalleryForm] = useState({
    title: "",
    type: "photo" as "photo" | "video",
    media_url: "",
    caption: "",
    category: "Penyaluran ZIS",
    is_active: true,
  });
  const [savingGallery, setSavingGallery] = useState(false);
  const [uploadingGalleryImg, setUploadingGalleryImg] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "news"; item: AdminNewsItem }
    | { kind: "category"; item: NewsCategoryItem }
    | { kind: "gallery"; item: GalleryItem }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [nRes, cRes, gRes] = await Promise.all([
        api.getAdminNews(),
        api.getAdminNewsCategories(),
        api.getAdminGalleries(),
      ]);
      setNewsList(nRes.data);
      setCategories(cRes.data);
      setGalleries(gRes.data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat data publikasi.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  // News handlers
  const openCreateNews = () => {
    setEditingNews(null);
    setNewsForm({
      title: "",
      news_category_id: categories[0] ? String(categories[0].id) : "",
      summary: "",
      content: "",
      image_url: "",
      status: "published",
      published_at: new Date().toISOString().slice(0, 10),
    });
    setNewsModalOpen(true);
  };

  const openEditNews = (n: AdminNewsItem) => {
    setEditingNews(n);
    setNewsForm({
      title: n.title,
      news_category_id: n.news_category_id ? String(n.news_category_id) : "",
      summary: n.summary,
      content: n.content,
      image_url: n.image_url || "",
      status: n.status,
      published_at: n.published_at || new Date().toISOString().slice(0, 10),
    });
    setNewsModalOpen(true);
  };

  const handleNewsImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingNewsImg(true);
    try {
      const res = await api.uploadAdminPublicationImage(file, "news");
      setNewsForm((prev) => ({ ...prev, image_url: res.data.url }));
      showToast("Foto berita berhasil diunggah.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengunggah foto berita.",
        "error"
      );
    } finally {
      setUploadingNewsImg(false);
    }
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNews(true);
    try {
      const payload = {
        title: newsForm.title,
        news_category_id: newsForm.news_category_id
          ? Number(newsForm.news_category_id)
          : null,
        summary: newsForm.summary,
        content: newsForm.content,
        image_url: newsForm.image_url || undefined,
        status: newsForm.status,
        published_at: newsForm.published_at,
      };

      if (editingNews) {
        const res = await api.updateAdminNews(editingNews.id, payload);
        setNewsList((prev) =>
          prev.map((n) => (n.id === editingNews.id ? res.data : n))
        );
        showToast("Artikel berita berhasil diperbarui.", "success");
      } else {
        const res = await api.createAdminNews(payload);
        setNewsList((prev) => [res.data, ...prev]);
        showToast("Artikel berita baru berhasil diterbitkan.", "success");
      }
      setNewsModalOpen(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan berita.",
        "error"
      );
    } finally {
      setSavingNews(false);
    }
  };

  // Category handlers
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setSavingCat(true);
    try {
      const res = await api.createAdminNewsCategory({
        name: catName.trim(),
        description: catDesc.trim() || undefined,
      });
      setCategories((prev) => [...prev, res.data]);
      setCatName("");
      setCatDesc("");
      showToast("Kategori berita ditambahkan.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menambah kategori.",
        "error"
      );
    } finally {
      setSavingCat(false);
    }
  };

  // Gallery handlers
  const openCreateGallery = (type: "photo" | "video") => {
    setEditingGallery(null);
    setGalleryForm({
      title: "",
      type,
      media_url: "",
      caption: "",
      category: type === "photo" ? "Penyaluran ZIS" : "Dokumentasi Video",
      is_active: true,
    });
    setGalleryModalOpen(true);
  };

  const openEditGallery = (g: GalleryItem) => {
    setEditingGallery(g);
    setGalleryForm({
      title: g.title,
      type: g.type,
      media_url: g.media_url,
      caption: g.caption || "",
      category: g.category || "",
      is_active: g.is_active,
    });
    setGalleryModalOpen(true);
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGalleryImg(true);
    try {
      const res = await api.uploadAdminPublicationImage(file, "galleries");
      setGalleryForm((prev) => ({ ...prev, media_url: res.data.url }));
      showToast("Foto galeri berhasil diunggah.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengunggah foto galeri.",
        "error"
      );
    } finally {
      setUploadingGalleryImg(false);
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGallery(true);
    try {
      if (editingGallery) {
        const res = await api.updateAdminGallery(editingGallery.id, galleryForm);
        setGalleries((prev) =>
          prev.map((g) => (g.id === editingGallery.id ? res.data : g))
        );
        showToast("Item galeri berhasil diperbarui.", "success");
      } else {
        const res = await api.createAdminGallery(galleryForm);
        setGalleries((prev) => [res.data, ...prev]);
        showToast("Item galeri berhasil ditambahkan.", "success");
      }
      setGalleryModalOpen(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan galeri.",
        "error"
      );
    } finally {
      setSavingGallery(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === "news") {
        await api.deleteAdminNews(deleteTarget.item.id);
        setNewsList((prev) => prev.filter((n) => n.id !== deleteTarget.item.id));
        showToast("Berita dihapus.", "success");
      } else if (deleteTarget.kind === "category") {
        await api.deleteAdminNewsCategory(deleteTarget.item.id);
        setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.item.id));
        showToast("Kategori berita dihapus.", "success");
      } else {
        await api.deleteAdminGallery(deleteTarget.item.id);
        setGalleries((prev) => prev.filter((g) => g.id !== deleteTarget.item.id));
        showToast("Item galeri dihapus.", "success");
      }
      setDeleteTarget(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus item.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const photos = galleries.filter((g) => g.type === "photo");
  const videos = galleries.filter((g) => g.type === "video");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-extrabold text-slate-900">
            Publikasi: Berita, Galeri Foto &amp; Video
          </h2>
          <p className="text-xs text-slate-500">
            Kelola kanal berita NU Care-LAZISNU Jombang, kategori berita, dokumentasi foto, dan tautan video YouTube.
          </p>
        </div>
        {tab === "news" && (
          <Button size="sm" onClick={openCreateNews}>
            <Plus className="w-4 h-4" />
            Tulis Berita Baru
          </Button>
        )}
        {tab === "photo" && (
          <Button size="sm" onClick={() => openCreateGallery("photo")}>
            <Plus className="w-4 h-4" />
            Tambah Foto Kegiatan
          </Button>
        )}
        {tab === "video" && (
          <Button size="sm" onClick={() => openCreateGallery("video")}>
            <Plus className="w-4 h-4" />
            Tambah Video YouTube
          </Button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["news", `Berita (${newsList.length})`, Newspaper],
            ["categories", `Kategori Berita (${categories.length})`, FolderOpen],
            ["photo", `Galeri Foto (${photos.length})`, Camera],
            ["video", `Galeri Video (${videos.length})`, Film],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              tab === id
                ? "bg-[#006837] text-white border-[#006837]"
                : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-56 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <>
          {/* Tab 1: Berita */}
          {tab === "news" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {newsList.map((n) => (
                <Card key={n.id} className="overflow-hidden flex flex-col">
                  <div className="h-36 bg-slate-100 overflow-hidden">
                    {n.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={n.image_url}
                        alt={n.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                        Tanpa Gambar
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="emerald">{n.category_name}</Badge>
                        <Badge variant={n.status === "published" ? "sky" : "slate"}>
                          {n.status}
                        </Badge>
                      </div>
                      <h3 className="font-heading font-bold text-sm text-slate-900 line-clamp-2">
                        {n.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{n.summary}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-slate-400">{n.published_at}</span>
                      <div className="flex items-center gap-1.5">
                        <Button size="xs" variant="outline" onClick={() => openEditNews(n)}>
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => setDeleteTarget({ kind: "news", item: n })}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Tab 2: Kategori Berita */}
          {tab === "categories" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <Card>
                <CardContent className="p-4">
                  <form onSubmit={handleCreateCategory} className="space-y-3">
                    <h3 className="font-heading font-bold text-sm text-slate-900">
                      Tambah Kategori Berita
                    </h3>
                    <Input
                      label="Nama Kategori"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="Contoh: Kemanusiaan"
                      required
                    />
                    <Input
                      label="Keterangan (Opsional)"
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                    />
                    <Button type="submit" size="sm" fullWidth loading={savingCat}>
                      Tambah Kategori
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardContent className="p-0 divide-y divide-slate-100">
                  {categories.map((c) => (
                    <div
                      key={c.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{c.name}</p>
                        <p className="text-[11px] text-slate-500">
                          Slug: <code className="font-mono">{c.slug}</code> •{" "}
                          {c.news_count ?? 0} artikel
                        </p>
                      </div>
                      <Button
                        size="xs"
                        variant="ghost"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeleteTarget({ kind: "category", item: c })}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Tab 3 & 4: Galeri Foto & Video */}
          {(tab === "photo" || tab === "video") && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(tab === "photo" ? photos : videos).map((g) => (
                <Card key={g.id} className="overflow-hidden flex flex-col">
                  {g.type === "photo" ? (
                    <div className="h-40 bg-slate-100 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={g.media_url}
                        alt={g.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-900 text-white flex items-center gap-2.5 text-xs">
                      <Film className="w-5 h-5 text-amber-400 shrink-0" />
                      <span className="truncate font-mono text-[11px] text-emerald-200">
                        {g.media_url}
                      </span>
                    </div>
                  )}
                  <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <Badge variant="emerald">{g.category || g.type}</Badge>
                        <Badge variant={g.is_active ? "sky" : "slate"}>
                          {g.is_active ? "Aktif" : "Arsip"}
                        </Badge>
                      </div>
                      <h3 className="font-heading font-bold text-sm text-slate-900 line-clamp-2">
                        {g.title}
                      </h3>
                      {g.caption && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {g.caption}
                        </p>
                      )}
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex justify-end gap-1.5">
                      <Button size="xs" variant="outline" onClick={() => openEditGallery(g)}>
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="xs"
                        variant="ghost"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeleteTarget({ kind: "gallery", item: g })}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* News Modal */}
      <Modal
        open={newsModalOpen}
        onClose={() => setNewsModalOpen(false)}
        closeDisabled={savingNews || uploadingNewsImg}
        title={editingNews ? "Edit Artikel Berita" : "Tulis Artikel Berita Baru"}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveNews} className="space-y-3.5">
          <Input
            label="Judul Berita"
            value={newsForm.title}
            onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Kategori
              </label>
              <select
                value={newsForm.news_category_id}
                onChange={(e) =>
                  setNewsForm({ ...newsForm, news_category_id: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:border-[#006837]"
              >
                <option value="">Umum</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                value={newsForm.status}
                onChange={(e) =>
                  setNewsForm({
                    ...newsForm,
                    status: e.target.value as "published" | "draft",
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:border-[#006837]"
              >
                <option value="published">Terbit (Published)</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <Input
              label="Tanggal Terbit"
              type="date"
              value={newsForm.published_at}
              onChange={(e) =>
                setNewsForm({ ...newsForm, published_at: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Input
              label="URL Gambar Berita"
              value={newsForm.image_url}
              onChange={(e) =>
                setNewsForm({ ...newsForm, image_url: e.target.value })
              }
              placeholder="https://... atau unggah file di bawah"
            />
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#006837] bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-emerald-100">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingNewsImg ? "Mengunggah..." : "Unggah Foto Berita"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleNewsImageUpload}
                className="sr-only"
              />
            </label>
          </div>

          <Textarea
            label="Ringkasan Berita"
            rows={2}
            value={newsForm.summary}
            onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
            required
          />
          <Textarea
            label="Isi Artikel Lengkap"
            rows={5}
            value={newsForm.content}
            onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
            required
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setNewsModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={savingNews}>
              {editingNews ? "Simpan Berita" : "Terbitkan Berita"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Gallery Modal */}
      <Modal
        open={galleryModalOpen}
        onClose={() => setGalleryModalOpen(false)}
        closeDisabled={savingGallery || uploadingGalleryImg}
        title={
          editingGallery
            ? `Edit ${galleryForm.type === "photo" ? "Foto" : "Video"}`
            : `Tambah ${galleryForm.type === "photo" ? "Foto Kegiatan" : "Video YouTube"}`
        }
      >
        <form onSubmit={handleSaveGallery} className="space-y-3.5">
          <Input
            label="Judul Dokumentasi"
            value={galleryForm.title}
            onChange={(e) =>
              setGalleryForm({ ...galleryForm, title: e.target.value })
            }
            required
          />

          {galleryForm.type === "photo" ? (
            <div className="space-y-2">
              <Input
                label="URL Foto"
                value={galleryForm.media_url}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, media_url: e.target.value })
                }
                required
              />
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#006837] bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-emerald-100">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingGalleryImg ? "Mengunggah..." : "Unggah File Foto"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryUpload}
                  className="sr-only"
                />
              </label>
            </div>
          ) : (
            <Input
              label="Tautan Video YouTube"
              value={galleryForm.media_url}
              onChange={(e) =>
                setGalleryForm({ ...galleryForm, media_url: e.target.value })
              }
              placeholder="https://www.youtube.com/watch?v=..."
              required
            />
          )}

          <Input
            label="Kategori"
            value={galleryForm.category}
            onChange={(e) =>
              setGalleryForm({ ...galleryForm, category: e.target.value })
            }
          />
          <Textarea
            label="Keterangan / Caption"
            rows={2}
            value={galleryForm.caption}
            onChange={(e) =>
              setGalleryForm({ ...galleryForm, caption: e.target.value })
            }
          />
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={galleryForm.is_active}
              onChange={(e) =>
                setGalleryForm({ ...galleryForm, is_active: e.target.checked })
              }
              className="rounded accent-[#006837]"
            />
            <span>Tampilkan di halaman Galeri publik</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setGalleryModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" loading={savingGallery}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Konfirmasi Hapus"
        description="Anda yakin ingin menghapus data publikasi ini?"
      />
    </div>
  );
}
