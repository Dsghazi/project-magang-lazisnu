# Diagram Sistem & Skema Database — LAZISNU Jombang

Dokumen ini berisi **Use Case Diagram**, **Arsitektur Sistem (Monorepo)**, dan **Entity Relationship Diagram (ERD)** lengkap yang disinkronkan dengan seluruh **16 file migrasi database** pada Website Publik dan Dashboard Admin **NU Care-LAZISNU Kabupaten Jombang**. Diagram menggunakan format **Mermaid** sehingga otomatis tampil sebagai grafik di GitHub maupun VS Code.

---

## 1. Use Case Diagram (2 Peran Utama: User/Donatur & Admin)

```mermaid
flowchart LR
    Guest["Pengunjung / Donatur (User)"]
    Admin["Administrator (Admin)"]

    subgraph Publik["Website Publik (Next.js Mobile-Web)"]
        UC1["Lihat Homepage, Banner, Statistik & Layanan ZIS"]
        UC2["Hitung Zakat & Fidyah (Kalkulator ZIS)"]
        UC3["Lihat Detail Kampanye, Kabar Penyaluran & Form Sedekah"]
        UC4["Donasi Instan, Terima BSZ & Konfirmasi Pembayaran (Bukti Transfer)"]
        UC5["Batalkan Transaksi Pending (Owner) & Klik Aamiin Doa #OrangBaik"]
        UC6["Login, Registrasi & Kelola Profil Akun Donatur"]
        UC7["Lihat Riwayat Donasi Saya & Detail Transaksi (X-Donation-Access)"]
        UC8["Baca Berita, Galeri, Profil, FAQ & Kirim Pesan / Lihat Tanggapan"]
    end

    subgraph Dashboard["Dashboard Admin (Laravel Sanctum + RBAC)"]
        AC1["Login Dashboard Admin & Kelola Profil/Password"]
        AC2["Lihat Ringkasan & Statistik Dashboard Utama"]
        AC3["Kelola Akun Admin, Role & Permission, serta Log Aktivitas"]
        AC4["Kelola Layanan ZIS, Kalkulator & Pengaturan Website"]
        AC5["Kelola Kampanye Donasi, Kabar Update & Upload Gambar"]
        AC6["Kelola Transaksi Donasi (Verifikasi / Tolak) & Data Donatur"]
        AC7["Kelola Publikasi (Berita, Kategori, Galeri Foto/Video)"]
        AC8["Kelola Konten (Profil, Struktur, Banner, Statistik), FAQ & Balas Pesan"]
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC4
    Guest --> UC5
    Guest --> UC6
    Guest --> UC7
    Guest --> UC8

    Admin --> AC1
    Admin --> AC2
    Admin --> AC3
    Admin --> AC4
    Admin --> AC5
    Admin --> AC6
    Admin --> AC7
    Admin --> AC8
```

---

## 2. Arsitektur Monorepo & Alur Request

```mermaid
flowchart LR
    Browser["Browser HP / Tablet / Desktop"] -->|"HTTP :3000"| Next["Frontend Next.js (frontend/)"]
    Next -->|"Proxy /api/v1/* & /storage/*"| Laravel["Backend Laravel REST API (backend/)"]
    Laravel -->|"Sanctum + RBAC + X-Donation-Access"| Controllers["API Controllers v1"]
    Controllers -->|"Eloquent ORM"| DB[("Database MySQL / SQLite")]
    Controllers -->|"Public Disk"| Storage[("Storage Public Uploads")]
```

---

## 3. Entity Relationship Diagram (ERD) — Sinkron 16 Migrasi

### 3.1 Autentikasi (Sanctum), Pengguna, RBAC, Pengaturan & Audit

```mermaid
erDiagram
    users ||--o{ personal_access_tokens : "memiliki token (polymorphic)"
    users ||--o{ role_user : "memiliki"
    roles ||--o{ role_user : "diberikan ke"
    roles ||--o{ permission_role : "memiliki"
    permissions ||--o{ permission_role : "termasuk di"
    users ||--o{ activity_logs : "mencatat"

    users {
        bigint id PK
        string name
        string email UK
        string phone
        string address "nullable, max 500"
        bigint monthly_donation_amount "nullable, komitmen rutin donatur"
        string avatar "nullable"
        string user_type "admin | donor"
        boolean is_active
        timestamp last_login_at "nullable"
        timestamp email_verified_at "nullable"
        string password
        string remember_token "nullable"
        timestamp created_at
        timestamp updated_at
    }

    personal_access_tokens {
        bigint id PK
        string tokenable_type "morphs (App\\Models\\User)"
        bigint tokenable_id FK
        text name
        string token UK "sha256 64 char"
        text abilities "nullable"
        timestamp last_used_at "nullable"
        timestamp expires_at "nullable"
        timestamp created_at
        timestamp updated_at
    }

    roles {
        bigint id PK
        string name
        string slug UK
        string description "nullable"
        boolean is_system
        timestamp created_at
        timestamp updated_at
    }

    permissions {
        bigint id PK
        string name
        string slug UK
        string module
        string description "nullable"
        timestamp created_at
        timestamp updated_at
    }

    role_user {
        bigint role_id PK,FK
        bigint user_id PK,FK
    }

    permission_role {
        bigint permission_id PK,FK
        bigint role_id PK,FK
    }

    website_settings {
        bigint id PK
        string key UK
        text value "nullable"
        string group "general | contact | zakat | social | seo"
        string type "text | textarea | number | email | url | color"
        string label
        string description "nullable"
        boolean is_public
        timestamp created_at
        timestamp updated_at
    }

    activity_logs {
        bigint id PK
        bigint user_id FK "nullable"
        string action
        string module
        string subject_type "nullable"
        bigint subject_id "nullable"
        text description
        json properties "nullable"
        string ip_address "nullable"
        text user_agent "nullable"
        timestamp created_at
    }
```

