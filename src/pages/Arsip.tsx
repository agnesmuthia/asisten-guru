import { useRef, useState } from "react";
import { Ikon } from "../components/Ikon";
import { tanggal, useAplikasi } from "../konteks";
import { bersihkan } from "../lib/doc";
import { unduh } from "../lib/ekspor";
import { JENIS, definisi } from "../lib/jenis";
import type { Dokumen, JenisDokumen } from "../lib/types";

export function Arsip() {
  const app = useAplikasi();
  const [cari, setCari] = useState("");
  const [saring, setSaring] = useState<JenisDokumen | "semua">("semua");
  const [hapusId, setHapusId] = useState<string | null>(null);
  const berkas = useRef<HTMLInputElement>(null);

  const q = cari.trim().toLowerCase();
  const tampil = app.dokumen.filter((d) => (saring === "semua" || d.jenis === saring) && (!q || d.judul.toLowerCase().includes(q)));

  async function cadangkan() {
    try {
      const data = JSON.stringify({ aplikasi: "asisten-guru", versi: 1, profil: app.profil, dokumen: app.dokumen }, null, 1);
      const tgl = new Date().toLocaleDateString("sv-SE");
      if ((await unduh(`cadangan-asisten-guru-${tgl}.json`, new Blob([data], { type: "application/json" }))) === "ok") {
        app.toast("Cadangan disimpan.");
      }
    } catch (err) {
      app.toast((err as Error).message);
    }
  }

  async function pulihkan(f: File) {
    try {
      const isi = JSON.parse(await f.text());
      const daftar: unknown[] = Array.isArray(isi?.dokumen) ? isi.dokumen : [];
      const valid = daftar.filter(
        (d): d is Dokumen =>
          !!d && typeof d === "object" && typeof (d as Dokumen).id === "string" && typeof (d as Dokumen).html === "string" && JENIS.some((j) => j.id === (d as Dokumen).jenis),
      );
      if (!valid.length) throw new Error("Berkas tidak berisi dokumen Asisten Guru.");
      for (const d of valid) {
        await app.simpanDok({
          ...d,
          judul: String(d.judul ?? "Tanpa judul"),
          html: bersihkan(d.html),
          input: d.input && typeof d.input === "object" ? d.input : {},
          sumber: d.sumber === "ai" ? "ai" : "templat",
          dibuat: Number(d.dibuat) || Date.now(),
          diubah: Number(d.diubah) || Date.now(),
        });
      }
      if (isi.profil && typeof isi.profil === "object" && !app.profil.sekolah) {
        await app.simpanProfil({ ...app.profil, ...isi.profil });
      }
      app.toast(`${valid.length} dokumen dipulihkan.`);
    } catch (err) {
      app.toast(err instanceof SyntaxError ? "Berkas bukan JSON yang valid." : (err as Error).message);
    }
  }

  return (
    <>
      <div className="kepala-hal">
        <div>
          <h1>Arsip dokumen</h1>
          <p>Semua perangkat ajar yang pernah Anda buat, tersimpan di {app.store.nama}.</p>
        </div>
        <div className="baris-aksi" style={{ marginTop: 0 }}>
          <button type="button" className="tombol kecil" onClick={cadangkan} disabled={!app.dokumen.length}>
            <Ikon nama="unduh" ukuran={16} /> Unduh cadangan
          </button>
          <button type="button" className="tombol kecil" onClick={() => berkas.current?.click()}>
            <Ikon nama="ulang" ukuran={16} /> Pulihkan
          </button>
          <input
            ref={berkas}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) pulihkan(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <div className="saring">
        <input type="search" placeholder="Cari judul atau topik…" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari dokumen" />
        <div className="chips" role="radiogroup" aria-label="Saring jenis">
          {[{ id: "semua" as const, namaPendek: "Semua" }, ...JENIS].map((j) => (
            <label className="chip" key={j.id}>
              <input type="radio" name="saring" checked={saring === j.id} onChange={() => setSaring(j.id)} />
              {j.namaPendek}
            </label>
          ))}
        </div>
      </div>

      {app.memuat ? (
        <p className="meta">Memuat arsip…</p>
      ) : tampil.length === 0 ? (
        <div className="kosong">
          <strong>{app.dokumen.length ? "Tidak ada yang cocok." : "Arsip masih kosong."}</strong>
          <span>{app.dokumen.length ? "Coba kata kunci lain atau pilih Semua." : "Dokumen yang Anda buat akan muncul di sini dan tersimpan otomatis."}</span>
          {!app.dokumen.length && (
            <a className="tombol utama-aksi" href="#beranda">
              <Ikon nama="tambah" /> Buat dokumen pertama
            </a>
          )}
        </div>
      ) : (
        <ul className="daftar-dok">
          {tampil.map((d) => (
            <li key={d.id}>
              <span className="ikon-bulat" style={{ width: 40, height: 40 }}>
                <Ikon nama={d.jenis} ukuran={18} />
              </span>
              <div>
                <a className="judul" href={`#dok-${d.id}`}>
                  {d.judul}
                </a>
                <span className="meta">
                  {definisi(d.jenis).nama} · diubah {tanggal(d.diubah)}
                </span>
              </div>
              <div className="aksi-baris">
                {hapusId === d.id ? (
                  <span className="konfirmasi">
                    Hapus?
                    <button
                      type="button"
                      className="tombol kecil bahaya"
                      onClick={async () => {
                        await app.hapusDok(d.id);
                        setHapusId(null);
                        app.toast("Dokumen dihapus.");
                      }}
                    >
                      Ya
                    </button>
                    <button type="button" className="tombol kecil hantu" onClick={() => setHapusId(null)}>
                      Batal
                    </button>
                  </span>
                ) : (
                  <>
                    <a className="tombol kecil" href={`#dok-${d.id}`}>
                      Buka
                    </a>
                    <button type="button" className="tombol kecil hantu" aria-label={`Hapus ${d.judul}`} onClick={() => setHapusId(d.id)}>
                      <Ikon nama="hapus" ukuran={16} />
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
