import type {
  ActivityLogItem,
  AdminUser,
  ApiResponse,
  AuthSession,
  DashboardSummary,
  PermissionGroup,
  PermissionItem,
  PublicBootstrapData,
  RoleDetail,
  WebsiteSettingGroup,
} from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "/api/v1";

const TOKEN_STORAGE_KEY = "lazisnu_admin_token";

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { auth = false, headers = {}, ...rest } = options;
  const reqHeaders = new Headers(headers);
  reqHeaders.set("Accept", "application/json");

  if (rest.body && !(rest.body instanceof FormData)) {
    reqHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      reqHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: reqHeaders,
  });

  const payload = (await res.json().catch(() => ({}))) as Partial<ApiResponse<T>>;

  if (!res.ok) {
    throw new ApiError(
      payload.message || `Permintaan gagal dengan status ${res.status}`,
      res.status,
      payload.errors
    );
  }

  return payload as ApiResponse<T>;
}

export const api = {
  // ==================== PUBLIC ====================
  getHealth: () =>
    request<{ app: string; status: string; database: string; api_version: string }>("/health"),

  getPublicBootstrap: () => request<PublicBootstrapData>("/public/bootstrap"),

  submitPublicDonation: (body: {
    campaign_slug: string;
    amount: number;
    payment_method: string;
    donor_name?: string;
    is_anonymous: boolean;
    donor_whatsapp?: string;
    prayer?: string;
  }) =>
    request<{
      id: number;
      trx_id: string;
      date: string;
      campaign_slug: string;
      campaign_title: string;
      amount: number;
      donor_name: string;
      method_name: string;
      whatsapp: string;
      prayer: string | null;
    }>("/public/donations", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  incrementPrayerAamiin: (donationId: string) =>
    request<{ id: string; aamiin_count: number }>(`/public/prayers/${donationId}/aamiin`, {
      method: "POST",
    }),

  submitContactMessage: (body: {
    name: string;
    email?: string;
    phone?: string;
    subject: string;
    message: string;
  }) =>
    request<unknown>("/public/contact", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // ==================== AUTH (ANGGOTA 1) ====================
  login: (email: string, password: string) =>
    request<AuthSession>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, device_name: "admin-nextjs-web" }),
    }),

  me: () =>
    request<{
      user: AdminUser;
      roles: AuthSession["roles"];
      permissions: string[];
    }>("/auth/me", { auth: true }),

  logout: () => request<null>("/auth/logout", { method: "POST", auth: true }),

  updateProfile: (body: { name: string; email: string; phone?: string }) =>
    request<{ user: AdminUser }>("/auth/profile", {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  updatePassword: (body: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) =>
    request<null>("/auth/password", {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  // ==================== ADMIN DASHBOARD (ANGGOTA 1) ====================
  getDashboardSummary: () =>
    request<DashboardSummary>("/admin/dashboard/summary", { auth: true }),

  // ==================== ADMIN USERS (ANGGOTA 1) ====================
  getAdminUsers: (params?: {
    search?: string;
    role?: string;
    status?: string;
    page?: number;
    per_page?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.role) qs.set("role", params.role);
    if (params?.status) qs.set("status", params.status);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.per_page) qs.set("per_page", String(params.per_page));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<AdminUser[]>(`/admin/users${suffix}`, { auth: true });
  },

  createAdminUser: (body: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    is_active: boolean;
    role_ids: number[];
  }) =>
    request<AdminUser>("/admin/users", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  updateAdminUser: (
    id: number,
    body: {
      name: string;
      email: string;
      phone?: string;
      password?: string;
      is_active: boolean;
      role_ids: number[];
    }
  ) =>
    request<AdminUser>(`/admin/users/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  toggleAdminUserStatus: (id: number) =>
    request<AdminUser>(`/admin/users/${id}/toggle-status`, {
      method: "PATCH",
      auth: true,
    }),

  deleteAdminUser: (id: number) =>
    request<null>(`/admin/users/${id}`, {
      method: "DELETE",
      auth: true,
    }),

  // ==================== ROLES & PERMISSIONS (ANGGOTA 1) ====================
  getRoles: () => request<RoleDetail[]>("/admin/roles", { auth: true }),

  getPermissions: () =>
    request<{ grouped: PermissionGroup[]; all: PermissionItem[] }>("/admin/permissions", {
      auth: true,
    }),

  createRole: (body: {
    name: string;
    slug?: string;
    description?: string;
    permission_ids: number[];
  }) =>
    request<RoleDetail>("/admin/roles", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  updateRole: (
    id: number,
    body: {
      name: string;
      slug?: string;
      description?: string;
      permission_ids?: number[];
    }
  ) =>
    request<RoleDetail>(`/admin/roles/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  syncRolePermissions: (id: number, permission_ids: number[]) =>
    request<RoleDetail>(`/admin/roles/${id}/permissions`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify({ permission_ids }),
    }),

  deleteRole: (id: number) =>
    request<null>(`/admin/roles/${id}`, {
      method: "DELETE",
      auth: true,
    }),

  // ==================== WEBSITE SETTINGS (ANGGOTA 1) ====================
  getSettings: () =>
    request<{ grouped: WebsiteSettingGroup[]; flat: Record<string, string> }>(
      "/admin/settings",
      { auth: true }
    ),

  updateSettings: (settings: { key: string; value: string }[]) =>
    request<{ grouped: WebsiteSettingGroup[]; flat: Record<string, string> }>(
      "/admin/settings",
      {
        method: "PUT",
        auth: true,
        body: JSON.stringify({ settings }),
      }
    ),

  // ==================== ACTIVITY LOGS (ANGGOTA 1) ====================
  getActivityLogs: (params?: {
    search?: string;
    module?: string;
    action?: string;
    page?: number;
    per_page?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.module) qs.set("module", params.module);
    if (params?.action) qs.set("action", params.action);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.per_page) qs.set("per_page", String(params.per_page));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<ActivityLogItem[]>(`/admin/activity-logs${suffix}`, { auth: true });
  },
};
