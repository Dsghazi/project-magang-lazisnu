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
    waiting_confirmation?: number;
    rejected_donations?: number;
    active_campaigns: number;
    total_donors: number;
    registered_donors?: number;
    total_news: number;
    total_admins: number;
    active_admins: number;
    unread_messages: number;
    total_zis_services: number;
  };
  zis_breakdown?: {
    zakat_fitrah: number;
    zakat_maal: number;
    sedekah: number;
    fidyah: number;
    program_donasi: number;
  };
  monthly_trend: {
    month: string;
    key: string;
    total: number;
    count: number;
  }[];
  selected_year?: number;
  available_years?: number[];
  monthly_by_year?: {
    month: string;
    month_number: number;
    key: string;
    total: number;
    count: number;
  }[];
  yearly_trend?: {
    year: number;
    label: string;
    total: number;
    count: number;
  }[];
  analytics?: {
    conversion_rate: number;
    average_donation: number;
    highest_donation: number;
    mom_growth_percent: number | null;
    this_month_total: number;
    last_month_total: number;
    yoy_growth_percent: number | null;
    this_year_total: number;
    last_year_total: number;
    payment_method_breakdown: {
      method: string;
      name: string;
      count: number;
      total: number;
      share_percent: number;
    }[];
    top_donors: {
      name: string;
      email: string | null;
      phone: string | null;
      total_amount: number;
      transactions_count: number;
      is_registered: boolean;
    }[];
    campaigns_needing_attention: {
      id: number;
      slug: string;
      title: string;
      category: string;
      days_left: number;
      collected_amount: number;
      target_amount: number;
      percentage: number;
    }[];
    routine_donors_pending_this_month: {
      id: number;
      name: string;
      phone: string | null;
      email: string | null;
      monthly_donation_amount: number;
    }[];
  };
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
    zis_type?: string | null;
    zis_service_name?: string | null;
    payment_confirmed_at?: string | null;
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

export interface ZakatConfig {
  gold_price_per_gram: number;
  gold_reference?: string;
  nisab_yearly: number;
  nisab_monthly: number;
  nisab_maal_yearly?: number;
  nisab_income_yearly?: number;
  nisab_income_monthly?: number;
  zakat_rate_percent?: number;
  fitrah_per_person: number;
  fidyah_per_day: number;
  fidyah_options?: number[];
  fidyah_note?: string;
}

