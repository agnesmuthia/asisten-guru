import { createContext, useContext } from "react";
import type { SumberAI } from "./lib/ai";
import type { Penyimpanan } from "./lib/simpan";
import type { Dokumen, NilaiForm, PengaturanAI, Profil } from "./lib/types";

export interface Aplikasi {
  store: Penyimpanan;
  profil: Profil;
  simpanProfil: (p: Profil) => Promise<void>;
  dokumen: Dokumen[];
  memuat: boolean;
  simpanDok: (d: Dokumen) => Promise<void>;
  hapusDok: (id: string) => Promise<void>;
  ai: PengaturanAI;
  setAi: (p: PengaturanAI) => void;
  sumber: SumberAI;
  toast: (pesan: string) => void;
  pergi: (hash: string) => void;
  /** Isian formulir yang dibawa dari "Buat ulang". */
  draf: { current: NilaiForm | null };
}

export const KonteksAplikasi = createContext<Aplikasi | null>(null);

export function useAplikasi(): Aplikasi {
  const a = useContext(KonteksAplikasi);
  if (!a) throw new Error("KonteksAplikasi belum tersedia");
  return a;
}

export function tanggal(ms: number): string {
  return new Date(ms).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
