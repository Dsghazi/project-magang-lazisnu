"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BellRing, Loader2 } from "@/components/icons";
import { api } from "@/lib/api";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";

function decodeVapidKey(value: string): Uint8Array {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);
  for (let index = 0; index < raw.length; index += 1) {
    output[index] = raw.charCodeAt(index);
  }
  return output;
}

export function PushNotificationSettings() {
  const { data } = usePublicData();
  const { showToast } = useToast();
  const [enabled, setEnabled] = useState(false);
  const [checking, setChecking] = useState(true);
  const [saving, setSaving] = useState(false);

  const getCurrentSubscription = useCallback(async () => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      return null;
    }
    const registration = await navigator.serviceWorker.ready;
    return registration.pushManager.getSubscription();
  }, []);

  useEffect(() => {
    let active = true;
    getCurrentSubscription()
      .then((subscription) => {
        if (active) setEnabled(Boolean(subscription) && Notification.permission === "granted");
      })
      .catch(() => {
        if (active) setEnabled(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [getCurrentSubscription]);

  const enableNotifications = async () => {
    if (saving) return;
    setSaving(true);
    try {
      if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
        throw new Error("Browser ini belum mendukung notifikasi push. Gunakan Chrome terbaru dan akses melalui HTTPS.");
      }
      const publicKey = data.web_push?.public_key;
      if (!publicKey) {
        throw new Error("VAPID public key belum diatur pada server. Hubungi administrator.");
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Izin notifikasi belum diberikan. Aktifkan izin situs melalui pengaturan browser.");
      }

      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidKey(publicKey),
        });
      }

      const payload = subscription.toJSON();
      if (!payload.endpoint || !payload.keys?.p256dh || !payload.keys?.auth) {
        throw new Error("Browser tidak mengembalikan data subscription yang lengkap.");
      }

      await api.saveDonorPushSubscription({
        endpoint: payload.endpoint,
        keys: {
          p256dh: payload.keys.p256dh,
          auth: payload.keys.auth,
        },
        content_encoding: "aes128gcm",
      });

      setEnabled(true);
      showToast("Notifikasi Chrome berhasil diaktifkan.", "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Gagal mengaktifkan notifikasi.", "error");
    } finally {
      setSaving(false);
    }
  };

  const disableNotifications = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const subscription = await getCurrentSubscription();
      if (subscription) {
        await api.deleteDonorPushSubscription(subscription.endpoint);
        await subscription.unsubscribe();
      }
      setEnabled(false);
      showToast("Notifikasi Chrome berhasil dinonaktifkan.", "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Gagal menonaktifkan notifikasi.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
          <BellRing className="w-4 h-4 text-nu-green" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-heading font-bold text-sm text-slate-900">Notifikasi Donasi di Chrome</h3>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
            Terima pengingat pembayaran dan kabar verifikasi donasi pada HP meskipun aplikasi sedang tidak dibuka.
          </p>
        </div>
      </div>
      <button
        type="button"
        disabled={checking || saving}
        onClick={() => void (enabled ? disableNotifications() : enableNotifications())}
        className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition disabled:opacity-60 ${
          enabled
            ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
            : "bg-nu-green text-white hover:bg-nu-green-dark"
        }`}
      >
        {(checking || saving) && <Loader2 className="w-4 h-4 animate-spin" />}
        {!checking && !saving && <BellRing className="w-4 h-4" />}
        {checking ? "Memeriksa status..." : saving ? "Memproses..." : enabled ? "Nonaktifkan Notifikasi" : "Aktifkan Notifikasi Chrome"}
      </button>
      <p className="text-[10px] text-slate-400">
        Perlu Chrome, izin notifikasi, HTTPS, dan VAPID key server yang aktif.
      </p>
    </section>
  );
}
