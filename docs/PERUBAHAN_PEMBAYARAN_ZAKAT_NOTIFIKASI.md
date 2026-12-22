# Konfigurasi Pembayaran, Zakat, dan Notifikasi Donatur

Dokumen ini menjelaskan perubahan API dan konfigurasi operasional pada branch revisi.

## 1. Tiga kanal pembayaran

Admin mengelola tiga kanal tetap pada Admin → Pengaturan Website → Tiga Metode Pembayaran Resmi:

1. **Rekening LAZISNU** — mendukung beberapa rekening. Nilai awal yang dimasukkan berasal dari publikasi NU Online Jombang: BSI 7019992211 dan BRI 3651-01-000005-56-7.
2. **Rekening Program** — disediakan sebagai kanal terpisah. Nomor rekening, bank, dan nama pemilik harus diisi setelah diverifikasi pengurus; aplikasi tidak membuat nomor rekening contoh.
3. **QRIS Statis** — admin harus mengunggah gambar QRIS asli dari bank/penyedia QRIS. SVG lama di repository adalah gambar ilustrasi, bukan QR yang dapat dipindai, sehingga tidak dipakai sebagai QRIS pembayaran.

Struktur payment_methods_json menyimpan id, type, name, badge, serta accounts[] untuk transfer atau qr_image untuk QRIS. API publik /api/v1/public/bootstrap dan /api/v1/public/settings mengirim ketiga kanal sekaligus berikut flag is_configured. Kanal yang belum lengkap tetap terlihat sebagai belum tersedia; frontend menonaktifkannya dan backend menolak transaksi sampai admin melengkapi datanya. Akun transfer menampilkan semua rekening aktif dalam satu kanal.

Kode unik 3 digit tetap berlaku untuk transfer bank dan QRIS statis. Manual/offline/tunai tidak menjadi kanal pada konfigurasi tiga metode ini dan tidak menerima kode unik. Donatur QRIS harus memasukkan jumlah tepat seperti yang ditampilkan aplikasi, termasuk kode unik.

## 2. Data konfirmasi dinamis

Nomor WhatsApp dan email layanan diatur melalui Admin → Pengaturan Website → Kontak menggunakan setting whatsapp_number, whatsapp_display, dan contact_email. API publik mengirimkan confirmation_contact.whatsapp_number, confirmation_contact.whatsapp_display, dan confirmation_contact.email. Tombol konfirmasi transaksi menggunakan nomor WhatsApp dari API. Data nomor rekening berasal dari payment_methods_json.

## 3. Nilai dan rumus zakat

Semua nilai berikut merupakan nilai awal yang dapat diperbarui admin pada grup pengaturan Zakat.

| Parameter | Nilai awal | Rumus / keterangan |
|---|---:|---|
| Harga acuan emas | Rp2.187.000/gram | Harga buyback emas Antam 24 karat pada 21 Desember 2026; nilai awal yang harus diperbarui admin sesuai harga saat zakat ditunaikan |
| Nisab maal tahunan | Rp185.895.000 | Harga buyback emas konfigurasi × 85 gram; berubah otomatis jika harga acuan emas diubah |
| Nisab penghasilan tahunan 2026 | Rp91.681.728 | Nilai resmi BAZNAS untuk zakat pendapatan/jasa tahun 2026 |
| Nisab penghasilan bulanan 2026 | Rp7.640.144 | 1/12 nisab tahunan |
| Kadar zakat penghasilan/maal | 2,5% | Berlaku setelah syarat nisab terpenuhi |
| Zakat fitrah Jombang | Rp45.000/jiwa | Tarif lokal yang dipublikasikan LAZISNU PCNU Jombang |
| Fidyah Jombang | Rp15.000, Rp20.000, atau Rp25.000/hari | Pilihan tarif lokal; default kalkulator Rp20.000/hari |

**Catatan perhitungan:** nisab penghasilan 2026 memakai angka resmi BAZNAS, yaitu setara 85 gram emas 14 karat dan nilai rupiah yang ditetapkan untuk tahun tersebut. Nisab zakat maal dihitung terpisah dari 85 gram × harga emas 24 karat yang diatur admin. Angka harga buyback emas Antam 24 karat Rp2.187.000/gram di atas adalah cuplikan tanggal 21 Desember 2026, bukan harga permanen. BAZNAS memberikan contoh penilaian emas berdasarkan harga buyback Antam ketika zakat ditunaikan. Zakat maal menggunakan harta bersih (harta dikurangi utang jatuh tempo) dan mensyaratkan haul satu tahun Hijriah. Kalkulator tidak menampilkan kewajiban zakat penghasilan/maal jika simulasi belum mencapai nisab; sedekah tetap dapat dilakukan melalui layanan sedekah.

## 4. Sesi PWA donatur

