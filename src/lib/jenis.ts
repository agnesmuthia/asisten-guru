import {
  BENTUK_TUGAS,
  DIMENSI_PROFIL_LULUSAN,
  JENIS_ASESMEN,
  JENIS_LKPD,
  LEVEL_KOGNITIF,
  MAPEL,
  MODEL_PEMBELAJARAN,
  SEMUA_KELAS,
} from "./kurikulum";
import { semesterSekarang, type JenisDokumen, type NilaiForm } from "./types";

export type TipeField = "text" | "textarea" | "select" | "number" | "multi" | "combo";

export interface Field {
  key: string;
  label: string;
  tipe: TipeField;
  opsi?: string[];
  placeholder?: string;
  bantuan?: string;
  wajib?: boolean;
  min?: number;
  max?: number;
  /** Lebar kolom di grid formulir. */
  lebar?: "penuh" | "setengah" | "sepertiga";
  bawaan?: string | string[];
}

export interface DefinisiJenis {
  id: JenisDokumen;
  nama: string;
  namaPendek: string;
  ringkas: string;
  field: Field[];
}

const mapel: Field = {
  key: "mapel",
  label: "Mata pelajaran",
  tipe: "combo",
  opsi: MAPEL,
  wajib: true,
  lebar: "setengah",
  placeholder: "Pilih atau ketik",
};
const kelas: Field = {
  key: "kelas",
  label: "Kelas",
  tipe: "select",
  opsi: SEMUA_KELAS,
  wajib: true,
  lebar: "sepertiga",
  bawaan: "X",
};
const semester: Field = {
  key: "semester",
  label: "Semester",
  tipe: "select",
  opsi: ["Ganjil", "Genap"],
  lebar: "sepertiga",
  bawaan: semesterSekarang(),
};
const topik: Field = {
  key: "topik",
  label: "Topik / materi pokok",
  tipe: "text",
  wajib: true,
  lebar: "penuh",
  placeholder: "Contoh: Hukum Newton tentang Gerak",
};
const tujuan: Field = {
  key: "tujuan",
  label: "Tujuan pembelajaran",
  tipe: "textarea",
  lebar: "penuh",
  placeholder: "Satu tujuan per baris. Boleh dikosongkan: akan disusun dari topik.",
};
const alokasi: Field = {
  key: "alokasi",
  label: "Alokasi waktu",
  tipe: "text",
  lebar: "sepertiga",
  bawaan: "2 × 45 menit",
};
const catatan: Field = {
  key: "catatan",
  label: "Catatan untuk penyusun",
  tipe: "textarea",
  lebar: "penuh",
  placeholder: "Kondisi kelas, kearifan lokal yang ingin diangkat, kebutuhan khusus, dsb.",
};

