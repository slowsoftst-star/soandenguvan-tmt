import type { Exam, Passage } from '../types';
import { baremMismatch, countWords, validateExam } from './exam';

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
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

// Tác phẩm quen thuộc trong chương trình/SGK Ngữ văn: đề đánh giá năng lực nên ưu tiên ngữ liệu ngoài SGK
const FAMILIAR = ['Truyện Kiều', 'Thu điếu', 'Thu vịnh', 'Thu ẩm', 'Bạn đến chơi nhà', 'Qua Đèo Ngang', 'Bánh trôi nước', 'Tự tình', 'Thương vợ', 'Nhàn',
  'Cảnh ngày hè', 'Đây thôn Vĩ Dạ', 'Tràng giang', 'Vội vàng', 'Tây Tiến', 'Việt Bắc', 'Đất Nước', 'Sóng', 'Chí Phèo', 'Lão Hạc', 'Hai đứa trẻ',
  'Vợ nhặt', 'Vợ chồng A Phủ', 'Chiếc thuyền ngoài xa', 'Người lái đò sông Đà', 'Ai đã đặt tên cho dòng sông', 'Bình Ngô đại cáo', 'Tuyên ngôn độc lập',
  'Nam quốc sơn hà', 'Lục Vân Tiên', 'Sống chết mặc bay', 'Tinh thần yêu nước của nhân dân ta', 'Chân quê', 'Tương tư', 'Tức nước vỡ bờ', 'Rừng xà nu',
  'Những đứa con trong gia đình', 'Mùa xuân nho nhỏ', 'Đồng chí', 'Bếp lửa', 'Sang thu', 'Viếng lăng Bác', 'Ánh trăng', 'Nói với con', 'Làng',
  'Lặng lẽ Sa Pa', 'Chiếc lược ngà', 'Bài thơ về tiểu đội xe không kính', 'Đoàn thuyền đánh cá', 'Quê hương', 'Khi con tu hú', 'Nhớ rừng', 'Ông đồ',
  'Tiếng gà trưa', 'Cảnh khuya', 'Rằm tháng giêng', 'Mời trầu', 'Chị em Thúy Kiều', 'Cảnh ngày xuân', 'Kiều ở lầu Ngưng Bích', 'Mây và sóng'];

export function familiarWork(p: Pick<Passage, 'title' | 'source'>): string | null {
  const hay = plain(`${p.title} ${p.source}`);
  // tên ngắn (Sóng, Làng) chỉ khớp khi đứng trọn từ
  return FAMILIAR.find(w => new RegExp(`(^|[^a-z])${plain(w)}([^a-z]|$)`).test(hay)) ?? null;
}

const bigrams = (s: string) => {
  const w = plain(s).split(/[^a-z0-9]+/).filter(Boolean);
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
