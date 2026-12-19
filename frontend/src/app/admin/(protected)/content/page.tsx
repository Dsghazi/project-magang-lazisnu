"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Building2,
  Edit3,
  Layers,
  Plus,
  Save,
  Trash2,
  Users,
} from "@/components/icons";
import { api } from "@/lib/api";
import { normalizeThemeClasses } from "@/lib/format";
import { useToast } from "@/context/ToastContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Modal,
  Textarea,
} from "@/components/ui";
import type {
  AdminContentBundle,
  BannerItem,
  ImpactStatisticItem,
  OrganizationMemberItem,
} from "@/types";

export default function AdminContentPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"profiles" | "members" | "home">("profiles");
  const [bundle, setBundle] = useState<AdminContentBundle>({
    profiles: [],
    members: [],
    banners: [],
    statistics: [],
  });
  const [loading, setLoading] = useState(true);

  const [profileForms, setProfileForms] = useState<
    Record<string, { title: string; content: string }>
  >({});
  const [savingSection, setSavingSection] = useState<string | null>(null);

  const [divisionFilter, setDivisionFilter] = useState<string>("Semua");

  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<
    (OrganizationMemberItem & { sort_order: number; is_active: boolean }) | null
  >(null);
  const [memberForm, setMemberForm] = useState({
    name: "",
    position: "",
    division: "PCNU Kab. Jombang",
    sort_order: 1,
    is_active: true,
  });
  const [savingMember, setSavingMember] = useState(false);

  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<
    (BannerItem & { sort_order: number; is_active: boolean }) | null
  >(null);
  const [bannerForm, setBannerForm] = useState({
    tag: "",
    title: "",
    subtitle: "",
    cta_text: "Selengkapnya",
    action_type: "url" as "campaign" | "kalkulator" | "url",
    campaign_slug: "",
    cta_link: "/kampanye",
    bg_gradient: "from-nu-green-dark to-nu-green",
    image_url: "",
    show_text: true,
    sort_order: 1,
    is_active: true,
  });
  const [savingBanner, setSavingBanner] = useState(false);
  const [uploadingBannerImage, setUploadingBannerImage] = useState(false);

  const [statModalOpen, setStatModalOpen] = useState(false);
  const [editingStat, setEditingStat] = useState<
    (ImpactStatisticItem & { sort_order: number; is_active: boolean }) | null
  >(null);
  const [statForm, setStatForm] = useState({
    label: "",
    value: "",
    unit: "",
    sort_order: 1,
    is_active: true,
  });
  const [savingStat, setSavingStat] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "member"; id: number }
    | { kind: "banner"; id: number | string }
    | { kind: "stat"; id: number | string }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const loadContent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminContent();
      setBundle(res.data);
      const map: Record<string, { title: string; content: string }> = {
        tentang: { title: "Tentang NU Care-LAZISNU Kabupaten Jombang", content: "" },
        visi: { title: "Visi Lembaga", content: "" },
        misi: { title: "Misi Lembaga", content: "" },
      };
      res.data.profiles.forEach((p) => {
        map[p.section_key] = { title: p.title, content: p.content };
      });
      setProfileForms(map);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat data konten & beranda.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadContent();
    }, 0);
    return () => clearTimeout(t);
  }, [loadContent]);

  const handleSaveProfile = async (sectionKey: string) => {
    const form = profileForms[sectionKey];
    if (!form) return;
    setSavingSection(sectionKey);
    try {
      await api.updateAdminProfileSection(sectionKey, form);
      showToast(`Konten ${sectionKey} berhasil disimpan.`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan profil lembaga.",
        "error"
      );
    } finally {
      setSavingSection(null);
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMember(true);
    try {
      if (editingMember) {
        await api.updateAdminMember(editingMember.id, memberForm);
        showToast("Data pengurus diperbarui.", "success");
      } else {
        await api.createAdminMember(memberForm);
        showToast("Pengurus baru ditambahkan.", "success");
      }
      setMemberModalOpen(false);
      await loadContent();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan pengurus.",
        "error"
      );
    } finally {
      setSavingMember(false);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      if (editingBanner) {
        await api.updateAdminBanner(editingBanner.id, bannerForm);
        showToast("Banner beranda diperbarui.", "success");
      } else {
        await api.createAdminBanner(bannerForm);
        showToast("Banner beranda ditambahkan.", "success");
      }
      setBannerModalOpen(false);
      await loadContent();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan banner.",
        "error"
      );
    } finally {
      setSavingBanner(false);
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showToast("Format foto harus JPG, PNG, atau WEBP.", "error");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran foto maksimal 5 MB.", "error");
      e.target.value = "";
      return;
    }

    setUploadingBannerImage(true);
    try {
      const res = await api.uploadAdminBannerImage(file);
      setBannerForm((prev) => ({ ...prev, image_url: res.data.url }));
      showToast("Foto banner berhasil diunggah.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal mengunggah foto banner.", "error");
    } finally {
      setUploadingBannerImage(false);
      e.target.value = "";
    }
  };

  const handleSaveStat = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStat(true);
    try {
      if (editingStat) {
        await api.updateAdminStatistic(editingStat.id, statForm);
        showToast("Statistik dampak diperbarui.", "success");
      } else {
        await api.createAdminStatistic(statForm);
        showToast("Statistik dampak ditambahkan.", "success");
      }
      setStatModalOpen(false);
      await loadContent();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan statistik.",
        "error"
      );
    } finally {
      setSavingStat(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === "member") {
        await api.deleteAdminMember(deleteTarget.id);
      } else if (deleteTarget.kind === "banner") {
        await api.deleteAdminBanner(deleteTarget.id);
      } else {
        await api.deleteAdminStatistic(deleteTarget.id);
      }
      showToast("Data berhasil dihapus.", "success");
      setDeleteTarget(null);
      await loadContent();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus data.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-bold text-slate-900">
          Tentang Kami, Struktur Organisasi, Banner &amp; Dampak
        </h2>
        <p className="text-xs text-slate-500">
          Kelola Profil Lembaga, Visi-Misi, Pengurus PCNU/UPZ MWC/JPZIS, Banner Beranda, dan Statistik Jangkauan Manfaat.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["profiles", "Profil, Visi & Misi", Building2],
            ["members", `Struktur Organisasi (${bundle.members.length})`, Users],
            ["home", "Banner Beranda & Statistik Dampak", Layers],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              tab === id
                ? "bg-nu-green text-white border-nu-green"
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
          {tab === "profiles" && (
            <div className="space-y-4">
              {(["tentang", "visi", "misi"] as const).map((key) => {
                const form = profileForms[key] || { title: key, content: "" };
                return (
                  <Card key={key}>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="capitalize">Bagian: {key}</CardTitle>
                        <CardDescription>
                          Ditampilkan pada halaman Tentang Kami &amp; Profil Lembaga.
                        </CardDescription>
                      </div>
                      <Button
                        size="sm"
                        loading={savingSection === key}
                        onClick={() => handleSaveProfile(key)}
                      >
                        <Save className="w-4 h-4" />
                        Simpan
                      </Button>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Input
                        label="Judul Bagian"
                        value={form.title}
                        onChange={(e) =>
                          setProfileForms((prev) => ({
                            ...prev,
                            [key]: { ...form, title: e.target.value },
                          }))
                        }
                      />
                      <Textarea
                        label="Isi Konten"
                        rows={key === "misi" ? 4 : 3}
                        value={form.content}
                        onChange={(e) =>
                          setProfileForms((prev) => ({
                            ...prev,
                            [key]: { ...form, content: e.target.value },
                          }))
                        }
                      />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {tab === "members" && (() => {
            const divisionList: { name: string; count: number }[] = [];
            const countMap = new Map<string, number>();
            for (const m of bundle.members) {
              const div = m.division?.trim() || "Lainnya";
              countMap.set(div, (countMap.get(div) || 0) + 1);
            }
            for (const [name, count] of countMap.entries()) {
              divisionList.push({ name, count });
            }
            const visibleMembers =
              divisionFilter === "Semua"
                ? bundle.members
                : bundle.members.filter(
                    (m) => (m.division?.trim() || "Lainnya") === divisionFilter
                  );

            return (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDivisionFilter("Semua")}
                      className={`cat-pill cursor-pointer ${
                        divisionFilter === "Semua" ? "active" : ""
                      }`}
                    >
                      Semua ({bundle.members.length})
                    </button>
                    {divisionList.map((d) => (
                      <button
                        key={d.name}
                        type="button"
                        onClick={() => setDivisionFilter(d.name)}
                        className={`cat-pill cursor-pointer ${
                          divisionFilter === d.name ? "active" : ""
                        }`}
                      >
                        {d.name} ({d.count})
                      </button>
                    ))}
                  </div>

                  <Button
                    size="sm"
                    className="shrink-0 self-end sm:self-auto"
                    onClick={() => {
                      setEditingMember(null);
                      setMemberForm({
                        name: "",
                        position: "",
                        division:
                          divisionFilter !== "Semua"
                            ? divisionFilter
                            : "Pengurus Harian Inti",
                        sort_order: bundle.members.length + 1,
                        is_active: true,
                      });
                      setMemberModalOpen(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Pengurus
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visibleMembers.map((m) => (
                    <Card key={m.id}>
                      <CardContent className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-heading font-bold text-sm text-slate-900">
                              {m.name}
                            </p>
                            <p className="text-xs font-semibold text-nu-green">
                              {m.position}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {m.division || "PCNU Jombang"}
                            </p>
                          </div>
                          <Badge variant={m.is_active ? "emerald" : "slate"}>
                            #{m.sort_order}
                          </Badge>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex justify-end gap-1.5">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setEditingMember(m);
                              setMemberForm({
                                name: m.name,
                                position: m.position,
                                division: m.division || "",
                                sort_order: m.sort_order,
                                is_active: m.is_active,
                              });
                              setMemberModalOpen(true);
                            }}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="xs"
                            variant="ghost"
                            className="text-rose-600 hover:bg-rose-50"
                            onClick={() => setDeleteTarget({ kind: "member", id: m.id })}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })()}

          {tab === "home" && (
            <div className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Banner Utama Beranda</CardTitle>
                    <CardDescription>
                      Slider hero di bagian atas halaman utama portal publik.
                    </CardDescription>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingBanner(null);
                      setBannerForm({
                        tag: "Program Unggulan",
                        title: "",
                        subtitle: "",
                        cta_text: "Donasi Sekarang",
                        action_type: "url",
                        campaign_slug: "",
                        cta_link: "/kampanye",
                        bg_gradient: "from-nu-green-dark to-nu-green",
                        image_url: "",
                        show_text: true,
                        sort_order: bundle.banners.length + 1,
                        is_active: true,
                      });
                      setBannerModalOpen(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Banner
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {bundle.banners.map((b) => (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {b.image_url && (
                          <img
                            src={b.image_url}
                            alt=""
                            className="h-16 w-24 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        )}
                        <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {b.tag && <Badge variant="emerald">{b.tag}</Badge>}
                          <Badge variant={b.is_active ? "sky" : "slate"}>
                            {b.is_active ? "Aktif" : "Nonaktif"}
                          </Badge>
                          {b.show_text === false && (
                            <Badge variant="amber">Gambar Saja</Badge>
                          )}
                        </div>
                        <p className="font-heading font-bold text-sm text-slate-900">
                          {b.title}
                        </p>
                        {b.subtitle && <p className="text-slate-500">{b.subtitle}</p>}
                        <p className="text-[11px] font-medium text-nu-green truncate">
                          Link: {b.cta_link || (b.action_type === "kalkulator" ? "/kalkulator" : b.campaign_slug ? `/kampanye/${b.campaign_slug}` : "/kampanye")}
                        </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            setEditingBanner(b);
                            setBannerForm({
                              tag: b.tag || "",
                              title: b.title || "",
                              subtitle: b.subtitle || "",
                              cta_text: b.cta_text || "",
                              action_type: (b.action_type as "campaign" | "kalkulator" | "url") || "url",
                              campaign_slug: b.campaign_slug || "",
                              cta_link: b.cta_link || (b.action_type === "kalkulator" ? "/kalkulator" : b.campaign_slug ? `/kampanye/${b.campaign_slug}` : ""),
                              bg_gradient: normalizeThemeClasses(b.bg_gradient || "from-nu-green-dark to-nu-green"),
                              image_url: b.image_url || "",
                              show_text: b.show_text !== false,
                              sort_order: b.sort_order,
                              is_active: b.is_active,
                            });
                            setBannerModalOpen(true);
                          }}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => setDeleteTarget({ kind: "banner", id: b.id })}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-nu-green" />
                      Statistik Jangkauan Dampak
                    </CardTitle>
                    <CardDescription>
                      Angka penerima manfaat, wilayah/kecamatan, dan donatur pada kartu hijau beranda.
                    </CardDescription>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingStat(null);
                      setStatForm({
                        label: "",
                        value: "",
                        unit: "",
                        sort_order: bundle.statistics.length + 1,
                        is_active: true,
                      });
                      setStatModalOpen(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Statistik
                  </Button>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {bundle.statistics.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <p className="font-heading text-xl font-bold tabular-nums text-nu-green">
                        {s.value}
                      </p>
                      <p className="text-xs font-bold text-slate-800">{s.label}</p>
                      <div className="flex justify-end gap-1 pt-1">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            setEditingStat(s);
                            setStatForm({
                              label: s.label,
                              value: s.value,
                              unit: s.unit || "",
                              sort_order: s.sort_order,
                              is_active: s.is_active,
                            });
                            setStatModalOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          className="text-rose-600"
                          onClick={() => setDeleteTarget({ kind: "stat", id: s.id })}
                        >
                          Hapus
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}

      <Modal
        open={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        closeDisabled={savingMember}
        title={editingMember ? "Edit Pengurus" : "Tambah Pengurus Baru"}
      >
        <form onSubmit={handleSaveMember} className="space-y-3">
          <Input
            label="Nama Lengkap"
            value={memberForm.name}
            onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
            required
          />
          <Input
            label="Jabatan"
            value={memberForm.position}
            onChange={(e) => setMemberForm({ ...memberForm, position: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Divisi / Unit (PCNU, UPZ MWC, JPZIS)"
              value={memberForm.division}
              onChange={(e) => setMemberForm({ ...memberForm, division: e.target.value })}
            />
            <Input
              label="Urutan"
              type="number"
              min={0}
              value={memberForm.sort_order}
              onChange={(e) =>
                setMemberForm({ ...memberForm, sort_order: Number(e.target.value || 0) })
              }
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setMemberModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={savingMember}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={bannerModalOpen}
        onClose={() => setBannerModalOpen(false)}
        closeDisabled={savingBanner || uploadingBannerImage}
        title={editingBanner ? "Edit Banner Beranda" : "Tambah Banner Beranda"}
      >
        <form onSubmit={handleSaveBanner} className="space-y-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={bannerForm.show_text}
              onChange={(e) =>
                setBannerForm({ ...bannerForm, show_text: e.target.checked })
              }
              className="rounded accent-nu-green"
            />
            <span>Tampilkan teks &amp; tombol CTA di atas gambar banner</span>
          </label>
          {bannerForm.show_text && (
            <>
              <Input
                label="Judul Banner"
                value={bannerForm.title}
                onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Tag Label (Opsional)"
                  value={bannerForm.tag}
                  onChange={(e) => setBannerForm({ ...bannerForm, tag: e.target.value })}
                  placeholder="Program Unggulan"
                />
                <Input
                  label="Teks Tombol CTA (Opsional)"
                  value={bannerForm.cta_text}
                  onChange={(e) => setBannerForm({ ...bannerForm, cta_text: e.target.value })}
                  placeholder="Donasi Sekarang"
                />
              </div>
              <Textarea
                label="Subjudul (Opsional)"
                rows={2}
                value={bannerForm.subtitle}
                onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
              />
            </>
          )}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Foto Banner (JPG/PNG/WEBP, maks. 5 MB)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleBannerUpload}
              disabled={uploadingBannerImage}
              className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-nu-green hover:file:bg-emerald-100"
            />
            {uploadingBannerImage && <p className="text-xs text-slate-500">Mengunggah foto...</p>}
            {bannerForm.image_url && (
              <div className="space-y-1">
                <img src={bannerForm.image_url} alt="Pratinjau banner" className="h-28 w-full rounded-xl object-cover border border-slate-200" />
                <button
                  type="button"
                  onClick={() => setBannerForm((prev) => ({ ...prev, image_url: "" }))}
                  className="text-xs font-semibold text-rose-600"
                >
                  Hapus foto
                </button>
              </div>
            )}
          </div>
          <Input
            label="URL Tujuan CTA / Banner (Link Langsung)"
            value={bannerForm.cta_link}
            onChange={(e) => setBannerForm({ ...bannerForm, cta_link: e.target.value })}
            placeholder="/kampanye/idul-yatama-1448 atau https://lazisnujombang.org/..."
            hint="Isi path internal (/kalkulator, /kampanye/slug, /npwz) atau tautan eksternal https://..."
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Mode Aksi
              </label>
              <select
                value={bannerForm.action_type}
                onChange={(e) => {
                  const nextType = e.target.value as "campaign" | "kalkulator" | "url";
                  setBannerForm((prev) => ({
                    ...prev,
                    action_type: nextType,
                    cta_link:
                      nextType === "kalkulator"
                        ? "/kalkulator"
                        : nextType === "campaign" && prev.campaign_slug
                          ? `/kampanye/${prev.campaign_slug}`
                          : prev.cta_link,
                  }));
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              >
                <option value="url">URL Langsung (Disarankan)</option>
                <option value="campaign">Halaman Kampanye</option>
                <option value="kalkulator">Kalkulator Zakat</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Warna Latar Clean
              </label>
              <select
                value={bannerForm.bg_gradient}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, bg_gradient: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              >
                <option value="from-nu-green-dark to-nu-green">Hijau NU Clean</option>
                <option value="from-teal-900 to-teal-700">Teal Zamrud Clean</option>
                <option value="from-slate-900 to-nu-green-dark">Gelap Elegan</option>
                <option value="from-amber-800 to-amber-600">Emas Hangat</option>
              </select>
            </div>
          </div>
          {bannerForm.action_type === "campaign" && (
            <Input
              label="Slug Kampanye"
              value={bannerForm.campaign_slug}
              onChange={(e) => {
                const slugVal = e.target.value;
                setBannerForm((prev) => ({
                  ...prev,
                  campaign_slug: slugVal,
                  cta_link: slugVal.trim() ? `/kampanye/${slugVal.trim()}` : prev.cta_link,
                }));
              }}
              placeholder="idul-yatama-1448"
            />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setBannerModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={savingBanner}>
              Simpan Banner
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={statModalOpen}
        onClose={() => setStatModalOpen(false)}
        closeDisabled={savingStat}
        title={editingStat ? "Edit Statistik Dampak" : "Tambah Statistik Dampak"}
      >
        <form onSubmit={handleSaveStat} className="space-y-3">
          <Input
            label="Label (mis. Jiwa Terbantu)"
            value={statForm.label}
            onChange={(e) => setStatForm({ ...statForm, label: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Nilai Tampil (mis. 25.101)"
              value={statForm.value}
              onChange={(e) => setStatForm({ ...statForm, value: e.target.value })}
              required
            />
            <Input
              label="Satuan"
              value={statForm.unit}
              onChange={(e) => setStatForm({ ...statForm, unit: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setStatModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={savingStat}>
              Simpan Statistik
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
        description="Anda yakin ingin menghapus data ini?"
      />
    </div>
  );
}
