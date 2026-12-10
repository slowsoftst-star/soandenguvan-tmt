import type { Exam } from '../types';
import { hasReading } from './exam';

export const RUBRIC_LEVELS = ['Mức 4 – Tốt', 'Mức 3 – Khá', 'Mức 2 – Đạt', 'Mức 1 – Chưa đạt'];
export const RUBRIC_DESC = ['Đáp ứng đầy đủ, sâu sắc yêu cầu', 'Đáp ứng tương đối đầy đủ', 'Đáp ứng một phần', 'Chưa đáp ứng hoặc đáp ứng rất ít'];

const v = (n: number) => String(n).replace('.', ',');
const STEP = 8; // làm tròn điểm theo bước 0,125

export function rubricRows(barem: string) {
  return barem.split('\n').flatMap(line => {
    const m = line.match(/^\s*([a-zđ])[.)]\s*(.+?)\s*:\s*(\d+(?:[.,]\d+)?)\s*điểm/i);
    if (!m) return [];
    const p = Number(m[3].replace(',', '.'));
    const near = (k: number) => Math.round(p * k * STEP) / STEP;
    const low = Math.floor(p * 0.25 * STEP) / STEP;
    return [{ label: m[1], name: m[2], points: p, levels: [v(p), v(near(0.75)), v(near(0.5)), low ? `0 – ${v(low)}` : '0'] }];
  });
}

// Câu viết: tự luận ở phần không phải Đọc hiểu, đánh số trong phần
export const writingQuestions = (e: Exam) =>
  e.sections.filter(s => !hasReading(s)).flatMap(s => s.questions.map((q, i) => ({ s, q, no: i + 1 }))).filter(x => x.q.type === 'tl');
