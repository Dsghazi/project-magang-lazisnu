"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "@/components/icons";

type ToastVariant = "default" | "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, variant: ToastVariant = "default") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 items-center pointer-events-none px-4 w-full max-w-md"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto max-w-full flex items-center gap-2.5 text-xs font-medium px-3.5 py-2.5 rounded-lg shadow-md border animate-slide-up ${
              toast.variant === "success"
                ? "bg-nu-green text-white border-nu-green-dark"
                : toast.variant === "error"
                ? "bg-rose-700 text-white border-rose-800"
                : toast.variant === "info"
                ? "bg-slate-800 text-white border-slate-700"
                : "bg-slate-900 text-white border-slate-800"
            }`}
          >
            {toast.variant === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />}
            {toast.variant === "error" && <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />}
            {toast.variant === "info" && <Info className="w-4 h-4 shrink-0" strokeWidth={2} />}
            <span className="min-w-0 flex-1 wrap-anywhere">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="opacity-75 hover:opacity-100 ml-1 cursor-pointer shrink-0"
              aria-label="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
