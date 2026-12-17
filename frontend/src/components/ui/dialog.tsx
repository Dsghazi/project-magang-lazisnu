"use client";

import React, { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/**
 * Fondasi perilaku dialog bersama untuk seluruh pop-up (publik & admin):
 * - Dirender lewat portal ke <body> agar `position: fixed` tidak terjebak di dalam
 *   elemen beranimasi (transform) sehingga posisi & overlay selalu penuh layar.
 * - Kunci scroll halaman latar (ref-counted, aman untuk dialog bertumpuk).
 * - Tombol Esc & Tab hanya ditangani oleh dialog paling atas (stack).
 * - Focus trap di dalam dialog + kembalikan fokus ke elemen pemicu saat ditutup.
 * - Klik latar hanya menutup bila tekan & lepas sama-sama di latar
 *   (mencegah dialog tertutup tak sengaja saat menyeleksi teks di input).
 */

const dialogStack: symbol[] = [];
let scrollLockCount = 0;
let savedOverflow = "";
let savedPaddingRight = "";

function lockBodyScroll() {
  if (typeof document === "undefined") return;
  if (scrollLockCount === 0) {
    const body = document.body;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    savedOverflow = body.style.overflow;
    savedPaddingRight = body.style.paddingRight;
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }
    body.classList.add("dialog-open");
  }
  scrollLockCount += 1;
}

function unlockBodyScroll() {
  if (typeof document === "undefined") return;
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    const body = document.body;
    body.style.overflow = savedOverflow;
    body.style.paddingRight = savedPaddingRight;
    body.classList.remove("dialog-open");
  }
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}

export function useDialogBehavior(
  open: boolean,
  {
    onClose,
    panelRef,
    closeDisabled = false,
  }: {
    onClose: () => void;
    panelRef: React.RefObject<HTMLElement | null>;
    closeDisabled?: boolean;
  }
) {
  const onCloseRef = useRef(onClose);
  const closeDisabledRef = useRef(closeDisabled);

  useEffect(() => {
    onCloseRef.current = onClose;
    closeDisabledRef.current = closeDisabled;
  });

  useEffect(() => {
    if (!open) return;

    const id = Symbol("dialog");
    dialogStack.push(id);
    lockBodyScroll();

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel || panel.contains(document.activeElement)) return;
      const preferred = panel.querySelector<HTMLElement>("[data-autofocus]");
      (preferred ?? panel).focus({ preventScroll: true });
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (dialogStack[dialogStack.length - 1] !== id) return;

      if (e.key === "Escape") {
        if (!closeDisabledRef.current) {
          e.stopPropagation();
          onCloseRef.current();
        }
        return;
      }

      if (e.key === "Tab") {
        const panel = panelRef.current;
        if (!panel) return;
        const focusable = getFocusable(panel);
        if (focusable.length === 0) {
          e.preventDefault();
          panel.focus({ preventScroll: true });
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === panel)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      const idx = dialogStack.indexOf(id);
      if (idx >= 0) dialogStack.splice(idx, 1);
      unlockBodyScroll();
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [open, panelRef]);
}

export function useBackdropDismiss(onClose: () => void, disabled = false) {
  const pressedOnBackdrop = useRef(false);

  const onMouseDown = useCallback((e: React.MouseEvent<HTMLElement>) => {
    pressedOnBackdrop.current = e.target === e.currentTarget;
  }, []);

  const onClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const shouldClose =
        e.target === e.currentTarget && pressedOnBackdrop.current && !disabled;
      pressedOnBackdrop.current = false;
      if (shouldClose) onClose();
    },
    [disabled, onClose]
  );

  return { onMouseDown, onClick };
}

const noopSubscribe = () => () => {};

export function DialogPortal({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  if (!mounted) return null;
  return createPortal(children, document.body);
}
