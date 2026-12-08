// Ikon garis 24px dengan ketebalan seragam.
const P: Record<string, string> = {
  beranda: "M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9",
  materi: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 7h8M8 11h6",
  modul: "M9 3h6v3H9zM7 4.5H5v17h14v-17h-2M8.5 11h7M8.5 15h7M8.5 19h4",
  lkpd: "M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h3M16.5 13.5l-4 4-.5 2 2-.5 4-4z",
  tugas: "M4 21V4M4 4h12l-2 4 2 4H4",
  evaluasi: "M9 6h11M9 12h11M9 18h11M4 5.5l1 1 2-2M4 11.5l1 1 2-2M4 17.5l1 1 2-2",
  arsip: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
  pengaturan: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  unduh: "M12 3v12M7 10l5 5 5-5M4 19h16",
  salin: "M9 9h11v11H9zM5 15H4V4h11v1",
  cetak: "M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z",
  hapus: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  ulang: "M4 4v6h6M20 20v-6h-6M5.6 15A7 7 0 0 0 19 13M18.4 9A7 7 0 0 0 5 11",
  ai: "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z",
  kembali: "M15 18l-6-6 6-6",
  tambah: "M12 5v14M5 12h14",
  sorot: "M5 12l4 4L19 6",
  lompat: "M5 12h14M13 6l6 6-6 6",
  duplikat: "M8 8h12v12H8zM4 16V4h12",
};

export function Ikon({ nama, ukuran = 20 }: { nama: string; ukuran?: number }) {
  return (
    <svg width={ukuran} height={ukuran} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[nama] ?? P.materi} />
    </svg>
  );
}
