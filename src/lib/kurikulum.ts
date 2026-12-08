// Data acuan Kurikulum Merdeka & Pembelajaran Mendalam yang dipakai formulir dan templat.

export const FASE = [
  { value: "Fase A", label: "Fase A — SD kelas 1–2", kelas: ["1", "2"] },
  { value: "Fase B", label: "Fase B — SD kelas 3–4", kelas: ["3", "4"] },
  { value: "Fase C", label: "Fase C — SD kelas 5–6", kelas: ["5", "6"] },
  { value: "Fase D", label: "Fase D — SMP kelas VII–IX", kelas: ["VII", "VIII", "IX"] },
  { value: "Fase E", label: "Fase E — SMA/SMK kelas X", kelas: ["X"] },
  { value: "Fase F", label: "Fase F — SMA/SMK kelas XI–XII", kelas: ["XI", "XII"] },
];

export const SEMUA_KELAS = FASE.flatMap((f) => f.kelas);

export function faseUntukKelas(kelas: string): string {
  return FASE.find((f) => f.kelas.includes(kelas))?.value ?? "";
}

export const MAPEL = [
  "Pendidikan Agama Islam dan Budi Pekerti",
  "Pendidikan Agama Kristen dan Budi Pekerti",
  "Pendidikan Agama Katolik dan Budi Pekerti",
  "Pendidikan Agama Hindu dan Budi Pekerti",
  "Pendidikan Agama Buddha dan Budi Pekerti",
  "Pendidikan Pancasila",
  "Bahasa Indonesia",
  "Bahasa Inggris",
  "Matematika",
  "Matematika Tingkat Lanjut",
  "Ilmu Pengetahuan Alam (IPA)",
  "Ilmu Pengetahuan Sosial (IPS)",
  "Fisika",
  "Kimia",
  "Biologi",
  "Sejarah",
  "Geografi",
  "Ekonomi",
  "Sosiologi",
  "Antropologi",
  "Informatika",
  "Koding dan Kecerdasan Artifisial",
  "Seni Budaya",
  "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)",
  "Prakarya dan Kewirausahaan",
  "Bahasa Daerah",
  "Bimbingan dan Konseling",
];

export const DIMENSI_PROFIL_LULUSAN = [
  "Keimanan dan Ketakwaan terhadap Tuhan YME",
  "Kewargaan",
  "Penalaran Kritis",
  "Kreativitas",
  "Kolaborasi",
  "Kemandirian",
  "Kesehatan",
  "Komunikasi",
];

export interface ModelPembelajaran {
  nama: string;
  sintaks: string[];
}

export const MODEL_PEMBELAJARAN: ModelPembelajaran[] = [
  {
    nama: "Problem Based Learning (PBL)",
    sintaks: [
      "Orientasi peserta didik pada masalah",
      "Mengorganisasikan peserta didik untuk belajar",
      "Membimbing penyelidikan individu maupun kelompok",
      "Mengembangkan dan menyajikan hasil karya",
      "Menganalisis dan mengevaluasi proses pemecahan masalah",
    ],
  },
  {
    nama: "Project Based Learning (PjBL)",
    sintaks: [
      "Penentuan pertanyaan mendasar",
      "Mendesain perencanaan proyek",
      "Menyusun jadwal",
      "Memonitor peserta didik dan kemajuan proyek",
      "Menguji hasil",
      "Mengevaluasi pengalaman",
    ],
  },
  {
    nama: "Discovery Learning",
    sintaks: [
      "Stimulasi (pemberian rangsangan)",
      "Identifikasi masalah",
      "Pengumpulan data",
      "Pengolahan data",
      "Pembuktian (verifikasi)",
      "Menarik kesimpulan (generalisasi)",
    ],
  },
  {
    nama: "Inquiry Learning",
    sintaks: [
      "Orientasi",
      "Merumuskan masalah",
      "Merumuskan hipotesis",
      "Mengumpulkan data",
      "Menguji hipotesis",
      "Merumuskan kesimpulan",
    ],
  },
  {
    nama: "Cooperative Learning (Jigsaw)",
    sintaks: [
      "Pembentukan kelompok asal",
      "Pembagian subtopik kepada anggota",
      "Diskusi kelompok ahli",
      "Kembali ke kelompok asal dan saling mengajarkan",
      "Presentasi dan kuis individu",
      "Penghargaan kelompok",
    ],
  },
  {
    nama: "Contextual Teaching and Learning (CTL)",
    sintaks: [
      "Konstruktivisme: mengaitkan dengan pengalaman peserta didik",
      "Inkuiri: menemukan sendiri",
      "Bertanya",
      "Masyarakat belajar (diskusi)",
      "Pemodelan",
      "Refleksi",
      "Penilaian autentik",
    ],
  },
  {
    nama: "Pembelajaran Berdiferensiasi",
    sintaks: [
      "Asesmen diagnostik untuk memetakan kesiapan, minat, dan profil belajar",
      "Diferensiasi konten",
      "Diferensiasi proses",
      "Diferensiasi produk",
      "Refleksi dan umpan balik",
    ],
  },
];

export const JENIS_LKPD = [
  "Eksperimen / Praktikum",
  "Diskusi Kelompok",
  "Studi Kasus",
  "Pengamatan / Observasi",
  "Proyek Mini",
  "Latihan Soal Terbimbing",
];

export const BENTUK_TUGAS = [
  "Proyek",
  "Makalah / Laporan",
  "Presentasi",
  "Poster / Infografis",
  "Video Pendek",
  "Portofolio",
  "Esai",
  "Latihan Soal (Pekerjaan Rumah)",
];

export const JENIS_ASESMEN = [
  "Asesmen Formatif / Ulangan Harian",
  "Asesmen Sumatif Lingkup Materi",
  "Asesmen Sumatif Akhir Semester",
  "Asesmen Sumatif Akhir Tahun",
  "Asesmen Diagnostik",
];

export const LEVEL_KOGNITIF = [
  "Seimbang (LOTS–MOTS–HOTS)",
  "Dominan HOTS (C4–C6)",
  "Dominan LOTS (C1–C3)",
];
