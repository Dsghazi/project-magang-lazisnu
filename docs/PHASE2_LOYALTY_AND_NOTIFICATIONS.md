# Rancangan Teknis Pengembangan — Notifikasi Chrome/Email & Poin Sedekah

Dokumen ini merangkum hasil riset teknis **Poin #17 (Teknologi Chrome Push + Notifikasi Email)** dan rancangan awal **Poin #19 (Poin Sedekah & Tukar Hadiah)** dari catatan Revisi Pak Ali untuk pengembangan tahap berikutnya oleh tim Ghazi (Arsitek/PWA) & Rahmat (Backend).

---

## 1. Teknologi Chrome Web Push & Notifikasi Email (Poin #17 & #18)

### A. Yang Sudah Aktif Saat Ini (Tahap 1 — Berjalan di Client/PWA)
- **Service Worker (`frontend/public/sw.js`):** Sudah memiliki handler `push` (siap menerima push payload dari server saat tab/browser tertutup) dan `notificationclick` (langsung mengarahkan donatur ke `/form-sedekah` atau URL target).
- **Pengingat Lokal (`frontend/src/components/public/PwaInstallProvider.tsx`):**
  - **Pengingat Waktu Sholat & Adzan 5 Waktu** (Subuh, Dzuhur, Ashar, Maghrib, Isya — wilayah Kab. Jombang) dengan suara adzan dan notifikasi Chrome.
  - **Pengingat Donasi Rutin** (pilihan jadwal: *Harian 07:00 WIB*, *Jumat Berkah 08:00 WIB*, atau *Bulanan tgl 1 pukul 08:00 WIB*).
- **Sesi Login Awet di PWA (`PublicDataContext.tsx` & `config/sanctum.php`):** Meminta `navigator.storage.persist()`, menyimpan cache profil/riwayat donatur di `localStorage`, dan token Sanctum tanpa kadaluarsa otomatis (`expiration => null`), sehingga saat ikon PWA dibuka ulang di HP tidak meminta login ulang.

### B. Integrasi Background Push Chrome + Notifikasi Email Otomatis (Tahap 2)
Agar notifikasi tetap terkirim ke **Email** dan **HP Chrome** meskipun pengguna sedang tidak membuka website:

1. **Alur Registrasi & Izin Push di Chrome (Frontend — Ghazi):**
   - Saat donatur terdaftar/login dan mengaktifkan pengingat, panggil `registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: VAPID_PUBLIC_KEY })`.
   - Kirim objek `subscription` (`endpoint`, `keys.p256dh`, `keys.auth`) ke endpoint backend `POST /api/v1/public/donors/push-subscriptions`.

2. **Pengiriman Email & Web Push Terjadwal (Backend — Rahmat):**
   - **Email Otomatis (Laravel Mail + Queue):**
     - Konfigurasi SMTP di `backend/.env` (`MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS=noreply@lazisnujombang.org`).
     - Buat `Notification` / `Mailable` untuk 4 event:
       1. `DonorRegisteredNotification` — Email selamat datang + Nomor NPWZ resmi sesaat setelah daftar.
       2. `DonationCreatedNotification` — Ringkasan instruksi pembayaran & nomor BSZ sementara.
       3. `DonationVerifiedNotification` — Email resmi bahwa donasi sudah diverifikasi beserta tautan BSZ.
       4. `RoutineDonationReminderNotification` — Pengingat rutin (Jumat Berkah / Bulanan) ke donatur yang mengaktifkan pengingat.
   - **Web Push Server (Opsional paket `laravel-notification-channels/webpush`):**
     - Simpan tabel `push_subscriptions` (`user_id`, `endpoint`, `public_key`, `auth_token`).
     - Jalankan Laravel Scheduler (`php artisan schedule:run` via cron server) untuk mengirim email & push notification serentak melalui `Notification::send($donors, new RoutineDonationReminderNotification())`.

---

## 2. Konsep Fitur Poin Sedekah & Tukar Hadiah (Poin #19 — Pengembangan Tahap 2)

### A. Tujuan & Nilai Kemanfaatan
Meningkatkan konsistensi donatur dalam bersedekah/berzakat melalui apresiasi poin kebaikan yang transparan, tetap menjaga adab syariah (niat utama tetap ibadah, hadiah bersumber dari anggaran promosi/mitra bukan dari dana zakat asnaf).

> **Catatan Syariah Penting:** Pendanaan hadiah/merchandise **wajib** berasal dari pos dana operasional/sponsor/mitra non-zakat — **tidak boleh** memotong dana zakat/infak/sedekah donatur.

### B. Skema Aturan Poin (Usulan Awal)
- **Perolehan Poin:** `1 poin` per kelipatan `Rp 10.000` untuk transaksi berstatus **`verified`** (terverifikasi admin).
- **Bonus Konsistensi:** +10 poin tambahan jika donatur berdonasi minimal 4 kali dalam 1 bulan atau rutin 3 bulan berturut-turut.
- **Pencegahan Penyalahgunaan:** Poin hanya ditambahkan di sisi backend saat admin menekan **Verifikasi**, dan otomatis dibatalkan jika transaksi berubah menjadi `rejected`.

### C. Usulan Skema Database (ERD Tahap 2)

| Tabel | Kolom Utama | Fungsi |
|---|---|---|
| `donor_point_ledgers` | `id`, `user_id`, `donation_id` *(nullable)*, `points` *(signed int)*, `type` (`earn` / `redeem` / `reversal`), `description`, `created_at` | Buku besar (*ledger*) mutasi poin agar saldo selalu bisa diaudit |
| `rewards` | `id`, `title`, `description`, `image_url`, `points_required`, `stock`, `is_active`, `created_at` | Katalog hadiah/apresiasi yang dikelola dari Dashboard Admin |
| `reward_redemptions` | `id`, `user_id`, `reward_id`, `points_spent`, `status` (`pending` / `approved` / `shipped` / `rejected`), `recipient_name`, `recipient_phone`, `recipient_address`, `admin_note`, `created_at` | Riwayat penukaran poin oleh donatur & proses pengiriman oleh admin |

### D. Contoh Katalog Hadiah yang Relevan untuk LAZISNU
1. Merchandise resmi NU Care-LAZISNU (kalender, mug, totebag, buku panduan zakat/fiqih).
2. Sertifikat / Piagam Apresiasi Muzakki & Donatur Teladan PCNU Jombang.
3. Voucher mitra UMKM binaan LAZISNU Kabupaten Jombang.
4. Opsi **Tukar Poin Jadi Paket Sembako/Sedekah** (didanai sponsor/mitra atas nama donatur).

### E. Endpoint API Tahap 2 (Rencana)
- `GET /api/v1/public/donors/points` — Saldo poin aktif & riwayat mutasi donatur login.
- `GET /api/v1/public/rewards` — Daftar katalog hadiah aktif.
- `POST /api/v1/public/rewards/{reward}/redeem` — Pengajuan tukar poin donatur (dalam `DB::transaction` + cek stok & saldo).
- `GET/POST/PUT/DELETE /api/v1/admin/rewards` & `PATCH /api/v1/admin/reward-redemptions/{id}` — Kelola katalog & proses penukaran di Dashboard Admin.
