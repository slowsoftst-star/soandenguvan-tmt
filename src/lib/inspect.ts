import type { Exam, Passage } from '../types';
import { baremMismatch, countWords, validateExam } from './exam';
import { plain, sgkLabel, sgkMatch } from './sgk';

const STOP = new Set('và là của có những các một trong cho không thì mà với đã được này đó như ta tôi em anh chị ai gì nào rồi cũng vẫn lại ra vào lên xuống để khi nhưng nếu vì bởi rằng thế còn đâu đây kia ấy nó họ mình chẳng chưa đều nhiều ở'.split(' '));
const READ_PER_MIN = 200; // tiếng/phút đọc thầm của học sinh

export function textStats(text: string) {
  const tokens = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const words = countWords(text);
  const freq = new Map<string, number>();
  for (const t of tokens) if (!STOP.has(t) && t.length > 1) freq.set(t, (freq.get(t) ?? 0) + 1);
  return {
    words,
    sentences: text.split(/[.!?…]+/).filter(s => s.trim()).length,
    stanzas: text.split(/\n\s*\n/).filter(s => s.trim()).length,
    lines: text.split('\n').filter(l => l.trim()).length,
    richness: words ? Math.round(new Set(tokens).size / words * 1000) / 10 : 0,
    keywords: [...freq].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 8),
    readSeconds: Math.round(words / READ_PER_MIN * 60),
  };
}

// Ngoài SGK KNTT (sgk.ts) vẫn cảnh báo tác phẩm quen thuộc ở chương trình 2006 hoặc bộ sách khác: đề đánh giá năng lực nên dùng ngữ liệu mới
const FAMILIAR = ['Thu vịnh', 'Thu ẩm', 'Bạn đến chơi nhà', 'Bánh trôi nước', 'Thương vợ', 'Nhàn', 'Cảnh ngày hè', 'Đây thôn Vĩ Dạ',
  'Việt Bắc', 'Đất Nước', 'Sóng', 'Lão Hạc', 'Hai đứa trẻ', 'Vợ chồng A Phủ', 'Chiếc thuyền ngoài xa', 'Người lái đò sông Đà',
  'Sống chết mặc bay', 'Chân quê', 'Tương tư', 'Tức nước vỡ bờ', 'Rừng xà nu', 'Những đứa con trong gia đình', 'Sang thu', 'Viếng lăng Bác',
  'Ánh trăng', 'Làng', 'Chiếc lược ngà', 'Đoàn thuyền đánh cá', 'Khi con tu hú', 'Nhớ rừng', 'Ông đồ', 'Tiếng gà trưa', 'Mời trầu',
  'Chị em Thúy Kiều', 'Cảnh ngày xuân', 'Đập đá ở Côn Lôn', 'Muốn làm thằng Cuội', 'Thề non nước', 'Thư gửi các học sinh'];

export interface Familiar { title: string; where: string }
export function familiarWork(p: Pick<Passage, 'title' | 'source'>): Familiar | null {
  const sgk = sgkMatch(p);
  if (sgk) return { title: sgk.title, where: sgkLabel(sgk.grades) };
  // giữ dấu để "Sóng" không khớp "sông", "Nhàn" không khớp "nhân"; tên ngắn chỉ khớp khi đứng trọn từ
  const words = (x: string) => ` ${x.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
  const hay = words(`${p.title} ${p.source}`);
  const old = FAMILIAR.find(w => hay.includes(words(w)));
  return old ? { title: old, where: 'chương trình 2006 hoặc bộ SGK khác' } : null;
}

const bigrams = (s: string) => {
  const w = plain(s).split(' ').filter(Boolean);
  return new Set(w.slice(1).map((x, i) => w[i] + ' ' + x));
};
const SIMILAR = 0.6;
export function duplicateQuestions(texts: string[]): [number, number][] {
  const sets = texts.map(bigrams);
  const out: [number, number][] = [];
  sets.forEach((a, i) => sets.slice(i + 1).forEach((b, k) => {
    const inter = [...a].filter(x => b.has(x)).length;
    const min = Math.min(a.size, b.size);
    if (min && inter / min >= SIMILAR) out.push([i + 1, i + k + 2]);
  }));
  return out;
}

export function inspectExam(e: Exam) {
  const all = e.sections.flatMap(s => s.questions.map((q, i) => ({ s, q, i })));
  return {
    stats: textStats(e.passage.body),
    familiar: familiarWork(e.passage) ?? (e.passage2 ? familiarWork(e.passage2) : null),
    duplicates: duplicateQuestions(all.map(x => x.q.text)).map(([a, b]) => [all[a - 1], all[b - 1]].map(x => `${x.s.title} – Câu ${x.i + 1}`)),
    baremIssues: all.filter(x => baremMismatch(x.q) !== null)
      .map(x => `${x.s.title} – Câu ${x.i + 1}: barem cộng ${String(baremMismatch(x.q)).replace('.', ',')} điểm, câu ghi ${String(x.q.points).replace('.', ',')} điểm`),
    errors: validateExam(e),
  };
}
