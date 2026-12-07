# Panduan Kolaborasi Tim — Redesign & Rebuild Website LAZISNU Jombang

Dokumen ini disiapkan oleh **Anggota 1 (Project Leader & System Administrator)** sebagai panduan kerja bersama untuk seluruh anggota tim pada repository monorepo ini.

---

## 1. Struktur Monorepo

```text
lazisnu-mobile-web/
├── backend/                 # Laravel REST API + Sanctum + RBAC + MySQL
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/V1/
│   │   │   │   ├── Admin/   # Controller Admin (Anggota 1 sudah lengkap; Anggota 2-4 tambahkan di sini)
│   │   │   │   ├── Auth/    # Sanctum Auth (Anggota 1)
│   │   │   │   └── Public/  # Endpoint Website Publik
│   │   │   └── Middleware/  # CheckPermission, CheckRole, EnsureActiveAdmin
│   │   ├── Models/          # Seluruh Eloquent Model (sudah disiapkan untuk semua modul)
│   │   └── Services/        # ActivityLogger & helper service
│   ├── database/
│   │   ├── migrations/      # Skema MySQL terintegrasi (Anggota 1–4)
│   │   └── seeders/         # Data awal LAZISNU Jombang (migrasi dari prototipe zip)
│   └── routes/api.php       # Routing REST API /api/v1/...
├── frontend/                # Next.js (App Router) + TypeScript + Tailwind CSS
│   └── src/
│       ├── app/
│       │   ├── (public)/    # Website Publik Mobile-Web ala Kitabisa (max-w-[480px] + Bottom Nav)
│       │   ├── admin/       # Dashboard Admin Full-Width Responsive Desktop/Tablet/Mobile
│       │   └── design-system/ # Dokumentasi komponen UI & Design Tokens
│       ├── components/
│       │   ├── ui/          # Design System (Button, Card, Input, Modal, Table, Badge, dll.)
│       │   ├── public/      # Navbar, Footer, BottomNav, PublicShell, CampaignCard, CheckoutModal
│       │   └── admin/       # AdminLayout, AdminSidebar, AdminTopbar, PermissionGuard
│       ├── context/         # AuthContext (Sanctum) & ToastContext
│       ├── data/            # Fallback master data (sinkron dengan prototipe zip)
│       ├── lib/             # API client (fetch + Bearer token) & formatters
│       └── types/           # TypeScript interfaces bersama
└── docs/
    ├── API_CONTRACT.md      # Kontrak endpoint REST API
    └── TEAM_GUIDE.md        # Panduan kolaborasi tim ini
```

---

## 2. Kepemilikan Modul & Area Kerja per Anggota

> **Aturan Global:** Perubahan pada file global (`frontend/src/app/layout.tsx`, `globals.css`, `components/ui/*`, `components/public/PublicShell.tsx`, `components/admin/AdminLayout.tsx`, `lib/api.ts`, `backend/bootstrap/app.php`, `routes/api.php`) wajib koordinasi dengan **Project Leader (Anggota 1)** melalui Pull Request.

### Anggota 1 — Project Leader & System Administrator (Sudah Dibangun)
- **Website Publik:** Setup Next.js, Navbar, Footer, BottomNav, PublicShell (mobile-web ala Kitabisa), Global Styling, Design System (`/design-system`), Routing seluruh modul, serta rekonstruksi prototipe zip ke Next.js.
- **Dashboard Admin:** `/admin/login`, Layout Dashboard (Sidebar + Topbar), `/admin` (Dashboard Utama), `/admin/users`, `/admin/roles`, `/admin/settings`, `/admin/activity-logs`.
- **Backend:** Setup Laravel + Sanctum + RBAC (Role & Permission) + skema database terintegrasi + seeder + API Auth, Dashboard Summary, Users, Roles/Permissions, Settings, Activity Logs, Public Bootstrap + PHPUnit Feature Tests.

### Anggota 2 — Homepage & ZIS Management
- **Frontend Publik:** Sempurnakan `src/app/(public)/page.tsx`, `src/app/(public)/kalkulator/page.tsx`, `src/app/(public)/zis/[slug]/page.tsx`, `src/app/(public)/program/page.tsx`.
- **Frontend Admin:** Lengkapi CRUD pada `src/app/admin/(protected)/zis/page.tsx` (URL `/admin/zis` — layanan ZIS, program, banner hero, statistik).
- **Backend:** Gunakan tabel `zis_services`, `banners`, `impact_statistics` & buat controller CRUD di `app/Http/Controllers/Api/V1/Admin/` dengan middleware `permission:zis.manage`, `permission:banners.manage`, `permission:statistics.manage`.

### Anggota 3 — Donation & Donor Management
- **Frontend Publik:** Lengkapi `src/app/(public)/kampanye/page.tsx`, `src/app/(public)/donasi-saya/page.tsx`, `src/app/(public)/donatur/login/page.tsx`, `src/app/(public)/donatur/register/page.tsx`.
- **Frontend Admin:** Lengkapi CRUD & verifikasi pada `src/app/admin/(protected)/donasi/page.tsx` (URL `/admin/donasi` — kampanye, transaksi, verifikasi pembayaran, donatur, laporan).
- **Backend:** Gunakan tabel `campaigns`, `campaign_updates`, `donations`, `users` (`user_type = donor`) & tambahkan controller autentikasi donatur, CRUD kampanye, verifikasi transaksi, dan laporan donasi.

### Anggota 4 — Content & Publication Management
- **Frontend Publik:** Lengkapi `src/app/(public)/kabar/page.tsx`, `src/app/(public)/berita/[slug]/page.tsx`, `src/app/(public)/galeri/page.tsx`, `src/app/(public)/tentang/page.tsx`, `src/app/(public)/profil/page.tsx`, `src/app/(public)/kontak/page.tsx`, `src/app/(public)/faq/page.tsx`.
- **Frontend Admin:** Lengkapi CRUD pada `src/app/admin/(protected)/konten/page.tsx` (URL `/admin/konten` — berita, kategori, galeri foto/video, profil, struktur, FAQ, pesan pengunjung).
- **Backend:** Gunakan tabel `news_categories`, `news`, `galleries`, `organization_profiles`, `organization_members`, `faqs`, `contact_messages`.

---

## 3. Alur Git & GitHub Tim

1. Branch utama: `main` (stabil & siap demo).
2. Buat branch fitur per anggota:
   - `feat/anggota-2-zis`
   - `feat/anggota-3-donasi`
   - `feat/anggota-4-konten`
3. Format commit yang disarankan:
   - `feat(zis): tambah crud layanan zakat fitrah`
   - `fix(donasi): perbaiki validasi nominal minimal`
   - `docs(api): perbarui kontrak endpoint berita`
4. Selalu `git pull origin main` sebelum membuka Pull Request dan uji di ukuran layar **Desktop**, **Tablet**, dan **Smartphone**.

---

## 4. Akun Demo Admin (Setelah Seeding)

| Role | Email | Password | Hak Akses |
|---|---|---|---|
| Super Admin | `superadmin@lazisnujombang.org` | `Lazisnu2026!` | Akses penuh seluruh sistem |
| Admin ZIS | `zis@lazisnujombang.org` | `Lazisnu2026!` | Dashboard + Modul ZIS, Banner, Statistik |
| Admin Donasi | `donasi@lazisnujombang.org` | `Lazisnu2026!` | Dashboard + Kampanye, Transaksi, Verifikasi, Laporan |
| Admin Konten | `konten@lazisnujombang.org` | `Lazisnu2026!` | Dashboard + Berita, Galeri, Profil, FAQ, Pesan |
