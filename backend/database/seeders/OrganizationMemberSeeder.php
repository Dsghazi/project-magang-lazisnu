<?php

namespace Database\Seeders;

use App\Models\OrganizationMember;
use Illuminate\Database\Seeder;

class OrganizationMemberSeeder extends Seeder
{
    public function run(): void
    {
        $members = [
            ['name' => 'Rais Syuriyah PCNU Kabupaten Jombang', 'position' => 'Pelindung', 'division' => 'Pelindung'],
            ['name' => 'Ketua Tanfidziyah PCNU Kabupaten Jombang', 'position' => 'Pelindung', 'division' => 'Pelindung'],

            ['name' => "KH. M. Zaimuddin Widjaya As'ad, S.U.", 'position' => 'Penasehat', 'division' => 'Penasehat'],
            ['name' => "Dr. H. Muhajir Ma'shum, S.Pd., M.Ag.", 'position' => 'Penasehat', 'division' => 'Penasehat'],
            ['name' => 'KH Ahmad Ghozali Fadli, M.Pdi.', 'position' => 'Penasehat', 'division' => 'Penasehat'],
            ['name' => 'Ahmad Badawi, S.Pd.I.', 'position' => 'Penasehat', 'division' => 'Penasehat'],
            ['name' => 'H. Agung Wicaksono, ST.', 'position' => 'Penasehat', 'division' => 'Penasehat'],

            ['name' => 'H. Masrukhin, M.Pd.I.', 'position' => 'Pembina', 'division' => 'Pembina'],
            ['name' => 'Muhammad Miftahus Saidin, M.Pd.', 'position' => 'Pembina', 'division' => 'Pembina'],
            ['name' => 'M. Zakki Abd Shomad, S.TH.', 'position' => 'Pembina', 'division' => 'Pembina'],
            ['name' => 'Ahmad Suhaib, S.E.', 'position' => 'Pembina', 'division' => 'Pembina'],

            ['name' => 'Hj. Eka Susanti', 'position' => 'Ketua', 'division' => 'Pengurus Harian Inti'],
            ['name' => 'Muhammad Fatih Surur', 'position' => 'Wakil Ketua', 'division' => 'Pengurus Harian Inti'],
            ['name' => 'Hj. Tatiek Faricha', 'position' => 'Wakil Ketua', 'division' => 'Pengurus Harian Inti'],
            ['name' => 'Nasrulloh Fakhrudin AA, M.Pd.', 'position' => 'Sekretaris', 'division' => 'Pengurus Harian Inti'],
            ['name' => 'Ninik Khoirunnisa', 'position' => 'Wakil Sekretaris', 'division' => 'Pengurus Harian Inti'],
            ['name' => 'Muhammad Nabil Ali, M.H.', 'position' => 'Wakil Sekretaris', 'division' => 'Pengurus Harian Inti'],
            ['name' => 'Rahma Vera Windyaningrum, M.Pd.', 'position' => 'Bendahara', 'division' => 'Pengurus Harian Inti'],
            ['name' => 'Arif Rohmatus Salam, SE., MM., C.LM.', 'position' => 'Wakil Bendahara', 'division' => 'Pengurus Harian Inti'],
            ['name' => 'Risha Damayanti', 'position' => 'Wakil Bendahara', 'division' => 'Pengurus Harian Inti'],

            ['name' => "Luluk Mu'rifah, S.Pd., S.Sos.", 'position' => 'Koordinator', 'division' => 'Bidang Kesekretariatan & Database'],
            ['name' => 'Rohmatul Ainiyah, S.Keb.', 'position' => 'Anggota', 'division' => 'Bidang Kesekretariatan & Database'],
            ['name' => 'Nur Kholifah', 'position' => 'Anggota', 'division' => 'Bidang Kesekretariatan & Database'],

            ['name' => 'Edy Musyadad', 'position' => 'Koordinator', 'division' => 'Bidang Fundraising & Kerjasama'],
            ['name' => 'Mazidatul Faizah, M.Si.', 'position' => 'Anggota', 'division' => 'Bidang Fundraising & Kerjasama'],
            ['name' => 'Ema Rahmawati, S.Fil., M.A.', 'position' => 'Anggota', 'division' => 'Bidang Fundraising & Kerjasama'],
            ['name' => 'Riyadi Saputra', 'position' => 'Anggota', 'division' => 'Bidang Fundraising & Kerjasama'],
            ['name' => 'M. Sholeh', 'position' => 'Anggota', 'division' => 'Bidang Fundraising & Kerjasama'],
            ['name' => 'Nur Zakiyah, M.Pd.I.', 'position' => 'Anggota', 'division' => 'Bidang Fundraising & Kerjasama'],
            ['name' => 'Ahmad Farhan', 'position' => 'Anggota', 'division' => 'Bidang Fundraising & Kerjasama'],
            ['name' => 'Moh Ali', 'position' => 'Anggota', 'division' => 'Bidang Fundraising & Kerjasama'],

            ['name' => 'Muhammad Dzulkhoiri, S.Pd., M.Pd.I.', 'position' => 'Koordinator', 'division' => 'Bidang Pendistribusian dan Pendayagunaan'],
            ['name' => 'Muhammad Nur Hidayat', 'position' => 'Anggota', 'division' => 'Bidang Pendistribusian dan Pendayagunaan'],
            ['name' => "Sa'dulloh", 'position' => 'Anggota', 'division' => 'Bidang Pendistribusian dan Pendayagunaan'],
            ['name' => 'Sakroni', 'position' => 'Anggota', 'division' => 'Bidang Pendistribusian dan Pendayagunaan'],

            ['name' => 'Sadad Al Aziz, S.Hum.', 'position' => 'Koordinator', 'division' => 'Bidang Humas dan Komunikasi Publik'],
            ['name' => 'Masruroh', 'position' => 'Anggota', 'division' => 'Bidang Humas dan Komunikasi Publik'],
            ['name' => 'Nur Rohman Jaddab', 'position' => 'Anggota', 'division' => 'Bidang Humas dan Komunikasi Publik'],
            ['name' => 'Aznawi, S.Ag.', 'position' => 'Anggota', 'division' => 'Bidang Humas dan Komunikasi Publik'],
        ];

        OrganizationMember::query()->delete();

        foreach ($members as $index => $member) {
            OrganizationMember::query()->create([
                'name' => $member['name'],
                'position' => $member['position'],
                'division' => $member['division'],
                'sort_order' => $index + 1,
                'is_active' => true,
            ]);
        }
    }
}
