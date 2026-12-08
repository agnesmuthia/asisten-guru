import DOMPurify from "dompurify";
import { marked } from "marked";
import { faseUntukKelas } from "./kurikulum";
import { definisi, teks } from "./jenis";
import type { JenisDokumen, NilaiForm, Profil } from "./types";

/** Escape teks agar aman disisipkan ke HTML. */
export function e(s: string | number | undefined | null): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Bagian yang perlu dilengkapi guru (disorot kuning, juga di Word). */
export function ph(s: string): string {
  return `<mark>${e(s)}</mark>`;
}

export const GARIS = "…………………………………………………………………………………………………………";

const TAG_DIIZINKAN = [
  "h1", "h2", "h3", "h4", "p", "br", "hr", "strong", "b", "em", "i", "u", "s", "mark",
  "ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td", "blockquote", "sub", "sup", "span", "div",
];

export function bersihkan(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: TAG_DIIZINKAN,
    ALLOWED_ATTR: ["class", "colspan", "rowspan", "start", "data-l"],
  });
}

export function markdownKeHtml(md: string): string {
  // Buang pagar kode bila model membungkus seluruh jawaban dengan ```markdown.
  const tanpaPagar = md.replace(/^\s*```(?:markdown|md)?\s*\n/i, "").replace(/\n```\s*$/, "");
  const html = marked.parse(tanpaPagar, { gfm: true, breaks: true, async: false }) as string;
  return bersihkan(html);
}

const JUDUL_DOKUMEN: Record<JenisDokumen, string> = {
  materi: "BAHAN AJAR",
  modul: "MODUL AJAR",
  lkpd: "LEMBAR KERJA PESERTA DIDIK (LKPD)",
  tugas: "LEMBAR TUGAS",
  evaluasi: "SOAL EVALUASI",
};

export function judulDokumen(jenis: JenisDokumen, v: NilaiForm): string {
  if (jenis === "modul" && teks(v, "format").startsWith("Perencanaan")) {
    return "PERENCANAAN PEMBELAJARAN MENDALAM";
  }
  if (jenis === "evaluasi") return (teks(v, "asesmen") || "Soal Evaluasi").toUpperCase();
  return JUDUL_DOKUMEN[jenis];
}

export function topikUtama(v: NilaiForm): string {
  return teks(v, "topik").split("\n")[0].trim();
}

/** Judul pendek untuk arsip. */
export function judulArsip(jenis: JenisDokumen, v: NilaiForm): string {
  const t = topikUtama(v) || "Tanpa topik";
  return `${definisi(jenis).namaPendek} · ${t}`;
}

function baris(label: string, isi: string): string {
  return `<tr><td>${e(label)}</td><td>: ${isi}</td></tr>`;
}

/** Kepala dokumen: judul + tabel identitas. */
export function kepala(jenis: JenisDokumen, v: NilaiForm, p: Profil): string {
  const kelas = teks(v, "kelas");
  const fase = faseUntukKelas(kelas);
  const kelasFase = [kelas && `Kelas ${kelas}`, fase].filter(Boolean).join(" / ");
  const sem = teks(v, "semester");
  const topik = topikUtama(v);
  const isiAtauKosong = (s: string, alt: string) => (s ? e(s) : ph(alt));

  const rows: string[] = [];
  rows.push(baris("Satuan Pendidikan", isiAtauKosong(p.sekolah, "Nama sekolah")));
  rows.push(baris("Mata Pelajaran", isiAtauKosong(teks(v, "mapel"), "Mata pelajaran")));
  rows.push(baris("Kelas / Fase", e(kelasFase) + (sem ? ` / Semester ${e(sem)}` : "")));
  if (jenis === "evaluasi") {
    const cakupan = teks(v, "topik").split("\n").map((s) => s.trim()).filter(Boolean).join("; ");
    rows.push(baris("Cakupan Materi", e(cakupan)));
    rows.push(baris("Waktu", e(teks(v, "waktu"))));
  } else {
    rows.push(baris("Topik", e(topik)));
  }
  if (teks(v, "alokasi") && (jenis === "modul" || jenis === "lkpd")) {
    const pert = teks(v, "pertemuan");
    const alok = jenis === "modul" && pert && pert !== "1" ? `${teks(v, "alokasi")} × ${pert} pertemuan` : teks(v, "alokasi");
    rows.push(baris("Alokasi Waktu", e(alok)));
  }
  if (jenis === "modul" || jenis === "materi") {
    rows.push(baris("Tahun Ajaran", isiAtauKosong(p.tahunAjaran, "2025/2026")));
    rows.push(baris("Penyusun", isiAtauKosong(p.namaGuru, "Nama guru")));
  }

  return (
    `<h1>${e(judulDokumen(jenis, v))}</h1>` +
    (jenis === "evaluasi" ? "" : `<p class="subjudul">${e(topik)}</p>`) +
    `<table class="identitas"><tbody>${rows.join("")}</tbody></table>`
  );
}

/** Blok tanda tangan kepala sekolah & guru. */
export function tandaTangan(v: NilaiForm, p: Profil): string {
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const kota = p.kota ? e(p.kota) : ph("Kota");
  const mapel = teks(v, "mapel");
  const kepala = p.kepalaSekolah ? `<strong><u>${e(p.kepalaSekolah)}</u></strong>` : ph("Nama kepala sekolah");
  const guru = p.namaGuru ? `<strong><u>${e(p.namaGuru)}</u></strong>` : ph("Nama guru");
  return (
    `<table class="ttd"><tbody><tr>` +
    `<td>Mengetahui,<br>Kepala ${p.sekolah ? e(p.sekolah) : "Sekolah"}<br><br><br><br>${kepala}<br>NIP. ${e(p.nipKepala) || "-"}</td>` +
    `<td>${kota}, ${e(tgl)}<br>Guru ${e(mapel) || "Mata Pelajaran"}<br><br><br><br>${guru}<br>NIP. ${e(p.nip) || "-"}</td>` +
    `</tr></tbody></table>`
  );
}

/** Dokumen yang dicetak siswa tidak perlu tanda tangan. */
export function perluTandaTangan(jenis: JenisDokumen): boolean {
  return jenis === "modul" || jenis === "evaluasi";
}

export function rakit(jenis: JenisDokumen, v: NilaiForm, p: Profil, badan: string): string {
  return bersihkan(kepala(jenis, v, p) + badan + (perluTandaTangan(jenis) ? tandaTangan(v, p) : ""));
}
