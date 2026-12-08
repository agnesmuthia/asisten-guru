import { useState } from "react";
import { useAplikasi } from "../konteks";
import { MODEL_AI } from "../lib/ai";
import { diArtefak } from "../lib/runtime";
import type { Profil } from "../lib/types";

const MEDAN_PROFIL: { key: keyof Profil; label: string; lebar: string; placeholder?: string }[] = [
  { key: "namaGuru", label: "Nama guru (beserta gelar)", lebar: "setengah", placeholder: "Contoh: Siti Aminah, S.Pd." },
  { key: "nip", label: "NIP / NUPTK", lebar: "setengah" },
  { key: "sekolah", label: "Nama sekolah", lebar: "setengah", placeholder: "Contoh: SMA Negeri 1 Contoh" },
  { key: "kota", label: "Kota / kabupaten (untuk tanda tangan)", lebar: "setengah" },
  { key: "kepalaSekolah", label: "Nama kepala sekolah", lebar: "setengah" },
  { key: "nipKepala", label: "NIP kepala sekolah", lebar: "setengah" },
  { key: "tahunAjaran", label: "Tahun ajaran", lebar: "sepertiga", placeholder: "2025/2026" },
];

export function Pengaturan() {
  const app = useAplikasi();
  const [profil, setProfil] = useState<Profil>(app.profil);
  const [kunci, setKunci] = useState(app.ai.apiKey);
  const [model, setModel] = useState(app.ai.model);
  const [lihat, setLihat] = useState(false);

  const simpanProfil = async (e: React.FormEvent) => {
    e.preventDefault();
    await app.simpanProfil(profil);
    app.toast("Profil disimpan.");
  };

  const simpanAI = (e: React.FormEvent) => {
    e.preventDefault();
    app.setAi({ apiKey: kunci.trim(), model });
    app.toast(kunci.trim() ? "Pengaturan AI disimpan." : "Kunci API dihapus.");
  };

  return (
    <>
      <div className="kepala-hal">
        <div>
          <h1>Pengaturan</h1>
          <p>Profil dipakai untuk kop dan kolom tanda tangan di setiap dokumen.</p>
        </div>
      </div>

      <form className="kartu" onSubmit={simpanProfil}>
        <h2>Profil guru dan sekolah</h2>
        <p>Disimpan di {app.store.nama}.</p>
        <div className="form-grid">
          {MEDAN_PROFIL.map((m) => (
            <div className={`medan ${m.lebar}`} key={m.key}>
              <label htmlFor={`p-${m.key}`}>{m.label}</label>
              <input id={`p-${m.key}`} type="text" value={profil[m.key]} placeholder={m.placeholder} onChange={(e) => setProfil({ ...profil, [m.key]: e.target.value })} />
            </div>
          ))}
        </div>
        <div className="baris-aksi">
          <button className="tombol utama-aksi" type="submit">
            Simpan profil
          </button>
        </div>
      </form>

      <form className="kartu" onSubmit={simpanAI}>
        <h2>Penulisan dengan AI</h2>
        {diArtefak() && app.sumber === "artefak" ? (
          <p>AI sudah aktif lewat akun Claude Anda; tidak perlu kunci API. Saat pertama kali menulis, Anda akan diminta memberi izin.</p>
        ) : (
          <>
            <p>
              Agar Claude menulis isi dokumen secara lengkap, masukkan kunci API Anthropic milik Anda. Kunci hanya disimpan di peramban ini dan dikirim langsung ke Anthropic,
              tidak ke server lain. Penggunaan API dikenai biaya oleh Anthropic sesuai pemakaian. Tanpa kunci, aplikasi tetap bisa membuat kerangka templat.
            </p>
            <div className="form-grid">
              <div className="medan setengah">
                <label htmlFor="ai-kunci">Kunci API Anthropic</label>
                <input id="ai-kunci" type={lihat ? "text" : "password"} autoComplete="off" spellCheck={false} placeholder="sk-ant-…" value={kunci} onChange={(e) => setKunci(e.target.value)} />
                <span className="bantuan">
                  Buat kunci di{" "}
                  <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">
                    console.anthropic.com
                  </a>
                  . Jangan pakai komputer bersama untuk menyimpan kunci.
                </span>
              </div>
              <div className="medan setengah">
                <label htmlFor="ai-model">Model</label>
                <select id="ai-model" value={model} onChange={(e) => setModel(e.target.value)}>
                  {MODEL_AI.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="baris-aksi">
              <button className="tombol utama-aksi" type="submit">
                Simpan pengaturan AI
              </button>
              <button className="tombol hantu" type="button" onClick={() => setLihat((x) => !x)}>
                {lihat ? "Sembunyikan kunci" : "Tampilkan kunci"}
              </button>
              {app.ai.apiKey && (
                <button
                  className="tombol hantu bahaya"
                  type="button"
                  onClick={() => {
                    setKunci("");
                    app.setAi({ apiKey: "", model });
                    app.toast("Kunci API dihapus dari peramban ini.");
                  }}
                >
                  Hapus kunci
                </button>
              )}
            </div>
          </>
        )}
      </form>
    </>
  );
}
