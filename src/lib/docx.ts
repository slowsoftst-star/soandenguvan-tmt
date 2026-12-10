import {
  AlignmentType, BorderStyle, Document, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType,
  type IBorderOptions,
} from 'docx';

// Chuyển các trang in (.paper, do Papers.tsx dựng) sang Word .docx. Định dạng đọc theo class: b, i, center, right, small, pre…
type Block = Paragraph | Table;
interface Ctx { bold: boolean; italics: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; indent: number }

const BLOCK = new Set(['DIV', 'P', 'SECTION', 'UL', 'OL', 'LI', 'TABLE', 'H1', 'H2', 'H3']);
const PAGE_W = 11906 - 1134 - 850; // A4 trừ lề trái 2 cm, phải 1,5 cm (twip)

function withEl(ctx: Ctx, el: Element): Ctx {
  const c = el.classList;
  const t = el.tagName;
  return {
    bold: ctx.bold || c.contains('b') || t === 'STRONG' || t === 'TH',
    italics: ctx.italics || c.contains('i') || t === 'EM',
    size: c.contains('p-lineno') ? 20 : c.contains('small') || c.contains('p-note') ? 23 : ctx.size,
    align: c.contains('center') || t === 'TH' ? AlignmentType.CENTER : c.contains('right') ? AlignmentType.RIGHT : ctx.align,
    indent: c.contains('p-lines') ? (el.closest('.p-cols td + td, .p-cols td:first-child:not(:only-child)') ? 400 : 1700)
      : c.contains('p-opts') ? 280 : ctx.indent,
  };
}

function runs(nodes: Node[], ctx: Ctx): TextRun[] {
  const out: TextRun[] = [];
  for (const n of nodes) {
    if (n.nodeType === Node.TEXT_NODE) {
      (n.textContent ?? '').split('\n').forEach((text, i) => {
        out.push(new TextRun({ text, bold: ctx.bold, italics: ctx.italics, size: ctx.size, break: i > 0 ? 1 : undefined }));
      });
    } else if (n instanceof Element) {
      if (n.tagName === 'BR') out.push(new TextRun({ text: '', break: 1 }));
      else if (n.classList.contains('p-lineno')) out.push(new TextRun({ text: '\t' + n.textContent, size: 20 }));
      else out.push(...runs([...n.childNodes], withEl(ctx, n)));
    }
  }
  return out;
}

const para = (nodes: Node[], ctx: Ctx, prefix = '') => new Paragraph({
  children: [...(prefix ? [new TextRun({ text: prefix, bold: ctx.bold })] : []), ...runs(nodes, ctx)],
  alignment: ctx.align,
  indent: ctx.indent ? { left: ctx.indent } : undefined,
  spacing: { after: 60 },
});

function blocks(el: Element, parent: Ctx): Block[] {
  if (el.classList.contains('rule')) return [];
  // đoạn trống sau bảng: Word/LibreOffice gộp hai bảng liền nhau thành một
  if (el.tagName === 'TABLE') return [table(el as HTMLTableElement, parent), new Paragraph({ spacing: { after: 0 } })];
  const ctx = withEl(parent, el);
  const prefix = el.tagName === 'LI' ? '– ' : '';
  if (![...el.children].some(c => BLOCK.has(c.tagName))) return [para([...el.childNodes], ctx, prefix)];
  const out: Block[] = [];
  let inline: Node[] = [];
  const flush = () => {
    if (inline.some(n => n.textContent?.trim())) out.push(para(inline, ctx, prefix));
    inline = [];
  };
  for (const n of el.childNodes) {
    if (n instanceof Element && BLOCK.has(n.tagName)) { flush(); out.push(...blocks(n, ctx)); }
    else inline.push(n);
  }
  flush();
  return out;
}

const line = (style: (typeof BorderStyle)[keyof typeof BorderStyle]): IBorderOptions => ({ style, size: 4, color: '000000' });

function gridColumns(rows: HTMLTableRowElement[]) {
  let busy: number[] = []; // số hàng còn bị ô gộp dọc chiếm, theo từng cột
  let max = 0;
  for (const tr of rows) {
    const next = busy.map(b => Math.max(0, b - 1));
    let col = 0;
    for (const td of tr.cells) {
      while (busy[col] > 0) col++;
      for (let k = 0; k < td.colSpan; k++) next[col + k] = td.rowSpan - 1;
      col += td.colSpan;
    }
    max = Math.max(max, col, busy.length);
    busy = next;
  }
  return max;
}

const pct = (td: HTMLTableCellElement) => parseFloat(td.getAttribute('width') || td.style.width || '') || 0;

// Lấy độ rộng % ghi ở hàng đầu (nếu hàng đầu không gộp ô), phần còn lại chia đều
function columnWidths(first: HTMLTableRowElement, n: number, total: number) {
  const cells = [...first.cells];
  if (cells.length !== n || !cells.some(pct)) return Array(n).fill(Math.floor(total / n));
  const fixed = cells.reduce((a, c) => a + pct(c), 0);
  const free = cells.filter(c => !pct(c)).length;
  return cells.map(c => Math.floor(total * (pct(c) || (100 - fixed) / free) / 100));
}

function table(el: HTMLTableElement, parent: Ctx): Table {
  const ruled = el.classList.contains('p-table');
  const b = line(ruled ? BorderStyle.SINGLE : BorderStyle.NONE);
  const ctx = { ...parent, indent: 0 };
  const rows = [...el.rows];
  const n = gridColumns(rows);
  const left = el.classList.contains('p-opts') ? 280 : 0;
  return new Table({
    width: { size: PAGE_W - left, type: WidthType.DXA },
    columnWidths: columnWidths(rows[0], n, PAGE_W - left),
    indent: left ? { size: left, type: WidthType.DXA } : undefined,
    borders: { top: b, bottom: b, left: b, right: b, insideHorizontal: b, insideVertical: b },
    rows: rows.map(tr => new TableRow({
      children: [...tr.cells].map(td => {
        const w = pct(td);
        const kids = blocks(td, ctx);
        return new TableCell({
          children: kids.length ? kids : [new Paragraph('')],
          columnSpan: td.colSpan > 1 ? td.colSpan : undefined,
          rowSpan: td.rowSpan > 1 ? td.rowSpan : undefined,
          width: w ? { size: w, type: WidthType.PERCENTAGE } : undefined,
          shading: td.tagName === 'TH' ? { type: ShadingType.CLEAR, color: 'auto', fill: 'EEEEEE' } : undefined,
          margins: ruled ? { top: 40, bottom: 40, left: 80, right: 80 } : undefined,
        });
      }),
    })),
  });
}

export function papersToDocx(papers: HTMLElement[]) {
  const base: Ctx = { bold: false, italics: false, indent: 0 };
  return new Document({
    styles: { default: { document: { run: { font: 'Times New Roman', size: 26 } } } },
    sections: papers.map(p => ({
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 850, bottom: 850, left: 1134, right: 850 } } },
      children: blocks(p, base),
    })),
  });
}
