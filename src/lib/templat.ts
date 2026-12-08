// Penyusun dokumen tanpa AI: struktur lengkap sesuai kaidah, dengan bagian yang
// perlu dilengkapi guru disorot kuning.
import { GARIS, e, ph } from "./doc";
import { angka, daftar, teks } from "./jenis";
import { MODEL_PEMBELAJARAN } from "./kurikulum";
import type { JenisDokumen, NilaiForm } from "./types";

const h2 = (s: string) => `<h2>${e(s)}</h2>`;
const h3 = (s: string) => `<h3>${e(s)}</h3>`;
const p = (html: string) => `<p>${html}</p>`;
const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
const ol = (items: string[]) => `<ol>${items.map((i) => `<li>${i}</li>`).join("")}</ol>`;
const garis = (n = 2) => Array.from({ length: n }, () => `<p class="garis">${GARIS}</p>`).join("");

function tabel(kepala: string[], isi: string[][]): string {
  return (
    `<table><thead><tr>${kepala.map((k) => `<th>${e(k)}</th>`).join("")}</tr></thead>` +
    `<tbody>${isi.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`
  );
}

function tujuanDari(v: NilaiForm): string[] {
  const t = daftar(v, "tujuan");
  if (t.length) return t.map(e);
  const topik = e(teks(v, "topik").split("\n")[0]);
  return [
    `Peserta didik mampu menjelaskan konsep ${topik} dengan bahasanya sendiri.`,
    `Peserta didik mampu menerapkan konsep ${topik} untuk menyelesaikan permasalahan kontekstual.`,
    `Peserta didik mampu menganalisis dan mengomunikasikan hasil penyelidikan tentang ${topik}.`,
  ];
}

function subtopikDari(v: NilaiForm): string[] {
  const s = daftar(v, "subtopik");
  if (s.length) return s;
  const t = teks(v, "topik");
  return [`Konsep dasar ${t}`, `Prinsip dan karakteristik ${t}`, `Penerapan ${t}`];
}

// ---------------------------------------------------------------- Materi ajar
function materi(v: NilaiForm): string {
  const topik = teks(v, "topik");
  const sub = subtopikDari(v);
  const ikut = new Set(daftar(v, "sertakan"));
  const dalam = teks(v, "kedalaman");
  const jumlahParagraf = dalam === "Ringkas" ? 1 : dalam === "Mendalam" ? 3 : 2;
  const out: string[] = [];

  out.push(h2("A. Tujuan Pembelajaran"), p("Setelah mempelajari materi ini, peserta didik diharapkan:"), ol(tujuanDari(v)));

  if (ikut.has("Peta konsep")) {
    out.push(h2("B. Peta Konsep"), `<ul><li><strong>${e(topik)}</strong>${ul(sub.map(e))}</li></ul>`);
  }

  out.push(
    h2("Pendahuluan"),
    p(
      `Pernahkah kamu memperhatikan peristiwa di sekitarmu yang berkaitan dengan <strong>${e(topik)}</strong>? ` +
        ph("Tuliskan satu fenomena sehari-hari yang dekat dengan siswa sebagai pemantik."),
    ),
    p(`Pada bahan ajar ini, kamu akan mempelajari ${sub.map(e).join(", ")}. Bacalah setiap bagian dengan saksama dan kerjakan latihannya.`),
  );

  out.push(h2("Uraian Materi"));
  sub.forEach((s, i) => {
    out.push(h3(`${i + 1}. ${s}`));
    out.push(p(`<strong>Pengertian.</strong> ${ph(`Tuliskan definisi ${s} beserta sumbernya.`)}`));
    for (let k = 0; k < jumlahParagraf; k++) {
      out.push(p(ph(k === 0 ? `Uraikan penjelasan inti tentang ${s}: ciri, rumus, atau prinsip utamanya.` : `Tambahkan penjelasan lanjutan, gambar, atau tabel pendukung tentang ${s}.`)));
    }
    out.push(p(`<strong>Contoh.</strong> ${ph(`Berikan satu contoh konkret ${s}.`)}`));
  });

  if (ikut.has("Kaitan dengan kehidupan sehari-hari")) {
    out.push(
      h2("Kaitan dengan Kehidupan Sehari-hari"),
      ul([
        ph(`Contoh penerapan ${topik} di rumah atau sekolah.`),
        ph(`Contoh penerapan ${topik} di lingkungan sekitar atau daerah setempat.`),
        ph(`Profesi atau teknologi yang memanfaatkan ${topik}.`),
      ]),
    );
  }

  if (ikut.has("Contoh soal dan pembahasan")) {
    out.push(h2("Contoh Soal dan Pembahasan"));
    for (let i = 1; i <= 2; i++) {
      out.push(
        p(`<strong>Contoh ${i}.</strong> ${ph("Tuliskan soal.")}`),
        p(`<em>Pembahasan:</em> ${ph("Tuliskan langkah penyelesaian secara runtut.")}`),
      );
    }
  }

  out.push(h2("Rangkuman"), ul(sub.map((s) => `${e(s)}: ${ph("inti gagasan dalam satu kalimat.")}`)));

  if (ikut.has("Glosarium")) {
    out.push(
      h2("Glosarium"),
      tabel(["Istilah", "Arti"], [
        [ph("Istilah 1"), ph("Arti")],
        [ph("Istilah 2"), ph("Arti")],
        [ph("Istilah 3"), ph("Arti")],
      ]),
    );
  }

  if (ikut.has("Latihan mandiri")) {
    out.push(
      h2("Latihan Mandiri"),
      p("Jawablah pertanyaan berikut dengan tepat!"),
      ol([
        `Jelaskan dengan bahasamu sendiri apa yang dimaksud dengan ${e(sub[0])}!`,
        `Berikan dua contoh ${e(topik)} yang kamu temui dalam kehidupan sehari-hari!`,
        `Apa perbedaan ${e(sub[0])} dan ${e(sub[1] ?? sub[0])}? Jelaskan!`,
        ph("Soal penerapan/hitungan."),
        ph("Soal analisis atau studi kasus (HOTS)."),
      ]),
    );
  }

  if (ikut.has("Daftar pustaka")) {
    out.push(
      h2("Daftar Pustaka"),
      ul([
        `Kementerian Pendidikan Dasar dan Menengah. ${ph("Tahun")}. <em>Buku Siswa ${e(teks(v, "mapel"))} untuk SMA/SMK Kelas ${e(teks(v, "kelas"))}</em>. Jakarta: Pusat Perbukuan.`,
        ph("Sumber pendukung lain (buku, jurnal, atau laman web resmi)."),
      ]),
    );
  }
  return out.join("");
}

