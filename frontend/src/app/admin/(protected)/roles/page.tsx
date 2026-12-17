"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckSquare,
  Lock,
  Pencil,
  Plus,
  Save,
  Shield,
  Trash2,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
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
import type { PermissionGroup, RoleDetail } from "@/types";

export default function AdminRolesPage() {
  return (
    <PermissionGuard permission="roles.view">
      <RolesContent />
    </PermissionGuard>
  );
}

function RolesContent() {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();

  const [roles, setRoles] = useState<RoleDetail[]>([]);
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroup[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [draftPermissionIds, setDraftPermissionIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingMatrix, setSavingMatrix] = useState(false);

  // Role modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleDetail | null>(null);
  const [roleName, setRoleName] = useState("");
  const [roleDescription, setRoleDescription] = useState("");
  const [savingRole, setSavingRole] = useState(false);

  // Delete dialog
  const [deletingRole, setDeletingRole] = useState<RoleDetail | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [rolesRes, permRes] = await Promise.all([
        api.getRoles(),
        api.getPermissions(),
      ]);
      setRoles(rolesRes.data);
      setPermissionGroups(permRes.data.grouped);

      setSelectedRoleId((prev) => {
        const exists = rolesRes.data.find((r) => r.id === prev);
        const target = exists || rolesRes.data[0] || null;
        if (target) {
          setDraftPermissionIds(target.permission_ids);
          return target.id;
        }
        return null;
      });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat Role & Permission.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || null;
  const isSuperAdminRole = selectedRole?.slug === "super-admin";

  const handleSelectRole = (role: RoleDetail) => {
    setSelectedRoleId(role.id);
    setDraftPermissionIds(role.permission_ids);
  };

  const togglePermission = (permId: number) => {
    if (isSuperAdminRole || !hasPermission("roles.update")) return;
    setDraftPermissionIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  const toggleModuleAll = (group: PermissionGroup) => {
    if (isSuperAdminRole || !hasPermission("roles.update")) return;
    const ids = group.permissions.map((p) => p.id);
    const allSelected = ids.every((id) => draftPermissionIds.includes(id));
    if (allSelected) {
      setDraftPermissionIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setDraftPermissionIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const handleSaveMatrix = async () => {
    if (!selectedRole || isSuperAdminRole) return;
    setSavingMatrix(true);
    try {
      const res = await api.syncRolePermissions(selectedRole.id, draftPermissionIds);
      setRoles((prev) => prev.map((r) => (r.id === res.data.id ? res.data : r)));
      showToast(`Hak akses role "${selectedRole.name}" berhasil disimpan.`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan hak akses.",
        "error"
      );
    } finally {
      setSavingMatrix(false);
    }
  };

  const openCreateModal = () => {
    setEditingRole(null);
    setRoleName("");
    setRoleDescription("");
    setModalOpen(true);
  };

  const openEditModal = (role: RoleDetail) => {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleDescription(role.description || "");
    setModalOpen(true);
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRole(true);
    try {
      if (editingRole) {
        const res = await api.updateRole(editingRole.id, {
          name: roleName.trim(),
          description: roleDescription.trim(),
        });
        setRoles((prev) => prev.map((r) => (r.id === res.data.id ? res.data : r)));
        showToast("Role berhasil diperbarui.", "success");
      } else {
        const res = await api.createRole({
          name: roleName.trim(),
          description: roleDescription.trim(),
          permission_ids: [],
        });
        setRoles((prev) => [...prev, res.data]);
        setSelectedRoleId(res.data.id);
        setDraftPermissionIds(res.data.permission_ids);
        showToast("Role baru berhasil dibuat. Silakan atur permission-nya.", "success");
      }
      setModalOpen(false);
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, "error");
      } else {
        showToast("Gagal menyimpan role.", "error");
      }
    } finally {
      setSavingRole(false);
    }
  };

  const handleDeleteRole = async () => {
    if (!deletingRole) return;
    setDeleting(true);
    try {
      await api.deleteRole(deletingRole.id);
      showToast(`Role "${deletingRole.name}" berhasil dihapus.`, "success");
      setDeletingRole(null);
      loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus role.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const hasUnsavedMatrix =
    selectedRole &&
    !isSuperAdminRole &&
    JSON.stringify([...draftPermissionIds].sort()) !==
      JSON.stringify([...selectedRole.permission_ids].sort());

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-extrabold text-slate-900">
            Role &amp; Permission (RBAC)
          </h2>
          <p className="text-xs text-slate-500">
            Atur pembatasan hak akses antar modul untuk Super Admin dan seluruh anggota pengelola.
          </p>
        </div>
        {hasPermission("roles.create") && (
          <Button size="sm" onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            Buat Role Kustom
          </Button>
        )}
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Roles List */}
          <div className="lg:col-span-4 space-y-2.5">
            {roles.map((role) => {
              const active = role.id === selectedRoleId;
              return (
                <div
                  key={role.id}
                  onClick={() => handleSelectRole(role)}
                  className={`p-4 rounded-2xl border transition cursor-pointer ${
                    active
                      ? "bg-white border-[#006837] ring-2 ring-emerald-600/15 shadow-sm"
                      : "bg-white border-slate-200/80 hover:border-emerald-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? "bg-[#006837] text-white"
                            : "bg-emerald-50 text-[#006837]"
                        }`}
                      >
                        <Shield className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-heading font-bold text-sm text-slate-900 truncate">
                          {role.name}
                        </p>
                        <p className="font-mono text-[10px] text-slate-400">{role.slug}</p>
                      </div>
                    </div>
                    <Badge variant={role.is_system ? "emerald" : "amber"}>
                      {role.is_system ? "Sistem" : "Kustom"}
                    </Badge>
                  </div>

                  {role.description && (
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                      {role.description}
                    </p>
                  )}

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">
                      <strong>{role.users_count}</strong> admin •{" "}
                      <strong>{role.permissions.length}</strong> izin
                    </span>
                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {hasPermission("roles.update") && (
                        <button
                          type="button"
                          onClick={() => openEditModal(role)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#006837] hover:bg-emerald-50 cursor-pointer"
                          title="Edit Role"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {hasPermission("roles.delete") && !role.is_system && (
                        <button
                          type="button"
                          onClick={() => setDeletingRole(role)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Hapus Role"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Permission Matrix */}
          <Card className="lg:col-span-8">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>
                  Matriks Hak Akses — {selectedRole?.name || "Pilih Role"}
                </CardTitle>
                <CardDescription>
                  {isSuperAdminRole
                    ? "Super Admin otomatis memiliki seluruh hak akses sistem secara penuh."
                    : "Centang permission yang diizinkan untuk role ini, lalu klik Simpan Hak Akses."}
                </CardDescription>
              </div>
              {selectedRole && !isSuperAdminRole && hasPermission("roles.update") && (
                <Button
                  size="sm"
                  variant={hasUnsavedMatrix ? "amber" : "primary"}
                  loading={savingMatrix}
                  onClick={handleSaveMatrix}
                >
                  <Save className="w-4 h-4" />
                  Simpan Hak Akses
                </Button>
              )}
            </CardHeader>

            <CardContent className="space-y-4">
              {isSuperAdminRole && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                  <Lock className="w-4 h-4 shrink-0 text-[#006837]" />
                  <span>
                    Role <strong>Super Admin</strong> dikunci agar sistem selalu memiliki
                    administrator utama dengan akses penuh.
                  </span>
                </div>
              )}

              <div className="space-y-4">
                {permissionGroups.map((group) => {
                  const groupIds = group.permissions.map((p) => p.id);
                  const checkedCount = isSuperAdminRole
                    ? groupIds.length
                    : groupIds.filter((id) => draftPermissionIds.includes(id)).length;
                  const allChecked = checkedCount === groupIds.length;

                  return (
                    <div
                      key={group.module}
                      className="rounded-2xl border border-slate-200/80 overflow-hidden"
                    >
                      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/70 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-heading font-bold text-xs text-slate-800">
                            {group.label}
                          </span>
                          <Badge variant={allChecked ? "emerald" : "slate"}>
                            {checkedCount}/{groupIds.length}
                          </Badge>
                        </div>
                        {!isSuperAdminRole && hasPermission("roles.update") && (
                          <button
                            type="button"
                            onClick={() => toggleModuleAll(group)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#006837] hover:underline cursor-pointer"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            {allChecked ? "Hapus Semua" : "Pilih Semua"}
                          </button>
                        )}
                      </div>

                      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {group.permissions.map((perm) => {
                          const checked =
                            isSuperAdminRole || draftPermissionIds.includes(perm.id);
                          return (
                            <label
                              key={perm.id}
                              className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition ${
                                checked
                                  ? "border-emerald-200 bg-emerald-50/50"
                                  : "border-slate-100 bg-white hover:border-slate-200"
                              } ${
                                isSuperAdminRole ? "cursor-default" : "cursor-pointer"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={isSuperAdminRole || !hasPermission("roles.update")}
                                onChange={() => togglePermission(perm.id)}
                                className="mt-0.5 accent-[#006837]"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900">{perm.name}</p>
                                <p className="font-mono text-[10px] text-[#006837]">
                                  {perm.slug}
                                </p>
                                {perm.description && (
                                  <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                                    {perm.description}
                                  </p>
                                )}
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create / Edit Role Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        closeDisabled={savingRole}
        title={editingRole ? "Edit Detail Role" : "Buat Role Kustom Baru"}
        subtitle="Role & Permission"
      >
        <form onSubmit={handleSaveRole} className="space-y-4">
          <Input
            label="Nama Role"
            placeholder="Contoh: Auditor Keuangan"
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            required
          />
          <Textarea
            label="Deskripsi Tugas & Tanggung Jawab"
            rows={3}
            placeholder="Jelaskan cakupan wewenang role ini..."
            value={roleDescription}
            onChange={(e) => setRoleDescription(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" size="sm" loading={savingRole}>
              {editingRole ? "Simpan Perubahan" : "Buat Role"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingRole)}
        onClose={() => setDeletingRole(null)}
        onConfirm={handleDeleteRole}
        loading={deleting}
        title="Hapus Role Kustom?"
        description={`Role "${deletingRole?.name}" akan dihapus permanen. Pastikan tidak ada akun admin yang masih menggunakan role ini.`}
        confirmLabel="Ya, Hapus Role"
      />
    </div>
  );
}
