# Redesign & Rebuild Website NU Care-LAZISNU Kabupaten Jombang

Platform Zakat, Infak, Sedekah & Donasi Digital resmi **NU Care-LAZISNU PCNU Kabupaten Jombang** beserta **Dashboard Admin** terintegrasi.

Repository monorepo ini dibangun dengan arsitektur terpisah antara **Frontend (`frontend/`)** dan **Backend REST API (`backend/`)** sehingga seluruh anggota tim (Anggota 1–4) dapat bekerja secara paralel dan terstruktur.

---

## Teknologi Utama

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons
- **Backend:** Laravel, Laravel Sanctum (Bearer Token Auth), Role & Permission (RBAC)
- **Database:** MySQL (dilengkapi dukungan SQLite untuk pengujian cepat)
- **Komunikasi:** REST API (`/api/v1`)
- **Desain Publik:** Mobile-First Web App ala Kitabisa.com (`max-w-[480px]` dengan Bottom Navigation, Sticky Header, & Footer) yang sangat nyaman dibuka di smartphone maupun desktop
- **Desain Admin:** Full-Width Responsive Dashboard (Desktop, Tablet, Smartphone)

---

## Struktur Folder

```text
lazisnu-mobile-web/
├── backend/              # Laravel REST API + Sanctum + RBAC + MySQL Migrations & Seeders
├── frontend/             # Next.js + TypeScript + Tailwind CSS (Website Publik + Dashboard Admin)
└── docs/
    ├── API_CONTRACT.md   # Dokumentasi kontrak REST API
    └── TEAM_GUIDE.md     # Panduan kerja & pembagian folder Anggota 1–4
```

---

## Cara Menjalankan Project (Local Development)

### 1. Backend (Laravel API)

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
```

Konfigurasi MySQL pada `backend/.env` (contoh untuk Laragon/XAMPP):

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=lazisnu_jombang
DB_USERNAME=root
DB_PASSWORD=
```

Buat database `lazisnu_jombang` di MySQL, lalu jalankan migrasi dan seeder:

```bash
php artisan migrate --seed
php artisan serve --port=8000
```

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
| Super Admin (Anggota 1) | `superadmin@lazisnujombang.org` | `Lazisnu2026!` |
| Admin ZIS (Anggota 2) | `zis@lazisnujombang.org` | `Lazisnu2026!` |
| Admin Donasi (Anggota 3) | `donasi@lazisnujombang.org` | `Lazisnu2026!` |
| Admin Konten (Anggota 4) | `konten@lazisnujombang.org` | `Lazisnu2026!` |

---

## Pengujian Otomatis

### Backend Feature Tests
```bash
cd backend
php artisan test
```

### Frontend Typecheck & Production Build
```bash
cd frontend
npm run build
```

---

## Dokumentasi Lanjutan

- [Panduan Kolaborasi Tim (Anggota 1–4)](docs/TEAM_GUIDE.md)
- [Kontrak REST API v1](docs/API_CONTRACT.md)
