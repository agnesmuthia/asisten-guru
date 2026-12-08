# Asisten Guru

Aplikasi web untuk membantu guru menyusun perangkat ajar Kurikulum Merdeka:

| Perangkat | Isi dokumen |
|-----------|-------------|
| **Materi Ajar** | Tujuan, peta konsep, pendahuluan, uraian per subtopik, kaitan sehari-hari, contoh soal, rangkuman, glosarium, latihan, daftar pustaka |
| **Modul Ajar** | Dua format: *Perencanaan Pembelajaran Mendalam* (identifikasi, desain, pengalaman belajar memahami–mengaplikasi–merefleksi, asesmen) atau *Modul Ajar Kurikulum Merdeka* (informasi umum, komponen inti, lampiran). Sintaks model pembelajaran (PBL, PjBL, Discovery, Inquiry, Jigsaw, CTL, Berdiferensiasi) otomatis masuk ke langkah kegiatan, menit dihitung dari alokasi waktu |
| **LKPD** | Identitas siswa/kelompok, petunjuk, alat & bahan, kegiatan sesuai jenis (eksperimen, diskusi, studi kasus, observasi, proyek mini, latihan), tabel isian, kesimpulan, refleksi, penilaian |
| **Tugas** | Keterangan, deskripsi, langkah pengerjaan per bentuk tugas, pembagian peran, ketentuan, rubrik 4 level, daftar periksa |
| **Evaluasi / Soal** | Kisi-kisi dengan sebaran level kognitif, PG, PG kompleks, isian, uraian, kunci jawaban, pedoman penskoran (nilai skala 100), rubrik uraian |

Setiap dokumen otomatis memakai kop identitas (sekolah, mapel, kelas/fase, semester) dan kolom tanda tangan kepala sekolah & guru dari **Pengaturan → Profil**.

## Dua cara menyusun

1. **Kerangka templat** (tanpa internet/AI): langsung jadi. Struktur lengkap, bagian yang perlu diisi guru disorot kuning. Tombol *Ke isian berikutnya* melompat ke sorotan berikutnya.
2. **Ditulis lengkap oleh AI (Claude)**: isi materi, langkah kegiatan, butir soal, dan kunci ditulis lengkap.
   - Di situs sendiri: masukkan kunci API Anthropic di **Pengaturan**. Kunci hanya disimpan di peramban guru dan dikirim langsung ke Anthropic. Model bawaan Claude Opus 5.5 (bisa diganti Sonnet 5.5 / Haiku 5.5 agar lebih hemat). Fallback otomatis sisi server aktif untuk Opus dan Sonnet.
   - Saat dibuka sebagai artefak di claude.ai: AI memakai akun Claude pengguna, tanpa kunci API.

Hasil dari kedua cara bisa disunting langsung di editor (judul, tebal, miring, daftar, urungkan), lalu:

- **Unduh Word (.docx)** — berkas Word asli (A4, Times New Roman 12, tabel bergaris, sorotan kuning tetap terbawa).
- **Cetak / simpan PDF** — tata letak cetak A4 tanpa tombol dan menu.
- **Salin ke Google Docs** — menyalin dengan format.
- **Buat ulang dari isian**, **Duplikat**, **Hapus**.

Dokumen tersimpan otomatis di peramban (localStorage). Menu **Arsip** menyediakan pencarian, saringan jenis, serta **Unduh cadangan / Pulihkan** (.json) untuk memindahkan arsip ke perangkat lain.

## Menjalankan

Prasyarat: Node.js 20 atau lebih baru.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # hasil di folder dist/
npm run preview    # mencoba hasil build
```

## Memasang di hosting

Hasil `npm run build` adalah situs statis (folder `dist/`) dengan alamat relatif, jadi bisa dipasang di mana saja:

- **Hostinger / cPanel**: unggah isi folder `dist/` ke `public_html/` (atau subfolder, misalnya `public_html/asisten-guru/`).
- **Vercel / Netlify**: perintah build `npm run build`, folder keluaran `dist`.
- **GitHub Pages**: repo ini sudah berisi alur kerja `.github/workflows/deploy.yml`. Cukup sekali buka **Settings → Pages → Build and deployment → Source** dan pilih **GitHub Actions**. Setiap push akan otomatis di-build dan dipasang (pantau di tab **Actions**). Jangan memilih "Deploy from a branch": itu menayangkan kode sumber mentah sehingga halaman berhenti di "Memuat Asisten Guru…".

Tidak perlu server atau basis data.

## Struktur kode

```
src/
  lib/kurikulum.ts   data acuan: fase, mapel, dimensi profil lulusan, sintaks model pembelajaran
  lib/jenis.ts       definisi formulir tiap jenis dokumen
  lib/templat.ts     penyusun kerangka tanpa AI
  lib/prompt.ts      prompt untuk Claude
  lib/ai.ts          pemanggilan Claude (SDK Anthropic di peramban, atau kemampuan artefak claude.ai)
  lib/doc.ts         kop identitas, tanda tangan, Markdown → HTML tersanitasi
  lib/word.ts        HTML editor → .docx (pustaka docx)
  lib/ekspor.ts      unduhan, HTML siap cetak, papan klip
  lib/simpan.ts      penyimpanan (localStorage; basis data per pengguna di artefak)
  pages/             Beranda, Buat (formulir), Lembar (editor), Arsip, Pengaturan
```

## Catatan

- Selalu periksa kebenaran isi buatan AI sebelum dipakai di kelas.
- Kunci API yang disimpan di peramban dapat dibaca oleh siapa pun yang memakai peramban itu. Jangan menyimpannya di komputer bersama; gunakan tombol *Hapus kunci* setelah selesai.
