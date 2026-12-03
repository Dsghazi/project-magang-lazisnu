/**
 * Data Master NU Care-LAZISNU Kabupaten Jombang
 * Dipisahkan agar mudah dihubungkan ke REST API / Backend di tahap berikutnya.
 */
window.LAZISNU_DATA = {
  zakatConfig: {
    goldPricePerGram: 1500000, // Estimasi harga emas 2026
    nisabYearly: 127500000,    // 85 gram emas
    nisabMonthly: 10625000,    // 1/12 nisab tahunan
    fitrahPerPerson: 45000,    // Standar 2.7 kg beras kualitas premium Jombang
    fidyahPerDay: 35000        // Standar 1 porsi makan layak + lauk
  },

  banners: [
    {
      id: "b1",
      tag: "Program Unggulan PCNU Jombang",
      title: "Berbagi Bahagia Idul Yatama 1448 H",
      subtitle: "Santunan bersama 10.000 anak yatim se-Kabupaten Jombang",
      ctaText: "Santuni Sekarang",
      campaignId: "idul-yatama-1448",
      bgGradient: "from-[#0A4D2E] via-[#006837] to-emerald-600"
    },
    {
      id: "b2",
      tag: "Zakat Mudah & Sah",
      title: "Tunaikan Zakat Fitrah & Maal Digital",
      subtitle: "Dilengkapi Bukti Setor Zakat (BSZ) resmi dan penyaluran transparan",
      ctaText: "Hitung Zakat",
      action: "kalkulator",
      bgGradient: "from-teal-900 via-teal-700 to-emerald-600"
    },
    {
      id: "b3",
      tag: "NU Peduli Kemanusiaan",
      title: "Tanggap Darurat Banjir Kesamben",
      subtitle: "Salurkan paket sembako dan logistik darurat untuk warga terdampak",
      ctaText: "Bantu Sekarang",
      campaignId: "banjir-kesamben",
      bgGradient: "from-slate-900 via-emerald-900 to-[#006837]"
    }
  ],

  categories: ["Semua", "Yatim & Dhuafa", "Zakat", "Bencana", "UMKM"],

  campaigns: [
    {
      id: "idul-yatama-1448",
      title: "Gerakan Berbagi Bahagia Idul Yatama 1448 H — 10.000 Yatim Jombang",
      category: "Yatim & Dhuafa",
      location: "21 Kecamatan, Kab. Jombang",
      collected: 64500000,
      target: 100000000,
      donorsCount: 842,
      daysLeft: 18,
      urgent: true,
      badge: "Program Resmi PCNU",
      image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
      story: "Gerakan Berbagi Bahagia Idul Yatama 1448 H merupakan agenda tahunan NU Care-LAZISNU PCNU Kabupaten Jombang bersama jaringan UPZ MWC NU dan JPZIS Ranting untuk membahagiakan 10.000 anak yatim dan piatu melalui santunan uang tunai, perlengkapan sekolah, dan paket gizi.",
      updates: [
        { date: "28 Nov 2026", title: "Pendataan 3.200 anak yatim di 12 MWC NU selesai diverifikasi" },
        { date: "15 Nov 2026", title: "Penyaluran tahap awal paket perlengkapan sekolah di Kecamatan Diwek & Peterongan" }
      ]
    },
    {
      id: "banjir-kesamben",
      title: "Tanggap Darurat & Dapur Umum Banjir Kesamben Jombang",
      category: "Bencana",
      location: "Kec. Kesamben, Jombang",
      collected: 38750000,
      target: 50000000,
      donorsCount: 519,
      daysLeft: 7,
      urgent: true,
      badge: "Mendesak",
      image: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
      story: "Luapan sungai di wilayah Kesamben merendam ratusan rumah warga dan area persawahan. Tim NU Peduli bersama Banser dan LPBI NU Jombang mendirikan posko logistik, dapur umum, serta menyalurkan obat-obatan dan selimut.",
      updates: [
        { date: "01 Des 2026", title: "Distribusi 450 nasi bungkus siap saji dan air bersih di Dusun Beluk" }
      ]
    },
    {
      id: "zakat-fitrah-jombang",
      title: "Tunaikan Zakat Fitrah & Zakat Maal Daring Kabupaten Jombang",
      category: "Zakat",
      location: "Kabupaten Jombang",
      collected: 72400000,
      target: 100000000,
      donorsCount: 615,
      daysLeft: 45,
      urgent: false,
      badge: "Terverifikasi",
      image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=800&q=80",
      story: "Tunaikan kewajiban Zakat Fitrah dan Zakat Maal Anda secara mudah dan sah. Dana zakat dikelola sesuai syariat 8 asnaf dan disalurkan langsung kepada fakir miskin serta mustahik di pelosok desa Kabupaten Jombang.",
      updates: [
        { date: "20 Nov 2026", title: "Penyaluran beras zakat kepada 400 keluarga lansia dhuafa" }
      ]
    },
    {
      id: "santunan-yatim-rutin",
      title: "Santunan Rutin & Beasiswa Pendidikan Anak Yatim Jombang",
      category: "Yatim & Dhuafa",
      location: "Jelakombo, Jombang",
      collected: 31200000,
      target: 50000000,
      donorsCount: 390,
      daysLeft: 30,
      urgent: false,
      badge: "Program Rutin",
      image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80",
      story: "Program infak dan sedekah rutin untuk menjamin keberlanjutan biaya pendidikan serta kebutuhan harian anak-anak yatim binaan NU Care-LAZISNU Kabupaten Jombang.",
      updates: [
        { date: "10 Nov 2026", title: "Pencairan beasiswa pendidikan bulanan untuk 150 pelajar yatim" }
      ]
    },
    {
      id: "modal-umkm-mustahik",
      title: "Pemberdayaan Rombong & Modal Usaha UMKM Keluarga Dhuafa",
      category: "UMKM",
      location: "Plandaan & Ngoro, Jombang",
      collected: 24800000,
      target: 45000000,
      donorsCount: 274,
      daysLeft: 25,
      urgent: false,
      badge: "Ekonomi Umat",
      image: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=800&q=80",
      story: "Mengubah mustahik menjadi muzakki melalui bantuan modal usaha bergulir tanpa bunga, gerobak jualan, dan pendampingan manajemen usaha mikro bagi keluarga prasejahtera di Jombang.",
      updates: [
        { date: "18 Nov 2026", title: "Penyerahan 10 unit gerobak usaha dan modal awal di Kecamatan Ngoro" }
      ]
    }
  ],

  prayers: [
    {
      id: "p1",
      name: "H. Ahmad Fauzi",
      time: "5 menit lalu",
      campaignTitle: "Idul Yatama 1448 H",
      message: "Semoga Allah SWT melapangkan rezeki keluarga kami, menyehatkan orang tua kami, dan membahagiakan adik-adik yatim di Jombang. Aamiin.",
      aamiinCount: 48
    },
    {
      id: "p2",
      name: "Hamba Allah",
      time: "18 menit lalu",
      campaignTitle: "Tanggap Darurat Banjir Kesamben",
      message: "Ya Allah angkatlah musibah banjir di Kesamben Jombang, lindungi warga dan relawan NU Peduli yang bertugas di lapangan.",
      aamiinCount: 73
    },
    {
      id: "p3",
      name: "Siti Nurjanah",
      time: "1 jam lalu",
      campaignTitle: "Zakat Maal Jombang",
      message: "Semoga zakat ini menjadi pembersih harta dan membawa keberkahan bagi seluruh mustahik di Kabupaten Jombang.",
      aamiinCount: 31
    }
  ],

  news: [
    {
      id: "n1",
      date: "29 November 2026",
      category: "Kelembagaan",
      title: "LAZISNU PCNU Jombang Buka Pendaftaran & Perpanjangan SK UPZ dan JPZIS Tahun 2027",
      summary: "Memperkuat tata kelola penghimpunan ZIS tingkat kecamatan (MWC) hingga ranting desa se-Kabupaten Jombang agar semakin tertib administrasi.",
      image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "n2",
      date: "22 November 2026",
      category: "Peningkatan Kapasitas",
      title: "Madrasah Amil di Pojok Klitih Plandaan Cetak Pengelola ZIS Profesional",
      summary: "Pelatihan manajemen penghimpunan digital dan pelaporan transparansi publik bagi pengurus JPZIS wilayah utara Brantas.",
      image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "n3",
      date: "14 November 2026",
      category: "Kemanusiaan",
      title: "NU Care-LAZISNU Jombang Salurkan Bantuan Logistik Banjir di Kesamben",
      summary: "Ratusan paket sembako, air mineral, dan perlengkapan bayi diserahkan langsung ke posko pengungsian warga terdampak.",
      image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80"
    }
  ],

  paymentMethods: [
    { id: "qris", name: "QRIS Instan (Semua E-Wallet & M-Banking)", code: "QRIS-LAZISNU-JBG", badge: "Otomatis" },
    { id: "bsi", name: "BSI Virtual Account (Bank Syariah Indonesia)", code: "88012026004591", badge: "Syariah" },
    { id: "bri", name: "BRI Virtual Account", code: "26215026008812", badge: "Populer" },
    { id: "mandiri", name: "Mandiri Virtual Account", code: "89022026001934", badge: "Instan" }
  ]
};
