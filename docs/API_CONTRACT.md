# REST API Contract v1 — NU Care-LAZISNU Kabupaten Jombang

Base URL (Local Development): `http://localhost:8000/api/v1` (atau via proxy Next.js: `/api/v1`)

Seluruh response menggunakan format JSON standar dari `BaseApiController`:

```json
{
  "success": true,
  "message": "Keterangan singkat",
  "data": {},
  "meta": {}
}
```

Untuk error validasi (`422`), belum login (`401`), atau ditolak hak akses (`403`):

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

## 1. Public & Health Endpoints

| Method | Endpoint | Autentikasi / Header Khusus | Keterangan |
|---|---|---|---|
| `GET` | `/health` | Publik | Cek status API, koneksi database, dan versi aplikasi |
| `GET` | `/public/bootstrap` | Publik | Data awal Website Publik (settings publik, zakat_config, banners, statistik, layanan ZIS, kampanye aktif, doa-doa, berita, galeri, profil, struktur, FAQ, metode pembayaran) |
| `GET` | `/public/settings` | Publik | Pengaturan website publik & konfigurasi nisab/fitrah/fidyah |
| `GET` | `/public/zis-services` | Publik | Daftar layanan ZIS aktif |
| `GET` | `/public/campaigns` | Publik | Daftar kampanye aktif (query: `category`, `search`, `urgent`) |
| `GET` | `/public/campaigns/{slug}` | Publik | Detail kampanye + kabar penyaluran + donatur terbaru |
| `POST` | `/public/donations` | Publik / Opsional Bearer Donatur | Buat transaksi donasi/ZIS baru; menghasilkan `trx_id` (`invoice_number`) dan `access_key` privat untuk akses tamu (*guest*). Jika mengirim Bearer Donatur aktif, `user_id`, nama (`Hamba Allah` bila `is_anonymous = true`), WhatsApp, email, dan `donor_npwz` diisi otomatis dari akun donatur yang login. Response berisi `base_amount`, `unique_code`, dan `amount` sebagai total pembayaran. |
| `GET` | `/public/npwz/verify/{npwz}` | Publik | Memeriksa NPWZ dan menampilkan identitas donatur yang disamarkan serta status keaktifannya. |
| `GET` | `/public/donations/{invoiceNumber}` | Bearer Donatur **atau** Header `X-Donation-Access` | Melihat detail transaksi & status pembayaran. Pemilik akun donatur terverifikasi via token Sanctum, sedangkan donatur tamu (*guest*) menggunakan header `X-Donation-Access: <access_key>` (dicocokkan terhadap `access_key_hash` SHA-256) |
| `POST` | `/public/donations/{invoiceNumber}/confirm-payment` | Bearer Donatur **atau** Header `X-Donation-Access` | Mengunggah bukti transfer (`multipart/form-data`) dan catatan konfirmasi pembayaran |
| `POST` | `/public/donations/{invoiceNumber}/cancel` | Wajib `auth:sanctum` (Pemilik Donatur) | Membatalkan transaksi berstatus `pending` milik donatur yang sedang login disertai alasan (`cancel_reason`) |
| `POST` | `/public/prayers/{donation}/aamiin` | Publik | Menambah hitungan Aamiin pada doa donatur (`{donation}` = ID numerik donasi) |
| `GET` | `/public/news` | Publik | Daftar berita & kabar penyaluran terbit (query: `category`) |
| `GET` | `/public/news/{slug}` | Publik | Detail artikel berita |
| `GET` | `/public/faqs` | Publik | Daftar FAQ aktif beserta tombol CTA opsional (`cta_label`, `cta_url`) |
| `GET` | `/public/contact-responses` | Publik | Daftar pesan kontak yang telah dibalas admin dan ditandai `is_public = true` |
| `POST` | `/public/contact` | Publik | Mengirim pesan dari halaman kontak pengunjung |

**Aturan nominal donasi:** tambahan infak operasional 3 digit (field `unique_code`) ditambahkan untuk pembayaran QRIS dan transfer rekening bank (BSI, BRI, Mandiri, BCA, atau rekening bank yang dikonfigurasi admin). Pembayaran manual/offline/tunai tidak mendapat tambahan infak operasional. Total nominal yang dibayar adalah `base_amount + unique_code`; sesuai aturan bisnis klien, nilai `amount` (termasuk infak operasional) ikut dihitung dalam total donasi dan laporan. Total nominal pembayaran QRIS/bank yang masih berlaku direservasi di database selama 48 jam agar tidak dipakai oleh transaksi QRIS/bank lain. Untuk QRIS statis, donatur harus memasukkan total nominal tersebut secara tepat setelah memindai kode QR.