Sanctum menggunakan expiration = null, sehingga token tidak kadaluarsa otomatis. Token dicabut ketika donatur logout atau token dihapus/revoked. Frontend menyimpan token di local storage dan meminta persistent browser storage untuk PWA. Sesi tetap memerlukan koneksi saat API memvalidasi token; pengguna sebaiknya menghindari perangkat bersama.

## 5. Email dan Chrome Web Push

Email dikirim ketika akun donatur dibuat, transaksi donasi dicatat, dan admin memverifikasi transaksi. Pengingat dijalankan setiap hari pukul 10.00 WIB untuk transaksi pending berumur minimal 24 jam yang belum pernah mendapat pengingat. Pengingat dikirim melalui email dan Chrome Web Push untuk akun yang sudah berlangganan push.

### SMTP

MAIL_MAILER=log tidak mengirim email ke inbox. Untuk produksi, atur MAIL_MAILER=smtp, MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_SCHEME, MAIL_FROM_ADDRESS, dan MAIL_FROM_NAME pada file .env. Jangan simpan kredensial SMTP di repository.

### Web Push

Service Worker menampilkan payload push yang diterima dan membuka halaman transaksi saat notifikasi diklik. Dependensi PHP Web Push sudah dicatat di backend/composer.json. Karena composer.lock proyek belum memuat package ini, jalankan pembaruan dependency berikut di folder backend dan commit hasil composer.lock ke branch:

```bash
composer update minishlink/web-push --with-all-dependencies
```

Untuk instalasi berikutnya setelah composer.lock sudah diperbarui, gunakan composer install.

Buat pasangan VAPID satu kali menggunakan CLI Node.js (tidak perlu memasang package ini sebagai dependency aplikasi):

```bash
npx --yes --package=web-push web-push generate-vapid-keys --json
```

Perintah menghasilkan JSON dengan publicKey dan privateKey dalam format Base64URL. Simpan pasangan ini sebagai VAPID_PUBLIC_KEY dan VAPID_PRIVATE_KEY pada .env; isi VAPID_SUBJECT=mailto:alamat-layanan. Jangan membagikan private key dan jangan membuat pasangan baru setiap deploy. Frontend hanya menerima public key dari API.

Catatan: generator PHP Minishlink dapat gagal pada beberapa build PHP/OpenSSL Windows saat membuat kunci EC P-256. Gunakan generator Node.js di atas jika menemui error "Unable to create the key".

Notifikasi memerlukan browser yang mendukung Web Push, izin pengguna, service worker aktif, dan HTTPS (localhost diperbolehkan untuk pengembangan). Donatur mengaktifkannya sendiri pada halaman Akun Donatur → Notifikasi Donasi di Chrome.

### Scheduler

Setelah migrasi, jalankan scheduler setiap menit melalui cron hosting:

```cron
* * * * * cd /path/ke/backend && php artisan schedule:run >> /dev/null 2>&1
```

Untuk uji lokal, jalankan php artisan schedule:work. Pengingat otomatis tidak berjalan jika scheduler tidak aktif.

## 6. Pemeriksaan setelah instalasi

```bash
cd backend
composer require minishlink/web-push:^11.0
php artisan migrate
php artisan config:clear
php artisan test
```

Jalankan npm run build pada frontend. Periksa SMTP dengan email uji dan Web Push dengan Chrome di HP. Pastikan rekening program dan QRIS asli sudah diisi admin sebelum dipakai donatur.


## Rujukan angka dan data awal

- [BAZNAS RI — Nisab Zakat Penghasilan dan Jasa 2026](https://baznas.go.id/news-show/BAZNAS_RI_Tetapkan_Nisab_Zakat_Penghasilan_dan_Jasa_2026_Rp7.640.144_per_bulan/3777).
- [BAZNAS RI — Panduan Zakat Mal](https://baznas.go.id/artikel-show/Dari-Nisab-hingga-Perhitungan%2C-Panduan-Menunaikan-Zakat-Mal/2746).
- [NU Online Jombang — Tarif fitrah, fidyah, dan rekening LAZISNU PCNU Jombang (4 Maret 2026)](https://jombang.nu.or.id/amp/daerah/ning-santi-ajak-masyarakat-salurkan-zakat-fitrah-dan-fidyah-melalui-lazisnu-pcnu-jombang-qVUYB).
- [NU Online Jombang — Informasi rekening BSI/BRI untuk program LAZISNU](https://jombang.nu.or.id/daerah/lazisnu-pcnu-jombang-akan-santuni-yatim-hingga-guru-ngaji-lewat-solidaritas-ramadhan-buka-kesempatan-donasi-1M1A3).
- [ANTARA — Harga Antam dan buyback pada 21 Desember 2026](https://jogja.antaranews.com/berita/876779/harga-emas-antam-stabil-di-rp24-jutaan-pada-senin).
