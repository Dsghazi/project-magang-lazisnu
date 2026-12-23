"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Activity, Eye, RefreshCw, Search, X } from "@/components/icons";
import { api } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Modal,
  Select,
} from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import type { ActivityLogItem, ApiMeta } from "@/types";

export default function ActivityLogsPage() {
  return (
    <PermissionGuard permission="activity_logs.view">
      <ActivityLogsContent />
    </PermissionGuard>
  );
}

function ActivityLogsContent() {
  const { showToast } = useToast();

  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [meta, setMeta] = useState<ApiMeta>({});
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [page, setPage] = useState(1);

  const [inspectLog, setInspectLog] = useState<ActivityLogItem | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getActivityLogs({
        search: search || undefined,
        module: moduleFilter || undefined,
        action: actionFilter || undefined,
        page,
        per_page: 15,
      });
      setLogs(res.data);
      setMeta(res.meta || {});
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat log aktivitas.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [actionFilter, moduleFilter, page, search, showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadLogs();
    }, 0);
    return () => clearTimeout(t);
  }, [loadLogs]);

  const badgeForAction = (action: string) => {
    if (action.includes("delete")) return "rose" as const;
    if (action.includes("create") || action.includes("login")) return "emerald" as const;
    if (action.includes("update") || action.includes("sync")) return "amber" as const;
    return "sky" as const;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-slate-900">
            Log Aktivitas &amp; Audit Sistem
          </h2>
          <p className="text-xs text-slate-500">
            Rekaman menyeluruh autentikasi admin, perubahan role, pengaturan website, dan transaksi.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={loadLogs} loading={loading}>
          <RefreshCw className="w-4 h-4" />
          Muat Ulang
        </Button>
      </div>

      <Card>
        <CardContent className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari deskripsi aktivitas, nama admin, atau IP..."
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
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs"
          >
            <option value="">Semua Modul</option>
            {(meta.filters?.modules || []).map((m) => (
              <option key={m} value={m}>
                Modul: {m}
              </option>
            ))}
          </Select>

          <Select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs"
          >
            <option value="">Semua Aksi</option>
            {(meta.filters?.actions || []).map((a) => (
              <option key={a} value={a}>
                Aksi: {a}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5 font-bold">Waktu</th>
                <th className="px-5 py-3.5 font-bold">Pelaku</th>
                <th className="px-5 py-3.5 font-bold">Modul / Aksi</th>
                <th className="px-5 py-3.5 font-bold">Deskripsi</th>
                <th className="px-5 py-3.5 font-bold">IP Address</th>
                <th className="px-5 py-3.5 font-bold text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    Memuat rekaman log aktivitas...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    Belum ada aktivitas yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">
                        {log.user?.name || "Sistem / Publik"}
                      </p>
                      {log.user?.email && (
                        <p className="text-[10px] text-slate-400">{log.user.email}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="slate">{log.module}</Badge>
                        <Badge variant={badgeForAction(log.action)}>{log.action}</Badge>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 max-w-md">
                      {log.description}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-500">
                      {log.ip_address || "-"}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setInspectLog(log)}
                        className="p-2 rounded-lg text-slate-500 hover:text-nu-green hover:bg-emerald-50 transition cursor-pointer"
                        title="Lihat Detail Log"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {(meta.last_page || 1) > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Halaman {meta.current_page} dari {meta.last_page} (Total {meta.total} log)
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
        open={Boolean(inspectLog)}
        onClose={() => setInspectLog(null)}
        title="Detail Audit Log"
        subtitle={inspectLog ? `${inspectLog.module}.${inspectLog.action}` : undefined}
        maxWidthClass="max-w-xl"
      >
        {inspectLog && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Waktu:</span>
                <strong className="text-slate-900">
                  {formatDateTime(inspectLog.created_at)}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Pelaku:</span>
                <strong className="text-slate-900">
                  {inspectLog.user?.name || "Sistem / Publik"}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Subjek:</span>
                <span className="font-mono text-slate-700">
                  {inspectLog.subject_type
                    ? `${inspectLog.subject_type} #${inspectLog.subject_id}`
                    : "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">IP Address:</span>
                <span className="font-mono text-slate-700">
                  {inspectLog.ip_address || "-"}
                </span>
              </div>
            </div>

            <div>
              <p className="font-bold text-slate-700 mb-1">Deskripsi</p>
              <p className="text-slate-600 leading-relaxed">{inspectLog.description}</p>
            </div>

            {inspectLog.user_agent && (
              <div>
                <p className="font-bold text-slate-700 mb-1">User Agent</p>
                <p className="font-mono text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 break-all">
                  {inspectLog.user_agent}
                </p>
              </div>
            )}

            <div>
              <p className="font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-nu-green" />
                Metadata Perubahan (JSON)
              </p>
              <pre className="font-mono text-[11px] bg-slate-900 text-emerald-300 p-3.5 rounded-xl overflow-x-auto max-h-60">
                {JSON.stringify(inspectLog.properties || {}, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