---

## 2. Autentikasi & Portal Donatur (Laravel Sanctum)

Header untuk endpoint terproteksi donatur:
`Authorization: Bearer <donor_token>`
`Accept: application/json`

| Method | Endpoint | Middleware | Keterangan |
|---|---|---|---|
| `POST` | `/public/donors/register` | Publik | Registrasi akun donatur baru (`user_type = donor`) + penerbitan otomatis `npwz` + komitmen donasi rutin opsional |
| `POST` | `/public/donors/login` | `throttle:15,1` | Login donatur menggunakan email/telepon & kata sandi -> mengembalikan token Sanctum & objek `donor` (termasuk `npwz` dan `avatar_url`) |
| `GET` | `/public/donors/me` | `auth:sanctum` | Mengambil profil donatur login (`npwz`, `avatar_url`), statistik total donasi terverifikasi, dan riwayat transaksinya |
| `POST` | `/public/donors/npwz/issue` | `auth:sanctum` | Menerbitkan NPWZ jika akun donatur belum memilikinya; bukan fitur penerbitan ulang nomor yang sudah ada. |
| `PUT` | `/public/donors/profile` | `auth:sanctum` | Memperbarui profil donatur (`name`, `email`, `phone`, `address`, `monthly_donation_amount`) |
| `POST` | `/public/donors/profile` | `auth:sanctum` | Memperbarui profil donatur (`multipart/form-data` atau JSON; mendukung upload `avatar` JPG/JPEG/PNG/WEBP maks 2 MB atau `remove_avatar = true`) |
| `POST` | `/public/donors/avatar` | `auth:sanctum` | Mengunggah / mengganti foto profil donatur (`multipart/form-data`, field `avatar`, maks 2 MB) -> mengembalikan `donor.avatar_url` |
| `DELETE` | `/public/donors/avatar` | `auth:sanctum` | Menghapus foto profil donatur dari storage publik |
| `PUT` | `/public/donors/password` | `auth:sanctum` | Mengubah kata sandi akun donatur (`current_password`, `password`, `password_confirmation`) |
| `POST` | `/public/donors/logout` | `auth:sanctum` | Mencabut token Sanctum aktif milik donatur |

---

## 3. Autentikasi Administrator (Laravel Sanctum)

Header untuk seluruh endpoint admin:
`Authorization: Bearer <admin_token>`
`Accept: application/json`

| Method | Endpoint | Middleware | Keterangan |
|---|---|---|---|
| `POST` | `/auth/login` | `throttle:15,1` | Login admin (`email`, `password`, `device_name?`) -> mengembalikan `token`, `user`, `roles`, `permissions` |
| `GET` | `/auth/me` | `auth:sanctum`, `admin.active` | Profil admin login + daftar role & permission |
| `POST` | `/auth/logout` | `auth:sanctum`, `admin.active` | Revoke token aktif & catat log aktivitas |
| `PUT` | `/auth/profile` | `auth:sanctum`, `admin.active` | Update nama, email, dan nomor WhatsApp admin |
| `PUT` | `/auth/password` | `auth:sanctum`, `admin.active` | Ganti kata sandi admin |

---

## 4. Dashboard Admin (`/api/v1/admin/*`)

Seluruh endpoint di bawah ini dilindungi middleware `auth:sanctum`, `admin.active`, dan middleware RBAC `permission:...`.

### 4.1 Dashboard Utama & Administrasi Sistem (Ghazi — Project Leader)

