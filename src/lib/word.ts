// Pengubah HTML editor menjadi berkas Word (.docx) asli. Dimuat hanya saat dibutuhkan.
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  HighlightColor,
  LevelFormat,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type ILevelsOptions,
  type IParagraphOptions,
} from "docx";
type Blok = Paragraph | Table;

interface Gaya {
  bold?: boolean;
  italics?: boolean;
  underline?: boolean;
  highlight?: boolean;
  strike?: boolean;
}

interface Konteks {
  numbering: { reference: string; levels: ILevelsOptions[] }[];
}

const FONT = "Times New Roman";

function runsDari(node: Node, g: Gaya, out: TextRun[]) {
  if (node.nodeType === Node.TEXT_NODE) {
    const t = (node.textContent ?? "").replace(/\s+/g, " ");
    if (t) {
      out.push(
        new TextRun({
          text: t,
          bold: g.bold,
          italics: g.italics,
          underline: g.underline ? {} : undefined,
          strike: g.strike,
          highlight: g.highlight ? HighlightColor.YELLOW : undefined,
        }),
      );
    }
    return;
  }
  if (!(node instanceof HTMLElement)) return;
  const tag = node.tagName.toLowerCase();
  if (tag === "br") {
    out.push(new TextRun({ text: "", break: 1 }));
    return;
  }
  const g2: Gaya = { ...g };
  if (tag === "strong" || tag === "b" || tag === "th") g2.bold = true;
  if (tag === "em" || tag === "i") g2.italics = true;
  if (tag === "u") g2.underline = true;
  if (tag === "s") g2.strike = true;
  if (tag === "mark") g2.highlight = true;
  node.childNodes.forEach((c) => runsDari(c, g2, out));
}

const BLOK = new Set(["h1", "h2", "h3", "h4", "p", "ul", "ol", "table", "blockquote", "div", "hr"]);

function adalahBlok(n: Node): n is HTMLElement {
  return n instanceof HTMLElement && BLOK.has(n.tagName.toLowerCase());
}

/** Mengubah anak-anak node menjadi paragraf/tabel. Teks lepas digabung jadi paragraf. */
function blokDari(parent: Node, ctx: Konteks, opsiParagraf: IParagraphOptions = {}, gaya: Gaya = {}): Blok[] {
  const hasil: Blok[] = [];
  let runs: TextRun[] = [];
  let pertama = true;
  const flush = () => {
    if (runs.length) {
      hasil.push(new Paragraph({ ...(pertama ? opsiParagraf : { indent: opsiParagraf.indent ?? (opsiParagraf.numbering || opsiParagraf.bullet ? { left: 720 } : undefined) }), children: runs }));
      pertama = false;
      runs = [];
    }
  };
  parent.childNodes.forEach((n) => {
    if (adalahBlok(n)) {
      flush();
      hasil.push(...elemen(n, ctx, 0));
      pertama = false;
    } else {
      runsDari(n, gaya, runs);
    }
  });
  flush();
  return hasil;
}

function daftarKeBlok(list: HTMLElement, ctx: Konteks, level: number): Blok[] {
  const berurut = list.tagName.toLowerCase() === "ol";
  let ref = "";
  if (berurut) {
    const start = parseInt(list.getAttribute("start") ?? "1", 10) || 1;
    ref = `ol-${ctx.numbering.length}`;
    ctx.numbering.push({
      reference: ref,
      levels: [0, 1, 2].map((lv) => ({
        level: lv,
        format: lv === 1 ? LevelFormat.LOWER_LETTER : LevelFormat.DECIMAL,
        text: `%${lv + 1}.`,
        start: lv === 0 ? start : 1,
        alignment: AlignmentType.START,
        style: { paragraph: { indent: { left: 720 * (lv + 1), hanging: 360 } } },
      })),
    });
  }
  const out: Blok[] = [];
  for (const li of Array.from(list.children)) {
    if (li.tagName.toLowerCase() !== "li") continue;
    const opsi: IParagraphOptions = berurut
      ? { numbering: { reference: ref, level } }
      : { bullet: { level } };
    // Daftar bersarang di dalam li: naikkan level.
    const runs: TextRun[] = [];
    const sisa: Blok[] = [];
    li.childNodes.forEach((n) => {
      if (n instanceof HTMLElement && (n.tagName === "UL" || n.tagName === "OL")) {
        sisa.push(...daftarKeBlok(n, ctx, level + 1));
      } else if (adalahBlok(n)) {
        sisa.push(...elemen(n, ctx, level + 1));
      } else {
        runsDari(n, {}, runs);
      }
    });
    out.push(new Paragraph({ ...opsi, spacing: { after: 60 }, children: runs.length ? runs : [new TextRun("")] }), ...sisa);
  }
  return out;
}

