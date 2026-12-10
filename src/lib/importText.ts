import type { Exam, Level, Question, Section } from '../types';
import { blankExam, blankPassage, newQuestion, totalScore, uid } from './exam';

// Bóc tách đề dán từ Word (văn bản thô) thành đề soạn được, không cần AI.
const SECTION = /^((?:PHẦN\s+)?[IVX]+)\s*[.:–-]\s*([^()]+?)\s*(?:\(\s*([\d,.]+)\s*điểm\s*\))?\s*$/i;
const QUESTION = /^Câu\s*(\d+)\s*[.:]?\s*(?:\(\s*([\d,.]+)\s*điểm\s*\))?\s*[.:]?\s*(.*)$/i;
const OPTION_START = /^[A-D][.)]\s/;
const num = (s?: string) => (s ? Number(s.replace(',', '.')) : NaN);
const isUpper = (s: string) => /\p{L}/u.test(s) && s === s.toUpperCase();

function levelFor(i: number, n: number, reading: boolean): Level {
  if (!reading) return 'VD';
  const r = i / n;
  return r < 0.4 ? 'B' : r < 0.8 ? 'H' : 'VD';
}

export function parseExamText(text: string): Exam {
  const e = blankExam();
  e.sections = [];
  e.passage = blankPassage();
  const body: string[] = [];
  let sec: Section | null = null;
  let q: Question | null = null;
  let inNote = false;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^-{2,}\s*HẾT/i.test(line)) break;
    if (!line) continue;

    const sm = line.match(SECTION);
    if (sm && isUpper(sm[2])) {
      sec = { id: uid(), title: `${sm[1].toUpperCase()}. ${sm[2].trim()}`, unit: '', instruction: '', questions: [] };
      e.sections.push(sec);
      q = null;
      inNote = false;
      continue;
    }
    if (!sec) { // phần đầu đề
      const h = e.header;
      if (/^(SỞ|PHÒNG|BỘ)\s/i.test(line)) h.authority = line;
      else if (/^TRƯỜNG/i.test(line)) h.school = line;
      else if (/NĂM HỌC/i.test(line)) h.schoolYear = line.slice(line.toUpperCase().indexOf('NĂM HỌC'));
      else if (/KIỂM TRA|KỲ THI|KÌ THI|ĐỀ THI|THI THỬ/i.test(line) && !/^Môn/i.test(line)) h.examName = line;
      const t = line.match(/Thời gian[^\d]*(\d+)\s*phút/i);
      if (t) h.duration = `${t[1]} phút`;
      const g = line.match(/Lớp\s*(\d+)/i);
      if (g) h.grade = `LỚP ${g[1]}`;
      continue;
    }

    const qm = line.match(QUESTION);
    if (qm) {
      q = { ...newQuestion(), text: qm[3].trim(), points: num(qm[2]) || 1 };
      sec.questions.push(q);
      inNote = false;
      continue;
    }
    if (q) {
      if (OPTION_START.test(line)) {
        q.type = 'tn';
        for (const m of line.matchAll(/(?:^|\s+)([A-D])[.)]\s+(.*?)(?=\s+[A-D][.)]\s|$)/g)) q.options['ABCD'.indexOf(m[1])] = m[2].trim();
      } else if (q.type === 'tl') q.text = `${q.text} ${line}`.trim();
      continue;
    }
    // trước câu hỏi đầu tiên của phần: lời dẫn, ngữ liệu
    if (!sec.instruction && !body.length && /^(Đọc|Cho|Dựa)/i.test(line)) sec.instruction = line;
    else if (/^Chú thích/i.test(line)) { e.passage.note = line.replace(/^Chú thích\s*[:.]?\s*/i, ''); inNote = true; }
    else if (inNote) e.passage.note += ' ' + line;
    else if (/^\(.*\)$/.test(line)) e.passage.source = line.slice(1, -1).trim();
    else if (!body.length && !e.passage.title && isUpper(line) && line.length < 80) e.passage.title = line;
    else body.push(line);
  }

  const questions = e.sections.reduce((a, s) => a + s.questions.length, 0);
  if (!questions) throw new Error('Không tìm thấy câu hỏi nào. Hãy kiểm tra đề có dạng "I. ĐỌC HIỂU", "Câu 1 (0,5 điểm)…".');

  e.passage.body = body.join('\n');
  const words = body.reduce((a, l) => a + l.split(/\s+/).length, 0) / (body.length || 1);
  e.passage.genre = body.length >= 2 && words <= 10 ? 'Thơ' : 'Truyện';
  for (const s of e.sections) {
    const reading = /ĐỌC/i.test(s.title);
    s.unit = reading ? `Đọc hiểu ${e.passage.genre.toLowerCase()}` : 'Viết';
    s.questions.forEach((x, i) => { x.level = levelFor(i, s.questions.length, reading); });
  }
  e.maxScore = totalScore(e) > 10 ? 20 : 10;
  e.name = e.header.examName || 'Đề dán từ Word';
  return e;
}
