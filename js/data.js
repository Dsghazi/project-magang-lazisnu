/**
 * Data Master Resmi NU Care-LAZISNU PCNU Kabupaten Jombang
 * Mencakup seluruh program kampanye, layanan ZIS, berita kelembagaan,
 * galeri foto, galeri video, profil lembaga, dan kamus dwibahasa (ID/EN).
 */
window.LAZISNU_DATA = {
  i18n: {
    id: {
      subtitle_org: "PCNU Kabupaten Jombang",
      menu_fitrah: "Zakat Fitrah",
      menu_maal: "Zakat Maal",
      menu_sedekah: "Sedekah",
      menu_fidyah: "Fidyah",
      menu_confirm: "Konfirmasi",
      urgent_badge: "Mendesak",
      urgent_title: "Program Unggulan & Darurat",
      see_all: "Lihat semua",
      impact_title: "Jangkauan Manfaat Jombang",
      impact_beneficiaries: "Penerima Manfaat",
      impact_areas: "Wilayah / Desa",
      impact_donors: "Donatur & Relawan",
      campaign_list_title: "Pilih Program Kebaikan",
      campaign_list_sub: "Salurkan Zakat, Infak, Sedekah & Fidyah ke seluruh Kabupaten Jombang",
      prayers_title: "Doa-Doa #OrangBaik Jombang",
      prayers_sub: "Klik Aamiin untuk mengaminkan doa sesama donatur",
      direct_msg_title: "Kirim Pesan Langsung ke Amil LAZISNU",
      direct_msg_sub: "Konsultasi zakat, pengajuan bantuan mustahik, atau layanan jemput zakat Jombang",
      btn_send_msg: "Kirim Pesan Sekarang",
      calc_title: "Kalkulator Zakat & Fidyah",
      calc_sub: "Hitung kewajiban Zakat Penghasilan, Maal, Fitrah & Fidyah sesuai standar Kab. Jombang",
      btn_pay_now: "Tunaikan Sekarang",
      pub_title: "Publikasi & Dokumentasi Kegiatan",
      pub_sub: "Berita kelembagaan, galeri foto penyaluran, dan dokumentasi video NU Care-LAZISNU Jombang",
      nav_donate: "Donasi",
      nav_calc: "Kalkulator",
      nav_mydonation: "Donatur",
      nav_news: "Publikasi",
      nav_about: "Tentang"
    },
    en: {
      subtitle_org: "PCNU Jombang Regency",
      menu_fitrah: "Zakat Fitrah",
      menu_maal: "Zakat Maal",
      menu_sedekah: "Sadaqah",
      menu_fidyah: "Fidyah",
      menu_confirm: "Confirm",
      urgent_badge: "Urgent",
      urgent_title: "Featured & Emergency Programs",
      see_all: "View all",
      impact_title: "Jombang Beneficiary Reach",
      impact_beneficiaries: "Beneficiaries",
      impact_areas: "Villages / Areas",
      impact_donors: "Donors & Volunteers",
      campaign_list_title: "Choose a Charity Program",
      campaign_list_sub: "Distribute your Zakat, Infaq, Sadaqah & Fidyah across Jombang Regency",
      prayers_title: "Prayers from #GoodPeople Jombang",
      prayers_sub: "Tap Aamiin to say amen to fellow donors' prayers",
      direct_msg_title: "Send Direct Message to LAZISNU Amil",
      direct_msg_sub: "Zakat consultation, mustahik aid request, or zakat pick-up service in Jombang",
      btn_send_msg: "Send Message Now",
      calc_title: "Zakat & Fidyah Calculator",
      calc_sub: "Calculate Income Zakat, Wealth Zakat, Fitrah & Fidyah based on Jombang standards",
      btn_pay_now: "Pay Zakat Now",
      pub_title: "Publications & Activity Media",
      pub_sub: "Institutional news, distribution photo gallery, and video documentation of LAZISNU Jombang",
      nav_donate: "Donate",
      nav_calc: "Calculator",
      nav_mydonation: "Donor",
      nav_news: "Media",
      nav_about: "About"
    }
  },

  zakatConfig: {
    goldPricePerGram: 1500000,
    nisabYearly: 127500000,
    nisabMonthly: 10625000,
    fitrahPerPerson: 45000,
    fidyahPerDay: 35000
  },

  banners: [
    {
      id: "b1",
      tag: "Program Unggulan PCNU Jombang",
      title: "Gerakan Berbagi Bahagia Idul Yatama 1448 H",
      subtitle: "Santunan bersama 10.000 anak yatim di seluruh Kabupaten Jombang",
      ctaText: "Santuni Sekarang",
      campaignId: "idul-yatama-1448",
      bgGradient: "from-[#0A4D2E] via-[#006837] to-emerald-600"
    },
    {
      id: "b2",
      tag: "Zakat Mudah & Sah",
      title: "Tunaikan Zakat Fitrah & Zakat Maal Daring",
      subtitle: "Dilengkapi Bukti Setor Zakat (BSZ) resmi dan penyaluran transparan",
      ctaText: "Tunaikan Zakat",
      campaignId: "zakat-fitrah-jombang",
      bgGradient: "from-teal-900 via-teal-700 to-emerald-600"
    },
    {
      id: "b3",
      tag: "NU Peduli Kemanusiaan",
      title: "Tanggap Darurat Bantuan Banjir Kesamben",
      subtitle: "Salurkan paket sembako dan logistik darurat untuk warga terdampak banjir",
      ctaText: "Bantu Sekarang",
      campaignId: "banjir-kesamben",
      bgGradient: "from-slate-900 via-emerald-900 to-[#006837]"
    }
  ],

  categories: ["Semua", "Zakat Fitrah", "Zakat Maal", "Sedekah", "Fidyah"],

  campaigns: [
    {
      id: "idul-yatama-1448",
      title: "Gerakan Berbagi Bahagia Idul Yatama 1448 H — 10.000 Anak Yatim Jombang",
      category: "Sedekah",
      location: "21 Kecamatan, Kab. Jombang",
      collected: 64500000,
      target: 100000000,
      donorsCount: 842,
      daysLeft: 18,
      urgent: true,
      badge: "Program Utama",
      image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
      story: "Gerakan Berbagi Bahagia Idul Yatama 1448 H merupakan agenda akbar NU Care-LAZISNU PCNU Kabupaten Jombang bersama jaringan UPZ MWC NU dan JPZIS Ranting untuk membahagiakan 10.000 anak yatim dan piatu melalui santunan tunai, perlengkapan sekolah, dan paket gizi.",
      updates: [
        { date: "28 Nov 2026", title: "Pendataan 3.200 anak yatim di 12 MWC NU selesai diverifikasi" },
        { date: "15 Nov 2026", title: "Penyaluran tahap awal paket perlengkapan sekolah di Diwek & Peterongan" }
      ]
    },
    {
      id: "santunan-anak-yatim",
      title: "Santunan Anak Yatim & Dhuafa Rutin Kabupaten Jombang",
      category: "Sedekah",
      location: "Jelakombo, Kab. Jombang",
      collected: 31200000,
      target: 50000000,
      donorsCount: 390,
      daysLeft: 30,
      urgent: false,
      badge: "Program Rutin",
      image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80",
      story: "Program sedekah rutin untuk menyantuni anak-anak yatim dan dhuafa binaan NU Care-LAZISNU PCNU Kabupaten Jombang agar kebutuhan pendidikan dan keseharian mereka terus terpenuhi.",
      updates: [
        { date: "20 Nov 2026", title: "Penyaluran santunan bulanan untuk 150 anak yatim dan dhuafa" }
      ]
    },
    {
      id: "zakat-fitrah-jombang",
      title: "Tunaikan Zakat Fitrah Daring Kabupaten Jombang",
      category: "Zakat Fitrah",
      location: "Kabupaten Jombang",
      collected: 72400000,
      target: 100000000,
      donorsCount: 615,
      daysLeft: 45,
      urgent: true,
      badge: "Wajib Zakat",
      image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=800&q=80",
      story: "Layanan penghimpunan Zakat Fitrah secara daring oleh NU Care-LAZISNU Kabupaten Jombang. Dana zakat dikonversi menjadi beras terbaik dan disalurkan tepat waktu kepada fakir miskin di seluruh desa se-Jombang.",
      updates: [
        { date: "25 Nov 2026", title: "Kesiapan gudang distribusi beras zakat di 21 MWC NU Jombang" }
      ]
    },
    {
      id: "zakat-maal-umkm",
      title: "Zakat Maal untuk Pemberdayaan Modal Usaha UMKM & Ketahanan Pangan",
      category: "Zakat Maal",
      location: "Plandaan & Ngoro, Jombang",
      collected: 48600000,
      target: 80000000,
      donorsCount: 318,
      daysLeft: 25,
      urgent: false,
      badge: "8 Asnaf",
      image: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=800&q=80",
      story: "Penyaluran dana Zakat Maal produktif bagi mustahik pelaku usaha mikro (UMKM) serta mendukung program Tanam Raya Ketahanan Pangan keluarga prasejahtera di Jombang.",
      updates: [
        { date: "18 Nov 2026", title: "Penyerahan bantuan modal usaha UMKM kepada 25 keluarga mustahik" }
      ]
    },
    {
      id: "banjir-kesamben",
      title: "Tanggap Darurat Bantuan Banjir Wilayah Kesamben Jombang",
      category: "Sedekah",
      location: "Kec. Kesamben, Jombang",
      collected: 38750000,
      target: 50000000,
      donorsCount: 519,
      daysLeft: 7,
      urgent: true,
      badge: "Tanggap Bencana",
      image: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
      story: "Bantuan logistik darurat, paket sembako, air bersih, dan dapur umum bersama relawan NU Peduli untuk warga terdampak banjir di Kecamatan Kesamben, Kabupaten Jombang.",
      updates: [
        { date: "01 Des 2026", title: "Distribusi paket sembako dan makanan siap saji di posko Kesamben" }
      ]
    },
    {
      id: "fidyah-lansia-dhuafa",
      title: "Tunaikan Fidyah — Paket Makanan Siap Saji Lansia & Fakir Miskin",
      category: "Fidyah",
      location: "Kabupaten Jombang",
      collected: 19500000,
      target: 35000000,
      donorsCount: 210,
      daysLeft: 40,
      urgent: false,
      badge: "Layanan Fidyah",
      image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
      story: "Tunaikan kewajiban Fidyah bagi yang berhalangan berpuasa (lansia renta, sakit menahun, atau ibu hamil/menyusui). Fidyah disalurkan dalam bentuk makanan bergizi siap santap kepada fakir miskin.",
      updates: [
        { date: "22 Nov 2026", title: "Penyaluran 300 paket nasi berkah fidyah untuk lansia sebatang kara" }
      ]
    }
  ],

  prayers: [
    {
      id: "p1",
      name: "Bapak H. Ahmad Fauzi",
      time: "5 menit lalu",
      campaignTitle: "Idul Yatama 1448 H",
      message: "Semoga Allah SWT melapangkan rezeki keluarga kami dan membahagiakan seluruh anak yatim di Kabupaten Jombang. Aamiin.",
      aamiinCount: 48
    },
    {
      id: "p2",
      name: "Hamba Allah",
      time: "18 menit lalu",
      campaignTitle: "Bantuan Banjir Kesamben",
      message: "Ya Allah angkatlah musibah banjir di Kesamben Jombang, lindungi warga dan relawan NU Peduli di lapangan.",
      aamiinCount: 73
    },
    {
      id: "p3",
      name: "Ibu Siti Nurjanah",
      time: "1 jam lalu",
      campaignTitle: "Zakat Fitrah & Maal",
      message: "Semoga zakat ini menjadi pembersih harta dan membawa keberkahan bagi mustahik di Jombang.",
      aamiinCount: 31
    }
  ],

  news: [
    {
      id: "n1",
      date: "November 2026",
      category: "Kelembagaan",
      title: "LAZISNU PCNU Jombang Buka Pendaftaran & Perpanjangan SK UPZ dan JPZIS Tahun 2027",
      summary: "Memperkuat tata kelola penghimpunan ZIS tingkat kecamatan (MWC NU) hingga ranting desa se-Kabupaten Jombang agar semakin tertib administrasi dan transparan.",
      image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "n2",
      date: "November 2026",
      category: "Peningkatan Kapasitas",
      title: "Madrasah Amil di Pojok Klitih Plandaan Cetak Pengelola ZIS Profesional",
      summary: "Pelatihan manajemen penghimpunan digital dan pelaporan transparansi publik bagi pengurus JPZIS wilayah utara Brantas Kabupaten Jombang.",
      image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "n3",
      date: "Mei 2026",
      category: "Program Qurban",
      title: "Wujudkan Qurban Mendamaikan: Penyaluran Ratusan Sapi & Ribuan Kambing",
      summary: "Distribusi daging hewan qurban merata hingga pelosok desa dan pesantren di Kabupaten Jombang bersama jaringan UPZ MWC NU.",
      image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "n4",
      date: "Maret 2026",
      category: "Ramadhan",
      title: "Mahabbah Ramadhan 1447 H: Santunan 150 Anak Yatim dan Dhuafa",
      summary: "Berbagi kebahagiaan di bulan suci Ramadhan bersama anak yatim, dhuafa, serta penguatan ketahanan pangan masyarakat.",
      image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80"
    }
  ],

  photoGallery: [
    {
      id: "g1",
      date: "Desember 2026",
      title: "Penyaluran Bantuan Banjir Wilayah Kesamben",
      desc: "Tim NU Care-LAZISNU PCNU Jombang menyerahkan bantuan paket sembako, air mineral, dan logistik darurat kepada warga terdampak banjir di Kecamatan Kesamben.",
      image: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "g2",
      date: "November 2026",
      title: "Kegiatan Madrasah Amil Pojok Klitih Plandaan",
      desc: "Penguatan kapasitas amil UPZ dan JPZIS dalam pengelolaan administrasi zakat, infak, dan sedekah berbasis digital.",
      image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "g3",
      date: "2026",
      title: "Penyerahan Bantuan Modal Usaha UMKM Mustahik",
      desc: "Program pemberdayaan ekonomi umat melalui bantuan modal usaha produktif untuk keluarga prasejahtera di Jombang.",
      image: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "g4",
      date: "2026",
      title: "Santunan Harlah ke-102 NU & Idul Yatama",
      desc: "Kebahagiaan anak-anak yatim menerima santunan pendidikan dan paket bingkisan dari para muzakki dan donatur LAZISNU Jombang.",
      image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80"
    }
  ],

  videoGallery: [
    {
      id: "v1",
      duration: "04:18",
      date: "2026",
      title: "Profil & Kiprah NU Care-LAZISNU PCNU Kabupaten Jombang",
      desc: "Dokumentasi program penghimpunan dan penyaluran ZIS kepada 25.101 penerima manfaat di 321 wilayah Kabupaten Jombang.",
      thumbnail: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
      youtubeUrl: "https://www.youtube.com/results?search_query=LAZISNU+PCNU+Jombang"
    },
    {
      id: "v2",
      duration: "03:45",
      date: "2026",
      title: "Aksi Cepat NU Peduli: Bantuan Banjir Kesamben & Tanam Raya Ketahanan Pangan",
      desc: "Liputan lapangan relawan LAZISNU Jombang bersama Banser dan LPBI NU dalam aksi kemanusiaan dan pemberdayaan.",
      thumbnail: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80",
      youtubeUrl: "https://www.youtube.com/results?search_query=Bantuan+Banjir+Kesamben+LAZISNU+Jombang"
    }
  ],

  aboutSections: {
    profil: `
      <p class="mb-2"><strong>NU Care-LAZISNU Kabupaten Jombang</strong> adalah lembaga nirlaba milik perkumpulan Nahdlatul Ulama di bawah naungan Pengurus Cabang Nahdlatul Ulama (PCNU) Kabupaten Jombang yang berkhidmat mengangkat harkat sosial kemanusiaan melalui pendayagunaan dana Zakat, Infak, Sedekah (ZIS), dan dana sosial keagamaan lainnya.</p>
      <p>Berkantor di <strong>Gedung PC. NU CARE (eks Kantor PCNU Jombang), Jl. Gatot Subroto, Jelakombo</strong>, LAZISNU Jombang mengoordinasikan puluhan Unit Pengumpul Zakat (UPZ) tingkat MWC NU kecamatan serta JPZIS Ranting desa se-Kabupaten Jombang.</p>
    `,
    visimisi: `
      <div class="space-y-2.5">
        <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
          <p class="font-bold text-[#006837] mb-1">Visi Lembaga</p>
          <p>Menjadi lembaga pengelola dana masyarakat (ZIS) yang amanah, transparan, dan profesional untuk kemandirian dan kesejahteraan umat di Kabupaten Jombang.</p>
        </div>
        <div>
          <p class="font-bold text-slate-800 mb-1">Misi Utama</p>
          <ul class="list-disc list-inside space-y-1">
            <li>Mendorong tumbuhnya kesadaran masyarakat dalam menunaikan Zakat, Infak, dan Sedekah secara terorganisir.</li>
            <li>Menghimpun dan mendayagunakan dana ZIS secara profesional, transparan, dan tepat sasaran.</li>
            <li>Menyelenggarakan program pemberdayaan ekonomi umat, pendidikan yatim dhuafa, kesehatan, dan tanggap kebencanaan.</li>
          </ul>
        </div>
      </div>
    `,
    struktur: `
      <div class="space-y-2">
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
          <p class="text-[10px] font-bold text-[#006837] uppercase">Pelindung & Pembina</p>
          <p class="font-bold text-slate-800">Rais Syuriyah & Ketua Tanfidziyah PCNU Kab. Jombang</p>
        </div>
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
          <p class="text-[10px] font-bold text-[#006837] uppercase">Pengurus Harian</p>
          <p class="font-bold text-slate-800">Ketua, Sekretaris, Bendahara & Divisi Penghimpunan / Penyaluran</p>
        </div>
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
          <p class="text-[10px] font-bold text-[#006837] uppercase">Jaringan Pelaksana Lapangan</p>
          <p class="font-bold text-slate-800">21 UPZ MWC NU Kecamatan & JPZIS Ranting Desa se-Jombang</p>
        </div>
      </div>
    `
  },

  paymentMethods: [
    { id: "qris", name: "QRIS Instan (Semua E-Wallet & M-Banking)", code: "QRIS-LAZISNU-JBG", badge: "Otomatis" },
    { id: "bsi", name: "BSI (Bank Syariah Indonesia)", code: "7123456789 a.n. LAZISNU PCNU Jombang", badge: "Syariah" },
    { id: "bri", name: "BRI (Bank Rakyat Indonesia)", code: "002301001234567 a.n. LAZISNU Jombang", badge: "Populer" },
    { id: "mandiri", name: "Bank Mandiri", code: "1420012345678 a.n. LAZISNU PCNU Jombang", badge: "Instan" }
  ]
};