| Method | Endpoint | Permission | Keterangan |
|---|---|---|---|
| `GET` | `/admin/dashboard/summary` | `dashboard.view` | KPI penghimpunan, tren 6 bulan, capaian kategori, donasi terbaru, log aktivitas terbaru, & status modul |
| `GET` | `/admin/users` | `users.view` | Daftar akun admin (query: `search`, `role`, `status`, `page`, `per_page`) |
| `POST` | `/admin/users` | `users.create` | Tambah akun admin baru + assign `role_ids[]` |
| `GET` | `/admin/users/{user}` | `users.view` | Detail akun admin & daftar permission-nya |
| `PUT` | `/admin/users/{user}` | `users.update` | Update profil, password opsional, status, & role admin |
| `PATCH` | `/admin/users/{user}/toggle-status` | `users.update` | Aktifkan / nonaktifkan akun admin (terproteksi untuk akun sendiri & Super Admin terakhir) |
| `DELETE` | `/admin/users/{user}` | `users.delete` | Hapus akun admin (terproteksi untuk akun sendiri & Super Admin terakhir) |
| `GET` | `/admin/roles` | `roles.view` | Daftar role beserta jumlah user & permission |
| `POST` | `/admin/roles` | `roles.create` | Buat role kustom baru |
| `GET` | `/admin/roles/{role}` | `roles.view` | Detail role |
| `PUT` | `/admin/roles/{role}` | `roles.update` | Update nama/deskripsi role |
| `PUT` | `/admin/roles/{role}/permissions` | `roles.update` | Sinkronisasi matriks `permission_ids[]` role |
| `DELETE` | `/admin/roles/{role}` | `roles.delete` | Hapus role kustom (role sistem tidak bisa dihapus) |
| `GET` | `/admin/permissions` | `roles.view` | Daftar semua permission dikelompokkan per `module` |
| `GET` | `/admin/settings` | `settings.view` | Daftar seluruh pengaturan website (dikelompokkan per `group`) |
| `PUT` | `/admin/settings` | `settings.update` | Bulk update pengaturan website (`settings: [{ key, value }]`) |
| `GET` | `/admin/activity-logs` | `activity_logs.view` | Audit log (query: `search`, `module`, `action`, `user_id`, `date_from`, `date_to`, `page`, `per_page`) |
| `GET` | `/admin/activity-logs/{activityLog}` | `activity_logs.view` | Detail log aktivitas beserta `properties` JSON, IP, & User Agent |

### 4.2 Layanan ZIS & Kalkulator

| Method | Endpoint | Permission | Keterangan |
|---|---|---|---|
| `GET` | `/admin/zis-services` | `zis.manage` | Daftar layanan ZIS (Zakat Maal, Zakat Fitrah, Sedekah, Fidyah) |
| `PUT` | `/admin/zis-services/{zisService}` | `zis.manage` | Perbarui deskripsi, nominal default, info nisab, urutan, dan status aktif layanan ZIS |

### 4.3 Program Donasi / Kampanye

| Method | Endpoint | Permission | Keterangan |
|---|---|---|---|
| `GET` | `/admin/campaigns` | `campaigns.manage` | Daftar semua kampanye beserta kabar penyaluran |
| `POST` | `/admin/campaigns` | `campaigns.manage` | Tambah kampanye baru |
| `PUT` | `/admin/campaigns/{campaign}` | `campaigns.manage` | Edit kampanye & target donasi |
| `DELETE` | `/admin/campaigns/{campaign}` | `campaigns.manage` | Hapus kampanye |
| `POST` | `/admin/campaigns/{campaign}/updates` | `campaigns.manage` | Tambah kabar penyaluran baru pada kampanye |
| `POST` | `/admin/campaigns/upload-image` | `campaigns.manage` | Upload gambar kampanye ke disk publik (`storage/app/public`) |

### 4.4 Transaksi Donasi & Data Donatur

| Method | Endpoint | Permission | Keterangan |
|---|---|---|---|
| `GET` | `/admin/donations` | `donations.manage` | Daftar transaksi donasi (filter status, pencarian, paginasi; menyertakan `base_amount` dan `unique_code`) |
| `GET` | `/admin/donations/{donation}` | `donations.manage` | Detail transaksi termasuk rincian infak operasional (`unique_code`), bukti pembayaran & catatan konfirmasi |
| `POST` | `/admin/donations/{donation}/verify` | `donations.manage` | Verifikasi transaksi donasi (menambah `collected_amount` & `donors_count` kampanye) |
| `POST` | `/admin/donations/{donation}/reject` | `donations.manage` | Tolak transaksi donasi (mengurangi saldo kampanye jika sebelumnya `verified` & melepas reservasi infak operasional pending) |
| `GET` | `/admin/donors` | `donations.manage` | Daftar donatur terdaftar (`avatar_url`, `npwz`, ringkasan donasi rutin & total donasi terverifikasi); pencarian mendukung nama, email, telepon, alamat, dan NPWZ. Mendukung ekspor CSV/Excel serta cetak daftar NPWZ. |
| `GET` | `/admin/donors/{user}` | `donations.manage` | Detail profil donatur & seluruh riwayat transaksinya |
| `PATCH` | `/admin/donors/{user}/toggle-status` | `donations.manage` | Aktifkan / nonaktifkan akun donatur |

### 4.5 Publikasi (Berita, Kategori & Galeri Foto/Video)

