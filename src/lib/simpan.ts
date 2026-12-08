// Penyimpanan dokumen & profil. Situs biasa: localStorage peramban.
// Di artefak claude.ai: database pribadi per pengguna (bila tersedia).
import { kemampuan, diArtefak } from "./runtime";
import { PROFIL_KOSONG, type Dokumen, type PengaturanAI, type Profil } from "./types";

const K_DOK = "asisten-guru:dokumen";
const K_PROFIL = "asisten-guru:profil";
const K_AI = "asisten-guru:ai";

function baca<T>(k: string, alt: T): T {
  try {
    const s = localStorage.getItem(k);
    return s ? (JSON.parse(s) as T) : alt;
  } catch {
    return alt;
  }
}
function tulis(k: string, v: unknown): boolean {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

export interface Penyimpanan {
  nama: string;
  daftar(): Promise<Dokumen[]>;
  simpan(d: Dokumen): Promise<void>;
  hapus(id: string): Promise<void>;
  profil(): Promise<Profil>;
  simpanProfil(p: Profil): Promise<void>;
}

export const lokal: Penyimpanan = {
  nama: "peramban ini",
  async daftar() {
    return baca<Dokumen[]>(K_DOK, []);
  },
  async simpan(d) {
    const semua = baca<Dokumen[]>(K_DOK, []).filter((x) => x.id !== d.id);
    if (!tulis(K_DOK, [d, ...semua])) throw new Error("Penyimpanan peramban penuh. Hapus dokumen lama atau unduh cadangan.");
  },
  async hapus(id) {
    tulis(K_DOK, baca<Dokumen[]>(K_DOK, []).filter((x) => x.id !== id));
  },
  async profil() {
    return { ...PROFIL_KOSONG, ...baca<Partial<Profil>>(K_PROFIL, {}) };
  },
  async simpanProfil(p) {
    tulis(K_PROFIL, p);
  },
};

/* eslint-disable @typescript-eslint/no-explicit-any */
function dariDb(db: any, uid: string): Penyimpanan {
  const kol = db.collection("data/users/" + uid);
  return {
    nama: "akun Claude Anda",
    async daftar() {
      const snap = await kol.get();
      return snap.docs
        .filter((s: any) => s.id.startsWith("dok-") && s.exists)
        .map((s: any) => ({ ...s.data() }) as Dokumen)
        .sort((a: Dokumen, b: Dokumen) => b.diubah - a.diubah);
    },
    async simpan(d) {
      await kol.doc("dok-" + d.id).set(d);
    },
    async hapus(id) {
      await kol.doc("dok-" + id).delete();
    },
    async profil() {
      const s = await kol.doc("profil").get();
      return { ...PROFIL_KOSONG, ...(s.exists ? s.data() : {}) };
    },
    async simpanProfil(p) {
      await kol.doc("profil").set({ ...p });
    },
  };
}

/** Penyimpanan terbaik yang tersedia. Selalu selesai. */
export async function pilihPenyimpanan(): Promise<Penyimpanan> {
  if (!diArtefak()) return lokal;
  const [db, user] = await Promise.all([kemampuan("db"), kemampuan("user")]);
  if (!db || !user) return lokal;
  try {
    const uid = await user.id();
    return uid ? dariDb(db, uid) : lokal;
  } catch {
    return lokal;
  }
}

export function pengaturanAI(): PengaturanAI {
  return { apiKey: "", model: "claude-opus-5-5", ...baca<Partial<PengaturanAI>>(K_AI, {}) };
}
export function simpanPengaturanAI(p: PengaturanAI) {
  tulis(K_AI, p);
}

export function idBaru(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