// ----------------------------------------------------------------- Modul ajar
function cariModel(nama: string) {
  return MODEL_PEMBELAJARAN.find((m) => m.nama === nama) ?? MODEL_PEMBELAJARAN[0];
}

function bagiTiga<T>(arr: T[]): [T[], T[], T[]] {
  const n = arr.length;
  const a = Math.max(1, Math.round(n / 3));
  const c = Math.max(1, Math.round(n / 4));
  return [arr.slice(0, a), arr.slice(a, n - c), arr.slice(n - c)];
}

/** "2 × 45 menit" → 90; "90 menit" → 90. */
function menitDari(alokasi: string): number {
  const angkaList = (alokasi.match(/\d+/g) ?? []).map(Number);
  if (!angkaList.length) return 90;
  return /[×x*]/i.test(alokasi) && angkaList.length >= 2 ? angkaList[0] * angkaList[1] : angkaList[0];
}

function kegiatanPertemuan(v: NilaiForm, ke: number, totalPertemuan: number, mendalam: boolean): string {
  const model = cariModel(teks(v, "model"));
  const topik = e(teks(v, "topik"));
  const inti = Math.max(10, menitDari(teks(v, "alokasi")) - 20);
  const out: string[] = [];
  out.push(h3(totalPertemuan > 1 ? `Pertemuan ${ke} (${e(teks(v, "alokasi"))})` : `Pertemuan (${e(teks(v, "alokasi"))})`));

  const awal = [
    "Guru membuka pembelajaran dengan salam, berdoa bersama, dan memeriksa kehadiran peserta didik.",
    "Peserta didik diajak menenangkan diri sejenak (latihan napas 1 menit) agar siap belajar.",
    `Apersepsi: guru mengaitkan ${topik} dengan pengalaman peserta didik melalui pertanyaan pemantik: ${ph("Tuliskan pertanyaan pemantik.")}`,
    "Guru menyampaikan tujuan pembelajaran dan manfaatnya bagi kehidupan peserta didik.",
  ];
  const penutup = [
    "Peserta didik bersama guru menyimpulkan pokok-pokok pembelajaran.",
    "Peserta didik menuliskan refleksi singkat: apa yang dipelajari, yang masih membingungkan, dan rencana belajar selanjutnya.",
    "Guru memberikan umpan balik dan menginformasikan kegiatan pertemuan berikutnya.",
    "Pembelajaran ditutup dengan doa dan salam.",
  ];

  if (mendalam) {
    const [memahami, mengaplikasi, merefleksi] = bagiTiga(model.sintaks);
    out.push(p(`<strong>Kegiatan Awal</strong> (berkesadaran, ± 10 menit)`), ol(awal));
    out.push(p(`<strong>Kegiatan Inti</strong> (± ${inti} menit) — sintaks ${e(model.nama)}`));
    out.push(p(`<em>Memahami</em> (berkesadaran, bermakna)`), ol(memahami.map((s) => `<strong>${e(s)}:</strong> ${ph("Uraikan aktivitas guru dan peserta didik.")}`)));
    out.push(p(`<em>Mengaplikasi</em> (bermakna, menggembirakan)`), ol(mengaplikasi.map((s) => `<strong>${e(s)}:</strong> ${ph("Uraikan aktivitas guru dan peserta didik.")}`)));
    out.push(p(`<em>Merefleksi</em> (berkesadaran)`), ol(merefleksi.map((s) => `<strong>${e(s)}:</strong> ${ph("Uraikan aktivitas guru dan peserta didik.")}`)));
    out.push(p(`<strong>Kegiatan Penutup</strong> (± 10 menit)`), ol(penutup));
  } else {
    out.push(p("<strong>Pendahuluan</strong> (± 10 menit)"), ol(awal));
    out.push(
      p(`<strong>Kegiatan Inti</strong> (± ${inti} menit) — sintaks ${e(model.nama)}`),
      tabel(
        ["Sintaks", "Kegiatan guru", "Kegiatan peserta didik"],
        model.sintaks.map((s) => [`<strong>${e(s)}</strong>`, ph("Aktivitas guru"), ph("Aktivitas peserta didik")]),
      ),
    );
    out.push(p("<strong>Penutup</strong> (± 10 menit)"), ol(penutup));
  }
  return out.join("");
}

