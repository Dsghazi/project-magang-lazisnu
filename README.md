# Redesign & Rebuild Website NU Care-LAZISNU Kabupaten Jombang

Platform Zakat, Infak, Sedekah & Donasi Digital resmi **NU Care-LAZISNU PCNU Kabupaten Jombang** beserta **Dashboard Admin** terintegrasi.

Repository monorepo ini menggabungkan **Frontend (`frontend/`)** dan **Backend REST API (`backend/`)** agar seluruh anggota tim dapat berkolaborasi secara terstruktur.

---

## Pembagian Tugas Tim

| Anggota | Peran | Fokus Utama |
|---|---|---|
| **Ghazi** | **Project Leader & System Architect** | Setup monorepo, fondasi Frontend & Backend, Design System, autentikasi, RBAC, integrasi, dokumentasi & manajemen GitHub |
| **Rafi** | **Frontend Developer** | Antarmuka Website Publik & Dashboard Admin, integrasi REST API ke UI, validasi form & responsivitas layar |
| **Rahmat** | **Backend Developer** | Endpoint REST API CRUD, logika bisnis, upload media, validasi server, pengamanan transaksi & integrasi database MySQL |
| **Rangga** | **Quality Control (QC / QA)** | Pengujian fungsional, responsivitas (HP/Tablet/Desktop), pengujian API & RBAC, bug report & sign-off rilis |

---

### 1. Ghazi — Project Leader & System Architect (Setup Frontend & Backend)
- **Setup & Fondasi Monorepo:** Menyiapkan struktur `frontend/` (Next.js + TypeScript + Tailwind) dan `backend/` (Laravel + Sanctum + MySQL/SQLite), proxy `/api/v1` & `/storage`, konfigurasi CORS & jaringan LAN, serta dukungan **Progressive Web App (PWA)** (`manifest.json`, `sw.js`, `/offline`).
- **Design System & Layout Inti:** Menyediakan token variabel CSS (`frontend/src/app/globals.css`), Theme Engine dinamis (`frontend/src/context/ThemeContext.tsx`) yang dapat dikustomisasi langsung oleh admin lewat `/admin/design-system`, komponen UI & sistem Portal Dialog bersama (`frontend/src/components/ui/`), shell Website Publik (`PublicShell.tsx`), dan shell Dashboard Admin (`AdminLayout.tsx`).
- **Sistem Inti, RBAC & Audit:** Autentikasi Laravel Sanctum, Role & Permission (`/admin/roles`), manajemen akun admin (`/admin/users`), pengaturan website (`/admin/settings`), log aktivitas (`/admin/activity-logs`), serta dokumentasi skema ERD (20 migrasi) & API Contract.
- **Manajemen GitHub:** Menjaga branch `main`, mereview Pull Request dari tim, menyelesaikan *merge conflict*, dan mengawal integrasi akhir.

### 2. Rafi — Frontend Developer
- **Website Publik (`frontend/src/app/(public)/`):**
  - Halaman Beranda (`/` dengan banner direct URL & Waktu Sholat Jombang), Layanan ZIS (`/zis`, `/zis/[slug]`), Kalkulator ZIS (`/kalkulator`), Form Sedekah (`/form-sedekah`), dan Program (`/program`).
  - Daftar & Halaman Penuh Detail Kampanye (`/kampanye`, `/kampanye/[slug]`), Kartu Digital & Verifikasi NPWZ (`/npwz`), Riwayat & Instruksi Pembayaran Kode Unik 3 Digit (`/donasi-saya`, `/donasi-saya/[trxId]`), serta Portal Akun Donatur (`/masuk`, `/daftar`, `/akun`, `/akun/edit`, `/akun/keamanan`, `/donatur/profil`).
  - Berita (`/kabar`, `/berita/[slug]`), Galeri (`/galeri`), Profil & Tentang (`/tentang`, `/profil`), FAQ (`/faq`), Kontak (`/kontak`), serta komponen Bagikan ke Semua Media Sosial (`SocialShareSheet.tsx`) dan Avatar Donatur (`DonorAvatar.tsx`).
- **Dashboard Admin (`frontend/src/app/admin/(protected)/`):**
  - Modul ZIS (`/admin/zis`), Kampanye (`/admin/campaigns`), Transaksi, Rincian Kode Unik & Verifikasi (`/admin/donations`), Data Donatur & Cetak Daftar NPWZ (`/admin/donors`), Publikasi Berita & Galeri (`/admin/publications`), Tentang/Banner/Dampak (`/admin/content`), FAQ (`/admin/faqs`), serta Pesan & Pengaturan (`/admin/settings`).
  - *(Rute lama `/admin/donasi`, `/admin/konten`, dan `/donatur/login` dipertahankan sebagai redirect otomatis ke rute terbaru.)*

