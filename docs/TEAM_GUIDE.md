# Panduan Kolaborasi Tim — Redesign & Rebuild Website LAZISNU Jombang

Dokumen ini merupakan panduan kerja resmi tim proyek **Redesign & Rebuild Website NU Care-LAZISNU Kabupaten Jombang** (Ghazi, Rafi, Rahmat, dan Rangga) pada repository monorepo ini.

---

## 1. Struktur Monorepo Aktual

```text
lazisnu-mobile-web/
├── backend/                 # Laravel REST API + Sanctum + RBAC + MySQL/SQLite
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/V1/
│   │   │   │   ├── Admin/   # ActivityLog, AdminUser, Campaign, ContactMessage, Content,
│   │   │   │   │            # Dashboard, Donation, Donor, Faq, Publication, Role, Setting, ZisConfig
│   │   │   │   ├── Auth/    # AuthController (Sanctum Admin)
│   │   │   │   └── Public/  # PublicPortalController (Bootstrap, Donasi, Konfirmasi, Donor Auth, dll.)
│   │   │   └── Middleware/  # CheckPermission, CheckRole, EnsureActiveAdmin
│   │   ├── Models/          # 18 Eloquent Model terintegrasi
│   │   └── Services/        # ActivityLogger
│   ├── database/
│   │   ├── migrations/      # 16 file migrasi MySQL/SQLite
│   │   └── seeders/         # RbacSeeder & LazisnuContentSeeder
│   └── routes/api.php       # Seluruh routing REST API /api/v1/...
├── frontend/                # Next.js (App Router) + TypeScript + Tailwind CSS
│   └── src/
│       ├── app/
│       │   ├── (public)/    # Website Publik Mobile-Web ala Kitabisa (max-w-[480px] + Bottom Nav)
│       │   └── admin/       # Dashboard Admin Full-Width Responsive Desktop/Tablet/Mobile
│       ├── components/
│       │   ├── ui/          # Design System (Button, Card, Input, Modal, Badge, ProgressBar, dll.)
│       │   ├── public/      # Navbar, Footer, BottomNav, PublicShell, CheckoutModal, DonorLoginModal, ZIS
│       │   └── admin/       # AdminLayout, AdminSidebar, AdminTopbar, PermissionGuard, AdminRupiahInput
│       ├── context/         # AuthContext, PublicDataContext, ToastContext
│       ├── data/            # Fallback master data (lazisnu.ts)
│       ├── lib/             # API client (api.ts) & formatters (format.ts)
│       └── types/           # TypeScript interfaces bersama (types/index.ts)
└── docs/
    ├── API_CONTRACT.md      # Kontrak lengkap REST API v1
    ├── DIAGRAMS.md          # Use Case Diagram, Arsitektur & ERD (16 migrasi)
    └── TEAM_GUIDE.md        # Panduan kolaborasi tim ini
```

---

## 2. Pembagian Peran & Area Kerja Tim

> **Aturan File Global:** Perubahan pada file inti bersama (`frontend/src/app/layout.tsx`, `globals.css`, `components/ui/*`, `components/public/PublicShell.tsx`, `components/admin/AdminLayout.tsx`, `lib/api.ts`, `backend/bootstrap/app.php`, `routes/api.php`) wajib dikoordinasikan dengan **Ghazi (Project Leader)** melalui Pull Request.

### 1. Ghazi — Project Leader & System Architect (Setup Frontend & Backend)
- **Fondasi Monorepo & Infrastruktur:** Setup Next.js + Laravel Sanctum, proxy API `/api/v1`, konfigurasi `allowedDevOrigins` LAN & CORS, serta skema database inti dan dokumentasi (`README.md`, `DIAGRAMS.md`, `API_CONTRACT.md`, `TEAM_GUIDE.md`).
- **Design System & Layout Inti:** Token warna & tipografi (`globals.css`), komponen UI (`src/components/ui/`), `PublicShell`, dan `AdminLayout`.
- **Modul Administrasi Sistem:** Login Admin (`/admin/login`), Dashboard Utama (`/admin`), Manajemen Akun Admin (`/admin/users`), Role & Permission (`/admin/roles`), Pengaturan Website (`/admin/settings`), dan Log Aktivitas (`/admin/activity-logs`).
- **Manajemen GitHub:** Menjaga branch `main`, review & merge Pull Request tim, serta penyelesaian *merge conflict*.