function modul(v: NilaiForm): string {
  const mendalam = teks(v, "format").startsWith("Perencanaan");
  const topik = teks(v, "topik");
  const dimensi = daftar(v, "dimensi");
  const pertemuan = Math.min(6, Math.max(1, angka(v, "pertemuan") || 1));
  const model = cariModel(teks(v, "model"));
  const siswa = teks(v, "siswa");
  const sarana = daftar(v, "sarana");
  const cp = teks(v, "cp");
  const out: string[] = [];

  const kegiatan = Array.from({ length: pertemuan }, (_, i) => kegiatanPertemuan(v, i + 1, pertemuan, mendalam)).join("");
  const rubrikDimensi = tabel(
    ["Dimensi", "4 — Sangat baik", "3 — Baik", "2 — Cukup", "1 — Perlu bimbingan"],
    (dimensi.length ? dimensi : ["Penalaran Kritis"]).map((d) => [
      `<strong>${e(d)}</strong>`,
      "Selalu menunjukkan perilaku secara mandiri dan konsisten",
      "Sering menunjukkan perilaku",
      "Kadang-kadang menunjukkan perilaku",
      "Belum menunjukkan perilaku, perlu pendampingan",
    ]),
  );

  if (mendalam) {
    out.push(h2("A. Identifikasi"));
    out.push(h3("Peserta Didik"), p(siswa ? e(siswa) : ph("Jelaskan kesiapan belajar, minat, latar belakang, dan kebutuhan belajar peserta didik.")));
    out.push(h3("Materi Pelajaran"), p(`${e(topik)}. ${ph("Jelaskan jenis pengetahuan yang dicapai, relevansinya dengan kehidupan nyata, dan tingkat kesulitannya.")}`));
    out.push(h3("Dimensi Profil Lulusan"), dimensi.length ? ul(dimensi.map(e)) : p(ph("Pilih dimensi profil lulusan.")));

    out.push(h2("B. Desain Pembelajaran"));
    out.push(h3("Capaian Pembelajaran"), p(cp ? e(cp) : ph("Tempelkan capaian pembelajaran elemen yang relevan.")));
    out.push(h3("Lintas Disiplin Ilmu"), p(ph("Sebutkan mata pelajaran lain yang terkait, misalnya Matematika, Bahasa Indonesia.")));
    out.push(h3("Tujuan Pembelajaran"), ol(tujuanDari(v)));
    out.push(h3("Topik Pembelajaran"), p(e(topik)));
    out.push(h3("Praktik Pedagogis"), p(`Model ${e(model.nama)} dengan sintaks: ${model.sintaks.map(e).join("; ")}.`));
    out.push(
      h3("Kemitraan Pembelajaran"),
      ul(["Guru mata pelajaran lain untuk keterkaitan lintas disiplin.", "Orang tua/wali untuk pendampingan belajar di rumah.", ph("Narasumber, komunitas, atau lembaga setempat.")]),
    );
    out.push(
      h3("Lingkungan Pembelajaran"),
      ul([
        `<strong>Ruang fisik:</strong> ${ph("Ruang kelas dengan penataan kelompok / laboratorium / luar kelas.")}`,
        `<strong>Ruang virtual:</strong> ${ph("Google Classroom, LMS sekolah, atau grup kelas.")}`,
        "<strong>Budaya belajar:</strong> saling menghargai pendapat, berani bertanya, dan bekerja sama.",
      ]),
    );
    out.push(h3("Pemanfaatan Digital"), sarana.length ? ul(sarana.map(e)) : p(ph("Video pembelajaran, simulasi daring, kuis interaktif, dsb.")));

    out.push(h2("C. Pengalaman Belajar"), kegiatan);

    out.push(h2("D. Asesmen Pembelajaran"));
    out.push(
      tabel(
        ["Jenis", "Teknik", "Instrumen"],
        [
          ["<strong>Asesmen awal</strong> (diagnostik)", "Pertanyaan lisan / kuis singkat", ph("Tiga pertanyaan pemetaan pemahaman awal")],
          ["<strong>Asesmen proses</strong> (formatif)", "Observasi, penilaian LKPD, penilaian antarteman", "Lembar observasi dan rubrik (lampiran)"],
          ["<strong>Asesmen akhir</strong> (sumatif)", "Tes tertulis / produk / presentasi", ph("Soal atau tugas akhir beserta rubrik")],
        ],
      ),
    );
    out.push(h2("Lampiran"), h3("Rubrik Observasi Dimensi Profil Lulusan"), rubrikDimensi);
    out.push(h3("Pengayaan dan Remedial"), ul([
      `<strong>Pengayaan:</strong> peserta didik yang telah mencapai tujuan mengerjakan ${ph("tugas eksplorasi atau soal HOTS")}.`,
      `<strong>Remedial:</strong> peserta didik yang belum mencapai tujuan mendapat bimbingan ulang dengan ${ph("strategi/media berbeda")} dan tes ulang.`,
    ]));
  } else {
    out.push(h2("A. Informasi Umum"));
    out.push(h3("Kompetensi Awal"), p(ph(`Pengetahuan/keterampilan yang perlu dimiliki sebelum mempelajari ${topik}.`)));
    out.push(h3("Profil Pelajar / Dimensi Profil Lulusan"), dimensi.length ? ul(dimensi.map(e)) : p(ph("Pilih dimensi.")));
    out.push(h3("Sarana dan Prasarana"), sarana.length ? ul(sarana.map(e)) : p(ph("Proyektor, laptop, LKPD, buku siswa.")));
    out.push(h3("Target Peserta Didik"), p(siswa ? e(siswa) : "Peserta didik reguler/tipikal; peserta didik dengan kesulitan belajar; peserta didik dengan pencapaian tinggi."));
    out.push(h3("Model Pembelajaran"), p(`${e(model.nama)}, tatap muka.`));

    out.push(h2("B. Komponen Inti"));
    out.push(h3("Tujuan Pembelajaran"), ol(tujuanDari(v)));
    out.push(h3("Pemahaman Bermakna"), p(ph(`Manfaat mempelajari ${topik} bagi kehidupan peserta didik.`)));
    out.push(h3("Pertanyaan Pemantik"), ol([ph("Pertanyaan pemantik 1"), ph("Pertanyaan pemantik 2")]));
    out.push(h3("Kegiatan Pembelajaran"), kegiatan);
    out.push(h3("Asesmen"), ul([
      "<strong>Diagnostik:</strong> pertanyaan lisan di awal pembelajaran.",
      "<strong>Formatif:</strong> observasi diskusi, penilaian LKPD, dan rubrik dimensi profil (lampiran).",
      `<strong>Sumatif:</strong> ${ph("tes tertulis / produk")}.`,
    ]));
    out.push(h3("Pengayaan dan Remedial"), ul([
      `<strong>Pengayaan:</strong> ${ph("tugas eksplorasi atau soal HOTS")}.`,
      `<strong>Remedial:</strong> ${ph("bimbingan ulang dengan media berbeda dan tes ulang")}.`,
    ]));
    out.push(h3("Refleksi Guru dan Peserta Didik"), ol([
      "Apakah tujuan pembelajaran tercapai? Bagian mana yang perlu diperbaiki?",
      "Kesulitan apa yang dialami peserta didik dan bagaimana mengatasinya?",
      "Bagian mana yang paling kamu sukai dari pembelajaran hari ini? (peserta didik)",
    ]));
    out.push(h2("C. Lampiran"), h3("Rubrik Observasi Dimensi Profil Lulusan"), rubrikDimensi);
    out.push(h3("Glosarium"), p(ph("Istilah penting dan artinya.")), h3("Daftar Pustaka"), p(ph("Buku siswa, buku guru, dan sumber lain.")));
  }
  return out.join("");
}

