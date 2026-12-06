# REST API Contract — LAZISNU Jombang

Base URL (Local Development): `http://localhost:8000/api/v1`

Semua response mengikuti format JSON standar:

```json
{
  "success": true,
  "message": "Keterangan singkat",
  "data": {},
  "meta": {}
}
```

Untuk error validasi (`422`) atau otorisasi (`401` / `403`):

```json
{
  "success": false,
  "message": "Pesan error",
  "errors": {
    "field": ["Detail validasi"]
  }
}
```

---

## 1. Public & Health Endpoints (Tanpa Login)

| Method | Endpoint | Penanggung Jawab | Keterangan |
|---|---|---|---|
| `GET` | `/health` | Anggota 1 | Cek status API, database, dan versi aplikasi |
| `GET` | `/public/bootstrap` | Anggota 1 | Data awal website publik (settings publik, banners, statistik, layanan ZIS, kampanye aktif, doa-doa, berita terbaru, metode pembayaran) |
| `GET` | `/public/settings` | Anggota 1 | Pengaturan website yang bersifat publik & konfigurasi zakat |
| `GET` | `/public/campaigns` | Anggota 3 (starter Anggota 1) | Daftar kampanye publik dengan filter `category`, `search`, `urgent` |
| `GET` | `/public/campaigns/{slug}` | Anggota 3 (starter Anggota 1) | Detail kampanye + kabar penyaluran + donatur terbaru |
| `POST` | `/public/donations` | Anggota 3 (starter Anggota 1) | Submit donasi instan & generate Nomor BSZ (Bukti Setor Zakat) |
| `POST` | `/public/prayers/{id}/aamiin` | Anggota 3 (starter Anggota 1) | Tambah hitungan Aamiin pada doa donatur |
| `GET` | `/public/news` | Anggota 4 (starter Anggota 1) | Daftar berita & kabar penyaluran |
| `GET` | `/public/news/{slug}` | Anggota 4 (starter Anggota 1) | Detail berita |
| `GET` | `/public/zis-services` | Anggota 2 (starter Anggota 1) | Daftar layanan ZIS (Zakat Fitrah, Maal, Sedekah, Fidyah) |
| `POST` | `/public/contact` | Anggota 4 (starter Anggota 1) | Kirim pesan dari halaman kontak |

---

## 2. Autentikasi (Laravel Sanctum) — Anggota 1

Header untuk endpoint terproteksi:
`Authorization: Bearer <token>`
`Accept: application/json`

| Method | Endpoint | Keterangan |
|---|---|---|
| `POST` | `/auth/login` | Login admin (`email`, `password`, `device_name?`) -> mengembalikan `token`, `user`, `roles`, `permissions` |
| `POST` | `/auth/logout` | Revoke token aktif saat ini & catat activity log |
| `GET` | `/auth/me` | Ambil profil user login + daftar role & permission |
| `PUT` | `/auth/profile` | Update nama, email, nomor WhatsApp user yang login |
| `PUT` | `/auth/password` | Ganti password user yang login |

---

## 3. Dashboard Admin — Anggota 1 (Project Leader & System Administrator)

Semua endpoint di bawah ini membutuhkan autentikasi Sanctum (`auth:sanctum`) dan akun berstatus aktif (`admin.active`) serta permission sesuai modul.

### 3.1 Ringkasan Dashboard
- `GET /admin/dashboard/summary` (Permission: `dashboard.view`)
  - Mengembalikan:
    - `kpis`: `total_collected`, `total_donations`, `pending_donations`, `active_campaigns`, `total_donors`, `total_news`, `total_admins`, `unread_messages`
    - `monthly_trend`: array 6 bulan terakhir (`month`, `total`, `count`)
    - `category_breakdown`: total dana per kategori kampanye
    - `recent_donations`: 5 transaksi terbaru
    - `recent_activities`: 8 log aktivitas terbaru
    - `module_overview`: ringkasan jumlah record untuk setiap modul tim (Anggota 1–4)

### 3.2 Manajemen Akun Admin
- `GET /admin/users` (Permission: `users.view`) — Query: `search`, `role`, `status` (`active`|`inactive`), `per_page`, `page`
- `POST /admin/users` (Permission: `users.create`) — Body: `name`, `email`, `phone?`, `password`, `is_active`, `role_ids[]`
- `GET /admin/users/{id}` (Permission: `users.view`)
- `PUT /admin/users/{id}` (Permission: `users.update`) — Body: `name`, `email`, `phone?`, `password?`, `is_active`, `role_ids[]`
- `PATCH /admin/users/{id}/toggle-status` (Permission: `users.update`)
- `DELETE /admin/users/{id}` (Permission: `users.delete`) — Tidak boleh menghapus diri sendiri atau Super Admin terakhir

### 3.3 Role & Permission
- `GET /admin/roles` (Permission: `roles.view`) — Daftar semua role beserta jumlah user dan daftar permission
- `POST /admin/roles` (Permission: `roles.create`) — Body: `name`, `slug?`, `description?`, `permission_ids[]`
- `PUT /admin/roles/{id}` (Permission: `roles.update`) — Body: `name`, `description?`, `permission_ids[]`
- `PUT /admin/roles/{id}/permissions` (Permission: `roles.update`) — Sync array `permission_ids[]`
- `DELETE /admin/roles/{id}` (Permission: `roles.delete`) — Role sistem (`is_system = true`) tidak dapat dihapus
- `GET /admin/permissions` (Permission: `roles.view`) — Daftar seluruh permission dikelompokkan per `module`

### 3.4 Pengaturan Website
- `GET /admin/settings` (Permission: `settings.view`) — Semua pengaturan dikelompokkan berdasarkan `group` (`general`, `contact`, `zakat`, `social`, `seo`)
- `PUT /admin/settings` (Permission: `settings.update`) — Bulk update key-value settings (`settings: [{ key, value }]`)

### 3.5 Log Aktivitas
- `GET /admin/activity-logs` (Permission: `activity_logs.view`) — Query: `search`, `module`, `action`, `user_id`, `date_from`, `date_to`, `per_page`, `page`
- `GET /admin/activity-logs/{id}` (Permission: `activity_logs.view`) — Detail log termasuk `properties`, `ip_address`, `user_agent`

---

## 4. Namespace Endpoint Lanjutan untuk Tim (Anggota 2, 3, 4)

Struktur route dan tabel database sudah disiapkan agar anggota tim tinggal menambahkan Controller & Resource CRUD masing-masing:

- **Anggota 2 (Homepage & ZIS):**
  - `/admin/zis-services` (Permission: `zis.manage`)
  - `/admin/banners` (Permission: `banners.manage`)
  - `/admin/statistics` (Permission: `statistics.manage`)
- **Anggota 3 (Donasi & Donatur):**
  - `/donor/register`, `/donor/login`, `/donor/donations`
  - `/admin/campaigns` (Permission: `campaigns.manage`)
  - `/admin/donations` & `/admin/donations/{id}/verify` (Permission: `donations.manage`)
  - `/admin/donors` & `/admin/reports/donations` (Permission: `reports.view`)
- **Anggota 4 (Konten & Publikasi):**
  - `/admin/news`, `/admin/news-categories` (Permission: `news.manage`)
  - `/admin/galleries` (Permission: `galleries.manage`)
  - `/admin/organization`, `/admin/faqs`, `/admin/messages` (Permission: `content.manage`)
