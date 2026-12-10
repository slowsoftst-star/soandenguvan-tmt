import { LEVELS, type Exam, type Level, type Passage, type QType, type Question, type Section } from '../types';

export const uid = () => Math.random().toString(36).slice(2, 10);
// Làm tròn 2 chữ số để 0.1 + 0.2 không ra 0.30000000000000004
const r2 = (n: number) => Math.round(n * 100) / 100;

export const newQuestion = (): Question => ({
  id: uid(), type: 'tl', text: '', options: ['', '', '', ''], correct: -1,
  points: 1, level: 'H', outcome: '', answer: '', keywords: '',
});

export const blankPassage = (genre = 'Thơ'): Passage => ({
  genre, title: '', body: '', source: '', note: '', columns: 1, numbering: 'none', layout: 'thuong', align: 'center', translation: '', meaning: '',
});

export const blankExam = (): Exam => ({
  id: uid(),
  name: 'Đề mới',
  header: {
    authority: 'SỞ GIÁO DỤC VÀ ĐÀO TẠO', school: 'TRƯỜNG ', examName: 'KIỂM TRA CUỐI HỌC KÌ I',
    schoolYear: 'NĂM HỌC 2026 - 2027', grade: 'LỚP 10', duration: '90 phút',
  },
  passage: blankPassage(),
  passage2: null,
  images: [],
  style: { font: 'Times New Roman', size: 13 },
  sections: [
    { id: uid(), title: 'I. ĐỌC HIỂU', unit: 'Đọc hiểu văn bản', instruction: 'Đọc văn bản sau và thực hiện các yêu cầu:', questions: [newQuestion()] },
    { id: uid(), title: 'II. VIẾT', unit: 'Viết', instruction: '', questions: [newQuestion()] },
  ],
  maxScore: 10,
});

export const hasReading = (s: Section) => /ĐỌC/i.test(s.title);

export const sectionScore = (s: Section) => r2(s.questions.reduce((a, q) => a + (Number(q.points) || 0), 0));
export const totalScore = (e: Exam) => r2(e.sections.reduce((a, s) => a + sectionScore(s), 0));

export function validateExam(e: Exam): string[] {
  const errs: string[] = [];
  const total = totalScore(e);
  if (total !== e.maxScore) errs.push(`Tổng điểm ${total} ≠ ${e.maxScore}`);
  if (e.sections.some(hasReading) && !e.passage.body.trim()) errs.push('Chưa có ngữ liệu đọc hiểu');
  for (const s of e.sections) {
    if (!s.questions.length) errs.push(`${s.title}: chưa có câu hỏi`);
    s.questions.forEach((q, i) => {
      const at = `${s.title} – Câu ${i + 1}`;
      if (!q.text.trim()) errs.push(`${at}: chưa có nội dung`);
      if (!(q.points > 0)) errs.push(`${at}: điểm phải lớn hơn 0`);
      if (q.type === 'tn') {
        if (q.options.some(o => !o.trim())) errs.push(`${at}: còn phương án trống`);
        if (q.correct < 0) errs.push(`${at}: chưa chọn phương án đúng`);
      } else if (!q.answer.trim()) errs.push(`${at}: chưa có đáp án`);
    });
  }
  return errs;
}

type Counts = Record<QType, Record<Level, number>>;
const zeroCounts = (): Counts => ({ tn: { B: 0, H: 0, VD: 0 }, tl: { B: 0, H: 0, VD: 0 } });

export interface MatrixRow { sectionId: string; title: string; unit: string; counts: Counts; questions: number; points: number; percent: number }

export function buildMatrix(e: Exam) {
  const total = totalScore(e) || 1;
  const levelPoints: Record<Level, number> = { B: 0, H: 0, VD: 0 };
  const allCounts = zeroCounts();
  const rows: MatrixRow[] = e.sections.map(s => {
    const counts = zeroCounts();
    for (const q of s.questions) {
      counts[q.type][q.level]++;
      allCounts[q.type][q.level]++;
      levelPoints[q.level] = r2(levelPoints[q.level] + (Number(q.points) || 0));
    }
    const points = sectionScore(s);
    return { sectionId: s.id, title: s.title, unit: s.unit, counts, questions: s.questions.length, points, percent: r2(points / total * 100) };
  });
  const levelPercent = Object.fromEntries(LEVELS.map(l => [l, r2(levelPoints[l] / total * 100)])) as Record<Level, number>;
  return {
    rows,
    total: { counts: allCounts, questions: rows.reduce((a, r) => a + r.questions, 0), points: totalScore(e) },
    levelPoints, levelPercent,
  };
}

