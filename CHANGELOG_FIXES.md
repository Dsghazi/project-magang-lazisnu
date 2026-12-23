# CHANGELOG FIXES
Catatan perbaikan terverifikasi (terbaru → terlama).

## Cara Pakai
1. SEBELUM memperbaiki bug: cari gejalanya dulu — `grep -n -i "<gejala|komponen|error>" CHANGELOG_FIXES.md`. Baca hanya entri yang cocok; jangan baca seluruh file.
2. SESUDAH fix terverifikasi: tambahkan entri baru DI BAWAH baris penanda ini (jangan menggeser nomor entri lama):

<!-- ENTRI BARU DI BAWAH BARIS INI -->

### Fix #1 — Gambar campaign tidak tampil di web & app Android (URL absolut ke host dev tak terjangkau dari WebView)
| Field | Isi |
|---|---|
| Tanggal | 2026-12-23 |
| File | `frontend/src/lib/format.ts` (`normalizeStorageUrl`), `frontend/src/components/ui/SafeImage.tsx` (fallback & retry), `frontend/src/app/admin/(protected)/settings/page.tsx` (TS error), `backend/app/Support/StorageUrl.php` + `backend/routes/web.php` (dibuat sebelumnya, sudah benar) |
| Masalah | Di HP Android (Capacitor) & browser non-localhost, gambar campaign dengan URL `http://<IP-LAN>:8000/storage/...` gagal dimuat → `<img>` rusak dengan alt text tampil di atas judul di halaman kampanye & beranda. |
| Akar | `StorageUrl::normalize` di backend mengonversi URL absolut hanya saat host = host `APP_URL` atau host lokal/private; untuk akses dari perangkat lain (HP di Wi-Fi yang sama), URL tetap absolut ke `http://<IP-LAN>:8000` yang tak bisa dijangkau dari WebView Android. `normalizeStorageUrl` di frontend hanya mengembalikan apa adanya saat URL absolut tak cocok dengan host saat ini. |
| Fix | (1) `normalizeStorageUrl` kini mengaktifkan relativisasi saat environment terdeteksi sebagai Capacitor (`window.capacitor` ada) → URL absolut ke host dev diubah jadi relatif (`/storage/...`) agar lewat rewrite `/storage/:path*` → `BACKEND_API_ORIGIN` di `next.config.ts`. (2) `SafeImage` menampilkan fallback gradient + ikon gambar saat `src` kosong/gagal (sebelumnya hanya menampilkan `<img>` rusak dengan alt). (3) `SafeImage` kini mencoba retry dengan versi relatif URL saat `src` absolut gagal, lalu kembali ke fallback. (4) import `lucide-react` yang tak terpasang diganti SVG inline. (5) Perbaiki error TypeScript di `settings/page.tsx` (`m.code`/`m.badge` bisa undefined). |
| Verifikasi | `npx tsc --noEmit` → exit 0. `curl http://localhost:3000/storage/campaigns/...` → 200 image/jpeg. API bootstrap mengembalikan `/storage/campaigns/...` (relatif) untuk campaign berbasis storage. Semua rute publik diuji (`/`, `/kampanye/*`, `/kabar`, `/form-sedekah`, dll.) → 200. `npx next build` sukses, `capacitor-www` terisi. |
| Pelajaran | URL absolut ke host dev (IP LAN) tak bisa dijangkau dari perangkat lain/WebView — selalu relativisasi saat environment = Capacitor/HP. Jangan bergantung pada satu path saja untuk fallback gambar; siapkan 2 lapis (relativize saat normalize + retry saat `<img>` error). |
| Log Keyword | gambar campaign, gambar rusak, broken image, storage, normalizeStorageUrl, SafeImage, capacitor, WebView, URL absolut, host dev |
| Deploy | BELUM DEPLOY — masih local. Jalankan `npm run cap:sync` + build ulang APK setelah deploy server Next.js ke alamat baru/produksi. |
