import { kemampuan } from "./runtime";
import type { PengaturanAI } from "./types";

export const MODEL_AI = [
  { id: "claude-opus-5-5", nama: "Claude Opus 5.5 — kualitas terbaik (bawaan)" },
  { id: "claude-sonnet-5-5", nama: "Claude Sonnet 5.5 — lebih cepat dan hemat" },
  { id: "claude-haiku-5-5", nama: "Claude Haiku 5.5 — paling hemat" },
];

export type SumberAI = "artefak" | "kunci" | null;

interface Sample {
  (input: string, opts?: { onText?: (u: { text: string }) => void; signal?: AbortSignal; modelTier?: string; cache?: boolean }): Promise<{ text: string; truncated?: boolean }>;
}

/** Sumber AI yang dipakai: kemampuan bawaan claude.ai, kunci API milik guru, atau tidak ada. */
export async function sumberAI(p: PengaturanAI): Promise<SumberAI> {
  if (await kemampuan<Sample>("sample")) return "artefak";
  if (p.apiKey.trim()) return "kunci";
  return null;
}

export class GalatAI extends Error {}

interface Permintaan {
  sistem: string;
  prompt: string;
  pengaturan: PengaturanAI;
  onText: (teksSejauhIni: string) => void;
  signal: AbortSignal;
}

export async function hasilkan(req: Permintaan): Promise<string> {
  const sample = await kemampuan<Sample>("sample");
  if (sample) return lewatArtefak(sample, req);
  if (req.pengaturan.apiKey.trim()) return lewatKunci(req);
  throw new GalatAI("AI belum aktif. Isi kunci API di Pengaturan, atau gunakan mode templat.");
}

async function lewatArtefak(sample: Sample, { sistem, prompt, onText, signal }: Permintaan): Promise<string> {
  try {
    const hasil = await sample(`${sistem}\n\n---\n\n${prompt}`, {
      onText: (u) => onText(u.text),
      signal,
      modelTier: "default",
      cache: false,
    });
    return hasil.text;
  } catch (err) {
    const kode = (err as { code?: string }).code;
    if (signal.aborted) throw new GalatAI("Pembuatan dibatalkan.");
    if (kode === "not_granted") throw new GalatAI("Izin untuk bertanya ke Claude belum diberikan. Coba lagi dan pilih Izinkan.");
    if (kode === "rate_limited") throw new GalatAI("Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.");
    throw new GalatAI((err as Error).message || "Gagal menghubungi Claude.");
  }
}

async function lewatKunci({ sistem, prompt, pengaturan, onText, signal }: Permintaan): Promise<string> {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  // Kunci API milik guru disimpan di peramban ini saja dan dikirim langsung ke Anthropic.
  const client = new Anthropic({ apiKey: pengaturan.apiKey.trim(), dangerouslyAllowBrowser: true });
  const model = pengaturan.model || MODEL_AI[0].id;
  // Fallback sisi server: bila model utama menolak permintaan, API mengulanginya
  // dengan model cadangan yang sesuai. Haiku 5.5 tidak mendukungnya.
  const pakaiFallback = model !== "claude-haiku-5-5";
  try {
    const stream = client.beta.messages.stream(
      {
        model,
        max_tokens: 64000,
        system: sistem,
        messages: [{ role: "user", content: prompt }],
        output_config: { effort: "medium" },
        ...(pakaiFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      },
      { signal },
    );
    stream.on("text", (_delta, snapshot) => onText(snapshot));
    const pesan = await stream.finalMessage();
    if (pesan.stop_reason === "refusal") {
      throw new GalatAI("Claude menolak permintaan ini. Ubah topik atau catatan, lalu coba lagi.");
    }
    const teks = pesan.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    if (pesan.stop_reason === "max_tokens") return teks + "\n\n> Catatan: dokumen terpotong karena terlalu panjang. Kurangi jumlah soal/pertemuan lalu buat ulang.";
    return teks;
  } catch (err) {
    if (err instanceof GalatAI) throw err;
    if (err instanceof Anthropic.APIUserAbortError || signal.aborted) throw new GalatAI("Pembuatan dibatalkan.");
    if (err instanceof Anthropic.AuthenticationError) throw new GalatAI("Kunci API tidak valid. Periksa kembali di Pengaturan.");
    if (err instanceof Anthropic.PermissionDeniedError) throw new GalatAI("Kunci API tidak memiliki izin untuk model ini.");
    if (err instanceof Anthropic.RateLimitError) throw new GalatAI("Batas penggunaan API tercapai. Tunggu sebentar lalu coba lagi.");
    if (err instanceof Anthropic.APIConnectionError) throw new GalatAI("Tidak dapat terhubung ke Anthropic. Periksa koneksi internet.");
    if (err instanceof Anthropic.APIError) throw new GalatAI(`Galat dari API (${err.status ?? "?"}): ${err.message}`);
    throw new GalatAI((err as Error).message || "Terjadi kesalahan.");
  }
}