### 3. Rahmat — Backend Developer
- **API Layanan ZIS, Banner & Homepage:** Controller CRUD & validasi untuk `zis_services`, `banners` (mendukung mode gambar murni `show_text = false` & validasi URL aman), dan `impact_statistics` (`backend/app/Http/Controllers/Api/V1/Admin/`).
- **API Donasi, Kode Unik 3 Digit & NPWZ:**
  - Sistem reservasi kode unik pembayaran 3 digit (`101`–`999`) anti-bentrok di tabel `donation_transfer_code_reservations` khusus QRIS & Transfer Bank (otomatis mengecualikan metode manual/offline/tunai).
  - Generator otomatis & endpoint verifikasi Nomor Pokok Wajib Zakat (`NPWZ-3517-YYYY-XXXXXX`), autentikasi, foto profil (`avatar`), dan keamanan akun donatur (`/public/donors/*`), transaksi tamu dengan `X-Donation-Access`, pembatalan transaksi pending, dan upload bukti pembayaran.
  - Endpoint CRUD kampanye (`CampaignController` dengan cerita opsional), verifikasi/penolakan transaksi (`DonationController`), serta pengelolaan data donatur (`DonorController`).
- **API Konten, Publikasi, FAQ & Kontak:** Controller CRUD `PublicationController`, `ContentController`, `FaqController`, dan `ContactMessageController` lengkap dengan validasi Laravel, upload disk publik, dan `ActivityLogger`.

### 4. Rangga — Quality Control (QC / QA)
- **Pengujian Fungsional (End-to-End):** Menguji alur donasi publik (guest & donatur, kode unik 3 digit QRIS/bank, konfirmasi bukti transfer, BSZ, pembatalan, kartu & verifikasi NPWZ, share semua sosmed, jadwal sholat & install PWA), kalkulator zakat, dan seluruh fitur CRUD + ekspor Excel/CSV di Dashboard Admin.
- **Pengujian Responsivitas (Cross-Device):** Menguji Website Publik dan Dashboard Admin pada ukuran layar **Smartphone** (termasuk via IP Wi-Fi lokal), **Tablet**, dan **Desktop**.
- **Pengujian API & Keamanan RBAC:** Menguji endpoint REST API (status `200`, `201`, `401`, `403`, `422`) dan pembatasan hak akses antar role.
- **Automated Test & Bug Reporting:** Menjalankan `php artisan test` serta `npm run build && npm run lint`, mencatat temuan bug, dan melakukan *re-test* sebelum Pull Request di-merge ke `main`.

---

## Alur Kerja Kolaborasi GitHub (Penting: Jangan `git push -f` ke `main`)

1. **Ghazi** menjaga branch `main` sebagai kode stabil. **Dilarang menggunakan `git push --force` (`-f`) langsung ke `main`** agar pekerjaan rekan tim tidak tertimpa.
2. **Rahmat**, **Rafi**, dan **Rangga** membuat branch masing-masing sebelum bekerja (contoh: `feat/rahmat-backend`, `feat/rafi-frontend`, `test/rangga-qc`).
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

> Untuk database yang sudah berisi data, setelah menarik perubahan terbaru cukup jalankan `php artisan migrate` (jangan gunakan `migrate:fresh` karena akan menghapus data). Jalankan `php artisan storage:link` agar foto kampanye, banner, galeri, berita, dan bukti pembayaran pada disk publik dapat diakses melalui web.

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
- **Login Admin:** `http://localhost:3000/admin/login`
- **Dashboard Admin:** `http://localhost:3000/admin`
- **Design System & Pengaturan Tampilan (Admin):** `http://localhost:3000/admin/design-system` *(rute `/design-system` otomatis diarahkan ke panel admin)*

---

## Peran Pengguna & Akun Demo

Aplikasi menggunakan **2 peran pengguna utama** sesuai kesepakatan tim:

1. **Admin (`user_type = admin`)** — Mengelola seluruh 10 menu Dashboard Admin (`/admin/login`):
   - **Email:** `superadmin@lazisnujombang.org`
   - **Password:** `Lazisnu2026!`
2. **User / Donatur (`user_type = donor`)** — Mendaftar mandiri melalui halaman `/daftar` (otomatis menerbitkan nomor **NPWZ**), lalu masuk melalui halaman `/masuk` untuk berdonasi, mengunggah bukti pembayaran, mencetak Kartu NPWZ (`/npwz`), mengelola foto profil (`/akun/edit`), dan melihat riwayat transaksi.

*(Catatan: Struktur tabel RBAC di backend tetap dipertahankan untuk keamanan middleware dan automated testing `php artisan test`, namun pada alur operasional aplikasi hanya digunakan 2 peran utama: **Admin** dan **User/Donatur**.)*

---

## Dokumentasi Lanjutan

- [Diagram Sistem, Use Case & ERD (20 Migrasi)](docs/DIAGRAMS.md)
- [Kontrak REST API v1 Lengkap](docs/API_CONTRACT.md)
- [Panduan Kolaborasi Tim](docs/TEAM_GUIDE.md)
