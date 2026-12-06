"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { api } from "@/lib/api";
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
  Input,
  Textarea,
} from "@/components/ui";
import type { WebsiteSettingGroup } from "@/types";

export default function AdminSettingsPage() {
  return (
    <PermissionGuard permission="settings.view">
      <SettingsContent />
    </PermissionGuard>
  );
}

function SettingsContent() {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();

  const [groups, setGroups] = useState<WebsiteSettingGroup[]>([]);
  const [activeGroup, setActiveGroup] = useState<string>("general");
  const [originalValues, setOriginalValues] = useState<Record<string, string>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getSettings();
      setGroups(res.data.grouped);
      const map: Record<string, string> = {};
      Object.entries(res.data.flat).forEach(([k, v]) => {
        map[k] = v ?? "";
      });
      setOriginalValues(map);
      setValues(map);
      if (res.data.grouped.length > 0 && !res.data.grouped.some((g) => g.group === activeGroup)) {
        setActiveGroup(res.data.grouped[0].group);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat pengaturan website.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [activeGroup, showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadSettings();
    }, 0);
    return () => clearTimeout(t);
  }, [loadSettings]);

  const changedKeys = Object.keys(values).filter(
    (k) => (values[k] ?? "") !== (originalValues[k] ?? "")
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (changedKeys.length === 0) {
      showToast("Tidak ada perubahan untuk disimpan.", "info");
      return;
    }

    setSaving(true);
    try {
      const payload = changedKeys.map((key) => ({ key, value: values[key] ?? "" }));
      const res = await api.updateSettings(payload);
      const nextMap: Record<string, string> = {};
      Object.entries(res.data.flat).forEach(([k, v]) => {
        nextMap[k] = v ?? "";
      });
      setOriginalValues(nextMap);
      setValues(nextMap);
      showToast(
        `${payload.length} pengaturan website berhasil diperbarui & langsung aktif di Website Publik.`,
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan website.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const currentGroup = groups.find((g) => g.group === activeGroup);
  const canEdit = hasPermission("settings.update");

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-extrabold text-slate-900">
            Pengaturan Website
          </h2>
          <p className="text-xs text-slate-500">
            Kelola identitas NU Care-LAZISNU Jombang, kontak WhatsApp, standar Zakat/Fitrah/Fidyah, dan SEO.
          </p>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            {changedKeys.length > 0 && (
              <>
                <Badge variant="amber">{changedKeys.length} perubahan belum disimpan</Badge>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setValues(originalValues)}
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </Button>
              </>
            )}
            <Button
              type="submit"
              size="sm"
              variant={changedKeys.length > 0 ? "amber" : "primary"}
              loading={saving}
            >
              <Save className="w-4 h-4" />
              Simpan Pengaturan
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-72 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Group Tabs */}
          <div className="lg:col-span-3 space-y-1.5">
            {groups.map((group) => {
              const active = group.group === activeGroup;
              const dirtyInGroup = group.items.filter(
                (i) => (values[i.key] ?? "") !== (originalValues[i.key] ?? "")
              ).length;

              return (
                <button
                  key={group.group}
                  type="button"
                  onClick={() => setActiveGroup(group.group)}
                  className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-semibold border transition flex items-center justify-between cursor-pointer ${
                    active
                      ? "bg-[#006837] text-white border-[#006837] shadow-sm"
                      : "bg-white text-slate-700 border-slate-200/80 hover:border-emerald-300"
                  }`}
                >
                  <span>{group.label}</span>
                  {dirtyInGroup > 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        active ? "bg-amber-400 text-slate-900" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {dirtyInGroup}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Group Fields */}
          <Card className="lg:col-span-9">
            <CardHeader>
              <CardTitle>{currentGroup?.label}</CardTitle>
              <CardDescription>
                Perubahan otomatis tercatat pada Log Aktivitas dan disinkronkan ke endpoint publik{" "}
                <code className="font-mono text-[11px]">/api/v1/public/bootstrap</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentGroup?.items.map((item) => {
                const val = values[item.key] ?? "";
                const isChanged = val !== (originalValues[item.key] ?? "");

                return (
                  <div
                    key={item.key}
                    className={`p-3.5 rounded-2xl border transition ${
                      isChanged
                        ? "border-amber-300 bg-amber-50/30"
                        : "border-slate-100 bg-slate-50/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-slate-800">{item.label}</span>
                      <span className="font-mono text-[10px] text-slate-400">{item.key}</span>
                    </div>

                    {item.type === "textarea" ? (
                      <Textarea
                        rows={3}
                        value={val}
                        disabled={!canEdit}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, [item.key]: e.target.value }))
                        }
                        hint={item.description || undefined}
                      />
                    ) : item.type === "color" ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={val || "#006837"}
                            disabled={!canEdit}
                            onChange={(e) =>
                              setValues((prev) => ({ ...prev, [item.key]: e.target.value }))
                            }
                            className="w-11 h-10 rounded-lg border border-slate-200 cursor-pointer"
                          />
                          <Input
                            value={val}
                            disabled={!canEdit}
                            onChange={(e) =>
                              setValues((prev) => ({ ...prev, [item.key]: e.target.value }))
                            }
                          />
                        </div>
                        {item.description && (
                          <p className="text-[11px] text-slate-500">{item.description}</p>
                        )}
                      </div>
                    ) : (
                      <Input
                        type={
                          item.type === "number"
                            ? "number"
                            : item.type === "email"
                            ? "email"
                            : item.type === "url"
                            ? "url"
                            : "text"
                        }
                        value={val}
                        disabled={!canEdit}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, [item.key]: e.target.value }))
                        }
                        hint={item.description || undefined}
                      />
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}
    </form>
  );
}