export interface SpecRow { sectionId: string; title: string; unit: string; level: Level; numbers: number[]; outcomes: string[] }

export function buildSpec(e: Exam): SpecRow[] {
  return e.sections.flatMap(s => LEVELS.map(level => {
    const qs = s.questions.map((q, i) => ({ q, no: i + 1 })).filter(x => x.q.level === level);
    return { sectionId: s.id, title: s.title, unit: s.unit, level, numbers: qs.map(x => x.no), outcomes: qs.map(x => x.q.outcome).filter(Boolean) };
  }).filter(r => r.numbers.length));
}

export const countWords = (t: string) => t.split(/[\s.,;:!?…"“”'()–-]+/u).filter(Boolean).length;

export function splitColumns<T>(lines: T[]): [T[], T[]] {
  const half = Math.ceil(lines.length / 2);
  return [lines.slice(0, half), lines.slice(half)];
}

export type Numbering = Passage['numbering'];

// Đánh số dòng/đoạn và đánh dấu câu lục (dòng lẻ, không tính dòng trống) cho trình bày lục bát
export function numberLines(body: string, mode: Numbering = 'every5') {
  let n = 0;
  return body.split('\n').map(text => {
    if (!text.trim()) return { text, no: null as number | null, para: null as number | null, luc: false };
    n++;
    return {
      text,
      no: mode === 'all' || (mode === 'every5' && n % 5 === 0) ? n : null,
      para: mode === 'para' ? n : null,
      luc: n % 2 === 1,
    };
  });
}

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === 'object' ? v as Raw : {});

function normPassage(raw: unknown): Passage {
  const r = obj(raw);
  const base = blankPassage();
  const numbering = (['none', 'every5', 'all', 'para'] as const).includes(r.numbering as Numbering) ? r.numbering as Numbering : r.numbered ? 'every5' : 'none';
  const out = { ...base, ...Object.fromEntries(Object.entries(r).filter(([k]) => k in base)), numbering } as Passage;
  return out;
}

// Đề lưu từ phiên bản cũ hoặc nhập từ file: điền đủ trường để app không lỗi
export function normalizeExam(raw: unknown): Exam {
  const r = obj(raw);
  const base = blankExam();
  return {
    ...base,
    ...r,
    header: { ...base.header, ...obj(r.header) },
    passage: normPassage(r.passage),
    passage2: r.passage2 ? normPassage(r.passage2) : null,
    images: Array.isArray(r.images) ? r.images as Exam['images'] : [],
    sections: (Array.isArray(r.sections) ? r.sections : base.sections).map(s => ({
      ...obj(s),
      questions: (Array.isArray(obj(s).questions) ? obj(s).questions as Raw[] : []).map(q => ({ ...newQuestion(), ...q })),
    })) as Section[],
    maxScore: Number(r.maxScore) || 10,
    style: { ...base.style, ...obj(r.style) },
  } as Exam;
}

export interface RichSeg { t: string; b?: boolean; i?: boolean; u?: boolean }
// **đậm**, *nghiêng*, __gạch chân__
export function parseRich(text: string): RichSeg[] {
  const out: RichSeg[] = [];
  let last = 0;
  for (const m of text.matchAll(/\*\*(.+?)\*\*|__(.+?)__|\*(\S(?:[^*]*?\S)?)\*/g)) {
    if (m.index! > last) out.push({ t: text.slice(last, m.index) });
    out.push(m[1] != null ? { t: m[1], b: true } : m[2] != null ? { t: m[2], u: true } : { t: m[3], i: true });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ t: text.slice(last) });
  return out;
}

// Cộng điểm ghi trong barem: mỗi dòng lấy mức điểm đầu tiên ("0,25 điểm")
export const sumBarem = (text: string) =>
  r2(text.split('\n').reduce((a, line) => a + (Number(line.match(/(\d+(?:[.,]\d+)?)\s*điểm/)?.[1].replace(',', '.')) || 0), 0));

// Barem lệch điểm câu: tổng các mức ≠ điểm câu và cũng không có mức nào bằng điểm câu (barem kiểu "đúng: 0,5; đúng một phần: 0,25")
export function baremMismatch(q: Question): number | null {
  if (q.type !== 'tl') return null;
  const vals = q.answer.split('\n').map(l => Number(l.match(/(\d+(?:[.,]\d+)?)\s*điểm/)?.[1].replace(',', '.')) || 0).filter(Boolean);
  if (!vals.length) return null;
  const sum = r2(vals.reduce((a, b) => a + b, 0));
  return sum !== q.points && Math.max(...vals) !== q.points ? sum : null;
}
