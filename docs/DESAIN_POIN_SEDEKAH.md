# Rancangan Database Tahap Lanjut: Poin Sedekah dan Penukaran Hadiah

Dokumen ini merupakan rancangan konseptual. Fitur poin, katalog hadiah, dan penukaran belum diaktifkan pada tahap perubahan ini.

## Tujuan

Donatur memperoleh poin dari transaksi sedekah/donasi yang sudah diverifikasi. Poin dapat ditukar dengan hadiah yang dikonfigurasi admin. Poin tidak boleh diberikan ketika transaksi masih pending atau ditolak.

## Entitas yang disarankan

| Tabel | Kolom utama | Keterangan |
|---|---|---|
| donor_point_wallets | id, user_id (unique), balance_points, earned_points, redeemed_points, timestamps | Ringkasan saldo untuk tampilan cepat. Saldo harus cocok dengan ledger. |
| donor_point_transactions | id, user_id, type, delta_points, balance_after, source_type, source_id, idempotency_key (unique), expires_at, created_by, notes, timestamps | Buku besar poin (earn, redeem, refund, adjustment, expire); sumber audit perubahan saldo. |
| point_earning_rules | id, source_type, minimum_amount, amount_per_point, points_per_unit, maximum_points, is_active, starts_at, ends_at | Aturan poin per jenis donasi/sedekah dan periode berlaku. |
| reward_items | id, sku (unique), name, description, image_url, points_required, stock_quantity, is_active, starts_at, ends_at | Katalog hadiah yang diatur admin. |
| reward_redemptions | id, redemption_code (unique), user_id, status, points_total, recipient_name, recipient_phone, shipping_address, approved_by, fulfilled_by, tracking_number, timestamps | Header permintaan tukar hadiah dan proses persetujuan/pengiriman. |
| reward_redemption_items | id, reward_redemption_id, reward_item_id, quantity, points_each, points_subtotal | Detail hadiah yang diminta dalam satu penukaran. |

## ERD konseptual

```mermaid
erDiagram
    USERS ||--|| DONOR_POINT_WALLETS : memiliki
    USERS ||--o{ DONOR_POINT_TRANSACTIONS : mencatat
    USERS ||--o{ REWARD_REDEMPTIONS : mengajukan
    DONOR_POINT_WALLETS ||--o{ DONOR_POINT_TRANSACTIONS : ledger
    POINT_EARNING_RULES ||--o{ DONOR_POINT_TRANSACTIONS : menentukan
    REWARD_REDEMPTIONS ||--|{ REWARD_REDEMPTION_ITEMS : berisi
    REWARD_ITEMS ||--o{ REWARD_REDEMPTION_ITEMS : dipilih

    USERS {
        bigint id PK
        string name
        string email
    }
    DONOR_POINT_WALLETS {
        bigint id PK
        bigint user_id FK
        int balance_points
        int earned_points
        int redeemed_points
    }
    DONOR_POINT_TRANSACTIONS {
        bigint id PK
        bigint user_id FK
        string type
        int delta_points
        int balance_after
        string source_type
        bigint source_id
        string idempotency_key UK
        datetime expires_at
    }
    POINT_EARNING_RULES {
        bigint id PK
        string source_type
        int minimum_amount
        int points_per_unit
        int maximum_points
        boolean is_active
    }
    REWARD_ITEMS {
        bigint id PK
        string sku UK
        string name
        int points_required
        int stock_quantity
        boolean is_active
    }
    REWARD_REDEMPTIONS {
        bigint id PK
        string redemption_code UK
        bigint user_id FK
        string status
        int points_total
        string tracking_number
    }
    REWARD_REDEMPTION_ITEMS {
        bigint id PK
        bigint reward_redemption_id FK
        bigint reward_item_id FK
        int quantity
        int points_each
        int points_subtotal
    }
```

## Aturan bisnis yang disarankan

1. Poin diberikan hanya setelah transaksi donasi berstatus verified; transaksi pending/rejected tidak memperoleh poin.
2. donor_point_transactions memakai delta_points: positif untuk poin masuk/refund dan negatif untuk penukaran/kedaluwarsa. Simpan balance_after untuk audit.
3. Gunakan idempotency_key unik, misalnya donation:verified:{donation_id}, agar callback/verifikasi berulang tidak menggandakan poin.
4. Saat penukaran, mulai transaksi database, kunci baris wallet (lockForUpdate), cek saldo dan stok, kurangi saldo, catat ledger, kurangi stok, lalu buat redemption. Seluruh langkah harus commit atau rollback bersama.
5. Poin yang ditahan untuk penukaran dikembalikan melalui transaksi ledger bertipe refund apabila admin menolak atau penukaran dibatalkan.
6. Status redemption yang disarankan: requested, approved, preparing, shipped, received, rejected, cancelled.
7. Perubahan manual poin wajib menyimpan admin pelaksana dan alasan. Jangan mengedit/menghapus ledger lama; buat transaksi koreksi.
8. Kebijakan kedaluwarsa poin harus ditentukan sebelum implementasi. Gunakan expires_at per transaksi poin dan buat transaksi expire saat masa berlaku lewat, bukan menghapus riwayat.

## Tahapan implementasi berikutnya

1. Admin menentukan skema konversi rupiah ke poin, syarat kelayakan, serta masa berlaku.
2. Bangun migrasi, model, dan API wallet/ledger.
3. Bangun katalog hadiah dan pengaturan stok admin.
4. Bangun halaman saldo dan riwayat poin donatur.
5. Bangun permintaan penukaran, persetujuan admin, dan pelacakan pengiriman.
6. Tambahkan pengujian saldo negatif, transaksi ganda, stok habis, pembatalan, dan refund poin.