### 2. Rafi — Frontend Developer
- **Website Publik (`frontend/src/app/(public)/`):**
  - Beranda (`/`), Layanan ZIS (`/zis`, `/zis/[slug]`), Kalkulator Zakat (`/kalkulator`), Form Sedekah (`/form-sedekah`), dan Program (`/program`).
  - Kampanye (`/kampanye`), Donasi Saya (`/donasi-saya`, `/donasi-saya/[trxId]`), dan Portal Donatur (`/daftar`, `/akun`, `/donatur/login`, `/donatur/register`, `/donatur/profil`).
  - Kabar & Berita (`/kabar`, `/berita/[slug]`), Galeri (`/galeri`), Tentang & Profil (`/tentang`, `/profil`), FAQ (`/faq`), serta Kontak (`/kontak`).
- **Dashboard Admin (`frontend/src/app/admin/(protected)/`):**
  - `/admin/zis` (Layanan ZIS & Kalkulator)
  - `/admin/campaigns` (Program Donasi / Kampanye)
  - `/admin/donations` (Transaksi & Konfirmasi — `/admin/donasi` otomatis redirect ke sini)
  - `/admin/donors` (Data Donatur Terdaftar)
  - `/admin/publications` (Berita, Kategori & Galeri — `/admin/konten` otomatis redirect ke sini)
  - `/admin/content` (Tentang, Struktur, Banner & Dampak)
  - `/admin/faqs` (Kelola FAQ)
  - `/admin/settings` (Pesan Masuk & Pengaturan Website)

### 3. Rahmat — Backend Developer
- **Controller & Logika Bisnis (`backend/app/Http/Controllers/Api/V1/`):**
  - Mengembangkan, memelihara, dan mengoptimalkan endpoint CRUD Admin (`ZisConfigController`, `CampaignController`, `DonationController`, `DonorController`, `PublicationController`, `ContentController`, `ContactMessageController`, `FaqController`) serta endpoint publik & donatur di `PublicPortalController`.
- **Keamanan Data & Database:**
  - Memastikan validasi request Laravel, keamanan transaksi verifikasi/penolakan donasi (seperti `DB::transaction` & row locking `lockForUpdate()`), upload media (`storage:link`), pencatatan `ActivityLogger`, dan kompatibilitas penuh di MySQL.

### 4. Rangga — Quality Control (QC / QA)
- **Pengujian Fungsional & End-to-End:** Menguji seluruh alur Website Publik (donasi guest & donatur, `X-Donation-Access`, konfirmasi pembayaran, pembatalan transaksi pending, kalkulator zakat) dan seluruh CRUD Dashboard Admin.
- **Pengujian Responsivitas & Keamanan:** Uji lintas perangkat (**Smartphone**, **Tablet**, **Desktop**), pengujian status HTTP API (`200`, `201`, `401`, `403`, `422`), pengujian RBAC antar role, serta menjalankan `php artisan test` dan `npm run build && npm run lint`.
- **Bug Tracking & Sign-Off:** Melaporkan temuan bug secara terstruktur (langkah reproduksi + screenshot) dan melakukan *re-test* sebelum Pull Request di-merge ke `main`.

---

## 3. Alur Git & GitHub Tim

1. Branch utama: **`main`** (selalu stabil & siap demo). **Dilarang keras menggunakan `git push -f` / `--force` ke `main`.**
2. Gunakan branch fitur masing-masing:
   - `feat/rafi-frontend` (Rafi)
   - `feat/rahmat-backend` (Rahmat)
   - `test/rangga-qc` (Rangga)
3. Sebelum mulai bekerja dan sebelum push, selalu sinkronkan dari `main`:
   ```powershell
   git pull origin main
   ```
4. Jika setelah `git pull` terdapat migrasi baru di `backend/database/migrations/`, jalankan:
   ```powershell
   cd backend
   php artisan migrate
   php artisan storage:link
   ```
5. Ajukan **Pull Request** (`base: main` ← `compare: feat/...`) untuk diverifikasi oleh **Rangga (QC)** dan di-merge oleh **Ghazi (Project Leader)**.

---

## 4. Peran Pengguna & Akun Demo

Sesuai kesepakatan tim, aplikasi hanya menggunakan **2 peran aktif**:

| Peran | Tipe (`user_type`) | Akses Login | Kredensial / Cara Masuk |
|---|---|---|---|
| **Admin** | `admin` | `/admin/login` | `superadmin@lazisnujombang.org` / `Lazisnu2026!` (akses penuh seluruh 9 menu Dashboard Admin) |
| **User / Donatur** | `donor` | `/donatur/login` atau modal login donatur | Mendaftar mandiri melalui `/daftar` atau `/donatur/register` |

> *Catatan teknis:* Menu sidebar admin sengaja difokuskan pada 9 menu operasional portal tanpa sub-role terpisah (`Admin ZIS`, `Admin Donasi`, `Admin Konten` sudah tidak digunakan di operasional UI; tabel RBAC tetap dipertahankan di backend untuk kompatibilitas middleware & pengujian otomatis).