export interface BannerItem {
  id: string | number;
  tag?: string | null;
  title: string | null;
  subtitle?: string | null;
  cta_text?: string | null;
  action_type: "campaign" | "kalkulator" | "url" | string;
  campaign_slug?: string | null;
  cta_link?: string | null;
  bg_gradient: string;
  image_url?: string | null;
  show_text?: boolean;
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

export interface CampaignRecentDonorItem {
  id: number;
  name: string;
  amount: number;
  time: string;
  prayer?: string | null;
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
  show_overlay_text?: boolean;
  story: string;
  updates: CampaignUpdateItem[];
  recent_donors?: CampaignRecentDonorItem[];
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

export interface PaymentAccountItem {
  id: string;
  bank: string;
  code: string;
  holder: string;
}

export interface PaymentMethodItem {
  id: string;
  type?: "bank_transfer" | "qris" | string;
  name: string;
  code: string;
  badge: string;
  accounts?: PaymentAccountItem[];
  qr_image?: string | null;
  is_configured?: boolean;
}

export type ZisServiceType = "zakat_fitrah" | "zakat_maal" | "sedekah" | "fidyah";

export type DonorSalutation = "Bapak" | "Ibu" | "Saudara" | "Saudari";

export interface LocalDonationRecord {
  trxId: string;
  accessKey?: string;
  date: string;
  campaignTitle: string;
  campaignSlug: string;
  zisType?: ZisServiceType | null;
  zisServiceName?: string | null;
  donorSalutation?: DonorSalutation | null;
  amount: number;
  baseAmount?: number;
  uniqueCode?: number;
  donorName: string;
  donorNpwz?: string | null;
  donorEmail?: string | null;
  methodId?: string;
  methodName: string;
  methodCode?: string;
  whatsapp: string;
  prayer?: string | null;
  status?: string;
  paymentProofUrl?: string | null;
  paymentProofNote?: string | null;
  paymentConfirmedAt?: string | null;
  verifiedByAdmin?: boolean;
  cancelReason?: string | null;
  cancelledAt?: string | null;
}

export interface OrganizationMemberItem {
  id: number;
  name: string;
  position: string;
  division?: string | null;
}

export interface DonorProfile {
  id?: number;
  salutation?: DonorSalutation | null;
  name: string;
  email?: string | null;
  phone: string;
  avatar_url?: string | null;
  npwz?: string | null;
  npwz_registered_at?: string | null;
  address?: string | null;
  monthly_donation_amount?: number | null;
  created_at?: string | null;
}

export interface NpwzVerificationResult {
  valid: boolean;
  npwz: string;
  masked_name: string;
  is_active: boolean;
  registered_at?: string | null;
  registered_year?: string | null;
  verified_transactions: number;
  institution: string;
}

export interface DonorAccountStats {
  total_transactions: number;
  verified_transactions: number;
  total_verified_amount: number;
}

export interface AdminDonorItem {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  avatar_url?: string | null;
  npwz?: string | null;
  npwz_registered_at?: string | null;
  address: string | null;
  monthly_donation_amount: number | null;
  is_active: boolean;
  is_auto_email?: boolean;
  donations_count: number;
  verified_donations_count: number;
  total_donated: number;
  last_donation_at: string | null;
  last_login_at: string | null;
  created_at: string | null;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category?: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  sort_order?: number;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface GalleryItem {
  id: number;
  title: string;
  type: "photo" | "video";
  media_url: string;
  thumbnail_url?: string | null;
  caption?: string | null;
  category?: string | null;
  is_active: boolean;
}

export interface NewsCategoryItem {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  news_count?: number;
}

export interface AdminNewsItem {
  id: number;
  news_category_id?: number | null;
  category_name: string;
  author_name: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image_url?: string | null;
  status: "published" | "draft";
  published_at?: string | null;
  created_at?: string | null;
}

export interface AdminCampaignItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  location: string;
  badge?: string | null;
  image_url?: string | null;
  show_overlay_text?: boolean;
  story: string;
  target_amount: number;
  collected_amount: number;
  donors_count: number;
  days_left: number;
  is_urgent: boolean;
  is_featured: boolean;
  status: "active" | "completed" | "draft";
  updates: {
    id: number;
    title: string;
    content?: string | null;
    published_at?: string | null;
  }[];
  created_at?: string | null;
}

export interface AdminDonationItem {
  id: number;
  invoice_number: string;
  zis_type?: ZisServiceType | null;
  zis_service_name?: string | null;
  donor_salutation?: DonorSalutation | null;
  donor_name: string;
  is_anonymous: boolean;
  donor_whatsapp?: string | null;
  donor_email?: string | null;
  amount: number;
  base_amount?: number;
  unique_code?: number;
  payment_method: string;
  payment_method_name: string;
  payment_proof_url?: string | null;
  payment_proof_note?: string | null;
  payment_confirmed_at?: string | null;
  prayer?: string | null;
  status: "pending" | "verified" | "rejected" | string;
  campaign?: {
    id: number;
    slug: string;
    title: string;
    category: string;
  } | null;
  verifier_name?: string | null;
  verified_at?: string | null;
  created_at?: string | null;
}

export interface AdminContentBundle {
  profiles: { id: number; section_key: string; title: string; content: string }[];
  members: (OrganizationMemberItem & { sort_order: number; is_active: boolean })[];
  banners: (BannerItem & { sort_order: number; is_active: boolean })[];
  statistics: (ImpactStatisticItem & { sort_order: number; is_active: boolean })[];
}

export interface ContactMessageItem {
  id: number;
  name: string;
  email?: string | null;
  phone?: string | null;
  subject: string;
  message: string;
  admin_reply?: string | null;
  is_public?: boolean;
  status: "unread" | "read" | "replied";
  replied_at?: string | null;
  created_at?: string | null;
}

export interface PublicContactResponseItem {
  id: number;
  name: string;
  subject: string;
  message: string;
  admin_reply: string;
  created_at?: string | null;
  replied_at?: string | null;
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
  news_categories?: NewsCategoryItem[];
  galleries?: GalleryItem[];
  confirmation_contact?: {
    whatsapp_number: string;
    whatsapp_display: string;
    email: string;
  };
  web_push?: {
    public_key: string | null;
  };
  payment_methods: PaymentMethodItem[];
  organization_profiles?: Record<string, { title: string; content: string }>;
  organization_members?: OrganizationMemberItem[];
  faqs?: FaqItem[];
  contact_responses?: PublicContactResponseItem[];
}
