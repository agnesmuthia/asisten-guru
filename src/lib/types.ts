export type JenisDokumen = "materi" | "modul" | "lkpd" | "tugas" | "evaluasi";

export type NilaiForm = Record<string, string | string[]>;

export interface Dokumen {
  id: string;
  jenis: JenisDokumen;
  judul: string;
  /** Isi dokumen berupa HTML yang sudah disanitasi. */
  html: string;
  /** Isian formulir saat dokumen dibuat, untuk "buat ulang". */
  input: NilaiForm;
  sumber: "templat" | "ai";
  dibuat: number;
  diubah: number;
}

export interface Profil {
  namaGuru: string;
  nip: string;
  sekolah: string;
  kepalaSekolah: string;
  nipKepala: string;
  kota: string;
  tahunAjaran: string;
}

export interface PengaturanAI {
  apiKey: string;
  model: string;
}

export const PROFIL_KOSONG: Profil = {
  namaGuru: "",
  nip: "",
  sekolah: "",
  kepalaSekolah: "",
  nipKepala: "",
  kota: "",
  tahunAjaran: tahunAjaranSekarang(),
};

export function tahunAjaranSekarang(d = new Date()): string {
  const y = d.getFullYear();
  // Tahun ajaran baru dimulai Juli.
  return d.getMonth() >= 6 ? `${y}/${y + 1}` : `${y - 1}/${y}`;
}

export function semesterSekarang(d = new Date()): string {
  return d.getMonth() >= 6 ? "Ganjil" : "Genap";
}
