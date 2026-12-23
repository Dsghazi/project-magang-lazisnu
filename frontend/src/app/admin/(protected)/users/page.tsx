"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "@/components/icons";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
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
} from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import type { AdminUser, ApiMeta, RoleDetail } from "@/types";

export default function AdminUsersPage() {
  return (
    <PermissionGuard permission="users.view">
      <AdminUsersContent />
    </PermissionGuard>
  );
}

function AdminUsersContent() {
  const { user: currentUser, hasPermission } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<RoleDetail[]>([]);
  const [meta, setMeta] = useState<ApiMeta>({});
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);

  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes] = await Promise.all([
        api.getAdminUsers({
          search: search || undefined,
          role: roleFilter || undefined,
          status: statusFilter || undefined,
          page,
          per_page: 10,
        }),
        api.getRoles().catch(() => ({ data: [] as RoleDetail[] })),
      ]);
      setUsers(usersRes.data);
      setMeta(usersRes.meta || {});
      if (rolesRes.data.length > 0) {
        setRoles(rolesRes.data);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat daftar akun admin.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, search, showToast, statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const openCreateModal = () => {
    setEditingUser(null);
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setIsActive(true);
    setSelectedRoleIds(roles[0] ? [roles[0].id] : []);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (target: AdminUser) => {
    setEditingUser(target);
    setName(target.name);
    setEmail(target.email);
    setPhone(target.phone || "");
    setPassword("");
    setIsActive(target.is_active);
    setSelectedRoleIds(target.roles.map((r) => r.id));
    setFormErrors({});
    setFormOpen(true);
  };

  const toggleRoleId = (id: number) => {
    setSelectedRoleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRoleIds.length === 0) {
      setFormErrors({ role_ids: ["Pilih minimal satu role untuk akun admin."] });
      return;
    }

    setSaving(true);
    setFormErrors({});
    try {
      if (editingUser) {
        await api.updateAdminUser(editingUser.id, {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          password: password.trim() || undefined,
          is_active: isActive,
          role_ids: selectedRoleIds,
        });
        showToast("Akun admin berhasil diperbarui.", "success");
      } else {
        await api.createAdminUser({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          password,
          is_active: isActive,
          role_ids: selectedRoleIds,
        });
        showToast("Akun admin baru berhasil ditambahkan.", "success");
      }
      setFormOpen(false);
      loadData();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormErrors(err.errors || {});
        showToast(err.message, "error");
      } else {
        showToast("Gagal menyimpan data akun admin.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (target: AdminUser) => {
    try {
      await api.toggleAdminUserStatus(target.id);
      showToast(
        `Akun ${target.name} berhasil ${target.is_active ? "dinonaktifkan" : "diaktifkan"}.`,
        "success"
      );
      loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengubah status akun.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      await api.deleteAdminUser(deletingUser.id);
      showToast(`Akun ${deletingUser.name} berhasil dihapus.`, "success");
      setDeletingUser(null);
      loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus akun admin.",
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
          <h2 className="font-heading text-xl font-bold text-slate-900">
            Manajemen Akun Admin
          </h2>
          <p className="text-xs text-slate-500">
            Kelola pengelola website, penetapan role RBAC, dan status keaktifan akun.
          </p>
        </div>
        {hasPermission("users.create") && (
          <Button onClick={openCreateModal} size="sm">
            <Plus className="w-4 h-4" />
            Tambah Akun Admin
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nama, email, atau nomor WA..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-nu-green"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <Select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs"
          >
            <option value="">Semua Role</option>
            {roles.map((r) => (
              <option key={r.id} value={r.slug}>
                {r.name}
              </option>
            ))}
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs"
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5 font-bold">Pengelola</th>
                <th className="px-5 py-3.5 font-bold">Role RBAC</th>
                <th className="px-5 py-3.5 font-bold">Status</th>
                <th className="px-5 py-3.5 font-bold">Login Terakhir</th>
                <th className="px-5 py-3.5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                    Memuat daftar akun admin...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                    Tidak ada akun admin yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-emerald-50 text-nu-green font-heading font-bold flex items-center justify-center shrink-0">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">
                              {u.name}{" "}
                              {isSelf && (
                                <span className="text-[10px] font-semibold text-nu-green bg-emerald-50 px-1.5 py-0.5 rounded ml-1">
                                  Anda
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-slate-500">{u.email}</p>
                            {u.phone && (
                              <p className="text-[10px] text-slate-400">{u.phone}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map((r) => (
                            <Badge
                              key={r.id}
                              variant={r.slug === "super-admin" ? "emerald" : "sky"}
                            >
                              {r.name}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {u.is_active ? (
                          <Badge variant="emerald">
                            <UserCheck className="w-3 h-3" /> Aktif
                          </Badge>
                        ) : (
                          <Badge variant="rose">
                            <UserX className="w-3 h-3" /> Nonaktif
                          </Badge>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {formatDateTime(u.last_login_at)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          {hasPermission("users.update") && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(u)}
                                className="p-2 rounded-lg text-slate-500 hover:text-nu-green hover:bg-emerald-50 transition cursor-pointer"
                                title="Edit Admin"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => handleToggleStatus(u)}
                                className="p-2 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 disabled:opacity-35 transition cursor-pointer"
                                title={u.is_active ? "Nonaktifkan Akun" : "Aktifkan Akun"}
                              >
                                <Power className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {hasPermission("users.delete") && (
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => setDeletingUser(u)}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-35 transition cursor-pointer"
                              title="Hapus Akun"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {(meta.last_page || 1) > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Halaman {meta.current_page} dari {meta.last_page} (Total {meta.total} akun)
            </span>
            <div className="flex gap-2">
              <Button
                size="xs"
                variant="outline"
                disabled={(meta.current_page || 1) <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Sebelumnya
              </Button>
              <Button
                size="xs"
                variant="outline"
                disabled={(meta.current_page || 1) >= (meta.last_page || 1)}
                onClick={() => setPage((p) => p + 1)}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        closeDisabled={saving}
        title={editingUser ? "Edit Akun Admin" : "Tambah Akun Admin Baru"}
        subtitle="Manajemen Pengguna"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nama Lengkap"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={formErrors.name?.[0]}
            required
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={formErrors.email?.[0]}
            required
          />
          <Input
            label="Nomor WhatsApp / Telepon"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={formErrors.phone?.[0]}
            placeholder="081234567890"
          />
          <Input
            label={
              editingUser
                ? "Kata Sandi Baru (Kosongkan jika tidak diubah)"
                : "Kata Sandi (Minimal 8 karakter)"
            }
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={formErrors.password?.[0]}
            required={!editingUser}
          />

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Pilih Role Hak Akses
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {roles.map((r) => {
                const checked = selectedRoleIds.includes(r.id);
                return (
                  <label
                    key={r.id}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                      checked
                        ? "border-nu-green bg-emerald-50/70"
                        : "border-slate-200 hover:border-emerald-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRoleId(r.id)}
                      className="mt-0.5 accent-nu-green"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-slate-900">{r.name}</p>
                      <p className="text-[10px] text-slate-500">{r.slug}</p>
                    </div>
                  </label>
                );
              })}
            </div>
            {formErrors.role_ids?.[0] && (
              <p className="text-[11px] font-medium text-rose-600">
                {formErrors.role_ids[0]}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-nu-green"
            />
            <span>Status akun aktif (diizinkan masuk ke Dashboard Admin)</span>
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFormOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              {editingUser ? "Simpan Perubahan" : "Buat Akun Admin"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Akun Administrator?"
        description={`Akun "${deletingUser?.name}" (${deletingUser?.email}) akan dihapus permanen dan seluruh sesi loginnya akan dicabut.`}
        confirmLabel="Ya, Hapus Akun"
      />
    </div>
  );
}