// ----------------------------------------------------------------------- LKPD
function kegiatanLkpd(jenis: string, i: number, topik: string): string {
  const out: string[] = [h3(`Kegiatan ${i}: ${jenis.split(" / ")[0]}`)];
  const kolomTabel = (k: string[], n = 4) => tabel(k, Array.from({ length: n }, (_, r) => [String(r + 1), ...k.slice(1).map(() => "&nbsp;")]));
  if (jenis.startsWith("Eksperimen")) {
    out.push(p("<strong>Langkah kerja:</strong>"), ol([ph("Langkah 1"), ph("Langkah 2"), ph("Langkah 3"), "Catat hasil pengamatan pada tabel."]));
    out.push(p("<strong>Tabel pengamatan:</strong>"), kolomTabel(["No", "Perlakuan / variabel", "Hasil pengamatan", "Keterangan"]));
    out.push(p("<strong>Pertanyaan analisis:</strong>"), ol([`Bagaimana pola hasil pengamatanmu? ${garis(1)}`, `Faktor apa yang memengaruhi hasil percobaan? ${garis(1)}`]));
  } else if (jenis.startsWith("Diskusi")) {
    out.push(p(`<strong>Bacalah stimulus berikut:</strong> ${ph(`Teks, gambar, atau berita singkat tentang ${topik}.`)}`));
    out.push(p("<strong>Diskusikan bersama kelompokmu:</strong>"), ol([`${ph("Pertanyaan pemahaman")} ${garis(2)}`, `${ph("Pertanyaan analisis")} ${garis(2)}`, `${ph("Pertanyaan pendapat/solusi")} ${garis(2)}`]));
  } else if (jenis.startsWith("Studi")) {
    out.push(p(`<strong>Kasus:</strong> ${ph(`Uraikan kasus nyata yang berkaitan dengan ${topik}.`)}`));
    out.push(tabel(["Pertanyaan", "Jawaban"], [
      ["Apa masalah utama dalam kasus tersebut?", "&nbsp;"],
      ["Apa penyebabnya? Hubungkan dengan konsep yang dipelajari.", "&nbsp;"],
      ["Apa dampaknya jika tidak diatasi?", "&nbsp;"],
      ["Solusi apa yang kamu usulkan? Berikan alasannya.", "&nbsp;"],
    ]));
  } else if (jenis.startsWith("Pengamatan")) {
    out.push(p(`<strong>Objek pengamatan:</strong> ${ph("Objek/lokasi yang diamati")}`));
    out.push(kolomTabel(["No", "Aspek yang diamati", "Hasil pengamatan", "Catatan"]));
    out.push(p("<strong>Analisis:</strong> Apa yang dapat kamu simpulkan dari pengamatan tersebut?"), garis(2));
  } else if (jenis.startsWith("Proyek")) {
    out.push(p(`<strong>Tantangan:</strong> ${ph(`Rumuskan produk sederhana terkait ${topik}.`)}`));
    out.push(p("<strong>Rencana kerja dan pembagian tugas:</strong>"), tabel(["Nama anggota", "Tugas", "Target selesai"], [["&nbsp;", "&nbsp;", "&nbsp;"], ["&nbsp;", "&nbsp;", "&nbsp;"], ["&nbsp;", "&nbsp;", "&nbsp;"]]));
    out.push(p("<strong>Deskripsi produk:</strong>"), garis(3));
  } else {
    out.push(p(`<strong>Contoh:</strong> ${ph("Soal contoh beserta penyelesaian bertahap.")}`));
    out.push(p("<strong>Ayo berlatih:</strong>"), ol([1, 2, 3].map((n) => `${ph(`Soal ${n}`)}<br>Diketahui: ${GARIS}<br>Ditanya: ${GARIS}<br>Jawab: ${GARIS}`)));
  }
  return out.join("");
}

