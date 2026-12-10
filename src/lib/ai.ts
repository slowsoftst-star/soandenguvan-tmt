import type { Exam, Level, Passage, Question } from '../types';
import { blankExam, newQuestion, uid } from './exam';

export interface InlinePart { inline_data: { mime_type: string; data: string } }

export const DEFAULT_MODEL = 'gemini-flash-latest'; // alias Google tự trỏ tới bản Flash mới nhất

export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const raw = fenced ?? text.slice(Math.min(...['[', '{'].map(c => text.indexOf(c)).filter(i => i >= 0)));
  try {
    return JSON.parse(raw.trim());
  } catch {
    throw new Error('Không đọc được kết quả AI (không phải JSON). Hãy thử lại.');
  }
}

const toLevel = (v: unknown): Level => {
  const s = String(v ?? '').toLowerCase();
  if (s.includes('vận') || s === 'vd') return 'VD';
  if (s.includes('hiểu') || s === 'h') return 'H';
  return 'B';
};
const toNum = (v: unknown, d: number) => {
  const n = parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : d;
};
const toCorrect = (v: unknown) => {
  if (typeof v === 'number') return v;
  const i = 'ABCD'.indexOf(String(v ?? '').trim().toUpperCase().charAt(0));
  return i;
};
const asList = (data: unknown): Record<string, unknown>[] => {
  const arr = Array.isArray(data) ? data : (data as { questions?: unknown })?.questions ?? (data as { answers?: unknown })?.answers;
  if (!Array.isArray(arr)) throw new Error('Kết quả AI không có danh sách câu hỏi.');
  return arr;
};

const toQuestion = (o: Record<string, unknown>): Question => {
  const type = o.type === 'tn' && Array.isArray(o.options) ? 'tn' : 'tl';
  return {
    ...newQuestion(),
    type,
    text: String(o.text).trim(),
    level: toLevel(o.level),
    points: toNum(o.points, 1),
    outcome: String(o.outcome ?? ''),
    answer: String(o.answer ?? ''),
    options: type === 'tn' ? [0, 1, 2, 3].map(i => String((o.options as unknown[])[i] ?? '')) : ['', '', '', ''],
    correct: type === 'tn' ? toCorrect(o.correct) : -1,
  };
};
const questionsOf = (list: Record<string, unknown>[]) => list.filter(o => String(o?.text ?? '').trim()).map(toQuestion);

export const parseAiQuestions = (text: string) => questionsOf(asList(extractJson(text)));

export function parseAiExam(text: string): Exam {
  const d = extractJson(text) as Record<string, Record<string, unknown> | unknown[] | unknown>;
  const base = blankExam();
  const str = (o: unknown, k: string, def: string) => String((o as Record<string, unknown>)?.[k] ?? '').trim() || def;
  const sections = (Array.isArray(d?.sections) ? d.sections as Record<string, unknown>[] : [])
    .map(s => ({ id: uid(), title: str(s, 'title', 'PHẦN'), unit: str(s, 'unit', ''), instruction: str(s, 'instruction', ''), questions: questionsOf(Array.isArray(s.questions) ? s.questions : []) }))
    .filter(s => s.questions.length);
  if (!sections.length) throw new Error('Không tìm thấy câu hỏi nào trong ảnh/PDF. Hãy thử ảnh rõ hơn.');
  const h = d.header, p = d.passage;
  const header = Object.fromEntries(Object.entries(base.header).map(([k, v]) => [k, str(h, k, v)])) as unknown as Exam['header'];
  return {
    ...base,
    name: header.examName || 'Đề quét',
    header,
    passage: { ...base.passage, genre: str(p, 'genre', base.passage.genre), title: str(p, 'title', ''), body: str(p, 'body', ''), source: str(p, 'source', ''), note: str(p, 'note', '') },
    sections,
    maxScore: toNum(d.maxScore, 10),
  };
}

