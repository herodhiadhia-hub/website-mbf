// ==========================================================
// ★ DATA SEMUA LOMBA ★
// Tambah lomba  : salin satu blok { ... }, tempel di bawahnya, ganti isinya.
// Hapus lomba   : hapus satu blok { ... }.
// Urutan kartu  : sama dengan urutan di sini.
// Atur tanggal timeline per lomba di properti "jadwal" dalam tiap blok lomba.
// Field yang tidak diisi otomatis memakai nilai di LOMBA_DEFAULT.
// ==========================================================

var LOMBA_DEFAULT = {
  tanggal:   "Segera diumumkan",
  tempat:    "Segera diumumkan",
  peserta:   "Segera diumumkan",
  biaya:     "Segera diumumkan",
  labelPenilaian: "Aspek penilaian",   // judul untuk daftar "penilaian" di halaman penjelasan
  maskot: "assets/rusa b.png",
  namaMaskot: "Rusa",
  babak:     [],
  penilaian: [],
  syarat:    [],                       // tiap butir tampil sebagai satu poin daun di Panduan Peserta
  galeri:    [],                       // isi nama foto, mis. ["assets/images/barikna-1.jpg", ...]; kosong = section galeri disembunyikan
  daftar:    "registration.html",
  guidebook: "https://drive.google.com/drive/folders/1l7srgn9rucjq3LMl9k-xV5PKiWu5Phkj?usp=sharing",

  // Jadwal fallback untuk lomba baru. Setiap lomba di bawah memiliki jadwalnya sendiri.
  // Format tanggal mulai/selesai: "TAHUN-BULAN-TANGGAL".
  jadwal: [
    { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
    { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
    { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
    { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
    { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
  ]
};

var LOMBA = [
  {
    id: "barikna",                      // dipakai di link: competition-detail.html?id=barikna (huruf kecil, tanpa spasi)
    nama: "BARIKNA",
    kepanjangan: "Musabaqoh Qiroatil Kutub bi Nuril Ummah",
    logo: "assets/kn-asset-barikna.png",
    maskot: "assets/rusa b.png",
    namaMaskot: "Rusa",
    ringkas: "Musabaqah Qiraatul Kutub: membaca Kitab Matan Taqrib sesuai kaidah Nahwu dan Shorof.",
    deskripsi: [
      "BARIKNA merupakan salah satu cabang lomba dalam rangkaian MBI BIG FAIR ke-18 berupa Musabaqah Qiraatul Kutub. Kompetisi ini menguji kemampuan peserta dalam membaca Kitab Matan Taqrib sesuai kaidah Nahwu dan Shorof."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    babak: ["Penyisihan", "Final"],
    penilaian: ["Ketepatan membaca (Nahwu dan Shorof)", "Penjelasan", "Fikih pengembangan"]
  },
  {
    id: "erudite",
    nama: "ERUDITE",
    kepanjangan: "English Tournament Day in Mojokerto",
    logo: "assets/kn-asset-erudite.png",
    maskot: "assets/macan b.png",
    namaMaskot: "Macan",
    ringkas: "Kompetisi Bahasa Inggris yang seru dan menantang: listening, reading, grammar, speaking.",
    deskripsi: [
      "ERUDITE merupakan salah satu cabang lomba dalam rangkaian MBI BIG FAIR ke-18 yang menghadirkan kompetisi Bahasa Inggris."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    babak: ["Penyisihan: ujian tertulis", "Semifinal: fun games interaktif", "Final: English debate"],
    penilaian: ["Listening", "Reading", "Grammar", "Speaking"]
  },
  {
    id: "escimo",
    nama: "ESCIMO",
    kepanjangan: "English Speech Competition In Mojokerto",
    logo: "assets/kn-asset-escimo.png",
    maskot: "assets/rusa b.png",
    namaMaskot: "Rusa",
    ringkas: "Lomba pidato Bahasa Inggris.",
    deskripsi: [
      "ESCIMO merupakan salah satu cabang lomba dalam rangkaian MBI BIG FAIR ke-18 yang berupa pidato Bahasa Inggris."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    babak: ["Penyisihan", "Final"],
    penilaian: ["Pronunciation", "Grammar", "Content", "Performance", "Comprehension"]
  },
  {
    id: "fesban",
    nama: "FESBAN",
    kepanjangan: "Festival Al-Banjari",
    logo: "assets/kn-asset-fesban.png",
    maskot: "assets/macan b.png",
    namaMaskot: "Macan",
    ringkas: "Melantunkan sholawat dengan iringan musik banjari.",
    deskripsi: [
      "FESBAN merupakan salah satu cabang lomba dalam rangkaian MBI BIG FAIR ke-18 yang menguji kemampuan peserta dalam melantunkan sholawat dengan iringan musik banjari."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    babak: ["Satu babak"],
    penilaian: ["Vokal", "Musik banjari", "Adab dan syair", "Lagu jingle"]
  },
  {
    id: "irhamna",
    nama: "IRHAMNA",
    kepanjangan: "Imathotul Ma’rifah Al-Islamiyah bi Nuril Ummah",
    logo: "assets/kn-asset-irhamna.png",
    maskot: "assets/rusa b.png",
    namaMaskot: "Rusa",
    ringkas: "Olimpiade Pendidikan Agama Islam.",
    deskripsi: [
      "IRHAMNA merupakan olimpiade Pendidikan Agama Islam dalam rangkaian MBI BIG FAIR ke-18 yang menguji pengetahuan peserta mengenai Al-Qur’an, fikih, sejarah Islam, bahasa Arab, dan bidang keislaman lainnya."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    babak: ["Penyisihan", "Semifinal", "Final"]
  },
  {
    id: "muttaqina",
    nama: "MUTTAQINA",
    kepanjangan: "Musabaqoh Tilawatil Qur’an Bi Nuril Ummah",
    logo: "assets/kn-asset-muttaqina.png",
    maskot: "assets/macan b.png",
    namaMaskot: "Macan",
    ringkas: "Musabaqoh Tilawatil Qur’an: nada, fashohah, dan tajwid.",
    deskripsi: [
      "MUTTAQINA merupakan salah satu cabang lomba dalam rangkaian MBI BIG FAIR ke-18 berupa Musabaqoh Tilawatil Qur’an, yang menguji kemampuan peserta dalam melantunkan ayat suci Al-Qur’an."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    babak: ["Penyisihan", "Final"],
    penilaian: ["Nada", "Fashohah", "Tajwid"]
  },
  {
    id: "ocians",
    nama: "OCIANS",
    kepanjangan: "Olimpiad of Social and Science",
    logo: "assets/kn-asset-ocians.png",
    maskot: "assets/rusa b.png",
    namaMaskot: "Rusa",
    ringkas: "Olimpiade IPA, Matematika, dan IPS untuk SMP/MTs sederajat.",
    peserta: "Siswa-siswi SMP/MTs sederajat",
    deskripsi: [
      "OCIANS merupakan salah satu cabang lomba dalam rangka MBI BIG FAIR ke-18 yang menguji kemampuan siswa-siswi SMP/MTs sederajat dalam bidang IPA, Matematika, dan IPS."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    labelPenilaian: "Materi yang diujikan",
    penilaian: ["Fisika", "Biologi", "Kimia", "Geografi", "Ekonomi", "Sejarah"]   // ← materi yang diujikan
    
  },
  {
    id: "qobilna",
    nama: "QOBILNA",
    kepanjangan: "Musabaqoh Khattil Araby bi Nuril Ummah",
    logo: "assets/kn-asset-qobilna.png",
    maskot: "assets/macan b.png",
    namaMaskot: "Macan",
    ringkas: "Lomba seni kaligrafi Arab.",
    deskripsi: [
      "QOBILNA merupakan salah satu cabang lomba dalam rangkaian MBI BIG FAIR ke-18 yang menguji kreativitas dan keterampilan peserta dalam menghasilkan karya seni kaligrafi."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    penilaian: ["Khat dan kaidah", "Kreativitas", "Keindahan"]
  },
  {
    id: "storm",
    nama: "STORM",
    kepanjangan: "Story Telling Competition of Nurul Ummah",
    logo: "assets/kn-asset-storm.png",
    maskot: "assets/rusa b.png",
    namaMaskot: "Rusa",
    ringkas: "Bercerita dalam Bahasa Inggris.",
    deskripsi: [
      "STORM merupakan salah satu cabang lomba dalam MBI BIG FAIR ke-18 yang mengasah kemampuan peserta dalam bercerita menggunakan bahasa Inggris."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    babak: ["Penyisihan", "Final"],
    penilaian: ["Pronunciation", "Grammar", "Performance", "Costume"]
  },
  {
    id: "ballighna",
    nama: "BALLIGHNA",
    kepanjangan: "Musabaqah Muballigh Bin Nuril Ummah",
    logo: "assets/kn-asset-ballighna.png",
    maskot: "assets/macan b.png",
    namaMaskot: "Macan",
    ringkas: "Lomba pidato Bahasa Indonesia.",
    deskripsi: [
      "BALLIGHNA merupakan salah satu cabang lomba dalam rangkaian MBI BIG FAIR ke-18 yang menguji kemampuan peserta dalam menyampaikan dakwah Islam secara komunikatif, inspiratif, dan persuasif dengan berlandaskan nilai-nilai Al-Qur'an dan Hadis."
    ],
    jadwal: [
      { nama: "Pendaftaran Batch 1", mulai: "2026-12-01", selesai: "2027-01-31", teks: "1 Desember 2026 – 31 Januari 2027" },
      { nama: "Pendaftaran Batch 2", mulai: "2027-02-01", selesai: "2027-02-28", teks: "1–28 Februari 2027" },
      { nama: "Pendaftaran Batch 3", mulai: "2027-03-01", selesai: "2027-03-29", teks: "1–29 Maret 2027" },
      { nama: "Technical Meeting", mulai: "2027-03-30", selesai: "2027-03-30", teks: "30 Maret 2027" },
      { nama: "Pelaksanaan", mulai: "2027-04-10", selesai: "2027-04-10", teks: "10 April 2027" }
    ],
    penilaian: ["Penguasaan materi", "Ekspresi", "Gestur", "Ketepatan waktu"]
  }
];