export const JENIS: DefinisiJenis[] = [
  {
    id: "materi",
    nama: "Materi Ajar",
    namaPendek: "Materi",
    ringkas: "Bahan bacaan siswa: uraian konsep, contoh, rangkuman, dan latihan.",
    field: [
      mapel,
      kelas,
      semester,
      topik,
      {
        key: "subtopik",
        label: "Subtopik",
        tipe: "textarea",
        lebar: "penuh",
        placeholder: "Satu subtopik per baris, misalnya:\nHukum I Newton\nHukum II Newton\nHukum III Newton",
      },
      tujuan,
      {
        key: "kedalaman",
        label: "Kedalaman uraian",
        tipe: "select",
        opsi: ["Ringkas", "Standar", "Mendalam"],
        bawaan: "Standar",
        lebar: "setengah",
      },
      {
        key: "sertakan",
        label: "Sertakan",
        tipe: "multi",
        opsi: [
          "Peta konsep",
          "Contoh soal dan pembahasan",
          "Kaitan dengan kehidupan sehari-hari",
          "Glosarium",
          "Latihan mandiri",
          "Daftar pustaka",
        ],
        bawaan: ["Peta konsep", "Contoh soal dan pembahasan", "Kaitan dengan kehidupan sehari-hari", "Latihan mandiri"],
        lebar: "penuh",
      },
      catatan,
    ],
  },
  {
    id: "modul",
    nama: "Modul Ajar",
    namaPendek: "Modul",
    ringkas: "Rencana pembelajaran lengkap: identitas, tujuan, langkah kegiatan, dan asesmen.",
    field: [
      {
        key: "format",
        label: "Format",
        tipe: "select",
        opsi: ["Perencanaan Pembelajaran Mendalam", "Modul Ajar Kurikulum Merdeka"],
        bawaan: "Perencanaan Pembelajaran Mendalam",
        lebar: "penuh",
        bantuan: "Pembelajaran Mendalam: berkesadaran, bermakna, menggembirakan (memahami, mengaplikasi, merefleksi).",
      },
      mapel,
      kelas,
      semester,
      topik,
      {
        key: "cp",
        label: "Capaian pembelajaran (CP)",
        tipe: "textarea",
        lebar: "penuh",
        placeholder: "Tempel CP elemen yang relevan. Boleh dikosongkan.",
      },
      tujuan,
      alokasi,
      {
        key: "pertemuan",
        label: "Jumlah pertemuan",
        tipe: "number",
        min: 1,
        max: 6,
        bawaan: "1",
        lebar: "sepertiga",
      },
      {
        key: "model",
        label: "Model pembelajaran",
        tipe: "select",
        opsi: MODEL_PEMBELAJARAN.map((m) => m.nama),
        bawaan: MODEL_PEMBELAJARAN[0].nama,
        lebar: "sepertiga",
      },
      {
        key: "dimensi",
        label: "Dimensi profil lulusan",
        tipe: "multi",
        opsi: DIMENSI_PROFIL_LULUSAN,
        bawaan: ["Penalaran Kritis", "Kolaborasi", "Komunikasi"],
        lebar: "penuh",
      },
      {
        key: "siswa",
        label: "Karakteristik peserta didik",
        tipe: "textarea",
        lebar: "setengah",
        placeholder: "Jumlah siswa, kemampuan awal, minat, kebutuhan khusus",
      },
      {
        key: "sarana",
        label: "Sarana dan media",
        tipe: "textarea",
        lebar: "setengah",
        placeholder: "Proyektor, laboratorium, LKPD, video, aplikasi…",
      },
      catatan,
    ],
  },
  {
    id: "lkpd",
    nama: "LKPD",
    namaPendek: "LKPD",
    ringkas: "Lembar kerja siswa dengan petunjuk, langkah kegiatan, tabel isian, dan refleksi.",
    field: [
      mapel,
      kelas,
      semester,
      topik,
      {
        key: "jenis",
        label: "Jenis kegiatan",
        tipe: "select",
        opsi: JENIS_LKPD,
        bawaan: JENIS_LKPD[1],
        lebar: "setengah",
      },
      {
        key: "mode",
        label: "Dikerjakan secara",
        tipe: "select",
        opsi: ["Kelompok", "Individu"],
        bawaan: "Kelompok",
        lebar: "sepertiga",
      },
      alokasi,
      {
        key: "kegiatan",
        label: "Jumlah kegiatan",
        tipe: "number",
        min: 1,
        max: 5,
        bawaan: "3",
        lebar: "sepertiga",
      },
      tujuan,
      {
        key: "alat",
        label: "Alat dan bahan",
        tipe: "textarea",
        lebar: "penuh",
        placeholder: "Satu per baris. Kosongkan bila tidak ada.",
      },
      catatan,
    ],
  },
  {
    id: "tugas",
    nama: "Tugas",
    namaPendek: "Tugas",
    ringkas: "Lembar tugas berisi instruksi, produk yang dikumpulkan, jadwal, dan rubrik penilaian.",
    field: [
      mapel,
      kelas,
      semester,
      topik,
      {
        key: "bentuk",
        label: "Bentuk tugas",
        tipe: "select",
        opsi: BENTUK_TUGAS,
        bawaan: BENTUK_TUGAS[0],
        lebar: "setengah",
      },
      {
        key: "mode",
        label: "Dikerjakan secara",
        tipe: "select",
        opsi: ["Individu", "Kelompok"],
        bawaan: "Individu",
        lebar: "sepertiga",
      },
      {
        key: "tenggat",
        label: "Batas pengumpulan",
        tipe: "text",
        lebar: "sepertiga",
        placeholder: "Contoh: 1 minggu / Jumat, 12 Des",
      },
      tujuan,
      {
        key: "produk",
        label: "Produk yang dikumpulkan",
        tipe: "text",
        lebar: "penuh",
        placeholder: "Contoh: poster A3 dan foto proses pembuatan",
      },
      catatan,
    ],
  },
  {
    id: "evaluasi",
    nama: "Evaluasi / Soal",
    namaPendek: "Evaluasi",
    ringkas: "Kisi-kisi, butir soal, kunci jawaban, pedoman penskoran, dan rubrik uraian.",
    field: [
      mapel,
      kelas,
      semester,
      {
        ...topik,
        label: "Cakupan materi",
        tipe: "textarea",
        placeholder: "Satu materi per baris, misalnya:\nHukum I Newton\nHukum II Newton",
      },
      {
        key: "asesmen",
        label: "Jenis asesmen",
        tipe: "select",
        opsi: JENIS_ASESMEN,
        bawaan: JENIS_ASESMEN[0],
        lebar: "setengah",
      },
      {
        key: "level",
        label: "Level kognitif",
        tipe: "select",
        opsi: LEVEL_KOGNITIF,
        bawaan: LEVEL_KOGNITIF[0],
        lebar: "setengah",
      },
      { key: "pg", label: "Pilihan ganda", tipe: "number", min: 0, max: 50, bawaan: "10", lebar: "sepertiga" },
      { key: "pgk", label: "PG kompleks", tipe: "number", min: 0, max: 20, bawaan: "0", lebar: "sepertiga" },
      { key: "isian", label: "Isian singkat", tipe: "number", min: 0, max: 20, bawaan: "0", lebar: "sepertiga" },
      { key: "uraian", label: "Uraian", tipe: "number", min: 0, max: 10, bawaan: "3", lebar: "sepertiga" },
      { key: "waktu", label: "Waktu pengerjaan", tipe: "text", bawaan: "60 menit", lebar: "sepertiga" },
      {
        key: "sertakan",
        label: "Sertakan",
        tipe: "multi",
        opsi: ["Kisi-kisi", "Kunci jawaban", "Pedoman penskoran", "Rubrik uraian"],
        bawaan: ["Kisi-kisi", "Kunci jawaban", "Pedoman penskoran", "Rubrik uraian"],
        lebar: "penuh",
      },
      catatan,
    ],
  },
];

export function definisi(id: JenisDokumen): DefinisiJenis {
  return JENIS.find((j) => j.id === id)!;
}

export function nilaiBawaan(def: DefinisiJenis): NilaiForm {
  const v: NilaiForm = {};
  for (const f of def.field) {
    v[f.key] = f.bawaan ?? (f.tipe === "multi" ? [] : "");
  }
  return v;
}

export function teks(v: NilaiForm, key: string): string {
  const x = v[key];
  return Array.isArray(x) ? x.join(", ") : (x ?? "").trim();
}

export function daftar(v: NilaiForm, key: string): string[] {
  const x = v[key];
  if (Array.isArray(x)) return x;
  return (x ?? "")
    .split("\n")
    .map((s) => s.replace(/^[-•*\d.)\s]+/, "").trim())
    .filter(Boolean);
}

export function angka(v: NilaiForm, key: string): number {
  const n = parseInt(teks(v, key), 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}
