import type { PublicBootstrapData } from "@/types";

/**
 * Data Master Fallback NU Care-LAZISNU Kabupaten Jombang
 * Direkonstruksi dari prototipe tim (project-magang-lazisnu-master/js/data.js).
 * Otomatis digantikan oleh data live dari Laravel REST API (/api/v1/public/bootstrap) saat backend aktif.
 */
export const LAZISNU_FALLBACK_DATA: PublicBootstrapData = {
  settings: {
    site_name: "NU Care-LAZISNU Jombang",
    site_subtitle: "Kabupaten Jombang",
    site_tagline:
      "Platform Zakat, Infak, Sedekah & Donasi Digital Resmi PCNU Kabupaten Jombang",
    legal_badge: "Terverifikasi Baznas & Kemenag",
    office_address:
      "Gedung PC. NU CARE (eks Kantor PCNU Jombang), Jl. Gatot Subroto, Jelakombo, Kec. Jombang, Kab. Jombang, Jawa Timur 61481",
    whatsapp_number: "628986045000",
    whatsapp_display: "+62 898-6045-000",
    contact_email: "layanan@lazisnujombang.org",
    service_hours: "Senin – Sabtu, 08.00 – 16.00 WIB",
    website_domain: "https://lazisnujombang.org",
  },
  zakat_config: {
    gold_price_per_gram: 1500000,
    nisab_yearly: 127500000,
    nisab_monthly: 10625000,
    fitrah_per_person: 45000,
    fidyah_per_day: 35000,
  },
  banners: [
    {
      id: "b1",
      tag: "Program Unggulan PCNU Jombang",
      title: "Berbagi Bahagia Idul Yatama 1448 H",
      subtitle: "Santunan bersama 10.000 anak yatim se-Kabupaten Jombang",
      cta_text: "Santuni Sekarang",
      action_type: "campaign",
      campaign_slug: "idul-yatama-1448",
      bg_gradient: "from-nu-green-dark via-nu-green to-emerald-600",
    },
    {
      id: "b2",
      tag: "Zakat Mudah & Sah",
      title: "Tunaikan Zakat Fitrah & Maal Digital",
      subtitle: "Dilengkapi Bukti Setor Zakat (BSZ) resmi dan penyaluran transparan",
      cta_text: "Hitung Zakat",
      action_type: "kalkulator",
      campaign_slug: null,
      bg_gradient: "from-teal-900 via-teal-700 to-emerald-600",
    },
    {
      id: "b3",
      tag: "NU Peduli Kemanusiaan",
      title: "Tanggap Darurat Banjir Kesamben",
      subtitle: "Salurkan paket sembako dan logistik darurat untuk warga terdampak",
      cta_text: "Bantu Sekarang",
      action_type: "campaign",
      campaign_slug: "banjir-kesamben",
      bg_gradient: "from-slate-900 via-emerald-900 to-nu-green",
    },
  ],
  statistics: [
    { id: 1, label: "Jiwa Terbantu", value: "25.101" },
    { id: 2, label: "Wilayah / Desa", value: "321" },
    { id: 3, label: "Donatur & Amil", value: "1.001+" },
  ],
  zis_services: [
    {
      id: 1,
      name: "Zakat Fitrah",
      slug: "zakat-fitrah",
      type: "zakat_fitrah",
      short_description: "Kewajiban zakat jiwa Ramadhan setara 2,7 kg beras premium",
      icon: "wheat",
      color_scheme: "emerald",
      default_amount: 45000,
      nisab_info: "Rp 45.000 / jiwa (ketetapan PCNU Kab. Jombang)",
    },
    {
      id: 2,
      name: "Zakat Maal",
      slug: "zakat-maal",
      type: "zakat_maal",
      short_description: "Zakat penghasilan, tabungan, emas, dan harta niaga (2,5%)",
      icon: "wallet",
      color_scheme: "teal",
      default_amount: 300000,
      nisab_info: "85 gram emas/tahun (setara Rp 10.625.000/bulan)",
    },
    {
      id: 3,
      name: "Sedekah",
      slug: "sedekah",
      type: "sedekah",
      short_description: "Sedekah harian, santunan yatim, dan program kemaslahatan umat",
      icon: "heart-handshake",
      color_scheme: "amber",
      default_amount: 50000,
      nisab_info: "Tanpa batas nisab, mulai Rp 10.000",
    },
    {
      id: 4,
      name: "Fidyah",
      slug: "fidyah",
      type: "fidyah",
      short_description: "Tebusan puasa bagi lansia, ibu hamil/menyusui, atau sakit menahun",
      icon: "utensils",
      color_scheme: "sky",
      default_amount: 35000,
      nisab_info: "Rp 35.000 / hari puasa yang ditinggalkan",
    },
  ],
  categories: ["Semua", "Yatim & Dhuafa", "Zakat", "Bencana", "UMKM"],
  campaigns: [
    {
      id: "idul-yatama-1448",
      slug: "idul-yatama-1448",
      title: "Gerakan Berbagi Bahagia Idul Yatama 1448 H — 10.000 Yatim Jombang",
      category: "Yatim & Dhuafa",
      location: "21 Kecamatan, Kab. Jombang",
      collected: 64500000,
      target: 100000000,
      donors_count: 842,
      days_left: 18,
      urgent: true,
      badge: "Program Resmi PCNU",
      image:
        "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
      story:
        "Gerakan Berbagi Bahagia Idul Yatama 1448 H merupakan agenda tahunan NU Care-LAZISNU PCNU Kabupaten Jombang bersama jaringan UPZ MWC NU dan JPZIS Ranting untuk membahagiakan 10.000 anak yatim dan piatu melalui santunan uang tunai, perlengkapan sekolah, dan paket gizi.",
      updates: [
        {
          date: "28 Nov 2026",
          title: "Pendataan 3.200 anak yatim di 12 MWC NU selesai diverifikasi",
        },
        {
          date: "15 Nov 2026",
          title:
            "Penyaluran tahap awal paket perlengkapan sekolah di Kecamatan Diwek & Peterongan",
        },
      ],
    },
    {
      id: "banjir-kesamben",
      slug: "banjir-kesamben",
      title: "Tanggap Darurat & Dapur Umum Banjir Kesamben Jombang",
      category: "Bencana",
      location: "Kec. Kesamben, Jombang",
      collected: 38750000,
      target: 50000000,
      donors_count: 519,
      days_left: 7,
      urgent: true,
      badge: "Mendesak",
      image:
        "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
      story:
        "Luapan sungai di wilayah Kesamben merendam ratusan rumah warga dan area persawahan. Tim NU Peduli bersama Banser dan LPBI NU Jombang mendirikan posko logistik, dapur umum, serta menyalurkan obat-obatan dan selimut.",
      updates: [
        {
          date: "01 Des 2026",
          title: "Distribusi 450 nasi bungkus siap saji dan air bersih di Dusun Beluk",
        },
      ],
    },
    {
      id: "zakat-fitrah-jombang",
      slug: "zakat-fitrah-jombang",
      title: "Tunaikan Zakat Fitrah & Zakat Maal Daring Kabupaten Jombang",
      category: "Zakat",
      location: "Kabupaten Jombang",
      collected: 72400000,
      target: 100000000,
      donors_count: 615,
      days_left: 45,
      urgent: false,
      badge: "Terverifikasi",
      image:
        "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=800&q=80",
      story:
        "Tunaikan kewajiban Zakat Fitrah dan Zakat Maal Anda secara mudah dan sah. Dana zakat dikelola sesuai syariat 8 asnaf dan disalurkan langsung kepada fakir miskin serta mustahik di pelosok desa Kabupaten Jombang.",
      updates: [
        {
          date: "20 Nov 2026",
          title: "Penyaluran beras zakat kepada 400 keluarga lansia dhuafa",
        },
      ],
    },
    {
      id: "santunan-yatim-rutin",
      slug: "santunan-yatim-rutin",
      title: "Santunan Rutin & Beasiswa Pendidikan Anak Yatim Jombang",
      category: "Yatim & Dhuafa",
      location: "Jelakombo, Jombang",
      collected: 31200000,
      target: 50000000,
      donors_count: 390,
      days_left: 30,
      urgent: false,
      badge: "Program Rutin",
      image:
        "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80",
      story:
        "Program infak dan sedekah rutin untuk menjamin keberlanjutan biaya pendidikan serta kebutuhan harian anak-anak yatim binaan NU Care-LAZISNU Kabupaten Jombang.",
      updates: [
        {
          date: "10 Nov 2026",
          title: "Pencairan beasiswa pendidikan bulanan untuk 150 pelajar yatim",
        },
      ],
    },
    {
      id: "modal-umkm-mustahik",
      slug: "modal-umkm-mustahik",
      title: "Pemberdayaan Rombong & Modal Usaha UMKM Keluarga Dhuafa",
      category: "UMKM",
      location: "Plandaan & Ngoro, Jombang",
      collected: 24800000,
      target: 45000000,
      donors_count: 274,
      days_left: 25,
      urgent: false,
      badge: "Ekonomi Umat",
      image:
        "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=800&q=80",
      story:
        "Mengubah mustahik menjadi muzakki melalui bantuan modal usaha bergulir tanpa bunga, gerobak jualan, dan pendampingan manajemen usaha mikro bagi keluarga prasejahtera di Jombang.",
      updates: [
        {
          date: "18 Nov 2026",
          title: "Penyerahan 10 unit gerobak usaha dan modal awal di Kecamatan Ngoro",
        },
      ],
    },
  ],
  prayers: [
    {
      id: "p1",
      name: "H. Ahmad Fauzi",
      time: "5 menit lalu",
      campaign_title: "Idul Yatama 1448 H",
      message:
        "Semoga Allah SWT melapangkan rezeki keluarga kami, menyehatkan orang tua kami, dan membahagiakan adik-adik yatim di Jombang. Aamiin.",
      aamiin_count: 48,
    },
    {
      id: "p2",
      name: "Hamba Allah",
      time: "18 menit lalu",
      campaign_title: "Tanggap Darurat Banjir Kesamben",
      message:
        "Ya Allah angkatlah musibah banjir di Kesamben Jombang, lindungi warga dan relawan NU Peduli yang bertugas di lapangan.",
      aamiin_count: 73,
    },
    {
      id: "p3",
      name: "Siti Nurjanah",
      time: "1 jam lalu",
      campaign_title: "Zakat Maal Jombang",
      message:
        "Semoga zakat ini menjadi pembersih harta dan membawa keberkahan bagi seluruh mustahik di Kabupaten Jombang.",
      aamiin_count: 31,
    },
  ],
  news: [
    {
      id: "n1",
      slug: "pendaftaran-perpanjangan-sk-upz-jpzis-2027",
      date: "29 November 2026",
      category: "Kelembagaan",
      title:
        "LAZISNU PCNU Jombang Buka Pendaftaran & Perpanjangan SK UPZ dan JPZIS Tahun 2027",
      summary:
        "Memperkuat tata kelola penghimpunan ZIS tingkat kecamatan (MWC) hingga ranting desa se-Kabupaten Jombang agar semakin tertib administrasi.",
      image:
        "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "n2",
      slug: "madrasah-amil-pojok-klitih-plandaan",
      date: "22 November 2026",
      category: "Peningkatan Kapasitas",
      title:
        "Madrasah Amil di Pojok Klitih Plandaan Cetak Pengelola ZIS Profesional",
      summary:
        "Pelatihan manajemen penghimpunan digital dan pelaporan transparansi publik bagi pengurus JPZIS wilayah utara Brantas.",
      image:
        "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "n3",
      slug: "penyaluran-bantuan-logistik-banjir-kesamben",
      date: "14 November 2026",
      category: "Kemanusiaan",
      title: "NU Care-LAZISNU Jombang Salurkan Bantuan Logistik Banjir di Kesamben",
      summary:
        "Ratusan paket sembako, air mineral, dan perlengkapan bayi diserahkan langsung ke posko pengungsian warga terdampak.",
      image:
        "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80",
    },
  ],
  payment_methods: [
    {
      id: "qris",
      name: "QRIS (Semua E-Wallet & M-Banking)",
      code: "QRIS-LAZISNU-JBG",
      badge: "QRIS",
      qr_image: "/images/qris-lazisnu-jombang.svg",
    },
    {
      id: "bsi",
      name: "Bank BSI (Bank Syariah Indonesia)",
      code: "7019992211",
      badge: "Syariah",
    },
    {
      id: "bri",
      name: "Bank BRI",
      code: "002301001234301",
      badge: "Transfer",
    },
    {
      id: "mandiri",
      name: "Bank Mandiri",
      code: "1420012345678",
      badge: "Transfer",
    },
    {
      id: "bca",
      name: "Bank BCA",
      code: "1130123456",
      badge: "Transfer",
    },
  ],
  galleries: [
    {
      id: 1,
      title: "Santunan Anak Yatim PCNU Jombang",
      type: "photo",
      media_url:
        "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
      caption:
        "Penyaluran santunan dan perlengkapan sekolah untuk adik-adik yatim binaan LAZISNU Jombang.",
      category: "Yatim & Dhuafa",
      is_active: true,
    },
    {
      id: 2,
      title: "Aksi Dapur Umum NU Peduli Kesamben",
      type: "photo",
      media_url:
        "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80",
      caption:
        "Relawan NU Peduli menyiapkan ratusan paket makanan siap saji untuk warga terdampak banjir.",
      category: "Kemanusiaan",
      is_active: true,
    },
    {
      id: 3,
      title: "Profil NU Care-LAZISNU",
      type: "video",
      media_url: "https://www.youtube.com/watch?v=vNPWJ7D2JVY",
      caption:
        "Profil resmi NU Care-LAZISNU dalam berkhidmat mengelola zakat, infak, dan sedekah untuk kemaslahatan umat.",
      category: "Profil Lembaga",
      is_active: true,
    },
    {
      id: 4,
      title: "NU Care-LAZISNU Jombang, Solusi Wujudkan Kesejahteraan Sosial",
      type: "video",
      media_url: "https://www.youtube.com/watch?v=P0Nh06weWhE",
      caption:
        "Dokumentasi kiprah dan program NU Care-LAZISNU Kabupaten Jombang dalam mewujudkan kesejahteraan sosial.",
      category: "Kelembagaan",
      is_active: true,
    },
  ],
  organization_members: [
    // 1. Pelindung
    { id: 1, name: "Rais Syuriyah PCNU Kabupaten Jombang", position: "Pelindung", division: "Pelindung" },
    { id: 2, name: "Ketua Tanfidziyah PCNU Kabupaten Jombang", position: "Pelindung", division: "Pelindung" },
    // 2. Penasehat
    { id: 3, name: "KH. M. Zaimuddin Widjaya As'ad, S.U.", position: "Penasehat", division: "Penasehat" },
    { id: 4, name: "Dr. H. Muhajir Ma'shum, S.Pd., M.Ag.", position: "Penasehat", division: "Penasehat" },
    { id: 5, name: "KH Ahmad Ghozali Fadli, M.Pdi.", position: "Penasehat", division: "Penasehat" },
    { id: 6, name: "Ahmad Badawi, S.Pd.I.", position: "Penasehat", division: "Penasehat" },
    { id: 7, name: "H. Agung Wicaksono, ST.", position: "Penasehat", division: "Penasehat" },
    // 3. Pembina
    { id: 8, name: "H. Masrukhin, M.Pd.I.", position: "Pembina", division: "Pembina" },
    { id: 9, name: "Muhammad Miftahus Saidin, M.Pd.", position: "Pembina", division: "Pembina" },
    { id: 10, name: "M. Zakki Abd Shomad, S.TH.", position: "Pembina", division: "Pembina" },
    { id: 11, name: "Ahmad Suhaib, S.E.", position: "Pembina", division: "Pembina" },
    // 4. Pengurus Harian Inti
    { id: 12, name: "Hj. Eka Susanti", position: "Ketua", division: "Pengurus Harian Inti" },
    { id: 13, name: "Muhammad Fatih Surur", position: "Wakil Ketua", division: "Pengurus Harian Inti" },
    { id: 14, name: "Hj. Tatiek Faricha", position: "Wakil Ketua", division: "Pengurus Harian Inti" },
    { id: 15, name: "Nasrulloh Fakhrudin AA, M.Pd.", position: "Sekretaris", division: "Pengurus Harian Inti" },
    { id: 16, name: "Ninik Khoirunnisa", position: "Wakil Sekretaris", division: "Pengurus Harian Inti" },
    { id: 17, name: "Muhammad Nabil Ali, M.H.", position: "Wakil Sekretaris", division: "Pengurus Harian Inti" },
    { id: 18, name: "Rahma Vera Windyaningrum, M.Pd.", position: "Bendahara", division: "Pengurus Harian Inti" },
    { id: 19, name: "Arif Rohmatus Salam, SE., MM., C.LM.", position: "Wakil Bendahara", division: "Pengurus Harian Inti" },
    { id: 20, name: "Risha Damayanti", position: "Wakil Bendahara", division: "Pengurus Harian Inti" },
    // 5. Bidang Kesekretariatan & Database
    { id: 21, name: "Luluk Mu'rifah, S.Pd., S.Sos.", position: "Koordinator", division: "Bidang Kesekretariatan & Database" },
    { id: 22, name: "Rohmatul Ainiyah, S.Keb.", position: "Anggota", division: "Bidang Kesekretariatan & Database" },
    { id: 23, name: "Nur Kholifah", position: "Anggota", division: "Bidang Kesekretariatan & Database" },
    // 6. Bidang Fundraising & Kerjasama
    { id: 24, name: "Edy Musyadad", position: "Koordinator", division: "Bidang Fundraising & Kerjasama" },
    { id: 25, name: "Mazidatul Faizah, M.Si.", position: "Anggota", division: "Bidang Fundraising & Kerjasama" },
    { id: 26, name: "Ema Rahmawati, S.Fil., M.A.", position: "Anggota", division: "Bidang Fundraising & Kerjasama" },
    { id: 27, name: "Riyadi Saputra", position: "Anggota", division: "Bidang Fundraising & Kerjasama" },
    { id: 28, name: "M. Sholeh", position: "Anggota", division: "Bidang Fundraising & Kerjasama" },
    { id: 29, name: "Nur Zakiyah, M.Pd.I.", position: "Anggota", division: "Bidang Fundraising & Kerjasama" },
    { id: 30, name: "Ahmad Farhan", position: "Anggota", division: "Bidang Fundraising & Kerjasama" },
    { id: 31, name: "Moh Ali", position: "Anggota", division: "Bidang Fundraising & Kerjasama" },
    // 7. Bidang Pendistribusian dan Pendayagunaan
    { id: 32, name: "Muhammad Dzulkhoiri, S.Pd., M.Pd.I.", position: "Koordinator", division: "Bidang Pendistribusian dan Pendayagunaan" },
    { id: 33, name: "Muhammad Nur Hidayat", position: "Anggota", division: "Bidang Pendistribusian dan Pendayagunaan" },
    { id: 34, name: "Sa'dulloh", position: "Anggota", division: "Bidang Pendistribusian dan Pendayagunaan" },
    { id: 35, name: "Sakroni", position: "Anggota", division: "Bidang Pendistribusian dan Pendayagunaan" },
    // 8. Bidang Humas dan Komunikasi Publik
    { id: 36, name: "Sadad Al Aziz, S.Hum.", position: "Koordinator", division: "Bidang Humas dan Komunikasi Publik" },
    { id: 37, name: "Masruroh", position: "Anggota", division: "Bidang Humas dan Komunikasi Publik" },
    { id: 38, name: "Nur Rohman Jaddab", position: "Anggota", division: "Bidang Humas dan Komunikasi Publik" },
    { id: 39, name: "Aznawi, S.Ag.", position: "Anggota", division: "Bidang Humas dan Komunikasi Publik" },
  ],
  faqs: [
    {
      id: 1,
      category: "Layanan Zakat, Infak, Sedekah & Fidyah (ZIS)",
      question: "Layanan apa saja yang tersedia di NU Care-LAZISNU Jombang?",
      answer:
        "Anda dapat menunaikan Zakat Fitrah, Zakat Maal (penghasilan, emas, perdagangan, dll.), Infak/Sedekah, serta Fidyah, termasuk berpartisipasi dalam berbagai program kampanye sosial dan kemanusiaan.",
      cta_label: null,
      cta_url: null,
      sort_order: 1,
      is_active: true,
    },
    {
      id: 2,
      category: "Layanan Zakat, Infak, Sedekah & Fidyah (ZIS)",
      question: "Bagaimana cara menghitung besaran zakat yang harus saya keluarkan?",
      answer:
        "Anda dapat menggunakan fitur Kalkulator yang tersedia di menu navigasi bawah untuk menghitung kewajiban Zakat Maal atau Zakat Penghasilan secara otomatis sesuai nisab dan haul.",
      cta_label: "Gunakan Kalkulator Zakat",
      cta_url: "/kalkulator",
      sort_order: 2,
      is_active: true,
    },
    {
      id: 3,
      category: "Layanan Zakat, Infak, Sedekah & Fidyah (ZIS)",
      question: "Apakah ada nominal minimal untuk berdonasi atau bersedekah?",
      answer:
        "Tidak ada batasan minimal yang memberatkan untuk sedekah/donasi umum (mengikuti batas minimal metode pembayaran yang dipilih). Khusus untuk Zakat Fitrah dan Fidyah, nominal mengikuti ketetapan standar yang berlaku di Kabupaten Jombang.",
      cta_label: null,
      cta_url: null,
      sort_order: 3,
      is_active: true,
    },
    {
      id: 4,
      category: "Proses Donasi & Akun Donatur",
      question: "Apakah saya harus mendaftar akun untuk berdonasi?",
      answer:
        "Anda tetap dapat berdonasi, namun sangat disarankan untuk membuat akun melalui menu Daftar Donatur atau masuk melalui Login Donatur agar seluruh riwayat transaksi dan dokumen zakat Anda tersimpan rapi.",
      cta_label: "Daftar Akun Donatur",
      cta_url: "/daftar",
      sort_order: 4,
      is_active: true,
    },
    {
      id: 5,
      category: "Proses Donasi & Akun Donatur",
      question: "Bagaimana cara melihat riwayat donasi yang sudah saya lakukan?",
      answer:
        "Masuk ke akun Anda, lalu buka menu Donasi Saya pada bilah navigasi bawah untuk memantau status pembayaran dan riwayat transaksi Anda.",
      cta_label: null,
      cta_url: null,
      sort_order: 5,
      is_active: true,
    },
    {
      id: 6,
      category: "Proses Donasi & Akun Donatur",
      question: "Bagaimana jika donasi sudah ditransfer tetapi status belum terverifikasi?",
      answer:
        "Silakan hubungi layanan admin resmi kami melalui WhatsApp di +62 898-6045-000 dengan menyertakan bukti transfer agar tim kami dapat segera membantu pengecekan.",
      cta_label: "Hubungi WhatsApp Admin",
      cta_url: "https://wa.me/628986045000",
      sort_order: 6,
      is_active: true,
    },
    {
      id: 7,
      category: "Bukti Setor Zakat (BSZ) & Legalitas",
      question: "Apakah NU Care-LAZISNU Jombang merupakan lembaga resmi?",
      answer:
        "Ya. NU Care-LAZISNU Kabupaten Jombang adalah lembaga amil zakat resmi yang telah terverifikasi oleh BAZNAS dan Kementerian Agama (Kemenag) RI.",
      cta_label: null,
      cta_url: null,
      sort_order: 7,
      is_active: true,
    },
    {
      id: 8,
      category: "Bukti Setor Zakat (BSZ) & Legalitas",
      question: "Apa itu Bukti Setor Zakat (BSZ) dan apa manfaatnya?",
      answer:
        "BSZ adalah dokumen resmi yang diterbitkan bagi muzakki (pembayar zakat) sebagai bukti sah pembayaran zakat. Sesuai regulasi perpajakan di Indonesia, BSZ dari lembaga resmi dapat digunakan sebagai pengurang Penghasilan Kena Pajak (PKP) pada pelaporan SPT Tahunan.",
      cta_label: null,
      cta_url: null,
      sort_order: 8,
      is_active: true,
    },
    {
      id: 9,
      category: "Bukti Setor Zakat (BSZ) & Legalitas",
      question: "Bagaimana cara mendapatkan Bukti Setor Zakat (BSZ)?",
      answer:
        "Setelah pembayaran zakat Anda terverifikasi, BSZ dapat diunduh langsung melalui halaman Donasi Saya atau diminta melalui admin WhatsApp resmi kami.",
      cta_label: null,
      cta_url: null,
      sort_order: 9,
      is_active: true,
    },
    {
      id: 10,
      category: "Transparansi & Kantor Layanan",
      question: "Bagaimana saya mengetahui penyaluran dana yang telah saya titipkan?",
      answer:
        "Laporan penyaluran, dokumentasi kegiatan, dan perkembangan program dapat dipantau secara terbuka melalui menu Kabar dan Galeri di website ini.",
      cta_label: "Lihat Kabar & Galeri",
      cta_url: "/kabar",
      sort_order: 10,
      is_active: true,
    },
    {
      id: 11,
      category: "Transparansi & Kantor Layanan",
      question: "Apakah saya bisa menyalurkan zakat atau berkonsultasi secara langsung ke kantor?",
      answer:
        "Tentu. Anda dapat mengunjungi kantor kami di Gedung PC. NU CARE (eks Kantor PCNU Jombang), Jl. Gatot Subroto, Jelakombo, Kec. Jombang, Kab. Jombang, Jawa Timur 61481, atau menghubungi WhatsApp +62 898-6045-000.",
      cta_label: "Buka Lokasi di Google Maps",
      cta_url:
        "https://www.google.com/maps/search/?api=1&query=Gedung%20PC.%20NU%20CARE%20(eks%20Kantor%20PCNU%20Jombang)%2C%20Jl.%20Gatot%20Subroto%2C%20Jelakombo%2C%20Kec.%20Jombang%2C%20Kab.%20Jombang%2C%20Jawa%20Timur%2061481",
      sort_order: 11,
      is_active: true,
    },
  ],
  contact_responses: [
    {
      id: 1,
      name: "H. Abdul Ghofur",
      subject: "Permintaan Jemput Zakat Maal",
      message:
        "Assalamualaikum, mohon informasi jadwal layanan jemput zakat untuk wilayah Kecamatan Diwek.",
      admin_reply:
        "Waalaikumsalam Bapak H. Abdul Ghofur. Layanan jemput zakat wilayah Kecamatan Diwek tersedia setiap hari Senin–Sabtu pukul 08.00–16.00 WIB. Tim amil kami siap menjemput setelah konfirmasi alamat via WhatsApp resmi di +62 898-6045-000.",
      created_at: "2026-12-06T08:30:00.000000Z",
      replied_at: "2026-12-06T09:15:00.000000Z",
    },
  ],
};
