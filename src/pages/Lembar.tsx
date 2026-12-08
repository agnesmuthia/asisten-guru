import { useCallback, useEffect, useRef, useState } from "react";
import { Ikon } from "../components/Ikon";
import { tanggal, useAplikasi } from "../konteks";
import { bersihkan } from "../lib/doc";
import { keDocx, keHtmlMandiri, namaBerkas, salin, unduh } from "../lib/ekspor";
import { definisi } from "../lib/jenis";
import { diArtefak } from "../lib/runtime";
import type { Dokumen } from "../lib/types";

type Status = "tersimpan" | "menyimpan" | "belum" | "gagal";

export function Lembar({ id }: { id: string }) {
  const app = useAplikasi();
  const dok = app.dokumen.find((d) => d.id === id);
  const ref = useRef<HTMLDivElement>(null);
  const [judul, setJudul] = useState(dok?.judul ?? "");
  const [status, setStatus] = useState<Status>("tersimpan");
  const [sisaIsian, setSisaIsian] = useState(0);
  const [yakinHapus, setYakinHapus] = useState(false);
  const [sibuk, setSibuk] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const dokRef = useRef<Dokumen | undefined>(dok);
  dokRef.current = dok;

  const hitungIsian = useCallback(() => {
    setSisaIsian(ref.current?.querySelectorAll("mark").length ?? 0);
  }, []);

  // Isi editor hanya saat dokumen pertama kali dibuka, agar kursor tidak meloncat.
  useEffect(() => {
    if (ref.current && dok) {
      ref.current.innerHTML = dok.html;
      setJudul(dok.judul);
      hitungIsian();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, !!dok]);

  const simpanSekarang = useCallback(async () => {
    const d = dokRef.current;
    if (!d || !ref.current) return;
    setStatus("menyimpan");
    try {
      await app.simpanDok({ ...d, judul: judulRef.current.trim() || d.judul, html: bersihkan(ref.current.innerHTML), diubah: Date.now() });
      setStatus("tersimpan");
    } catch (err) {
      setStatus("gagal");
      app.toast((err as Error).message);
    }
  }, [app]);

  const judulRef = useRef(judul);
  judulRef.current = judul;

  const jadwalkan = useCallback(() => {
    setStatus("belum");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(simpanSekarang, 900);
  }, [simpanSekarang]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!dok) {
    return (
      <div className="kosong">
        <strong>{app.memuat ? "Memuat dokumen…" : "Dokumen tidak ditemukan."}</strong>
        {!app.memuat && <span>Mungkin sudah dihapus, atau tersimpan di perangkat lain.</span>}
        <a className="tombol" href="#arsip">
          Ke arsip
        </a>
      </div>
    );
  }

  const perintah = (cmd: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    jadwalkan();
    hitungIsian();
  };

  const lompatIsian = () => {
    const m = ref.current?.querySelector("mark");
    if (!m) return;
    m.scrollIntoView({ behavior: "smooth", block: "center" });
    const r = document.createRange();
    r.selectNodeContents(m);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(r);
    ref.current?.focus();
  };

  const hapusSorotan = () => {
    ref.current?.querySelectorAll("mark").forEach((m) => m.replaceWith(...Array.from(m.childNodes)));
    hitungIsian();
    jadwalkan();
  };

  const htmlKini = () => bersihkan(ref.current?.innerHTML ?? dok.html);

  async function jalankan(label: string, fn: () => Promise<void>) {
    setSibuk(label);
    try {
      await fn();
    } catch (err) {
      app.toast((err as Error).message || "Gagal.");
    } finally {
      setSibuk("");
    }
  }

  const keWord = () =>
    jalankan("word", async () => {
      const blob = await keDocx(htmlKini());
      if ((await unduh(namaBerkas(judul, "docx"), blob)) === "ok") app.toast("Berkas Word disimpan.");
    });

  const keHtml = () =>
    jalankan("html", async () => {
      const blob = new Blob([keHtmlMandiri(judul, htmlKini())], { type: "text/html" });
      if ((await unduh(namaBerkas(judul, "html"), blob)) === "ok") app.toast("Berkas HTML disimpan. Buka lalu cetak atau simpan sebagai PDF.");
    });

  const keSalin = () =>
    jalankan("salin", async () => {
      await salin(htmlKini(), ref.current?.innerText ?? "");
      app.toast("Tersalin. Tempel ke Word atau Google Docs.");
    });

  const buatUlang = () => {
    app.draf.current = dok.input;
    app.pergi(`buat-${dok.jenis}`);
  };

  const duplikat = async () => {
    const kini = Date.now();
    const baru: Dokumen = { ...dok, id: kini.toString(36) + Math.random().toString(36).slice(2, 6), judul: `${judul} (salinan)`, html: htmlKini(), dibuat: kini, diubah: kini };
    await app.simpanDok(baru);
    app.pergi(`dok-${baru.id}`);
    app.toast("Salinan dibuat.");
  };

  const teksStatus = { tersimpan: "Tersimpan", menyimpan: "Menyimpan…", belum: "Ada perubahan…", gagal: "Gagal menyimpan" }[status];

  return (
    <>
      <div className="kepala-hal">
        <div style={{ flex: "1 1 420px" }}>
          <a className="kembali" href="#arsip">
            <Ikon nama="kembali" ukuran={16} /> Arsip
          </a>
          <label className="bantuan" htmlFor="judul-dok" style={{ display: "block" }}>
            Judul di arsip
          </label>
          <input
            id="judul-dok"
            className="judul-input"
            type="text"
            value={judul}
            onChange={(e) => {
              setJudul(e.target.value);
              jadwalkan();
            }}
          />
          <p>
            {definisi(dok.jenis).nama} · {dok.sumber === "ai" ? "ditulis AI" : "kerangka templat"} · dibuat {tanggal(dok.dibuat)} ·{" "}
            <span role="status" aria-live="polite">
              {teksStatus}
            </span>
          </p>
        </div>
      </div>

      <div className="meja">
        <div>
          <div className="bilah-alat" role="toolbar" aria-label="Format teks">
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("formatBlock", "<h2>")} title="Judul bagian">
              H2
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("formatBlock", "<h3>")} title="Subjudul">
              H3
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("formatBlock", "<p>")} title="Paragraf biasa">
              ¶
            </button>
            <span className="pemisah" />
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("bold")} title="Tebal (Ctrl+B)">
              <b>B</b>
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("italic")} title="Miring (Ctrl+I)">
              <i>I</i>
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("underline")} title="Garis bawah (Ctrl+U)">
              <u>U</u>
            </button>
            <span className="pemisah" />
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("insertUnorderedList")} title="Daftar berpoin">
              • —
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("insertOrderedList")} title="Daftar bernomor">
              1. —
            </button>
            <span className="pemisah" />
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("undo")} title="Urungkan (Ctrl+Z)">
              ↶
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => perintah("redo")} title="Ulangi (Ctrl+Y)">
              ↷
            </button>
          </div>
          <div className="lembar-wadah tabel-gulir">
            <div
              ref={ref}
              className="lembar"
              contentEditable
              suppressContentEditableWarning
              spellCheck
              lang="id"
              aria-label="Isi dokumen, dapat disunting"
              onInput={() => {
                jadwalkan();
                hitungIsian();
              }}
              onBlur={() => {
                if (status === "belum") {
                  window.clearTimeout(timer.current);
                  simpanSekarang();
                }
              }}
            />
          </div>
        </div>

        <aside className="panel-dok" aria-label="Tindakan dokumen">
          {sisaIsian > 0 && (
            <div className="isian-info">
              <span>
                <b>{sisaIsian}</b> bagian bersorot kuning perlu Anda lengkapi.
              </span>
              <button type="button" className="tombol kecil" onClick={lompatIsian}>
                <Ikon nama="lompat" ukuran={16} /> Ke isian berikutnya
              </button>
              <button type="button" className="tombol kecil hantu" onClick={hapusSorotan}>
                <Ikon nama="sorot" ukuran={16} /> Hapus semua sorotan
              </button>
            </div>
          )}
          <button type="button" className="tombol utama-aksi" onClick={keWord} disabled={!!sibuk}>
            <Ikon nama="unduh" /> {sibuk === "word" ? "Menyiapkan…" : "Unduh Word (.docx)"}
          </button>
          {diArtefak() ? (
            <button type="button" className="tombol" onClick={keHtml} disabled={!!sibuk}>
              <Ikon nama="cetak" /> Unduh siap cetak (.html)
            </button>
          ) : (
            <button type="button" className="tombol" onClick={() => window.print()}>
              <Ikon nama="cetak" /> Cetak / simpan PDF
            </button>
          )}
          <button type="button" className="tombol" onClick={keSalin} disabled={!!sibuk}>
            <Ikon nama="salin" /> Salin ke Google Docs
          </button>
          <button type="button" className="tombol" onClick={buatUlang}>
            <Ikon nama="ulang" /> Buat ulang dari isian
          </button>
          <button type="button" className="tombol" onClick={duplikat}>
            <Ikon nama="duplikat" /> Duplikat
          </button>
          {yakinHapus ? (
            <span className="konfirmasi">
              Hapus dokumen ini?
              <button
                type="button"
                className="tombol kecil bahaya"
                onClick={async () => {
                  await app.hapusDok(dok.id);
                  app.toast("Dokumen dihapus.");
                  app.pergi("arsip");
                }}
              >
                Ya, hapus
              </button>
              <button type="button" className="tombol kecil hantu" onClick={() => setYakinHapus(false)}>
                Batal
              </button>
            </span>
          ) : (
            <button type="button" className="tombol hantu bahaya" onClick={() => setYakinHapus(true)}>
              <Ikon nama="hapus" /> Hapus
            </button>
          )}
          <span className="bantuan">Tersimpan otomatis di {app.store.nama}.</span>
        </aside>
      </div>
    </>
  );
}
