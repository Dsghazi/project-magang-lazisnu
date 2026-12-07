export interface ApiMeta {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  filters?: {
    modules?: string[];
    actions?: string[];
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: ApiMeta;
  errors?: Record<string, string[]>;
}

// ==================== AUTH & RBAC (ANGGOTA 1) ====================

export interface RoleSummary {
  id: number;
  name: string;
  slug: string;
}

export interface PermissionItem {
  id: number;
  name: string;
  slug: string;
  module: string;
  description?: string | null;
}

export interface PermissionGroup {
  module: string;
  label: string;
  permissions: PermissionItem[];
}

export interface RoleDetail extends RoleSummary {
  description: string | null;
  is_system: boolean;
  users_count: number;
  permissions: PermissionItem[];
  permission_ids: number[];
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  user_type?: string;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string | null;
  roles: RoleSummary[];
  permissions?: string[];
}

export interface AuthSession {
  token: string;
  token_type: string;
  user: AdminUser;
  roles: RoleSummary[];
  permissions: string[];
}

export interface WebsiteSettingItem {
  id: number;
  key: string;
  value: string | null;
  group: string;
  type: "text" | "textarea" | "number" | "email" | "url" | "color" | string;
  label: string;
  description: string | null;
  is_public: boolean;
}

export interface WebsiteSettingGroup {
  group: string;
  label: string;
  items: WebsiteSettingItem[];
}

export interface ActivityLogItem {
  id: number;
  action: string;
  module: string;
  subject_type: string | null;
  subject_id: number | null;
  description: string;
  properties: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  user: {
    id: number;
    name: string;
    email: string;
  } | null;
  created_at: string;
}

export interface DashboardSummary {
  kpis: {
    total_collected: number;
    total_target: number;
    collection_progress: number;
    total_donations: number;
    verified_donations: number;
    pending_donations: number;
    active_campaigns: number;
    total_donors: number;
    total_news: number;
    total_admins: number;
    active_admins: number;
    unread_messages: number;
    total_zis_services: number;
  };
  monthly_trend: {
    month: string;
    key: string;
    total: number;
    count: number;
  }[];
  category_breakdown: {
    category: string;
    campaigns_count: number;
    collected_amount: number;
    target_amount: number;
    donors_count: number;
    percentage: number;
  }[];
  recent_donations: {
    id: number;
    invoice_number: string;
    donor_name: string;
    amount: number;
    payment_method_name: string;
    status: string;
    campaign_title: string | null;
    created_at: string;
  }[];
  recent_activities: ActivityLogItem[];
  module_overview: {
    owner: string;
    title: string;
    status: string;
    metrics: { label: string; value: number }[];
  }[];
}

// ==================== PUBLIC PORTAL & TEAM MODULES ====================

export interface ZakatConfig {
  gold_price_per_gram: number;
  nisab_yearly: number;
  nisab_monthly: number;
  fitrah_per_person: number;
  fidyah_per_day: number;
}

export interface BannerItem {
  id: string | number;
  tag: string;
  title: string;
  subtitle: string;
  cta_text: string;
  action_type: "campaign" | "kalkulator" | "url" | string;
  campaign_slug?: string | null;
  cta_link?: string | null;
  bg_gradient: string;
}

export interface ImpactStatisticItem {
  id: number | string;
  label: string;
  value: string;
  unit?: string | null;
  icon?: string | null;
}

export interface ZisServiceItem {
  id: number | string;
  name: string;
  slug: string;
  type: "zakat_maal" | "zakat_fitrah" | "sedekah" | "fidyah" | string;
  short_description: string;
  description?: string | null;
  icon: string;
  color_scheme: string;
  default_amount: number;
  nisab_info?: string | null;
}

export interface CampaignUpdateItem {
  date: string;
  title: string;
  content?: string | null;
}

export interface CampaignItem {
  id: string;
  numeric_id?: number;
  slug: string;
  title: string;
  category: string;
  location: string;
  collected: number;
  target: number;
  donors_count: number;
  days_left: number;
  urgent: boolean;
  badge: string;
  image: string;
  story: string;
  updates: CampaignUpdateItem[];
}

export interface PrayerItem {
  id: string;
  name: string;
  time: string;
  campaign_title: string;
  message: string;
  aamiin_count: number;
}

export interface NewsItem {
  id: string | number;
  slug: string;
  date: string;
  category: string;
  title: string;
  summary: string;
  content?: string;
  image: string;
}

export interface PaymentMethodItem {
  id: string;
  name: string;
  code: string;
  badge: string;
}

export interface LocalDonationRecord {
  trxId: string;
  date: string;
  campaignTitle: string;
  campaignSlug: string;
  amount: number;
  donorName: string;
  methodName: string;
  whatsapp: string;
}

export interface OrganizationMemberItem {
  id: number;
  name: string;
  position: string;
  division?: string | null;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
}

export interface PublicBootstrapData {
  settings: Record<string, string>;
  zakat_config: ZakatConfig;
  banners: BannerItem[];
  statistics: ImpactStatisticItem[];
  zis_services: ZisServiceItem[];
  categories: string[];
  campaigns: CampaignItem[];
  prayers: PrayerItem[];
  news: NewsItem[];
  payment_methods: PaymentMethodItem[];
  organization_profiles?: Record<string, { title: string; content: string }>;
  organization_members?: OrganizationMemberItem[];
  faqs?: FaqItem[];
}
