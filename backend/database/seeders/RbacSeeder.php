<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RbacSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // Dashboard
            ['name' => 'Lihat Dashboard Utama', 'slug' => 'dashboard.view', 'module' => 'dashboard', 'description' => 'Melihat ringkasan statistik dan aktivitas dashboard admin'],

            // Akun Admin (Anggota 1)
            ['name' => 'Lihat Daftar Admin', 'slug' => 'users.view', 'module' => 'users', 'description' => 'Melihat daftar dan detail akun pengelola admin'],
            ['name' => 'Tambah Akun Admin', 'slug' => 'users.create', 'module' => 'users', 'description' => 'Membuat akun pengelola admin baru'],
            ['name' => 'Edit Akun Admin', 'slug' => 'users.update', 'module' => 'users', 'description' => 'Mengubah profil, role, atau status aktif admin'],
            ['name' => 'Hapus Akun Admin', 'slug' => 'users.delete', 'module' => 'users', 'description' => 'Menghapus akun pengelola admin'],

            // Role & Permission (Anggota 1)
            ['name' => 'Lihat Role & Permission', 'slug' => 'roles.view', 'module' => 'roles', 'description' => 'Melihat daftar role dan matriks hak akses'],
            ['name' => 'Tambah Role', 'slug' => 'roles.create', 'module' => 'roles', 'description' => 'Membuat role baru'],
            ['name' => 'Edit Role & Hak Akses', 'slug' => 'roles.update', 'module' => 'roles', 'description' => 'Mengubah detail role dan mengatur matriks permission'],
            ['name' => 'Hapus Role', 'slug' => 'roles.delete', 'module' => 'roles', 'description' => 'Menghapus role kustom'],

            // Pengaturan Web   site (Anggota 1)
            ['name' => 'Lihat Pengaturan Website', 'slug' => 'settings.view', 'module' => 'settings', 'description' => 'Melihat konfigurasi identitas, kontak, dan zakat'],
            ['name' => 'Ubah Pengaturan Website', 'slug' => 'settings.update', 'module' => 'settings', 'description' => 'Memperbarui konfigurasi website publik dan zakat'],

            // Log Aktivitas (Anggota 1)
            ['name' => 'Lihat Log Aktivitas', 'slug' => 'activity_logs.view', 'module' => 'activity_logs', 'description' => 'Memantau audit trail dan riwayat aktivitas sistem'],

            // Modul Anggota 2 (Homepage & ZIS)
            ['name' => 'Kelola Layanan ZIS', 'slug' => 'zis.manage', 'module' => 'zis', 'description' => 'CRUD layanan Zakat Fitrah, Zakat Maal, Sedekah, Fidyah'],
            ['name' => 'Kelola Banner & Homepage', 'slug' => 'banners.manage', 'module' => 'zis', 'description' => 'Mengatur banner hero dan konten halaman utama'],
            ['name' => 'Kelola Statistik Dampak', 'slug' => 'statistics.manage', 'module' => 'zis', 'description' => 'Mengelola angka statistik penyaluran Jombang'],

            // Modul Anggota 3 (Donasi & Donatur)
            ['name' => 'Kelola Kampanye Donasi', 'slug' => 'campaigns.manage', 'module' => 'donations', 'description' => 'CRUD kampanye donasi dan target penghimpunan'],
            ['name' => 'Verifikasi & Kelola Transaksi', 'slug' => 'donations.manage', 'module' => 'donations', 'description' => 'Melihat transaksi, verifikasi pembayaran, dan data donatur'],
            ['name' => 'Lihat Laporan Donasi', 'slug' => 'reports.view', 'module' => 'donations', 'description' => 'Melihat dan mengekspor laporan penghimpunan donasi'],

            // Modul Anggota 4 (Konten & Publikasi)
            ['name' => 'Kelola Berita & Kategori', 'slug' => 'news.manage', 'module' => 'content', 'description' => 'CRUD artikel berita dan kategori berita'],
            ['name' => 'Kelola Galeri Foto & Video', 'slug' => 'galleries.manage', 'module' => 'content', 'description' => 'Mengelola dokumentasi foto dan video kegiatan'],
            ['name' => 'Kelola Profil, Struktur & Pesan', 'slug' => 'content.manage', 'module' => 'content', 'description' => 'Mengelola profil lembaga, visi-misi, struktur, FAQ, dan pesan pengunjung'],
        ];

        $permissionMap = [];
        foreach ($permissions as $item) {
            $perm = Permission::query()->updateOrCreate(['slug' => $item['slug']], $item);
            $permissionMap[$perm->slug] = $perm->id;
        }

        // Roles
        $superAdminRole = Role::query()->updateOrCreate(
            ['slug' => 'super-admin'],
            [
                'name' => 'Super Admin',
                'description' => 'Project Leader & System Administrator dengan akses penuh seluruh sistem.',
                'is_system' => true,
            ]
        );
        $superAdminRole->permissions()->sync(array_values($permissionMap));

        $adminZisRole = Role::query()->updateOrCreate(
            ['slug' => 'admin-zis'],
            [
                'name' => 'Admin ZIS & Homepage',
                'description' => 'Pengelola layanan Zakat, Infak, Sedekah, banner, dan statistik homepage (Anggota 2).',
                'is_system' => true,
            ]
        );
        $adminZisRole->permissions()->sync([
            $permissionMap['dashboard.view'],
            $permissionMap['zis.manage'],
            $permissionMap['banners.manage'],
            $permissionMap['statistics.manage'],
        ]);

        $adminDonasiRole = Role::query()->updateOrCreate(
            ['slug' => 'admin-donasi'],
            [
                'name' => 'Admin Donasi & Donatur',
                'description' => 'Pengelola kampanye, verifikasi transaksi, data donatur, dan laporan donasi (Anggota 3).',
                'is_system' => true,
            ]
        );
        $adminDonasiRole->permissions()->sync([
            $permissionMap['dashboard.view'],
            $permissionMap['campaigns.manage'],
            $permissionMap['donations.manage'],
            $permissionMap['reports.view'],
        ]);

        $adminKontenRole = Role::query()->updateOrCreate(
            ['slug' => 'admin-konten'],
            [
                'name' => 'Admin Konten & Publikasi',
                'description' => 'Pengelola berita, galeri foto/video, profil lembaga, FAQ, dan pesan kontak (Anggota 4).',
                'is_system' => true,
            ]
        );
        $adminKontenRole->permissions()->sync([
            $permissionMap['dashboard.view'],
            $permissionMap['news.manage'],
            $permissionMap['galleries.manage'],
            $permissionMap['content.manage'],
        ]);

        // Seed Admin Users (1 per team role)
        $adminUsers = [
            [
                'name' => 'Ahmad Syafiq (Project Leader)',
                'email' => 'superadmin@lazisnujombang.org',
                'phone' => '08986045000',
                'role' => $superAdminRole,
            ],
            [
                'name' => 'Nur Hidayah (Admin ZIS)',
                'email' => 'zis@lazisnujombang.org',
                'phone' => '081234560002',
                'role' => $adminZisRole,
            ],
            [
                'name' => 'M. Ridwan (Admin Donasi)',
                'email' => 'donasi@lazisnujombang.org',
                'phone' => '081234560003',
                'role' => $adminDonasiRole,
            ],
            [
                'name' => 'Dewi Kartika (Admin Konten)',
                'email' => 'konten@lazisnujombang.org',
                'phone' => '081234560004',
                'role' => $adminKontenRole,
            ],
        ];

        foreach ($adminUsers as $u) {
            $user = User::query()->updateOrCreate(
                ['email' => $u['email']],
                [
                    'name' => $u['name'],
                    'phone' => $u['phone'],
                    'user_type' => 'admin',
                    'is_active' => true,
                    'password' => Hash::make('Lazisnu2026!'),
                    'email_verified_at' => now(),
                ]
            );
            $user->roles()->sync([$u['role']->id]);
        }
    }
}
