"use client";

import React, { useId, useRef } from "react";
import { X } from "@/components/icons";
import { cn } from "@/lib/format";
import {
  DialogPortal,
  useBackdropDismiss,
  useDialogBehavior,
} from "@/components/ui/dialog";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  closeDisabled?: boolean;
  bodyClassName?: string;
  footer?: React.ReactNode;
  zIndexClass?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-lg",
  closeDisabled = false,
  bodyClassName,
  footer,
  zIndexClass = "z-50",
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useDialogBehavior(open, {
    onClose,
    panelRef,
    closeDisabled,
  });

  const backdropProps = useBackdropDismiss(onClose, closeDisabled);

  if (!open) return null;

  return (
    <DialogPortal>
      <div
        data-dialog-root=""
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "modal-backdrop fixed inset-0 bg-slate-950/50 flex items-end sm:items-center justify-center p-0 sm:p-4",
          zIndexClass
        )}
        {...backdropProps}
      >
        <div
          ref={panelRef}
          data-dialog-panel=""
          tabIndex={-1}
          className={cn(
            "modal-panel w-full bg-white rounded-t-2xl sm:rounded-xl max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200 focus:outline-none",
            maxWidthClass
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0 no-print">
            <span className="w-9 h-1 rounded-full bg-slate-300" />
          </div>

          <div className="px-5 py-3.5 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0 bg-white">
            <div className="min-w-0 flex-1">
              {subtitle && (
                <p className="text-[11px] font-medium text-nu-green truncate">
                  {subtitle}
                </p>
              )}
              <h3
                id={titleId}
                className="font-heading font-semibold text-base text-slate-900 leading-snug wrap-anywhere"
              >
                {title}
              </h3>
            </div>
            <button
              type="button"
              disabled={closeDisabled}
              onClick={onClose}
              className="no-print p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
              aria-label="Tutup dialog"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>

          <div
            className={cn(
              "p-5 overflow-y-auto overscroll-contain flex-1 min-h-0",
              bodyClassName
            )}
          >
            {children}
          </div>

          {footer && (
            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 shrink-0 no-print">
              {footer}
            </div>
          )}
        </div>
      </div>
    </DialogPortal>
  );
}