function lkpd(v: NilaiForm): string {
  const topik = teks(v, "topik");
  const jenis = teks(v, "jenis");
  const kelompok = teks(v, "mode") === "Kelompok";
  const n = Math.min(5, Math.max(1, angka(v, "kegiatan") || 1));
  const alat = daftar(v, "alat");
  const out: string[] = [];

  out.push(tabel(
    ["Identitas", ""],
    kelompok
      ? [["Nama kelompok", "&nbsp;"], ["Anggota", "1. <br>2. <br>3. <br>4. "], ["Kelas", e(teks(v, "kelas"))], ["Tanggal", "&nbsp;"]]
      : [["Nama", "&nbsp;"], ["No. absen", "&nbsp;"], ["Kelas", e(teks(v, "kelas"))], ["Tanggal", "&nbsp;"]],
  ));
  out.push(h2("Tujuan Pembelajaran"), ol(tujuanDari(v)));
  out.push(h2("Petunjuk"), ol([
    "Berdoalah sebelum memulai kegiatan.",
    "Bacalah setiap petunjuk dan langkah kegiatan dengan teliti.",
    kelompok ? "Kerjakan bersama kelompokmu; pastikan setiap anggota berperan aktif." : "Kerjakan secara mandiri dan jujur.",
    "Tanyakan kepada guru jika ada hal yang belum jelas.",
    `Selesaikan dalam waktu ${e(teks(v, "alokasi") || "yang ditentukan")} dan kumpulkan kepada guru.`,
  ]));
  if (alat.length || jenis.startsWith("Eksperimen")) {
    out.push(h2("Alat dan Bahan"), ul(alat.length ? alat.map(e) : [ph("Alat 1"), ph("Bahan 1")]));
  }
  out.push(h2("Ringkasan Materi"), p(ph(`Ringkasan singkat konsep ${topik} (3–5 kalimat) sebagai bekal mengerjakan LKPD.`)));
  out.push(h2("Kegiatan"));
  for (let i = 1; i <= n; i++) out.push(kegiatanLkpd(jenis, i, topik));
  out.push(h2("Kesimpulan"), p(`Tuliskan kesimpulan yang kamu peroleh tentang ${e(topik)}:`), garis(3));
  out.push(h2("Refleksi"), tabel(["Pernyataan", "Ya", "Belum"], [
    [`Saya memahami konsep ${e(topik)}.`, "", ""],
    ["Saya dapat menyelesaikan semua kegiatan dengan baik.", "", ""],
    [kelompok ? "Saya berkontribusi aktif dalam kelompok." : "Saya mengerjakan secara mandiri.", "", ""],
  ]), p("Bagian yang masih membingungkan bagi saya:"), garis(1));
  out.push(h2("Penilaian Guru"), tabel(["Aspek", "Skor (1–4)"], [["Ketepatan jawaban", ""], ["Kelengkapan kegiatan", ""], ["Kerja sama / kemandirian", ""], ["Kerapian", ""]]), p("Nilai = (jumlah skor ÷ 16) × 100 = ……… &nbsp;&nbsp; Paraf guru: ………"));
  return out.join("");
}

