# Diagram Sistem & Skema Database — LAZISNU Jombang

Dokumen ini berisi **Use Case Diagram**, **Arsitektur Sistem (Monorepo)**, dan **Entity Relationship Diagram (ERD)** untuk Website Publik dan Dashboard Admin **NU Care-LAZISNU Kabupaten Jombang**. Diagram menggunakan format **Mermaid** sehingga otomatis tampil sebagai grafik di GitHub maupun VS Code.

---

## 1. Use Case Diagram (2 Peran Utama: User/Donatur & Admin)

```mermaid
flowchart LR
    Guest["Pengunjung / Donatur (User)"]
    Admin["Administrator (Admin)"]

    subgraph Publik["Website Publik (Next.js Mobile-Web)"]
        UC1["Lihat Homepage, Banner & Program ZIS"]
        UC2["Hitung Zakat & Fidyah (Kalkulator ZIS)"]
        UC3["Lihat Detail Kampanye & Kabar Penyaluran"]
        UC4["Donasi Instan & Terima Bukti Setor Zakat (BSZ)"]
        UC5["Klik Aamiin pada Doa #OrangBaik"]
        UC6["Login / Registrasi Akun Donatur"]
        UC7["Lihat Riwayat Donasi Saya"]
        UC8["Baca Berita, Galeri, Profil, FAQ & Kirim Pesan"]
    end

    subgraph Dashboard["Dashboard Admin (Laravel Sanctum + RBAC)"]
        AC1["Login Dashboard Admin"]
        AC2["Lihat Ringkasan & Statistik Dashboard"]
        AC3["Kelola Akun Admin, Role & Permission"]
        AC4["Kelola Pengaturan Website & Konfigurasi Zakat"]
        AC5["Pantau Log Aktivitas (Audit Trail)"]
        AC6["Kelola Layanan ZIS, Banner & Statistik"]
        AC7["Kelola Kampanye & Verifikasi Transaksi Donasi"]
        AC8["Kelola Berita, Galeri, Profil, FAQ & Pesan Masuk"]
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
    Next -->|"Proxy /api/v1/*"| Laravel["Backend Laravel REST API (backend/)"]
    Laravel -->|"Sanctum + RBAC Middleware"| Controllers["API Controllers v1"]
    Controllers -->|"Eloquent ORM"| DB[("Database MySQL / SQLite")]
```

---

## 3. Entity Relationship Diagram (ERD) — Skema Database Utama

### 3.1 Inti Sistem, RBAC & Audit (Anggota 1)

```mermaid
erDiagram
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
        string user_type "admin | donor"
        boolean is_active
        timestamp last_login_at
        string password
    }

    roles {
        bigint id PK
        string name
        string slug UK
        string description
        boolean is_system
    }

    permissions {
        bigint id PK
        string name
        string slug UK
        string module
    }

    website_settings {
        bigint id PK
        string key UK
        text value
        string group "general | contact | zakat | social | seo"
        string type
        boolean is_public
    }

    activity_logs {
        bigint id PK
        bigint user_id FK
        string action
        string module
        string subject_type
        bigint subject_id
        text description
        json properties
        string ip_address
        timestamp created_at
    }
```

### 3.2 Layanan ZIS, Kampanye Donasi & Publikasi (Terintegrasi)

```mermaid
erDiagram
    users ||--o{ campaigns : "membuat"
    users ||--o{ donations : "berdonasi / memverifikasi"
    campaigns ||--o{ campaign_updates : "memiliki"
    campaigns ||--o{ donations : "menerima"
    news_categories ||--o{ news : "mengelompokkan"
    users ||--o{ news : "menulis"

    zis_services {
        bigint id PK
        string name
        string slug UK
        string type "zakat_maal | zakat_fitrah | sedekah | fidyah"
        bigint default_amount
        string nisab_info
        boolean is_active
    }

    banners {
        bigint id PK
        string tag
        string title
        string action_type "campaign | kalkulator | url"
        string campaign_slug
        boolean is_active
    }

    impact_statistics {
        bigint id PK
        string label
        string value
        string unit
        boolean is_active
    }

    campaigns {
        bigint id PK
        string slug UK
        string title
        string category
        string location
        bigint target_amount
        bigint collected_amount
        int donors_count
        int days_left
        boolean is_urgent
        string status "active | completed | draft"
        bigint created_by FK
    }

    campaign_updates {
        bigint id PK
        bigint campaign_id FK
        string title
        text content
        date published_at
    }

    donations {
        bigint id PK
        string invoice_number UK
        bigint campaign_id FK
        bigint user_id FK
        string donor_name
        boolean is_anonymous
        bigint amount
        string payment_method
        text prayer
        int aamiin_count
        string status "pending | verified | rejected"
        bigint verified_by FK
    }

    news_categories {
        bigint id PK
        string name
        string slug UK
    }

    news {
        bigint id PK
        bigint news_category_id FK
        bigint author_id FK
        string title
        string slug UK
        text summary
        longtext content
        string status
        timestamp published_at
    }

    galleries {
        bigint id PK
        string title
        string type "photo | video"
        string media_url
        string category
        boolean is_active
    }

    organization_profiles {
        bigint id PK
        string section_key UK
        string title
        longtext content
    }

    organization_members {
        bigint id PK
        string name
        string position
        string division
        boolean is_active
    }

    faqs {
        bigint id PK
        string question
        text answer
        string category
        boolean is_active
    }

    contact_messages {
        bigint id PK
        string name
        string email
        string phone
        string subject
        text message
        string status "unread | read | replied"
    }
```