| Method | Endpoint | Permission | Keterangan |
|---|---|---|---|
| `GET` | `/admin/news` | `news.manage` | Daftar artikel berita |
| `POST` | `/admin/news` | `news.manage` | Tambah artikel berita |
| `PUT` | `/admin/news/{news}` | `news.manage` | Edit artikel berita |
| `DELETE` | `/admin/news/{news}` | `news.manage` | Hapus artikel berita |
| `GET` | `/admin/news-categories` | `news.manage` | Daftar kategori berita |
| `POST` | `/admin/news-categories` | `news.manage` | Tambah kategori berita |
| `PUT` | `/admin/news-categories/{newsCategory}` | `news.manage` | Edit kategori berita |
| `DELETE` | `/admin/news-categories/{newsCategory}` | `news.manage` | Hapus kategori berita |
| `GET` | `/admin/galleries` | `galleries.manage` | Daftar galeri foto & video |
| `POST` | `/admin/galleries` | `galleries.manage` | Tambah item galeri |
| `PUT` | `/admin/galleries/{gallery}` | `galleries.manage` | Edit item galeri |
| `DELETE` | `/admin/galleries/{gallery}` | `galleries.manage` | Hapus item galeri |
| `POST` | `/admin/publications/upload-image` | `news.manage` | Upload gambar berita/galeri ke disk publik |

### 4.6 Konten Lembaga (Profil, Struktur, Banner & Statistik Dampak)

| Method | Endpoint | Permission | Keterangan |
|---|---|---|---|
| `GET` | `/admin/content` | `content.manage` | Mengambil seluruh profil lembaga, anggota struktur, banner, & statistik dampak |
| `PUT` | `/admin/content/profiles/{sectionKey}` | `content.manage` | Update konten profil lembaga (`tentang`, `visi`, `misi`, dll.) |
| `POST` | `/admin/content/members` | `content.manage` | Tambah pengurus struktur organisasi |
| `PUT` | `/admin/content/members/{organizationMember}` | `content.manage` | Edit data pengurus |
| `DELETE` | `/admin/content/members/{organizationMember}` | `content.manage` | Hapus data pengurus |
| `POST` | `/admin/content/banners` | `banners.manage` | Tambah banner hero homepage |
| `PUT` | `/admin/content/banners/{banner}` | `banners.manage` | Edit banner hero |
| `POST` | `/admin/content/upload-image` | `banners.manage` | Upload gambar banner ke disk publik |
| `DELETE` | `/admin/content/banners/{banner}` | `banners.manage` | Hapus banner hero |

Ketentuan banner: `title`, `tag`, `subtitle`, dan `cta_text` bersifat opsional ketika `show_text = false`; dalam mode ini `image_url` wajib tersedia. Ketika `show_text = true`, judul wajib diisi. Tujuan CTA menerima path internal (misalnya `/npwz`) atau URL eksternal HTTPS. Untuk `action_type = campaign`, `campaign_slug` harus mengarah ke kampanye yang tersedia.
| `POST` | `/admin/content/statistics` | `statistics.manage` | Tambah statistik dampak Jombang |
| `PUT` | `/admin/content/statistics/{impactStatistic}` | `statistics.manage` | Edit statistik dampak |
| `DELETE` | `/admin/content/statistics/{impactStatistic}` | `statistics.manage` | Hapus statistik dampak |

### 4.7 Pesan Kontak Masuk & FAQ

| Method | Endpoint | Permission | Keterangan |
|---|---|---|---|
| `GET` | `/admin/contact-messages` | `content.manage` | Daftar pesan pengunjung dari halaman Kontak |
| `POST` | `/admin/contact-messages/{contactMessage}/reply` | `content.manage` | Simpan balasan admin (`admin_reply`, `is_public`, `replied_at`) |
| `PATCH` | `/admin/contact-messages/{contactMessage}/status` | `content.manage` | Ubah status pesan (`unread`, `read`, `replied`) |
| `DELETE` | `/admin/contact-messages/{contactMessage}` | `content.manage` | Hapus pesan pengunjung |
| `GET` | `/admin/faqs` | `content.manage` | Daftar seluruh FAQ |
| `POST` | `/admin/faqs` | `content.manage` | Tambah FAQ baru (mendukung `cta_label` & `cta_url`) |
| `PUT` | `/admin/faqs/{faq}` | `content.manage` | Edit FAQ |
| `DELETE` | `/admin/faqs/{faq}` | `content.manage` | Hapus FAQ |