// ---------------------------------------------------------------------- Tugas
const LANGKAH_TUGAS: Record<string, string[]> = {
  "Proyek": ["Tentukan pertanyaan atau masalah yang ingin diselesaikan.", "Susun rencana kerja dan jadwal.", "Kumpulkan informasi dari minimal tiga sumber terpercaya.", "Buat produk atau solusi.", "Uji dan perbaiki produk berdasarkan masukan.", "Presentasikan hasil dan refleksikan prosesnya."],
  "Makalah / Laporan": ["Tentukan judul dan rumusan masalah.", "Kumpulkan sumber (buku, jurnal, laman resmi).", "Susun kerangka: pendahuluan, pembahasan, penutup.", "Tulis isi dengan bahasa Indonesia baku dan cantumkan sumber kutipan.", "Periksa ejaan dan format sebelum dikumpulkan."],
  "Presentasi": ["Pahami topik dan tentukan pesan utama.", "Susun 8–12 salindia yang ringkas dan bergambar.", "Latih penyampaian sesuai waktu yang ditentukan.", "Siapkan jawaban untuk pertanyaan audiens.", "Presentasikan dengan percaya diri."],
  "Poster / Infografis": ["Tentukan pesan utama dan sasaran pembaca.", "Kumpulkan data/fakta pendukung beserta sumbernya.", "Buat sketsa tata letak.", "Desain poster dengan judul jelas, visual menarik, dan teks singkat.", "Cantumkan sumber dan nama pembuat."],
  "Video Pendek": ["Tentukan ide dan pesan utama.", "Tulis naskah dan papan cerita (storyboard).", "Rekam video dengan pencahayaan dan suara yang jelas.", "Sunting video (durasi 2–5 menit) dan tambahkan keterangan.", "Unggah atau kumpulkan sesuai instruksi guru."],
  "Portofolio": ["Kumpulkan seluruh hasil kerja terkait topik.", "Pilih karya terbaik dan beri keterangan.", "Tulis refleksi perkembangan belajarmu.", "Susun portofolio dengan rapi dan berurutan."],
  "Esai": ["Pahami pertanyaan esai.", "Tentukan argumen utama (tesis).", "Kembangkan 3 paragraf isi dengan bukti pendukung.", "Tulis kesimpulan yang menegaskan argumen.", "Periksa ejaan dan tanda baca."],
  "Latihan Soal (Pekerjaan Rumah)": ["Baca kembali materi pada buku/catatan.", "Kerjakan soal secara mandiri dengan langkah penyelesaian lengkap.", "Periksa kembali jawabanmu.", "Kumpulkan tepat waktu."],
};

const KRITERIA_TUGAS: Record<string, string[]> = {
  "Proyek": ["Perencanaan", "Penguasaan konsep", "Kualitas produk", "Kerja sama", "Presentasi"],
  "Makalah / Laporan": ["Isi dan penguasaan konsep", "Sistematika", "Penggunaan sumber", "Bahasa dan ejaan"],
  "Presentasi": ["Penguasaan materi", "Kejelasan penyampaian", "Media presentasi", "Kemampuan menjawab pertanyaan"],
  "Poster / Infografis": ["Ketepatan isi", "Kreativitas desain", "Keterbacaan", "Pencantuman sumber"],
  "Video Pendek": ["Ketepatan isi", "Kreativitas", "Kualitas gambar dan suara", "Kesesuaian durasi"],
  "Portofolio": ["Kelengkapan", "Kualitas karya", "Refleksi", "Kerapian"],
  "Esai": ["Argumen", "Bukti pendukung", "Struktur", "Bahasa"],
  "Latihan Soal (Pekerjaan Rumah)": ["Ketepatan jawaban", "Langkah penyelesaian", "Kerapian", "Ketepatan waktu"],
};