function tabelKeBlok(t: HTMLElement, ctx: Konteks): Table {
  const polos = t.classList.contains("identitas") || t.classList.contains("ttd");
  const garis = polos
    ? { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }
    : { style: BorderStyle.SINGLE, size: 4, color: "555555" };
  const borders = { top: garis, bottom: garis, left: garis, right: garis, insideHorizontal: garis, insideVertical: garis };
  const rows = Array.from(t.querySelectorAll("tr")).map(
    (tr) =>
      new TableRow({
        tableHeader: tr.parentElement?.tagName === "THEAD",
        children: Array.from(tr.children).map((sel) => {
          const th = sel.tagName === "TH";
          const isi = blokDari(sel, ctx, {}, th ? { bold: true } : {});
          return new TableCell({
            columnSpan: parseInt(sel.getAttribute("colspan") ?? "1", 10) || 1,
            rowSpan: parseInt(sel.getAttribute("rowspan") ?? "1", 10) || 1,
            shading: th ? { type: ShadingType.CLEAR, fill: "E8E4DA", color: "auto" } : undefined,
            margins: { top: 60, bottom: 60, left: 100, right: 100 },
            children: isi.length ? isi : [new Paragraph("")],
          });
        }),
      }),
  );
  return new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE }, borders });
}

function elemen(el: HTMLElement, ctx: Konteks, level: number): Blok[] {
  const tag = el.tagName.toLowerCase();
  switch (tag) {
    case "h1":
      return blokDari(el, ctx, { heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER });
    case "h2":
      return blokDari(el, ctx, { heading: HeadingLevel.HEADING_1 });
    case "h3":
      return blokDari(el, ctx, { heading: HeadingLevel.HEADING_2 });
    case "h4":
      return blokDari(el, ctx, { heading: HeadingLevel.HEADING_3 });
    case "p":
      if (el.classList.contains("subjudul")) {
        return blokDari(el, ctx, { alignment: AlignmentType.CENTER, spacing: { after: 240 } }, { bold: true });
      }
      return blokDari(el, ctx, { spacing: { after: 120 }, indent: level ? { left: 720 * level } : undefined });
    case "ul":
    case "ol":
      return daftarKeBlok(el, ctx, level);
    case "table":
      return [tabelKeBlok(el, ctx), new Paragraph({ text: "", spacing: { after: 120 } })];
    case "blockquote":
      return blokDari(el, ctx, { indent: { left: 720 } }, { italics: true });
    case "hr":
      return [];
    default:
      return blokDari(el, ctx);
  }
}

export async function keDocx(html: string): Promise<Blob> {
  const wadah = document.createElement("div");
  wadah.innerHTML = html;
  const ctx: Konteks = { numbering: [] };
  const children = blokDari(wadah, ctx);
  const doc = new Document({
    creator: "Asisten Guru",
    styles: {
      default: { document: { run: { font: FONT, size: 24 }, paragraph: { spacing: { line: 300 } } } },
      paragraphStyles: [
        { id: "Title", name: "Title", basedOn: "Normal", run: { font: FONT, size: 32, bold: true }, paragraph: { spacing: { after: 60 } } },
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", run: { font: FONT, size: 26, bold: true }, paragraph: { spacing: { before: 280, after: 120 } } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", run: { font: FONT, size: 24, bold: true }, paragraph: { spacing: { before: 200, after: 80 } } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", run: { font: FONT, size: 24, bold: true, italics: true } },
      ],
    },
    numbering: { config: ctx.numbering },
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1418, right: 1134 } } },
        children,
      },
    ],
  });
  return Packer.toBlob(doc);
}

