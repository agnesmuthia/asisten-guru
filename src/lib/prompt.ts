// Prompt untuk mode AI. Claude hanya menulis BADAN dokumen dalam Markdown;
// judul, tabel identitas, dan tanda tangan dirakit oleh aplikasi.
import { definisi, teks } from "./jenis";
import { faseUntukKelas } from "./kurikulum";
import type { JenisDokumen, NilaiForm } from "./types";

export const SISTEM = `Anda adalah guru senior dan pengembang kurikulum di Indonesia yang menguasai Kurikulum Merdeka dan Pembelajaran Mendalam (prinsip berkesadaran, bermakna, menggembirakan; pengalaman belajar memahami, mengaplikasi, merefleksi; delapan dimensi profil lulusan).

Anda menulis perangkat ajar yang siap dipakai guru di kelas: isinya akurat secara keilmuan, sesuai fase dan usia peserta didik, kontekstual dengan kehidupan di Indonesia, dan ditulis dalam bahasa Indonesia baku sesuai EYD.

Aturan keluaran:
- Tulis HANYA badan dokumen dalam Markdown. Jangan menulis judul dokumen, tabel identitas (sekolah, mapel, kelas, guru), maupun tanda tangan: aplikasi menambahkannya.
- Mulai langsung dari bagian pertama dengan heading "##". Gunakan "###" untuk subbagian. Jangan menulis kata pengantar atau penutup di luar dokumen, dan jangan membungkus jawaban dengan blok kode.
- Gunakan tabel Markdown untuk kisi-kisi, rubrik, tabel pengamatan, dan tabel penskoran.
- Untuk tempat jawaban siswa, tulis baris titik-titik "……………………………………".
- Isi setiap bagian secara lengkap dan konkret. Jangan meninggalkan placeholder seperti [isi di sini].
- Jangan mengarang kutipan, data statistik, atau judul buku yang tidak Anda yakini ada. Untuk daftar pustaka, cantumkan buku teks resmi Kemendikdasmen untuk mapel dan kelas tersebut serta jenis sumber yang relevan.`;

function identitas(v: NilaiForm): string {
  const kelas = teks(v, "kelas");
  const baris = [
    `Mata pelajaran: ${teks(v, "mapel")}`,
    `Kelas: ${kelas} (${faseUntukKelas(kelas)})`,
    teks(v, "semester") && `Semester: ${teks(v, "semester")}`,
  ];
  return baris.filter(Boolean).join("\n");
}

function opsional(label: string, isi: string): string {
  return isi ? `\n${label}:\n${isi}` : "";
}

