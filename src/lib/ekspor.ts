// Ekspor dokumen ke HTML siap cetak, berkas, dan papan klip.
import { kemampuan, diArtefak } from "./runtime";

export async function keDocx(html: string): Promise<Blob> {
  const { keDocx: ubah } = await import("./word");
  return ubah(html);
}

export const CSS_CETAK = `
body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.5;color:#000;max-width:780px;margin:24px auto;padding:0 16px}
h1{font-size:16pt;text-align:center;margin:0 0 4px}
.subjudul{text-align:center;font-weight:bold;margin:0 0 16px}
h2{font-size:13pt;margin:18px 0 6px}h3{font-size:12pt;margin:12px 0 4px}
table{border-collapse:collapse;width:100%;margin:8px 0 12px}
th,td{border:1px solid #555;padding:4px 6px;vertical-align:top;text-align:left}
th{background:#e8e4da}
table.identitas td,table.ttd td{border:0;padding:1px 4px}
table.identitas td:first-child{width:32%}
table.ttd{margin-top:32px}table.ttd td{width:50%;text-align:center}
mark{background:#fff3a3}
.garis{margin:2px 0;letter-spacing:1px;color:#444}
@page{size:A4;margin:2cm 2cm 2cm 2.5cm}`;

export function keHtmlMandiri(judul: string, html: string): string {
  const esc = judul.replace(/[<>&]/g, "");
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${esc}</title><style>${CSS_CETAK}</style></head><body>${html}</body></html>`;
}

export function namaBerkas(judul: string, ext: string): string {
  const dasar = judul.replace(/[·]/g, "-").replace(/[^\p{L}\p{N}\- ]+/gu, "").replace(/\s+/g, " ").trim().slice(0, 80) || "dokumen";
  return `${dasar}.${ext}`;
}

interface Unduhan {
  save: (r: { filename: string; data: Blob | string }) => Promise<unknown>;
}

/** Menyimpan berkas: lewat kemampuan unduhan di artefak, atau tautan biasa di situs. */
export async function unduh(nama: string, data: Blob): Promise<"ok" | "batal"> {
  if (diArtefak()) {
    const d = await kemampuan<Unduhan>("downloads", 3000);
    if (!d) throw new Error("Unduhan tidak tersedia di tampilan ini. Gunakan tombol Salin.");
    try {
      await d.save({ filename: nama, data });
      return "ok";
    } catch (err) {
      const kode = (err as { code?: string }).code;
      if (kode === "declined") return "batal";
      if (kode === "host_unavailable") throw new Error("Aplikasi ini tidak bisa menyimpan berkas. Buka lewat peramban di komputer.");
      throw new Error((err as Error).message || "Gagal menyimpan berkas.");
    }
  }
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "ok";
}

/** Salin dengan format (bisa ditempel ke Word / Google Docs). */
export async function salin(html: string, teks: string): Promise<void> {
  try {
    if (typeof ClipboardItem !== "undefined") {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([teks], { type: "text/plain" }),
        }),
      ]);
      return;
    }
  } catch {
    /* jatuh ke teks biasa */
  }
  await navigator.clipboard.writeText(teks);
}
