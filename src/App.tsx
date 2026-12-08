import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ikon } from "./components/Ikon";
import { KonteksAplikasi, type Aplikasi } from "./konteks";
import { sumberAI, type SumberAI } from "./lib/ai";
import { JENIS } from "./lib/jenis";
import { lokal, pengaturanAI, pilihPenyimpanan, simpanPengaturanAI, type Penyimpanan } from "./lib/simpan";
import { PROFIL_KOSONG, type Dokumen, type JenisDokumen, type NilaiForm, type PengaturanAI, type Profil } from "./lib/types";
import { Arsip } from "./pages/Arsip";
import { Beranda } from "./pages/Beranda";
import { Buat } from "./pages/Buat";
import { Lembar } from "./pages/Lembar";
import { Pengaturan } from "./pages/Pengaturan";

function hashKini(): string {
  return decodeURIComponent(window.location.hash.replace(/^#/, "")) || "beranda";
}

export default function App() {
  const [rute, setRute] = useState(hashKini);
  const [store, setStore] = useState<Penyimpanan>(lokal);
  const [profil, setProfil] = useState<Profil>(PROFIL_KOSONG);
  const [dokumen, setDokumen] = useState<Dokumen[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [ai, setAiState] = useState<PengaturanAI>(pengaturanAI);
  const [sumber, setSumber] = useState<SumberAI>(null);
  const [pesan, setPesan] = useState("");
  const draf = useRef<NilaiForm | null>(null);
  const timerToast = useRef<number | undefined>(undefined);

  useEffect(() => {
    const f = () => {
      setRute(hashKini());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  // Muat dari peramban dulu agar cepat, lalu pindah ke penyimpanan akun bila tersedia.
  useEffect(() => {
    let batal = false;
    const muat = async (s: Penyimpanan) => {
      const [p, d] = await Promise.all([s.profil(), s.daftar()]);
      if (batal) return;
      setStore(s);
      setProfil(p);
      setDokumen(d.sort((a, b) => b.diubah - a.diubah));
    };
    (async () => {
      await muat(lokal).catch(() => undefined);
      const terbaik = await pilihPenyimpanan();
      if (terbaik !== lokal) await muat(terbaik).catch(() => undefined);
      if (!batal) setMemuat(false);
    })();
    return () => {
      batal = true;
    };
  }, []);

  useEffect(() => {
    let batal = false;
    sumberAI(ai).then((s) => !batal && setSumber(s));
    return () => {
      batal = true;
    };
  }, [ai]);

  const toast = useCallback((m: string) => {
    setPesan(m);
    window.clearTimeout(timerToast.current);
    timerToast.current = window.setTimeout(() => setPesan(""), 3500);
  }, []);

  const pergi = useCallback((h: string) => {
    if (hashKini() === h) setRute(h);
    else window.location.hash = h;
  }, []);

  const app = useMemo<Aplikasi>(
    () => ({
      store,
      profil,
      async simpanProfil(p) {
        await store.simpanProfil(p);
        setProfil(p);
      },
      dokumen,
      memuat,
      async simpanDok(d) {
        await store.simpan(d);
        setDokumen((xs) => [d, ...xs.filter((x) => x.id !== d.id)].sort((a, b) => b.diubah - a.diubah));
      },
      async hapusDok(id) {
        await store.hapus(id);
        setDokumen((xs) => xs.filter((x) => x.id !== id));
      },
      ai,
      setAi(p) {
        simpanPengaturanAI(p);
        setAiState(p);
      },
      sumber,
      toast,
      pergi,
      draf,
    }),
    [store, profil, dokumen, memuat, ai, sumber, toast, pergi],
  );

  let halaman;
  let aktif = rute;
  if (rute.startsWith("buat-") && JENIS.some((j) => `buat-${j.id}` === rute)) {
    const jenis = rute.slice(5) as JenisDokumen;
    halaman = <Buat key={jenis} jenis={jenis} />;
  } else if (rute.startsWith("dok-")) {
    halaman = <Lembar key={rute} id={rute.slice(4)} />;
    aktif = "arsip";
  } else if (rute === "arsip") {
    halaman = <Arsip />;
  } else if (rute === "pengaturan") {
    halaman = <Pengaturan />;
  } else {
    halaman = <Beranda />;
    aktif = "beranda";
  }

  const tautan = (h: string, label: string, ikon: string, kelas?: string) => (
    <a key={h} href={`#${h}`} className={kelas} aria-current={aktif === h ? "page" : undefined}>
      <Ikon nama={ikon} />
      {label}
    </a>
  );

  return (
    <KonteksAplikasi.Provider value={app}>
      <div className="aplikasi">
        <nav className="papan" aria-label="Navigasi utama">
          <a className="merek" href="#beranda">
            <img src="./favicon.svg" width="40" height="40" alt="" />
            <span className="merek-nama">
              Asisten Guru
              <small>Perangkat ajar Kurikulum Merdeka</small>
            </span>
          </a>
          <div className="nav">
            {tautan("beranda", "Beranda", "beranda")}
            <span className="nav-label">Buat baru</span>
            {JENIS.map((j) => tautan(`buat-${j.id}`, j.namaPendek === "Evaluasi" ? "Evaluasi" : j.nama, j.id, "hanya-lebar"))}
            <span className="nav-label">Simpanan</span>
            {tautan("arsip", "Arsip", "arsip")}
            {tautan("pengaturan", "Pengaturan", "pengaturan")}
          </div>
          <div className="papan-kaki">
            <span className="status-ai">
              <span className={`titik${sumber ? " nyala" : ""}`} />
              {sumber === "artefak" ? "AI aktif (akun Claude)" : sumber === "kunci" ? "AI aktif (kunci API)" : "Mode templat"}
            </span>
          </div>
        </nav>
        <main className="utama" id="isi">
          {halaman}
        </main>
      </div>
      {pesan && (
        <div className="toast" role="status">
          {pesan}
        </div>
      )}
    </KonteksAplikasi.Provider>
  );
}
