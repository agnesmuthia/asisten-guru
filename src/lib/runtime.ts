// Deteksi lingkungan: aplikasi bisa berjalan sebagai situs biasa (hosting sendiri)
// atau sebagai artefak di claude.ai yang menyediakan kemampuan tambahan
// (bertanya ke Claude tanpa kunci API, penyimpanan per pengguna, unduhan).

/* eslint-disable @typescript-eslint/no-explicit-any */
type Pemakai = { use: (nama: string) => Promise<any> };

function claudeRuntime(): Pemakai | null {
  const c = (window as unknown as { claude?: Pemakai }).claude;
  return c && typeof c.use === "function" ? c : null;
}

/** Dicek saat dipakai: runtime artefak bisa terpasang sesaat setelah skrip dimuat. */
export function diArtefak(): boolean {
  return claudeRuntime() !== null;
}

const cache = new Map<string, Promise<any>>();

/** Meminta kemampuan; selalu selesai (null bila tidak tersedia), paling lama `batas` ms. */
export function kemampuan<T = any>(nama: string, batas = 15000): Promise<T | null> {
  const rt = claudeRuntime();
  if (!rt) return Promise.resolve(null);
  if (!cache.has(nama)) {
    const tunggu = new Promise<null>((r) => setTimeout(() => r(null), batas));
    cache.set(
      nama,
      Promise.race([rt.use(nama).catch(() => null), tunggu]),
    );
  }
  return cache.get(nama)!;
}