function tugas(v: NilaiForm): string {
  const topik = teks(v, "topik");
  const bentuk = teks(v, "bentuk") || "Proyek";
  const kelompok = teks(v, "mode") === "Kelompok";
  const produk = teks(v, "produk");
  const tenggat = teks(v, "tenggat");
  const kriteria = KRITERIA_TUGAS[bentuk] ?? KRITERIA_TUGAS["Proyek"];
  const out: string[] = [];

  out.push(tabel(["Keterangan", ""], [
    ["Bentuk tugas", e(bentuk)],
    ["Dikerjakan", kelompok ? "Berkelompok (3–5 orang)" : "Individu"],
    ["Batas pengumpulan", tenggat ? e(tenggat) : ph("Tanggal / waktu")],
    ["Produk", produk ? e(produk) : ph("Produk yang dikumpulkan")],
  ]));
  out.push(h2("Tujuan"), ol(tujuanDari(v)));
  out.push(h2("Deskripsi Tugas"), p(`${kelompok ? "Bersama kelompokmu, buatlah" : "Buatlah"} ${e(bentuk.toLowerCase())} tentang <strong>${e(topik)}</strong>. ${ph("Jelaskan konteks atau masalah nyata yang menjadi fokus tugas.")}`));
  out.push(h2("Langkah Pengerjaan"), ol((LANGKAH_TUGAS[bentuk] ?? LANGKAH_TUGAS["Proyek"]).map(e)));
  if (kelompok) {
    out.push(h2("Pembagian Peran"), tabel(["Peran", "Nama", "Tanggung jawab"], [
      ["Ketua", "&nbsp;", "Mengoordinasi dan memantau jadwal"],
      ["Pencari data", "&nbsp;", "Mengumpulkan dan memeriksa sumber"],
      ["Penyusun / desainer", "&nbsp;", "Menyusun produk"],
      ["Penyaji", "&nbsp;", "Menyampaikan hasil"],
    ]));
  }
  out.push(h2("Ketentuan"), ul([
    "Cantumkan nama, kelas, dan judul pada produk.",
    "Dilarang menyalin karya orang lain tanpa menyebut sumber.",
    `Pengumpulan melalui ${ph("Google Classroom / langsung ke guru")}.`,
    "Keterlambatan tanpa alasan yang jelas mengurangi nilai.",
  ]));
  out.push(h2("Rubrik Penilaian"), tabel(
    ["Kriteria", "4 — Sangat baik", "3 — Baik", "2 — Cukup", "1 — Perlu perbaikan"],
    kriteria.map((k) => [
      `<strong>${e(k)}</strong>`,
      "Sangat tepat, lengkap, dan melampaui harapan",
      "Tepat dan lengkap",
      "Sebagian tepat atau kurang lengkap",
      "Belum tepat dan tidak lengkap",
    ]),
  ), p(`Nilai = (jumlah skor ÷ ${kriteria.length * 4}) × 100`));
  out.push(h2("Daftar Periksa Sebelum Mengumpulkan"), ul(["☐ Semua langkah telah dikerjakan", "☐ Sumber informasi dicantumkan", "☐ Produk sudah diperiksa ulang", "☐ Identitas tercantum lengkap"]));
  return out.join("");
}

// ------------------------------------------------------------------- Evaluasi
function levelUntuk(i: number, total: number, pola: string): string {
  const f = total <= 1 ? 0 : i / (total - 1);
  if (pola.startsWith("Dominan HOTS")) return f < 0.2 ? "C2" : f < 0.4 ? "C3" : f < 0.75 ? "C4" : f < 0.9 ? "C5" : "C6";
  if (pola.startsWith("Dominan LOTS")) return f < 0.35 ? "C1" : f < 0.7 ? "C2" : f < 0.9 ? "C3" : "C4";
  return f < 0.3 ? "C2" : f < 0.6 ? "C3" : f < 0.85 ? "C4" : "C5";
}

