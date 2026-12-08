import { useDeferredValue, useEffect, useRef, useState } from "react";
import { Formulir } from "../components/Formulir";
import { Ikon } from "../components/Ikon";
import { useAplikasi } from "../konteks";
import { GalatAI, hasilkan } from "../lib/ai";
import { judulArsip, kepala, markdownKeHtml, rakit } from "../lib/doc";
import { definisi, nilaiBawaan, teks } from "../lib/jenis";
import { buatPrompt, SISTEM } from "../lib/prompt";
import { idBaru } from "../lib/simpan";
import { TEMPLAT } from "../lib/templat";
import type { Dokumen, JenisDokumen, NilaiForm } from "../lib/types";

const K_FORM = (j: string) => `asisten-guru:form:${j}`;
const BERSAMA = ["mapel", "kelas", "semester", "topik"];

function ingat(j: string): NilaiForm | null {
  try {
    const s = localStorage.getItem(K_FORM(j));
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}
function simpanIngat(j: string, v: NilaiForm) {
  try {
    localStorage.setItem(K_FORM(j), JSON.stringify(v));
    const umum: NilaiForm = {};
    for (const k of BERSAMA) if (v[k]) umum[k] = v[k];
    localStorage.setItem(K_FORM("umum"), JSON.stringify(umum));
  } catch {
    /* abaikan */
  }
}

function isianAwal(jenis: JenisDokumen, draf: NilaiForm | null): NilaiForm {
  const dasar = nilaiBawaan(definisi(jenis));
  if (draf) return { ...dasar, ...draf };
  const umum = ingat("umum") ?? {};
  const umumCocok: NilaiForm = {};
  for (const k of BERSAMA) {
    if (umum[k] === undefined) continue;
    // Cakupan evaluasi berupa daftar baris; topik jenis lain hanya satu baris.
    umumCocok[k] = k === "topik" && jenis !== "evaluasi" ? teks(umum, k).split("\n")[0] : umum[k];
  }
  return { ...dasar, ...(ingat(jenis) ?? {}), ...umumCocok };
}

export function Buat({ jenis }: { jenis: JenisDokumen }) {
  const app = useAplikasi();
  const def = definisi(jenis);

  const [nilai, setNilai] = useState<NilaiForm>(() => isianAwal(jenis, app.draf.current));
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<"ai" | "templat">(app.sumber ? "ai" : "templat");
  const [sedang, setSedang] = useState(false);
  const [teksAI, setTeksAI] = useState("");
  const [pesanGalat, setPesanGalat] = useState("");
  const henti = useRef<AbortController | null>(null);
  const teksTunda = useDeferredValue(teksAI);

  useEffect(() => {
    app.draf.current = null;
  }, [app.draf]);
  useEffect(() => {
    if (!app.sumber && mode === "ai") setMode("templat");
  }, [app.sumber, mode]);
  useEffect(() => () => henti.current?.abort(), []);

  const ubah = (k: string, v: string | string[]) => {
    setNilai((x) => ({ ...x, [k]: v }));
    if (galat[k]) setGalat((g) => ({ ...g, [k]: "" }));
  };

  function periksa(): boolean {
    const g: Record<string, string> = {};
    for (const f of def.field) {
      if (f.wajib && !teks(nilai, f.key)) g[f.key] = `${f.label} wajib diisi.`;
    }
    if (jenis === "evaluasi") {
      const total = ["pg", "pgk", "isian", "uraian"].reduce((s, k) => s + (parseInt(teks(nilai, k), 10) || 0), 0);
      if (total === 0) g.pg = "Isi jumlah soal minimal satu bentuk.";
    }
    setGalat(g);
    const pertama = Object.keys(g)[0];
    if (pertama) document.getElementById(`f-${pertama}`)?.focus();
    return !pertama;
  }

  async function simpanDanBuka(html: string, sumber: Dokumen["sumber"]) {
    const kini = Date.now();
    const d: Dokumen = { id: idBaru(), jenis, judul: judulArsip(jenis, nilai), html, input: nilai, sumber, dibuat: kini, diubah: kini };
    try {
      await app.simpanDok(d);
    } catch (err) {
      setPesanGalat((err as Error).message);
      return;
    }
    app.pergi(`dok-${d.id}`);
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setPesanGalat("");
    if (!periksa()) return;
    simpanIngat(jenis, nilai);

    if (mode === "templat") {
      await simpanDanBuka(rakit(jenis, nilai, app.profil, TEMPLAT[jenis](nilai)), "templat");
      return;
    }

    const ctl = new AbortController();
    henti.current = ctl;
    setSedang(true);
    setTeksAI("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const md = await hasilkan({ sistem: SISTEM, prompt: buatPrompt(jenis, nilai), pengaturan: app.ai, onText: setTeksAI, signal: ctl.signal });
      if (!md.trim()) throw new GalatAI("Claude tidak mengembalikan isi. Coba lagi.");
      await simpanDanBuka(rakit(jenis, nilai, app.profil, markdownKeHtml(md)), "ai");
    } catch (err) {
      setPesanGalat(err instanceof GalatAI ? err.message : (err as Error).message || "Terjadi kesalahan.");
    } finally {
      setSedang(false);
      henti.current = null;
    }
  }

  if (sedang) {
    return (
      <>
        <div className="kepala-hal">
          <div>
            <h1>Menyusun {def.nama.toLowerCase()}…</h1>
            <p>{teks(nilai, "topik").split("\n")[0]} · Kelas {teks(nilai, "kelas")}</p>
          </div>
          <button className="tombol" type="button" onClick={() => henti.current?.abort()}>
            Batalkan
          </button>
        </div>
        <div className="menulis" role="status">
          <span className="pena" />
          <span>{teksAI ? "Claude sedang menulis. Dokumen akan terbuka di editor setelah selesai." : "Menghubungi Claude…"}</span>
        </div>
        <div className="lembar-wadah">
          <div className="lembar" dangerouslySetInnerHTML={{ __html: kepala(jenis, nilai, app.profil) + markdownKeHtml(teksTunda) }} />
        </div>
      </>
    );
  }

  return (
    <form onSubmit={kirim} noValidate>
      <div className="kepala-hal">
        <div>
          <a className="kembali" href="#beranda">
            <Ikon nama="kembali" ukuran={16} /> Beranda
          </a>
          <h1>{def.nama}</h1>
          <p>{def.ringkas}</p>
        </div>
      </div>
      {pesanGalat && (
        <div className="galat" role="alert">
          {pesanGalat}
          {mode === "ai" && (
            <>
              {" "}
              <button type="button" className="tombol kecil" onClick={() => setMode("templat")}>
                Pakai templat saja
              </button>
            </>
          )}
        </div>
      )}
      <div className="kerja">
        <Formulir field={def.field} nilai={nilai} galat={galat} onUbah={ubah} />
        <aside className="panel-samping">
          <h3>Cara menyusun</h3>
          <div className="pilih-mode" role="radiogroup" aria-label="Cara menyusun">
            <label className={`mode${app.sumber ? "" : " mati"}`}>
              <input type="radio" name="mode" checked={mode === "ai"} disabled={!app.sumber} onChange={() => setMode("ai")} />
              <strong>Ditulis lengkap oleh AI</strong>
              <span>
                {app.sumber === "artefak"
                  ? "Claude menulis seluruh isi lewat akun Claude Anda. Sekitar 1–3 menit."
                  : app.sumber === "kunci"
                    ? "Claude menulis seluruh isi memakai kunci API Anda. Sekitar 1–3 menit."
                    : "Belum aktif. Masukkan kunci API di Pengaturan."}
              </span>
            </label>
            <label className="mode">
              <input type="radio" name="mode" checked={mode === "templat"} onChange={() => setMode("templat")} />
              <strong>Kerangka templat</strong>
              <span>Langsung jadi. Struktur lengkap, bagian yang perlu Anda isi disorot kuning.</span>
            </label>
          </div>
          <button className="tombol utama-aksi" type="submit">
            <Ikon nama={mode === "ai" ? "ai" : "tambah"} /> {mode === "ai" ? "Tulis dengan AI" : "Buat kerangka"}
          </button>
          {!app.sumber && (
            <a className="bantuan" href="#pengaturan">
              Aktifkan AI di Pengaturan
            </a>
          )}
          <span className="bantuan">Hasil selalu bisa Anda sunting sebelum diunduh. Periksa kembali kebenaran isi sebelum dipakai di kelas.</span>
        </aside>
      </div>
    </form>
  );
}
