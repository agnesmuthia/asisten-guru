import { Ikon } from "../components/Ikon";
import { tanggal, useAplikasi } from "../konteks";
import { JENIS, definisi } from "../lib/jenis";

function Ilustrasi() {
  // Lembar-lembar perangkat ajar bertumpuk di atas papan tulis.
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Tumpukan lembar modul ajar, LKPD, dan soal di atas papan tulis">
      <defs>
        <linearGradient id="cahaya" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a6a5f" />
          <stop offset="1" stopColor="#123832" />
        </linearGradient>
        <g id="baris">
          <rect width="96" height="5" rx="2.5" fill="#d9d4c7" />
        </g>
      </defs>
      <rect width="400" height="300" fill="url(#cahaya)" />
      <g stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="0" y1={i * 26} x2="400" y2={i * 26} />
        ))}
      </g>
      <text x="200" y="44" textAnchor="middle" fill="#eef4f1" fillOpacity="0.55" fontFamily="Fraunces Variable, Georgia, serif" fontSize="22" fontStyle="italic">
        a² + b² = c²
      </text>
      <ellipse cx="216" cy="268" rx="150" ry="14" fill="#000" opacity="0.22" />
      <g transform="translate(96 70) rotate(-8)">
        <rect width="150" height="196" rx="4" fill="#efe9dc" />
        <rect x="16" y="20" width="70" height="8" rx="4" fill="#16423c" opacity="0.5" />
        {[44, 58, 72, 86, 100].map((y) => (
          <use key={y} href="#baris" x="16" y={y} />
        ))}
      </g>
      <g transform="translate(168 58) rotate(5)">
        <rect width="150" height="196" rx="4" fill="#ffffff" />
        <rect x="16" y="20" width="84" height="9" rx="4.5" fill="#16423c" />
        <rect x="16" y="40" width="118" height="44" rx="3" fill="none" stroke="#c9c3b5" />
        <line x1="16" y1="62" x2="134" y2="62" stroke="#c9c3b5" />
        <line x1="62" y1="40" x2="62" y2="84" stroke="#c9c3b5" />
        {[100, 114, 128].map((y) => (
          <use key={y} href="#baris" x="16" y={y} />
        ))}
        <rect x="16" y="146" width="60" height="8" rx="2" fill="#fff1a6" />
        <circle cx="122" cy="168" r="14" fill="#e9a23b" />
        <path d="M115 168l5 5 9-10" stroke="#16423c" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(290 196) rotate(-38)">
        <rect width="104" height="12" rx="2" fill="#e9a23b" />
        <rect width="16" height="12" fill="#c98523" />
        <path d="M104 0l18 6-18 6z" fill="#efe0c0" />
        <path d="M116 4l6 2-6 2z" fill="#2b2b2b" />
      </g>
    </svg>
  );
}

export function Beranda() {
  const { profil, dokumen, memuat, sumber } = useAplikasi();
  const utama = definisi("modul");
  const lain = JENIS.filter((j) => j.id !== "modul");
  const sapaan = profil.namaGuru ? `Selamat datang, ${profil.namaGuru.split(" ")[0]}.` : "Selamat datang, Bapak/Ibu Guru.";

  return (
    <>
      <section className="sapa">
        <div>
          <h1>Mau menyiapkan apa untuk kelas hari ini?</h1>
          <p>
            {sapaan} Isi formulir singkat, dan perangkat ajar tersusun rapi sesuai Kurikulum Merdeka. Semua dokumen bisa disunting lalu diunduh sebagai Word.
            {sumber ? " AI aktif: isi dokumen ditulis lengkap oleh Claude." : " Tanpa AI, Anda mendapat kerangka lengkap dengan bagian isian yang disorot."}
          </p>
          <div className="rak">
            <a className="alat besar" href={`#buat-${utama.id}`}>
              <span className="ikon-bulat">
                <Ikon nama={utama.id} />
              </span>
              <strong>{utama.nama}</strong>
              <span>{utama.ringkas}</span>
            </a>
            {lain.map((j) => (
              <a className="alat" key={j.id} href={`#buat-${j.id}`}>
                <span className="ikon-bulat">
                  <Ikon nama={j.id} />
                </span>
                <strong>{j.nama}</strong>
                <span>{j.ringkas}</span>
              </a>
            ))}
          </div>
        </div>
        <div className="ilustrasi">
          <Ilustrasi />
        </div>
      </section>

      {!profil.sekolah && (
        <div className="catatan-profil">
          <p>
            <strong>Lengkapi profil sekali saja.</strong> Nama sekolah, nama Anda, dan kepala sekolah akan otomatis tercantum di kop dan kolom tanda tangan setiap dokumen.
          </p>
          <a className="tombol kecil" href="#pengaturan">
            Isi profil
          </a>
        </div>
      )}

      <div className="bagian-judul">
        <h2>Dokumen terakhir</h2>
        {dokumen.length > 0 && <a href="#arsip">Lihat semua ({dokumen.length})</a>}
      </div>
      {memuat ? (
        <p className="meta">Memuat arsip…</p>
      ) : dokumen.length === 0 ? (
        <div className="kosong">
          <strong>Belum ada dokumen.</strong>
          <span>Mulailah dari modul ajar: setelah jadi, LKPD dan soal untuk topik yang sama tinggal dibuat dengan isian yang serupa.</span>
          <a className="tombol utama-aksi" href="#buat-modul">
            <Ikon nama="tambah" /> Buat modul ajar
          </a>
        </div>
      ) : (
        <ul className="daftar-dok">
          {dokumen.slice(0, 6).map((d) => (
            <li key={d.id}>
              <span className="ikon-bulat" style={{ width: 40, height: 40 }}>
                <Ikon nama={d.jenis} ukuran={18} />
              </span>
              <div>
                <a className="judul" href={`#dok-${d.id}`}>
                  {d.judul}
                </a>
                <span className="meta">
                  {definisi(d.jenis).nama} · diubah {tanggal(d.diubah)} · {d.sumber === "ai" ? "ditulis AI" : "templat"}
                </span>
              </div>
              <div className="aksi-baris">
                <a className="tombol kecil hantu" href={`#dok-${d.id}`}>
                  Buka
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