export function checkScanFile(f: { type: string; size: number }) {
  if (!/^image\/|^application\/pdf$/.test(f.type)) throw new Error('Chỉ nhận ảnh (PNG, JPG, WEBP) hoặc PDF.');
  if (f.size > 15 * 1024 * 1024) throw new Error('File quá 15 MB. Hãy cắt bớt trang hoặc giảm độ phân giải.');
}

export async function fileToPart(f: Blob): Promise<InlinePart> {
  checkScanFile(f);
  const bytes = new Uint8Array(await f.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return { inline_data: { mime_type: f.type, data: btoa(bin) } };
}

export const promptScan = (extraText: string) => `Bạn là trợ lí số hóa đề kiểm tra Ngữ văn Việt Nam. ${extraText ? 'Đề dạng văn bản:\n' + extraText + '\n' : 'Đọc đề trong ảnh/PDF đính kèm.'}
Chép CHÍNH XÁC từng chữ (giữ nguyên dấu tiếng Việt, xuống dòng của thơ), không thêm bớt nội dung.
Trả về JSON đúng mẫu:
{"header":{"authority":"","school":"","examName":"","schoolYear":"","grade":"","duration":""},
 "passage":{"genre":"Thơ|Truyện|Kí|Kịch|Văn bản nghị luận|Văn bản thông tin","title":"","body":"mỗi dòng thơ/đoạn văn cách nhau bằng \\n","source":"","note":""},
 "sections":[{"title":"I. ĐỌC HIỂU","instruction":"","questions":[{"type":"tl|tn","text":"","options":["A","B","C","D"],"correct":"A|B|C|D","points":0.5,"level":"Biết|Hiểu|Vận dụng","answer":"đáp án nếu đề có"}]}],
 "maxScore":10}
Câu trắc nghiệm: type "tn", options không kèm chữ cái A./B.; nếu không rõ đáp án đúng thì bỏ trống correct. Mức độ: tự ước lượng nếu đề không ghi.`;

export const parseAiAnswers = (text: string) =>
  asList(extractJson(text)).map(o => (typeof o === 'string' ? o : String(o.answer ?? '')));

const passageText = (p: Passage) => `"${p.title}"\n${p.body}\n(${p.source})`;

export const promptQuestions = (p: Passage, grade: string, count: number, points: number) => `Bạn là giáo viên Ngữ văn ra đề theo Chương trình GDPT 2018 (Việt Nam).
Văn bản (thể loại: ${p.genre}), dùng cho học sinh ${grade}:
${passageText(p)}

Hãy soạn ${count} câu hỏi đọc hiểu tự luận ngắn, tổng ${points} điểm, sắp từ dễ đến khó theo 3 mức Biết, Hiểu, Vận dụng.
Mỗi câu kèm yêu cầu cần đạt và hướng dẫn chấm có barem (ghi rõ mức điểm từng ý).
Chỉ trả về JSON dạng mảng: [{"text":"...","level":"Biết|Hiểu|Vận dụng","points":0.5,"outcome":"...","answer":"..."}]`;

export const promptAnswers = (p: Passage, questions: Question[]) => `Bạn là giáo viên Ngữ văn chấm thi theo Chương trình GDPT 2018.
Văn bản đọc hiểu:
${passageText(p)}

Viết hướng dẫn chấm có barem chi tiết (chia ý, mức điểm từng ý, cộng đúng bằng điểm câu) cho các câu sau:
${questions.map((q, i) => `${i + 1}. (${q.points} điểm) ${q.text}`).join('\n')}

Chỉ trả về JSON là mảng chuỗi theo đúng thứ tự câu: ["hướng dẫn chấm câu 1", ...]`;

export async function callGemini(apiKey: string, model: string, prompt: string, files: InlinePart[] = []): Promise<string> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || DEFAULT_MODEL)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ contents: [{ parts: [...files, { text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Gemini lỗi ${res.status}`);
  const text = data?.candidates?.[0]?.content?.parts?.map((x: { text?: string }) => x.text ?? '').join('');
  if (!text) throw new Error('Gemini không trả nội dung (có thể bị chặn bởi bộ lọc an toàn).');
  return text;
}
