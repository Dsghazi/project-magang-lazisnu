import type {
  ActivityLogItem,
  AdminCampaignItem,
  AdminContentBundle,
  AdminDonationItem,
  AdminDonorItem,
  AdminNewsItem,
  AdminUser,
  ApiResponse,
  AuthSession,
  BannerItem,
  CampaignItem,
  ContactMessageItem,
  DashboardSummary,
  DonorAccountStats,
  DonorProfile,
  FaqItem,
  GalleryItem,
  ImpactStatisticItem,
  NewsCategoryItem,
  NpwzVerificationResult,
  OrganizationMemberItem,
  PermissionGroup,
  PermissionItem,
  PaymentMethodItem,
  PublicBootstrapData,
  PublicContactResponseItem,
  RoleDetail,
  WebsiteSettingGroup,
  ZakatConfig,
  ZisServiceItem,
} from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "/api/v1";

const TOKEN_STORAGE_KEY = "lazisnu_admin_token";
const DONOR_TOKEN_STORAGE_KEY = "lazisnu_donor_token";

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

export function getStoredDonorToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(DONOR_TOKEN_STORAGE_KEY);
}

export function setStoredDonorToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(DONOR_TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(DONOR_TOKEN_STORAGE_KEY);
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean; donorAuth?: boolean; timeoutMs?: number } = {}
): Promise<ApiResponse<T>> {
  const { auth = false, donorAuth = false, timeoutMs = 30000, headers = {}, ...rest } = options;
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
  } else if (donorAuth) {
    const donorToken = getStoredDonorToken();
    if (donorToken) {
      reqHeaders.set("Authorization", `Bearer ${donorToken}`);
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: reqHeaders,
      signal: rest.signal || controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        "Server tidak merespons dalam batas waktu permintaan. Sesi akun Anda tidak diakhiri; silakan coba kembali.",
        408
      );
    }
    throw new ApiError(
      "Tidak dapat terhubung ke server API Laravel (http://127.0.0.1:8000).",
      503
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const payload = (await res.json().catch(() => ({}))) as Partial<ApiResponse<T>>;

  if (!res.ok) {
    const rawMsg = payload.message || "";
    const isDbConnectionError =
      /SQLSTATE\[HY000\]\s*\[(2002|2003|2006|1045|1049)\]|could not be made|Connection refused|refused it|No such file or directory/i.test(
        rawMsg
      );
    const friendlyMsg = isDbConnectionError
      ? "Database MySQL belum terhubung. Silakan aktifkan layanan MySQL (port 3306) lalu coba lagi."
      : rawMsg || `Permintaan gagal dengan status ${res.status}`;

    throw new ApiError(friendlyMsg, res.status, payload.errors);
  }

  return payload as ApiResponse<T>;
}