function struktur(jenis: JenisDokumen, v: NilaiForm): string {
  switch (jenis) {
    case "materi": {
      const ikut = teks(v, "sertakan");
      return `Susun BAHAN AJAR (bacaan peserta didik) tentang "${teks(v, "topik")}".
Kedalaman: ${teks(v, "kedalaman")}.
${opsional("Subtopik yang wajib dibahas", teks(v, "subtopik"))}${opsional("Tujuan pembelajaran", teks(v, "tujuan"))}

Struktur:
## Tujuan Pembelajaran (bila tidak diberikan, rumuskan 3–4 tujuan yang terukur)
${ikut.includes("Peta konsep") ? "## Peta Konsep (daftar bertingkat)\n" : ""}## Pendahuluan (pemantik yang dekat dengan kehidupan siswa)
## Uraian Materi (### per subtopik: pengertian, penjelasan, rumus/prinsip bila ada, contoh)
${ikut.includes("Kaitan dengan kehidupan sehari-hari") ? "## Kaitan dengan Kehidupan Sehari-hari\n" : ""}${ikut.includes("Contoh soal dan pembahasan") ? "## Contoh Soal dan Pembahasan (minimal 2, dengan langkah penyelesaian)\n" : ""}## Rangkuman
${ikut.includes("Glosarium") ? "## Glosarium (tabel Istilah | Arti)\n" : ""}${ikut.includes("Latihan mandiri") ? "## Latihan Mandiri (5 soal bertingkat, dari pemahaman hingga HOTS)\n" : ""}${ikut.includes("Daftar pustaka") ? "## Daftar Pustaka\n" : ""}`;
    }
    case "modul": {
      const mendalam = teks(v, "format").startsWith("Perencanaan");
      const umum = `Susun ${mendalam ? "PERENCANAAN PEMBELAJARAN MENDALAM (RPP Pembelajaran Mendalam)" : "MODUL AJAR Kurikulum Merdeka"} untuk topik "${teks(v, "topik")}".
Alokasi waktu: ${teks(v, "alokasi")} per pertemuan, ${teks(v, "pertemuan") || "1"} pertemuan.
Model pembelajaran: ${teks(v, "model")} (ikuti sintaksnya secara eksplisit di kegiatan inti).
Dimensi profil lulusan: ${teks(v, "dimensi")}.
${opsional("Capaian pembelajaran", teks(v, "cp"))}${opsional("Tujuan pembelajaran", teks(v, "tujuan"))}${opsional("Karakteristik peserta didik", teks(v, "siswa"))}${opsional("Sarana dan media", teks(v, "sarana"))}`;
      return mendalam
        ? `${umum}
Struktur:
## A. Identifikasi
### Peserta Didik
### Materi Pelajaran
### Dimensi Profil Lulusan
## B. Desain Pembelajaran
### Capaian Pembelajaran
### Lintas Disiplin Ilmu
### Tujuan Pembelajaran
### Topik Pembelajaran
### Praktik Pedagogis
### Kemitraan Pembelajaran
### Lingkungan Pembelajaran
### Pemanfaatan Digital
## C. Pengalaman Belajar
Untuk setiap pertemuan (### Pertemuan n): Kegiatan Awal (berkesadaran), Kegiatan Inti dibagi Memahami, Mengaplikasi, Merefleksi (tandai prinsip berkesadaran/bermakna/menggembirakan dan langkah sintaks model), Kegiatan Penutup. Cantumkan perkiraan menit tiap tahap; totalnya harus sama dengan alokasi waktu.
## D. Asesmen Pembelajaran (asesmen awal, proses, akhir; sebutkan teknik dan instrumen)
## Lampiran (rubrik penilaian dalam tabel, instrumen asesmen awal, pengayaan dan remedial, glosarium)`
        : `${umum}
Struktur:
## A. Informasi Umum
### Kompetensi Awal
### Profil Pelajar Pancasila / Dimensi Profil Lulusan
### Sarana dan Prasarana
### Target Peserta Didik
### Model Pembelajaran
## B. Komponen Inti
### Tujuan Pembelajaran
### Pemahaman Bermakna
### Pertanyaan Pemantik
### Kegiatan Pembelajaran (per pertemuan: Pendahuluan, Inti sesuai sintaks, Penutup, dengan perkiraan menit)
### Asesmen (diagnostik, formatif, sumatif)
### Pengayaan dan Remedial
### Refleksi Guru dan Peserta Didik
## C. Lampiran (rubrik dalam tabel, bahan bacaan singkat, glosarium, daftar pustaka)`;
    }
    case "lkpd":
      return `Susun LKPD (Lembar Kerja Peserta Didik) tentang "${teks(v, "topik")}".
Jenis kegiatan: ${teks(v, "jenis")}. Dikerjakan secara ${teks(v, "mode").toLowerCase()}. Waktu: ${teks(v, "alokasi")}. Jumlah kegiatan: ${teks(v, "kegiatan") || "3"}.
${opsional("Tujuan pembelajaran", teks(v, "tujuan"))}${opsional("Alat dan bahan", teks(v, "alat"))}

Struktur:
## Identitas (tabel kosong untuk ${teks(v, "mode") === "Kelompok" ? "nama kelompok, anggota, kelas, tanggal" : "nama, nomor absen, kelas, tanggal"})
## Tujuan Pembelajaran
## Petunjuk
${teks(v, "alat") || teks(v, "jenis").startsWith("Eksperimen") ? "## Alat dan Bahan\n" : ""}## Ringkasan Materi (singkat, 1 paragraf)
## Kegiatan (### Kegiatan n untuk tiap kegiatan; berisi stimulus/langkah kerja konkret, tabel isian atau pertanyaan dengan baris jawaban; naikkan tingkat berpikir dari kegiatan pertama ke terakhir)
## Kesimpulan (dengan baris jawaban)
## Refleksi (tabel Pernyataan | Ya | Belum, ditambah satu pertanyaan terbuka)
## Penilaian Guru (tabel aspek dan skor, serta rumus nilai)`;
    case "tugas":
      return `Susun LEMBAR TUGAS tentang "${teks(v, "topik")}".
Bentuk tugas: ${teks(v, "bentuk")}. Dikerjakan secara ${teks(v, "mode").toLowerCase()}.
Batas pengumpulan: ${teks(v, "tenggat") || "(tentukan wajar)"}.
${opsional("Produk yang dikumpulkan", teks(v, "produk"))}${opsional("Tujuan pembelajaran", teks(v, "tujuan"))}

Struktur:
## Keterangan Tugas (tabel: bentuk, cara pengerjaan, batas pengumpulan, produk)
## Tujuan
## Deskripsi Tugas (konteks nyata yang menantang dan relevan bagi siswa)
## Langkah Pengerjaan (bernomor, konkret)
${teks(v, "mode") === "Kelompok" ? "## Pembagian Peran (tabel)\n" : ""}## Ketentuan
## Rubrik Penilaian (tabel kriteria × 4 level dengan deskriptor spesifik untuk tugas ini, serta rumus nilai)
## Daftar Periksa Sebelum Mengumpulkan`;
    case "evaluasi": {
      const jumlah = [
        ["pilihan ganda (5 opsi A–E, satu jawaban benar)", teks(v, "pg")],
        ["pilihan ganda kompleks (4 pernyataan, lebih dari satu benar)", teks(v, "pgk")],
        ["isian singkat", teks(v, "isian")],
        ["uraian", teks(v, "uraian")],
      ].filter(([, n]) => parseInt(n, 10) > 0);
      const ikut = teks(v, "sertakan");
      return `Susun ${teks(v, "asesmen")} dengan cakupan materi:
${teks(v, "topik")}
Waktu pengerjaan: ${teks(v, "waktu")}. Sebaran level kognitif: ${teks(v, "level")}.
Jumlah butir: ${jumlah.map(([n, j]) => `${j} soal ${n}`).join("; ")}.

Struktur:
${ikut.includes("Kisi-kisi") ? "## Kisi-kisi Soal (tabel: No | Materi | Indikator soal | Level (C1–C6) | Bentuk | No. soal)\n" : ""}## Petunjuk Umum
Lalu satu bagian "##" per bentuk soal (A, B, C, …). Nomor soal berlanjut antarbagian. Soal HOTS harus memakai stimulus (teks, data, kasus, atau gambar yang dideskripsikan). Pilihan jawaban ditulis di baris tersendiri; jangan menandai jawaban benar di bagian soal.
${ikut.includes("Kunci jawaban") ? "## Kunci Jawaban (tabel untuk objektif; pokok jawaban untuk uraian)\n" : ""}${ikut.includes("Pedoman penskoran") ? "## Pedoman Penskoran (tabel skor per bentuk, skor maksimal, dan rumus nilai akhir skala 100)\n" : ""}${ikut.includes("Rubrik uraian") && parseInt(teks(v, "uraian"), 10) > 0 ? "## Rubrik Penilaian Uraian (tabel)\n" : ""}
Pastikan kisi-kisi, soal, dan kunci saling konsisten.`;
    }
  }
}

export function buatPrompt(jenis: JenisDokumen, v: NilaiForm): string {
  const catatan = teks(v, "catatan");
  return `Jenis dokumen: ${definisi(jenis).nama}
${identitas(v)}

${struktur(jenis, v)}${catatan ? `\n\nCatatan dari guru (utamakan):\n${catatan}` : ""}`;
}
