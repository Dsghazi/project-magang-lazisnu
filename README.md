# Redesign & Rebuild Website NU Care-LAZISNU Kabupaten Jombang

Platform Zakat, Infak, Sedekah & Donasi Digital resmi **NU Care-LAZISNU PCNU Kabupaten Jombang** beserta **Dashboard Admin** terintegrasi.

Repository monorepo ini menggabungkan **Frontend (`frontend/`)** dan **Backend REST API (`backend/`)** agar seluruh anggota tim dapat berkolaborasi secara terstruktur.

---

## Pembagian Tugas Tim

| Anggota | Peran | Fokus Utama |
|---|---|---|
| **Ghazi** | **Project Leader & System Architect** | Setup monorepo, fondasi Frontend & Backend, Design System, autentikasi, RBAC, integrasi & manajemen GitHub |
| **Rafi** | **Frontend Developer** | Antarmuka Website Publik & Dashboard Admin, integrasi REST API ke UI, validasi form & responsivitas layar |
| **Rahmat** | **Backend Developer** | Endpoint REST API CRUD, logika bisnis, upload media, validasi server & integrasi database MySQL |
| **Rangga** | **Quality Control (QC / QA)** | Pengujian fungsional, responsivitas (HP/Tablet/Desktop), pengujian API, bug report & sign-off rilis |

---

### 1. Ghazi — Project Leader & System Architect (Setup Frontend & Backend)
- **Setup & Fondasi Monorepo:** Menyiapkan struktur `frontend/` (Next.js + TypeScript + Tailwind) dan `backend/` (Laravel + Sanctum + MySQL/SQLite), proxy `/api/v1`, serta konfigurasi CORS & jaringan LAN.
- **Design System & Layout Inti:** Menyediakan token warna & tipografi (`frontend/src/app/globals.css`), komponen UI bersama (`frontend/src/components/ui/`), halaman `/design-system`, shell Website Publik (`PublicShell.tsx`), dan shell Dashboard Admin (`AdminLayout.tsx`).
- **Sistem Inti, RBAC & Audit:** Autentikasi Laravel Sanctum, Role & Permission (`/admin/roles`), manajemen akun admin (`/admin/users`), pengaturan website (`/admin/settings`), log aktivitas (`/admin/activity-logs`), serta skema database & API contract.
- **Manajemen GitHub:** Menjaga branch `main`, mereview Pull Request dari tim, menyelesaikan *merge conflict*, dan memastikan integrasi akhir berjalan lancar.

### 2. Rafi — Frontend Developer
- **Website Publik (`frontend/src/app/(public)/`):**
  - Menyempurnakan tampilan Homepage, Kalkulator ZIS (`/kalkulator`), detail layanan ZIS (`/zis/[slug]`), form sedekah (`/form-sedekah`), dan halaman program (`/program`).
  - Menghubungkan daftar kampanye (`/kampanye`), login/registrasi donatur (`/daftar`, `/donatur/login`, `/donatur/register`), form konfirmasi pembayaran, dan riwayat `/donasi-saya` ke REST API.
  - Melengkapi halaman berita (`/kabar`, `/berita/[slug]`), galeri foto & video (`/galeri`), profil & visi-misi (`/profil`), FAQ (`/faq`), serta kontak (`/kontak`).
- **Dashboard Admin (`frontend/src/app/admin/(protected)/`):**
  - Melengkapi antarmuka CRUD pada modul ZIS (`/admin/zis`), Kampanye (`/admin/campaigns`), Transaksi & Verifikasi (`/admin/donations`), Publikasi (`/admin/publications`), serta Konten & Dampak (`/admin/content`).
- **Standar Frontend:** Menggunakan komponen dari `@/components/ui`, menangani *loading state* & pesan error API, serta memastikan tampilan rapi di **Smartphone, Tablet, dan Desktop**.

### 3. Rahmat — Backend Developer
- **API Layanan ZIS & Homepage:** Membuat & menyempurnakan Controller CRUD untuk `zis_services`, `banners`, dan `impact_statistics` (`backend/app/Http/Controllers/Api/V1/Admin/`).
- **API Donasi & Donatur:**
  - Endpoint autentikasi donatur (`/donor/register`, `/donor/login`, `/donor/logout`, `/donor/me`, `/donor/donations`).
  - Endpoint CRUD kampanye (`campaigns`, `campaign_updates`), konfirmasi pembayaran & upload bukti transfer, verifikasi/tolak transaksi, serta rekap laporan donasi.