export const api = {
  getHealth: () =>
    request<{ app: string; status: string; database: string; api_version: string }>("/health"),

  getPublicBootstrap: () => request<PublicBootstrapData>("/public/bootstrap"),

  getPublicCampaign: (slug: string) =>
    request<CampaignItem>(`/public/campaigns/${encodeURIComponent(slug)}`),

  getPublicSettings: () =>
    request<{
      settings: Record<string, string>;
      zakat_config: ZakatConfig;
      payment_methods?: PaymentMethodItem[];
      confirmation_contact?: { whatsapp_number: string; whatsapp_display: string; email: string };
      web_push?: { public_key: string | null };
    }>("/public/settings"),

  getPublicFaqs: () => request<FaqItem[]>("/public/faqs"),

  getPublicContactResponses: () =>
    request<PublicContactResponseItem[]>("/public/contact-responses"),

  submitPublicDonation: (body: {
    campaign_slug?: string;
    zis_type?: "zakat_fitrah" | "zakat_maal" | "sedekah" | "fidyah";
    zis_service_name?: string;
    amount: number;
    payment_method: string;
    donor_salutation?: "Bapak" | "Ibu" | "Saudara" | "Saudari";
    donor_name?: string;
    is_anonymous: boolean;
    donor_whatsapp?: string;
    donor_email?: string;
    prayer?: string;
  }) =>
    request<{
      id: number;
      trx_id: string;
      access_key: string;
      date: string;
      campaign_slug: string;
      campaign_title: string;
      zis_type?: "zakat_fitrah" | "zakat_maal" | "sedekah" | "fidyah" | null;
      zis_service_name?: string | null;
      donor_salutation?: "Bapak" | "Ibu" | "Saudara" | "Saudari" | null;
      amount: number;
      base_amount?: number;
      unique_code?: number;
      donor_name: string;
      donor_npwz?: string | null;
      donor_email?: string | null;
      method_id?: string;
      method_name: string;
      method_code?: string;
      whatsapp: string;
      prayer: string | null;
      status?: string;
      payment_proof_url?: string | null;
      payment_proof_note?: string | null;
      payment_confirmed_at?: string | null;
      cancel_reason?: string | null;
      cancelled_at?: string | null;
    }>("/public/donations", {
      method: "POST",
      donorAuth: true,
      body: JSON.stringify(body),
    }),

  getPublicDonation: (trxId: string, accessKey?: string) =>
    request<{
      id: number;
      trx_id: string;
      date: string;
      campaign_slug: string;
      campaign_title: string;
      zis_type?: "zakat_fitrah" | "zakat_maal" | "sedekah" | "fidyah" | null;
      zis_service_name?: string | null;
      donor_salutation?: "Bapak" | "Ibu" | "Saudara" | "Saudari" | null;
      amount: number;
      base_amount?: number;
      unique_code?: number;
      donor_name: string;
      donor_npwz?: string | null;
      donor_email?: string | null;
      method_id?: string;
      method_name: string;
      method_code?: string;
      whatsapp: string;
      prayer: string | null;
      status?: string;
      payment_proof_url?: string | null;
      payment_proof_note?: string | null;
      payment_confirmed_at?: string | null;
      cancel_reason?: string | null;
      cancelled_at?: string | null;
    }>(`/public/donations/${encodeURIComponent(trxId)}`, {
      donorAuth: true,
      headers: accessKey ? { "X-Donation-Access": accessKey } : {},
    }),

  confirmPublicPayment: (
    trxId: string,
    payload: { proofFile?: File | null; proofNote?: string; accessKey?: string | null }
  ) => {
    const formData = new FormData();
    if (payload.proofFile) {
      formData.append("proof_file", payload.proofFile);
    }
    if (payload.proofNote?.trim()) {
      formData.append("proof_note", payload.proofNote.trim());
    }
    return request<{
      trx_id: string;
      payment_proof_url?: string | null;
      payment_proof_note?: string | null;
      payment_confirmed_at?: string | null;
    }>(`/public/donations/${encodeURIComponent(trxId)}/confirm-payment`, {
      method: "POST",
      donorAuth: true,
      headers: payload.accessKey ? { "X-Donation-Access": payload.accessKey } : {},
      body: formData,
      timeoutMs: 60000,
    });
  },

  cancelPublicDonation: (trxId: string, body?: { reason?: string }) =>
    request<{
      trx_id: string;
      status: string;
      cancel_reason?: string | null;
      cancelled_at?: string | null;
    }>(`/public/donations/${encodeURIComponent(trxId)}/cancel`, {
      method: "POST",
      donorAuth: true,
      body: JSON.stringify(body || {}),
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

  registerDonor: (body: {
    name: string;
    phone: string;
    address?: string;
    monthly_donation_amount?: number | null;
    create_account: boolean;
    email?: string;
    password?: string;
  }) =>
    request<{
      token: string | null;
      donor: {
        id: number;
        name: string;
        email?: string | null;
        phone: string;
        avatar_url?: string | null;
        npwz?: string | null;
        npwz_registered_at?: string | null;
        address?: string | null;
        monthly_donation_amount?: number | null;
      };
    }>("/public/donors/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  loginDonor: (body: { identifier: string; password: string }) =>
    request<{
      token: string;
      user_type: string;
      donor: DonorProfile;
    }>("/public/donors/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  saveDonorPushSubscription: (body: {
    endpoint: string;
    keys: { p256dh: string; auth: string };
    content_encoding?: string;
  }) =>
    request<{ subscribed: boolean }>("/public/donors/push-subscriptions", {
      method: "POST",
      donorAuth: true,
      body: JSON.stringify(body),
    }),

  deleteDonorPushSubscription: (endpoint: string) =>
    request<{ subscribed: boolean }>("/public/donors/push-subscriptions", {
      method: "DELETE",
      donorAuth: true,
      body: JSON.stringify({ endpoint }),
    }),

  getDonorProfile: () =>
    request<{
      donor: DonorProfile;
      stats: DonorAccountStats;
      donations: Array<{
        id: number;
        trx_id: string;
        date: string;
        campaign_slug: string;
        campaign_title: string;
        zis_type?: "zakat_fitrah" | "zakat_maal" | "sedekah" | "fidyah" | null;
        zis_service_name?: string | null;
        donor_salutation?: "Bapak" | "Ibu" | "Saudara" | "Saudari" | null;
        amount: number;
        base_amount?: number;
        unique_code?: number;
        donor_name: string;
        donor_npwz?: string | null;
        donor_email?: string | null;
        method_id?: string;
        method_name: string;
        method_code?: string;
        whatsapp: string;
        prayer: string | null;
        status?: string;
        payment_proof_url?: string | null;
        payment_proof_note?: string | null;
        payment_confirmed_at?: string | null;
        cancel_reason?: string | null;
        cancelled_at?: string | null;
      }>;
    }>("/public/donors/me", { donorAuth: true }),

  updateDonorProfile: (body: {
    name: string;
    email: string;
    phone: string;
    address?: string | null;
    monthly_donation_amount?: number | null;
  }) =>
    request<{ donor: DonorProfile }>("/public/donors/profile", {
      method: "PUT",
      donorAuth: true,
      body: JSON.stringify(body),
    }),

  uploadDonorAvatar: (file: File) => {
    const form = new FormData();
    form.append("avatar", file);
    return request<{ donor: DonorProfile }>("/public/donors/avatar", {
      method: "POST",
      donorAuth: true,
      body: form,
    });
  },

  deleteDonorAvatar: () =>
    request<{ donor: DonorProfile }>("/public/donors/avatar", {
      method: "DELETE",
      donorAuth: true,
    }),

  updateDonorPassword: (body: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) =>
    request<null>("/public/donors/password", {
      method: "PUT",
      donorAuth: true,
      body: JSON.stringify(body),
    }),

  logoutDonor: () =>
    request<null>("/public/donors/logout", {
      method: "POST",
      donorAuth: true,
    }),

  issueDonorNpwz: () =>
    request<{
      npwz: string;
      npwz_registered_at?: string | null;
      donor: DonorProfile;
    }>("/public/donors/npwz/issue", {
      method: "POST",
      donorAuth: true,
    }),

  verifyNpwz: (npwz: string) =>
    request<NpwzVerificationResult>(
      `/public/npwz/verify/${encodeURIComponent(npwz.trim().toUpperCase())}`
    ),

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

  getDashboardSummary: (params?: { year?: number; zis_type?: string }) => {
    const qs = new URLSearchParams();
    if (params?.year) qs.set("year", String(params.year));
    if (params?.zis_type && params.zis_type !== "all") qs.set("zis_type", params.zis_type);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<DashboardSummary>(`/admin/dashboard/summary${suffix}`, { auth: true });
  },

  getAdminDonors: (params?: {
    search?: string;
    status?: string;
    routine?: string;
    page?: number;
    per_page?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.status && params.status !== "all") qs.set("status", params.status);
    if (params?.routine && params.routine !== "all") qs.set("routine", params.routine);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.per_page) qs.set("per_page", String(params.per_page));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<AdminDonorItem[]>(`/admin/donors${suffix}`, { auth: true });
  },

  getAdminDonorDetail: (id: number) =>
    request<{
      donor: AdminDonorItem;
      donations: AdminDonationItem[];
    }>(`/admin/donors/${id}`, { auth: true }),

  toggleAdminDonorStatus: (id: number) =>
    request<AdminDonorItem>(`/admin/donors/${id}/toggle-status`, {
      method: "PATCH",
      auth: true,
    }),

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

  getAdminZisServices: () =>
    request< (ZisServiceItem & { is_active: boolean; sort_order: number })[] >("/admin/zis-services", { auth: true }),

  updateAdminZisService: (
    id: number | string,
    body: {
      name: string;
      short_description: string;
      description?: string;
      default_amount: number;
      nisab_info?: string;
      is_active?: boolean;
    }
  ) =>
    request<ZisServiceItem>(`/admin/zis-services/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  getAdminCampaigns: () => request<AdminCampaignItem[]>("/admin/campaigns", { auth: true }),

  createAdminCampaign: (body: {
    title: string;
    category: string;
    location: string;
    badge?: string;
    image_url?: string;
    show_overlay_text?: boolean;
    story?: string;
    target_amount: number;
    days_left: number;
    is_urgent?: boolean;
    is_featured?: boolean;
    status: "active" | "completed" | "draft";
  }) =>
    request<AdminCampaignItem>("/admin/campaigns", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  updateAdminCampaign: (
    id: number,
    body: {
      title: string;
      category: string;
      location: string;
      badge?: string;
      image_url?: string;
      show_overlay_text?: boolean;
      story?: string;
      target_amount: number;
      days_left: number;
      is_urgent?: boolean;
      is_featured?: boolean;
      status: "active" | "completed" | "draft";
    }
  ) =>
    request<AdminCampaignItem>(`/admin/campaigns/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  deleteAdminCampaign: (id: number) =>
    request<null>(`/admin/campaigns/${id}`, { method: "DELETE", auth: true }),

  addAdminCampaignUpdate: (
    id: number,
    body: { title: string; content?: string; published_at: string }
  ) =>
    request<AdminCampaignItem>(`/admin/campaigns/${id}/updates`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  uploadAdminCampaignImage: (file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    return request<{ url: string }>("/admin/campaigns/upload-image", {
      method: "POST",
      auth: true,
      body: fd,
      timeoutMs: 90000,
    });
  },

  getAdminDonations: (params?: { status?: string; zis_type?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.zis_type) qs.set("zis_type", params.zis_type);
    if (params?.search) qs.set("search", params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<AdminDonationItem[]>(`/admin/donations${suffix}`, { auth: true });
  },

  verifyAdminDonation: (id: number) =>
    request<AdminDonationItem>(`/admin/donations/${id}/verify`, {
      method: "POST",
      auth: true,
    }),

  rejectAdminDonation: (id: number) =>
    request<AdminDonationItem>(`/admin/donations/${id}/reject`, {
      method: "POST",
      auth: true,
    }),

  getAdminNews: () => request<AdminNewsItem[]>("/admin/news", { auth: true }),

  createAdminNews: (body: {
    title: string;
    news_category_id?: number | null;
    summary: string;
    content: string;
    image_url?: string;
    status: "published" | "draft";
    published_at?: string;
  }) =>
    request<AdminNewsItem>("/admin/news", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  updateAdminNews: (
    id: number,
    body: {
      title: string;
      news_category_id?: number | null;
      summary: string;
      content: string;
      image_url?: string;
      status: "published" | "draft";
      published_at?: string;
    }
  ) =>
    request<AdminNewsItem>(`/admin/news/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  deleteAdminNews: (id: number) =>
    request<null>(`/admin/news/${id}`, { method: "DELETE", auth: true }),

  getAdminNewsCategories: () =>
    request<NewsCategoryItem[]>("/admin/news-categories", { auth: true }),

  createAdminNewsCategory: (body: { name: string; description?: string }) =>
    request<NewsCategoryItem>("/admin/news-categories", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  deleteAdminNewsCategory: (id: number) =>
    request<null>(`/admin/news-categories/${id}`, { method: "DELETE", auth: true }),

  getAdminGalleries: () => request<GalleryItem[]>("/admin/galleries", { auth: true }),

  createAdminGallery: (body: {
    title: string;
    type: "photo" | "video";
    media_url: string;
    caption?: string;
    category?: string;
    is_active?: boolean;
  }) =>
    request<GalleryItem>("/admin/galleries", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  updateAdminGallery: (
    id: number,
    body: {
      title: string;
      type: "photo" | "video";
      media_url: string;
      caption?: string;
      category?: string;
      is_active?: boolean;
    }
  ) =>
    request<GalleryItem>(`/admin/galleries/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  deleteAdminGallery: (id: number) =>
    request<null>(`/admin/galleries/${id}`, { method: "DELETE", auth: true }),

  uploadAdminPublicationImage: (file: File, folder: "news" | "galleries" = "galleries") => {
    const fd = new FormData();
    fd.append("image", file);
    fd.append("folder", folder);
    return request<{ url: string }>("/admin/publications/upload-image", {
      method: "POST",
      auth: true,
      body: fd,
      timeoutMs: 90000,
    });
  },

  getAdminContent: () => request<AdminContentBundle>("/admin/content", { auth: true }),

  updateAdminProfileSection: (
    sectionKey: string,
    body: { title: string; content: string }
  ) =>
    request<{ id: number; section_key: string; title: string; content: string }>(
      `/admin/content/profiles/${sectionKey}`,
      { method: "PUT", auth: true, body: JSON.stringify(body) }
    ),

  createAdminMember: (body: {
    name: string;
    position: string;
    division?: string;
    sort_order: number;
    is_active?: boolean;
  }) =>
    request<OrganizationMemberItem>("/admin/content/members", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  updateAdminMember: (
    id: number,
    body: {
      name: string;
      position: string;
      division?: string;
      sort_order: number;
      is_active?: boolean;
    }
  ) =>
    request<OrganizationMemberItem>(`/admin/content/members/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  deleteAdminMember: (id: number) =>
    request<null>(`/admin/content/members/${id}`, { method: "DELETE", auth: true }),

  createAdminBanner: (body: {
    tag?: string;
    title?: string | null;
    subtitle?: string;
    cta_text?: string;
    action_type: "campaign" | "kalkulator" | "url";
    campaign_slug?: string;
    cta_link?: string;
    bg_gradient?: string;
    image_url?: string | null;
    show_text?: boolean;
    sort_order: number;
    is_active?: boolean;
  }) =>
    request<BannerItem>("/admin/content/banners", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  updateAdminBanner: (
    id: number | string,
    body: {
      tag?: string;
      title?: string | null;
      subtitle?: string;
      cta_text?: string;
      action_type: "campaign" | "kalkulator" | "url";
      campaign_slug?: string;
      cta_link?: string;
      bg_gradient?: string;
      image_url?: string | null;
      show_text?: boolean;
      sort_order: number;
      is_active?: boolean;
    }
  ) =>
    request<BannerItem>(`/admin/content/banners/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  deleteAdminBanner: (id: number | string) =>
    request<null>(`/admin/content/banners/${id}`, { method: "DELETE", auth: true }),

  uploadAdminBannerImage: (file: File) => {
    const formData = new FormData();
    formData.append("image", file);
    return request<{ url: string }>("/admin/content/upload-image", {
      method: "POST",
      auth: true,
      body: formData,
      timeoutMs: 90000,
    });
  },

  createAdminStatistic: (body: {
    label: string;
    value: string;
    unit?: string;
    sort_order: number;
    is_active?: boolean;
  }) =>
    request<ImpactStatisticItem>("/admin/content/statistics", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  updateAdminStatistic: (
    id: number | string,
    body: {
      label: string;
      value: string;
      unit?: string;
      sort_order: number;
      is_active?: boolean;
    }
  ) =>
    request<ImpactStatisticItem>(`/admin/content/statistics/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  deleteAdminStatistic: (id: number | string) =>
    request<null>(`/admin/content/statistics/${id}`, { method: "DELETE", auth: true }),

  getAdminContactMessages: (status?: string) => {
    const suffix = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
    return request<ContactMessageItem[]>(`/admin/contact-messages${suffix}`, { auth: true });
  },

  updateAdminContactMessageStatus: (
    id: number,
    status: "unread" | "read" | "replied"
  ) =>
    request<ContactMessageItem>(`/admin/contact-messages/${id}/status`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify({ status }),
    }),

  replyAdminContactMessage: (
    id: number,
    body: { admin_reply: string; is_public?: boolean }
  ) =>
    request<ContactMessageItem>(`/admin/contact-messages/${id}/reply`, {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  deleteAdminContactMessage: (id: number) =>
    request<null>(`/admin/contact-messages/${id}`, { method: "DELETE", auth: true }),

  getAdminFaqs: (params?: { category?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== "Semua") {
      query.set("category", params.category);
    }
    if (params?.search?.trim()) {
      query.set("search", params.search.trim());
    }
    const qs = query.toString();
    return request<FaqItem[]>(`/admin/faqs${qs ? `?${qs}` : ""}`, { auth: true });
  },

  createAdminFaq: (body: {
    category?: string | null;
    question: string;
    answer: string;
    cta_label?: string | null;
    cta_url?: string | null;
    sort_order?: number;
    is_active?: boolean;
  }) =>
    request<FaqItem>("/admin/faqs", {
      method: "POST",
      auth: true,
      body: JSON.stringify(body),
    }),

  updateAdminFaq: (
    id: number,
    body: {
      category?: string | null;
      question?: string;
      answer?: string;
      cta_label?: string | null;
      cta_url?: string | null;
      sort_order?: number;
      is_active?: boolean;
    }
  ) =>
    request<FaqItem>(`/admin/faqs/${id}`, {
      method: "PUT",
      auth: true,
      body: JSON.stringify(body),
    }),

  deleteAdminFaq: (id: number) =>
    request<null>(`/admin/faqs/${id}`, { method: "DELETE", auth: true }),
};
