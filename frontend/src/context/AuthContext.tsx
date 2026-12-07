"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getStoredToken, setStoredToken } from "@/lib/api";
import type { AdminUser, RoleSummary } from "@/types";

interface AuthContextValue {
  user: AdminUser | null;
  roles: RoleSummary[];
  permissions: string[];
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasRole: (roleSlug: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setRoles([]);
    setPermissions([]);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.me();
      setUser(res.data.user);
      setRoles(res.data.roles);
      setPermissions(res.data.permissions);
    } catch {
      clearSession();
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();

    if (!token) {
      Promise.resolve().then(() => {
        if (active) setIsLoading(false);
      });
      return () => {
        active = false;
      };
    }

    api
      .me()
      .then((res) => {
        if (!active) return;
        setUser(res.data.user);
        setRoles(res.data.roles);
        setPermissions(res.data.permissions);
      })
      .catch(() => {
        if (active) clearSession();
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    setStoredToken(res.data.token);
    setUser(res.data.user);
    setRoles(res.data.roles);
    setPermissions(res.data.permissions);
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await api.logout();
      }
    } catch {
      // ignore network error on logout
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const hasRole = useCallback(
    (roleSlug: string) => roles.some((r) => r.slug === roleSlug),
    [roles]
  );

  const hasPermission = useCallback(
    (permission: string) => {
      if (roles.some((r) => r.slug === "super-admin")) return true;
      return permissions.includes(permission);
    },
    [permissions, roles]
  );

  const hasAnyPermission = useCallback(
    (perms: string[]) => perms.some((p) => hasPermission(p)),
    [hasPermission]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        roles,
        permissions,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        refreshUser,
        hasPermission,
        hasAnyPermission,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