### 3.2 Layanan ZIS, Kampanye & Transaksi Donasi

```mermaid
erDiagram
    users ||--o{ campaigns : "membuat (created_by)"
    users ||--o{ donations : "berdonasi (user_id) / memverifikasi (verified_by)"
    campaigns ||--o{ campaign_updates : "memiliki"
    campaigns ||--o{ donations : "menerima"

    zis_services {
        bigint id PK
        string name
        string slug UK
        string type "zakat_maal | zakat_fitrah | sedekah | fidyah"
        string short_description
        text description "nullable"
        string icon
        string color_scheme
        bigint default_amount
        string nisab_info "nullable"
        boolean is_active
        int sort_order
        timestamp created_at
        timestamp updated_at
    }

    banners {
        bigint id PK
        string tag
        string title
        text subtitle "nullable"
        string cta_text
        string action_type "campaign | kalkulator | url"
        string campaign_slug "nullable"
        string cta_link "nullable"
        string bg_gradient
        string image_url "nullable"
        boolean is_active
        int sort_order
        timestamp created_at
        timestamp updated_at
    }

    impact_statistics {
        bigint id PK
        string label
        string value
        string unit "nullable"
        string icon "nullable"
        int sort_order
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    campaigns {
        bigint id PK
        string slug UK
        string title
        string category
        string location
        string badge "nullable"
        string image_url "nullable"
        longtext story
        bigint target_amount
        bigint collected_amount
        int donors_count
        int days_left
        boolean is_urgent
        boolean is_featured
        string status "active | completed | draft"
        bigint created_by FK "nullable"
        timestamp created_at
        timestamp updated_at
    }

    campaign_updates {
        bigint id PK
        bigint campaign_id FK
        string title
        text content "nullable"
        date published_at
        timestamp created_at
        timestamp updated_at
    }

    donations {
        bigint id PK
        string invoice_number UK
        bigint campaign_id FK
        string zis_type "nullable, index"
        string zis_service_name "nullable"
        bigint user_id FK "nullable"
        string donor_salutation "nullable (Bapak/Ibu/dll)"
        string donor_name
        boolean is_anonymous
        string donor_whatsapp "nullable"
        string donor_email "nullable"
        bigint amount
        string payment_method
        string payment_method_name
        string payment_proof_url "nullable"
        string payment_proof_note "nullable"
        text prayer "nullable"
        int aamiin_count
        string status "pending | verified | rejected | cancelled"
        bigint verified_by FK "nullable"
        timestamp verified_at "nullable"
        timestamp payment_confirmed_at "nullable"
        string cancel_reason "nullable"
        timestamp cancelled_at "nullable"
        string access_key_hash "nullable, sha256 64 char, index"
        timestamp created_at
        timestamp updated_at
    }
```

### 3.3 Publikasi, Profil Kelembagaan, FAQ & Pesan Kontak

```mermaid
erDiagram
    news_categories ||--o{ news : "mengelompokkan"
    users ||--o{ news : "menulis (author_id)"

    news_categories {
        bigint id PK
        string name
        string slug UK
        string description "nullable"
        timestamp created_at
        timestamp updated_at
    }

    news {
        bigint id PK
        bigint news_category_id FK "nullable"
        bigint author_id FK "nullable"
        string title
        string slug UK
        text summary
        longtext content
        string image_url "nullable"
        string status "published | draft"
        timestamp published_at "nullable"
        timestamp created_at
        timestamp updated_at
    }

    galleries {
        bigint id PK
        string title
        string type "photo | video"
        string media_url
        string thumbnail_url "nullable"
        text caption "nullable"
        string category "nullable"
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    organization_profiles {
        bigint id PK
        string section_key UK
        string title
        longtext content
        timestamp created_at
        timestamp updated_at
    }

    organization_members {
        bigint id PK
        string name
        string position
        string division "nullable"
        string photo_url "nullable"
        int sort_order
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    faqs {
        bigint id PK
        string question
        text answer
        string cta_label "nullable"
        string cta_url "nullable"
        string category "nullable"
        int sort_order
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    contact_messages {
        bigint id PK
        string name
        string email "nullable"
        string phone "nullable"
        string subject
        text message
        text admin_reply "nullable"
        boolean is_public "default true"
        string status "unread | read | replied"
        timestamp replied_at "nullable"
        timestamp created_at
        timestamp updated_at
    }
```

> **Catatan Tabel Sistem Laravel:** Selain 18 tabel domain di atas, Laravel juga membuat tabel infrastruktur standar (`password_reset_tokens`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`).
