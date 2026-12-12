"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { api } from "@/lib/api";
import {
  applyThemeToDocument,
  DEFAULT_THEME,
  extractThemeFromSettings,
  readCachedTheme,
  THEME_STORAGE_KEY,
  themesEqual,
  themeToSettingsPayload,
  writeCachedTheme,
  type ThemeConfig,
} from "@/lib/theme";

interface ThemeContextValue {
  theme: ThemeConfig;
  savedTheme: ThemeConfig;
  loading: boolean;
  saving: boolean;
  isDirty: boolean;
  previewTheme: (patch: Partial<ThemeConfig> | ThemeConfig) => void;
  resetPreview: () => void;
  saveTheme: (nextTheme?: ThemeConfig) => Promise<void>;
  resetToDefault: () => Promise<void>;
  refreshTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeConfig>(DEFAULT_THEME);
  const [savedTheme, setSavedTheme] = useState<ThemeConfig>(DEFAULT_THEME);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const themeRef = useRef<ThemeConfig>(DEFAULT_THEME);
  const savedThemeRef = useRef<ThemeConfig>(DEFAULT_THEME);

  const commitActive = useCallback((next: ThemeConfig) => {
    themeRef.current = next;
    setTheme(next);
    applyThemeToDocument(next);
  }, []);

  const commitSaved = useCallback((next: ThemeConfig) => {
    savedThemeRef.current = next;
    themeRef.current = next;
    setSavedTheme(next);
    setTheme(next);
    applyThemeToDocument(next);
    writeCachedTheme(next);
  }, []);

  const refreshTheme = useCallback(async () => {
    const cached = readCachedTheme();
    if (cached) {
      applyThemeToDocument(cached);
    }

    try {
      const res = await api.getPublicSettings();
      const loaded = extractThemeFromSettings(res.data.settings);
      commitSaved(loaded);
    } catch {
      if (cached) {
        savedThemeRef.current = cached;
        themeRef.current = cached;
        setSavedTheme(cached);
        setTheme(cached);
      } else {
        applyThemeToDocument(savedThemeRef.current);
      }
    } finally {
      setLoading(false);
    }
  }, [commitSaved]);

  useEffect(() => {
    const cached = readCachedTheme();
    if (cached) {
      applyThemeToDocument(cached);
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await api.getPublicSettings();
        if (cancelled) return;
        const loaded = extractThemeFromSettings(res.data.settings);
        commitSaved(loaded);
      } catch {
        if (cancelled) return;
        if (cached) {
          savedThemeRef.current = cached;
          themeRef.current = cached;
          setSavedTheme(cached);
          setTheme(cached);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY || !e.newValue) return;
      const synced = readCachedTheme();
      if (synced) {
        commitSaved(synced);
      }
    };

    window.addEventListener("storage", onStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", onStorage);
    };
  }, [commitSaved]);

  const previewTheme = useCallback(
    (patch: Partial<ThemeConfig> | ThemeConfig) => {
      const next: ThemeConfig = { ...themeRef.current, ...patch };
      commitActive(next);
    },
    [commitActive]
  );

  const resetPreview = useCallback(() => {
    commitActive(savedThemeRef.current);
  }, [commitActive]);

  const saveTheme = useCallback(
    async (nextTheme?: ThemeConfig) => {
      const target = nextTheme ?? themeRef.current;
      setSaving(true);
      try {
        await api.updateSettings(themeToSettingsPayload(target));
        commitSaved(target);
      } finally {
        setSaving(false);
      }
    },
    [commitSaved]
  );

  const resetToDefault = useCallback(async () => {
    await saveTheme(DEFAULT_THEME);
  }, [saveTheme]);

  const isDirty = useMemo(
    () => !themesEqual(theme, savedTheme),
    [theme, savedTheme]
  );

  return (
    <ThemeContext.Provider
      value={{
        theme,
        savedTheme,
        loading,
        saving,
        isDirty,
        previewTheme,
        resetPreview,
        saveTheme,
        resetToDefault,
        refreshTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme harus dipanggil di dalam <ThemeProvider>");
  }
  return ctx;
}