- **API Konten & Publikasi:** Membuat & menyempurnakan Controller CRUD untuk `news_categories`, `news`, `galleries`, `organization_profiles`, `organization_members`, `faqs`, dan status `contact_messages`.
- **Standar Backend:** Mengikuti kontrak di [docs/API_CONTRACT.md](docs/API_CONTRACT.md), validasi request Laravel, format response `BaseApiController`, dan pencatatan `ActivityLogger` pada aksi admin.

### 4. Rangga — Quality Control (QC / QA)
- **Pengujian Fungsional (End-to-End):** Menguji alur donasi publik (checkout → BSZ → *Donasi Saya* → *Doa #OrangBaik*), kalkulator zakat, akun donatur, dan seluruh fitur CRUD di Dashboard Admin.
- **Pengujian Responsivitas (Cross-Device):** Menguji Website Publik dan Dashboard Admin pada ukuran layar **Smartphone** (termasuk lewat HP via IP Wi-Fi lokal), **Tablet**, dan **Desktop**.
- **Pengujian API & Keamanan RBAC:** Menguji endpoint REST API (status `200`, `201`, `401`, `403`, `422`) dan memastikan akun non-Super Admin dibatasi sesuai hak aksesnya.
- **Automated Test & Bug Reporting:** Menjalankan `php artisan test` serta `npm run build && npm run lint`, mencatat temuan bug di GitHub Issues, dan melakukan *re-test* sebelum Pull Request di-merge ke `main`.

---

## Alur Kerja Kolaborasi GitHub (Penting: Jangan `git push -f` ke `main`)

1. **Ghazi** menjaga branch `main` sebagai kode stabil. **Dilarang menggunakan `git push --force` (`-f`) langsung ke `main`** agar pekerjaan rekan tim tidak tertimpa.
2. **Rahmat**, **Rafi**, dan **Rangga** membuat branch masing-masing sebelum bekerja (contoh: `feat/backend-api`, `feat/frontend-ui`, `test/qc-report`).
3. Selalu jalankan `git pull origin main` sebelum mulai bekerja dan sebelum melakukan push.
4. Setelah selesai dan diuji oleh **Rangga (QC)**, buka **Pull Request** ke `main` untuk direview dan di-merge oleh **Ghazi**.

---

## Teknologi Utama

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons
- **Backend:** Laravel, Laravel Sanctum (Bearer Token Auth), Role & Permission (RBAC)
- **Database:** MySQL (dilengkapi dukungan SQLite untuk pengujian cepat)
- **Komunikasi:** REST API (`/api/v1`)

---

## Cara Menjalankan Project (Local Development)

### 1. Backend (Laravel API)

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve --port=8000
```

Untuk database yang sudah berisi data, setelah menarik perubahan terbaru cukup jalankan `php artisan migrate` (jangan gunakan `migrate:fresh` karena akan menghapus tabel dan data). Jalankan `php artisan storage:link` agar foto kampanye, banner, galeri, berita, dan bukti pembayaran yang tersimpan pada disk publik dapat diakses melalui web.

API aktif di `http://localhost:8000/api/v1/health`.

### 2. Frontend (Next.js)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Buka browser:
- **Website Publik:** `http://localhost:3000`
- **Design System:** `http://localhost:3000/design-system`
- **Login Admin:** `http://localhost:3000/admin/login`
- **Dashboard Admin:** `http://localhost:3000/admin`

---

## Akun Demo Dashboard Admin

| Role | Email | Password |
|---|---|---|
| Super Admin | `superadmin@lazisnujombang.org` | `Lazisnu2026!` |
| Admin ZIS | `zis@lazisnujombang.org` | `Lazisnu2026!` |
| Admin Donasi | `donasi@lazisnujombang.org` | `Lazisnu2026!` |
| Admin Konten | `konten@lazisnujombang.org` | `Lazisnu2026!` |

---

## Dokumentasi Lanjutan

- [Diagram Sistem, Use Case & ERD](docs/DIAGRAMS.md)
- [Kontrak REST API v1](docs/API_CONTRACT.md)
- [Panduan Kolaborasi Tim](docs/TEAM_GUIDE.md)