function evaluasi(v: NilaiForm): string {
  const materiList = daftar(v, "topik");
  const materi = materiList.length ? materiList : ["Materi"];
  const pola = teks(v, "level");
  const ikut = new Set(daftar(v, "sertakan"));
  const bentuk = [
    { kode: "PG", nama: "Pilihan Ganda", n: angka(v, "pg"), skor: 2 },
    { kode: "PGK", nama: "Pilihan Ganda Kompleks", n: angka(v, "pgk"), skor: 3 },
    { kode: "Isian", nama: "Isian Singkat", n: angka(v, "isian"), skor: 2 },
    { kode: "Uraian", nama: "Uraian", n: angka(v, "uraian"), skor: 10 },
  ].filter((b) => b.n > 0);
  const total = bentuk.reduce((s, b) => s + b.n, 0);
  const out: string[] = [];
  const huruf = ["A", "B", "C", "D", "E"];

  // Kisi-kisi
  const kisi: string[][] = [];
  let no = 0;
  for (const b of bentuk) {
    for (let i = 0; i < b.n; i++) {
      no++;
      const m = materi[(no - 1) % materi.length];
      const lvl = levelUntuk(no - 1, total, pola);
      kisi.push([String(no), e(m), ph("Disajikan …, peserta didik dapat …"), lvl, b.kode, String(no)]);
    }
  }
  if (ikut.has("Kisi-kisi")) {
    out.push(h2("Kisi-kisi Soal"), tabel(["No", "Materi", "Indikator soal", "Level", "Bentuk", "No. soal"], kisi));
  }

  out.push(h2("Petunjuk Umum"), ol([
    "Berdoalah sebelum mengerjakan soal.",
    "Tulislah nama, nomor absen, dan kelas pada lembar jawaban.",
    `Periksa kelengkapan soal: ${total} butir dalam ${bentuk.length} bagian.`,
    "Kerjakan soal yang dianggap mudah terlebih dahulu.",
    "Periksa kembali jawaban sebelum dikumpulkan.",
  ]));

  no = 0;
  bentuk.forEach((b, bi) => {
    out.push(h2(`${huruf[bi]}. ${b.nama}`));
    if (b.kode === "PG") out.push(p("Pilihlah satu jawaban yang paling tepat!"));
    if (b.kode === "PGK") out.push(p("Pilihlah <strong>lebih dari satu</strong> jawaban yang benar!"));
    if (b.kode === "Isian") out.push(p("Isilah titik-titik berikut dengan jawaban yang tepat!"));
    if (b.kode === "Uraian") out.push(p("Jawablah pertanyaan berikut dengan jelas dan lengkap!"));
    const butir: string[] = [];
    for (let i = 0; i < b.n; i++) {
      no++;
      const m = materi[(no - 1) % materi.length];
      if (b.kode === "PG" || b.kode === "PGK") {
        const opsi = b.kode === "PG" ? ["A", "B", "C", "D", "E"] : ["☐", "☐", "☐", "☐"];
        butir.push(`${ph(`Stimulus dan pertanyaan tentang ${m}`)}<br>${opsi.map((o) => `${o}. ${ph("pilihan")}`).join("<br>")}`);
      } else if (b.kode === "Isian") {
        butir.push(`${ph(`Pernyataan tentang ${m}`)} ……………`);
      } else {
        butir.push(`${ph(`Soal uraian tentang ${m}`)}`);
      }
    }
    out.push(`<ol start="${no - b.n + 1}">${butir.map((x) => `<li>${x}</li>`).join("")}</ol>`);
  });

  if (ikut.has("Kunci jawaban")) {
    out.push(h2("Kunci Jawaban"));
    const baris: string[][] = [];
    no = 0;
    for (const b of bentuk) for (let i = 0; i < b.n; i++) { no++; baris.push([String(no), e(b.kode), ph(b.kode === "Uraian" ? "Pokok jawaban" : "Kunci")]); }
    out.push(tabel(["No", "Bentuk", "Kunci / pokok jawaban"], baris));
  }

  if (ikut.has("Pedoman penskoran")) {
    const maks = bentuk.reduce((s, b) => s + b.n * b.skor, 0);
    out.push(h2("Pedoman Penskoran"), tabel(
      ["Bentuk soal", "Jumlah", "Skor per butir", "Skor maksimal"],
      [...bentuk.map((b) => [e(b.nama), String(b.n), b.kode === "Uraian" ? "0–10" : b.kode === "PGK" ? "0–3" : String(b.skor), String(b.n * b.skor)]), ["<strong>Jumlah</strong>", String(total), "", `<strong>${maks}</strong>`]],
    ), p(`<strong>Nilai akhir</strong> = (skor perolehan ÷ ${maks}) × 100`));
    if (bentuk.some((b) => b.kode === "PGK")) out.push(p("PG kompleks: semua benar = 3; sebagian benar tanpa jawaban salah = 1–2; ada pilihan salah = 0."));
  }

  if (ikut.has("Rubrik uraian") && bentuk.some((b) => b.kode === "Uraian")) {
    out.push(h2("Rubrik Penilaian Uraian"), tabel(["Skor", "Kriteria jawaban"], [
      ["10", "Jawaban benar, lengkap, runtut, disertai alasan/langkah yang tepat"],
      ["7", "Jawaban benar, tetapi alasan/langkah kurang lengkap"],
      ["4", "Jawaban sebagian benar, alasan/langkah kurang tepat"],
      ["1", "Jawaban salah, tetapi ada usaha menjawab"],
      ["0", "Tidak menjawab"],
    ]));
  }
  return out.join("");
}

export const TEMPLAT: Record<JenisDokumen, (v: NilaiForm) => string> = { materi, modul, lkpd, tugas, evaluasi };
