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
│   │   ├── Models/          # Eloquent Model terintegrasi (User + NPWZ/Avatar, Donation, Campaign, dll.)
│   │   └── Services/        # ActivityLogger
│   ├── database/
│   │   ├── migrations/      # 20 file migrasi MySQL/SQLite (termasuk NPWZ & reservasi kode unik)
│   │   └── seeders/         # RbacSeeder, LazisnuContentSeeder & OrganizationMemberSeeder
│   └── routes/api.php       # Seluruh routing REST API /api/v1/...
├── frontend/                # Next.js (App Router) + TypeScript + Tailwind CSS + PWA
│   ├── public/              # manifest.json, sw.js (Service Worker), icons/ & images/
│   └── src/
│       ├── app/
│       │   ├── (public)/    # Website Publik Mobile-Web ala Kitabisa (max-w-[480px] + Bottom Nav)
│       │   └── admin/       # Dashboard Admin Full-Width Responsive Desktop/Tablet/Mobile
│       ├── components/
│       │   ├── ui/          # Design System & DialogPortal (Button, Card, Input, Modal, dialog, dll.)
│       │   ├── public/      # Navbar, Footer, BottomNav, PublicShell, DonorAvatar, SocialShareSheet, PwaInstallProvider, ZIS
│       │   └── admin/       # AdminLayout, AdminSidebar, AdminTopbar, PermissionGuard, AdminRupiahInput
│       ├── context/         # AuthContext, PublicDataContext, ThemeContext, ToastContext
│       ├── data/            # Fallback master data (lazisnu.ts)
│       ├── lib/             # API client, formatters, prayerTimes, excelExport, csv, theme
│       └── types/           # TypeScript interfaces bersama (types/index.ts)
└── docs/
    ├── API_CONTRACT.md      # Kontrak lengkap REST API v1
    ├── DIAGRAMS.md          # Use Case Diagram, Arsitektur & ERD (20 migrasi)
    └── TEAM_GUIDE.md        # Panduan kolaborasi tim ini
```

---

## 2. Pembagian Peran & Area Kerja Tim

> **Aturan File Global:** Perubahan pada file inti bersama (`frontend/src/app/layout.tsx`, `globals.css`, `components/ui/*`, `components/public/PublicShell.tsx`, `components/admin/AdminLayout.tsx`, `lib/api.ts`, `backend/bootstrap/app.php`, `routes/api.php`) wajib dikoordinasikan dengan **Ghazi (Project Leader)** melalui Pull Request.

### 1. Ghazi — Project Leader & System Architect (Setup Frontend & Backend)
- **Fondasi Monorepo, PWA & Infrastruktur:** Setup Next.js + Laravel Sanctum, proxy API `/api/v1` & `/storage`, konfigurasi `allowedDevOrigins` LAN & CORS, infrastruktur PWA (`manifest.json`, `sw.js`, `/offline`), serta skema database inti dan dokumentasi (`README.md`, `DIAGRAMS.md`, `API_CONTRACT.md`, `TEAM_GUIDE.md`).
- **Design System & Layout Inti:** Token variabel CSS & Theme Engine live (`/admin/design-system`, `ThemeContext.tsx`, `globals.css`), komponen UI & Portal Dialog (`src/components/ui/`), `PublicShell`, dan `AdminLayout`.
- **Modul Administrasi Sistem:** Login Admin (`/admin/login`), Dashboard Utama (`/admin`), Manajemen Akun Admin (`/admin/users`), Role & Permission (`/admin/roles`), Pengaturan Website (`/admin/settings`), dan Log Aktivitas (`/admin/activity-logs`).
- **Manajemen GitHub:** Menjaga branch `main`, review & merge Pull Request tim, serta penyelesaian *merge conflict*.

### 2. Rafi — Frontend Developer
- **Website Publik (`frontend/src/app/(public)/`):**
  - Beranda (`/` dengan banner direct URL & Waktu Sholat Jombang), Layanan ZIS (`/zis`, `/zis/[slug]`), Kalkulator Zakat (`/kalkulator`), Form Sedekah (`/form-sedekah`), dan Program (`/program`).
  - Daftar & Halaman Penuh Kampanye (`/kampanye`, `/kampanye/[slug]`), Kartu Digital & Cek NPWZ (`/npwz`), Donasi Saya & Instruksi Kode Unik 3 Digit (`/donasi-saya`, `/donasi-saya/[trxId]`), serta Portal Akun Donatur (`/masuk`, `/daftar`, `/akun`, `/akun/edit`, `/akun/keamanan`, `/donatur/profil`).
  - Kabar & Berita (`/kabar`, `/berita/[slug]`), Galeri (`/galeri`), Tentang & Profil (`/tentang`, `/profil`), FAQ (`/faq`), Kontak (`/kontak`), serta komponen Bagikan Semua Sosmed (`SocialShareSheet.tsx`) dan Foto Profil (`DonorAvatar.tsx`).
- **Dashboard Admin (`frontend/src/app/admin/(protected)/`):**
  - `/admin/zis` (Layanan ZIS & Kalkulator)
  - `/admin/campaigns` (Program Donasi / Kampanye — cerita opsional & toggle teks gambar)
  - `/admin/donations` (Transaksi, Rincian Kode Unik & Konfirmasi — `/admin/donasi` otomatis redirect ke sini)
  - `/admin/donors` (Data Donatur Terdaftar, Avatar & Cetak Daftar NPWZ)
  - `/admin/publications` (Berita, Kategori & Galeri — `/admin/konten` otomatis redirect ke sini)
  - `/admin/content` (Tentang, Struktur, Banner Mode Gambar/Teks & Dampak)
  - `/admin/faqs` (Kelola FAQ)
  - `/admin/settings` (Pesan Masuk & Pengaturan Website)

### 3. Rahmat — Backend Developer
- **Controller & Logika Bisnis (`backend/app/Http/Controllers/Api/V1/`):**
  - Mengembangkan, memelihara, dan mengoptimalkan endpoint CRUD Admin (`ZisConfigController`, `CampaignController`, `DonationController`, `DonorController`, `PublicationController`, `ContentController`, `ContactMessageController`, `FaqController`) serta endpoint publik, kode unik 3 digit, NPWZ, dan profil/avatar donatur di `PublicPortalController`.
- **Keamanan Data & Database:**
  - Memastikan validasi request Laravel, reservasi kode unik 3 digit anti-bentrok (`donation_transfer_code_reservations` khusus QRIS & Transfer Bank), transaksi `DB::transaction`, upload media (`storage:link`), pencatatan `ActivityLogger`, dan kompatibilitas penuh di MySQL.

### 4. Rangga — Quality Control (QC / QA)
- **Pengujian Fungsional & End-to-End:** Menguji seluruh alur Website Publik (donasi guest & donatur, kode unik 3 digit QRIS/bank, `X-Donation-Access`, konfirmasi pembayaran, pembatalan transaksi pending, kartu & verifikasi NPWZ, share semua sosmed, jadwal sholat & install PWA, kalkulator zakat) dan seluruh CRUD + ekspor laporan Dashboard Admin.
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
| **Admin** | `admin` | `/admin/login` | `superadmin@lazisnujombang.org` / `Lazisnu2026!` (akses penuh seluruh 10 menu Dashboard Admin termasuk Design System) |
| **User / Donatur** | `donor` | `/masuk` | Mendaftar mandiri melalui `/daftar` (otomatis menerbitkan nomor NPWZ) |

> *Catatan teknis:* Menu sidebar admin difokuskan pada 10 menu utama pengelolaan portal & tampilan tanpa sub-role terpisah (`Admin ZIS`, `Admin Donasi`, `Admin Konten` sudah tidak digunakan di operasional UI; tabel RBAC tetap dipertahankan di backend untuk kompatibilitas middleware & pengujian otomatis).
