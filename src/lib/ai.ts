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

const JSON_EXAM_SHAPE = `{"header":{"examName":"","grade":"","duration":""},
 "passage":{"genre":"","title":"","body":"mỗi dòng thơ/đoạn văn cách nhau bằng \\n","source":"","note":""},
 "sections":[{"title":"I. ĐỌC HIỂU","unit":"","instruction":"Đọc văn bản sau và thực hiện các yêu cầu:","questions":[{"type":"tl","text":"","points":0.5,"level":"Biết|Hiểu|Vận dụng","outcome":"yêu cầu cần đạt","answer":"hướng dẫn chấm có mức điểm từng ý"}]},
 {"title":"II. VIẾT","unit":"","instruction":"","questions":[...]}],
 "maxScore":10}`;

export interface ExamConfig { grade: string; duration: string; genre: string; topic: string }
export const promptExam = (c: ExamConfig) => `Bạn là giáo viên Ngữ văn giỏi, ra đề kiểm tra theo Chương trình GDPT 2018 và định hướng đổi mới kiểm tra đánh giá (ngữ liệu ngoài SGK).
Hãy soạn trọn bộ một đề Ngữ văn cho ${c.grade}, thời gian ${c.duration}, ngữ liệu đọc hiểu thể loại ${c.genre === 'Tự động' ? 'phù hợp nhất' : c.genre}${c.topic ? `, chủ đề gợi ý: ${c.topic}` : ''}.
Cấu trúc: I. ĐỌC HIỂU (4,0 điểm) gồm 5 câu từ Biết đến Vận dụng; II. VIẾT (6,0 điểm) gồm câu 1 đoạn văn khoảng 200 chữ (2,0 điểm) và câu 2 bài văn khoảng 600 chữ (4,0 điểm).
Ngữ liệu phải là văn bản do bạn tự sáng tác (ghi nguồn "Văn bản do AI soạn") hoặc tác phẩm đã hết bản quyền; tuyệt đối không bịa tên tác giả, tác phẩm có thật.
Mỗi câu có yêu cầu cần đạt và hướng dẫn chấm (barem dạng "a. ...: 0,25 điểm"), tổng điểm đúng 10.
Chỉ trả về JSON đúng mẫu:
${JSON_EXAM_SHAPE}`;

export const promptAnalyze = (p: Passage) => `Bạn là giáo viên Ngữ văn. Phân tích ngắn gọn văn bản sau để chuẩn bị ra đề (tiếng Việt, gạch đầu dòng):
${passageText(p)}

Trả về JSON: {"analysis":"1) Thể loại, phương thức biểu đạt; 2) Chủ đề, cảm hứng chủ đạo; 3) Nét đặc sắc nghệ thuật (biện pháp tu từ, hình ảnh, ngôn ngữ, vần nhịp) kèm dẫn chứng; 4) Gợi ý 3 hướng câu hỏi Đọc hiểu theo 3 mức độ"}`;

export const promptOutline = (question: string, p: Passage) => `Bạn là giáo viên Ngữ văn. Đề viết: "${question}"
${p.body.trim() ? `Ngữ liệu liên quan:\n${passageText(p)}\n` : ''}
Hãy lập dàn ý chi tiết (mở bài, các luận điểm thân bài kèm lí lẽ, dẫn chứng, kết bài) và viết một bài mẫu đạt điểm tối đa, đúng dung lượng đề yêu cầu.
Trả về JSON: {"outline":"dàn ý, mỗi ý một dòng bắt đầu bằng –","sample":"bài viết mẫu"}`;

export const promptGrade = (question: string, barem: string, points: number, student: string) => `Bạn là giám khảo chấm Ngữ văn công tâm, chấm theo đúng hướng dẫn chấm, trân trọng sáng tạo của học sinh.
Đề bài (${points} điểm): ${question}
Hướng dẫn chấm:
${barem || '(chưa có barem chi tiết: hãy chấm theo các tiêu chí hình thức, nội dung, diễn đạt, sáng tạo)'}

Bài làm của học sinh ${student.trim() ? `:\n"""${student}"""` : 'nằm trong ảnh đính kèm (chép lại chính xác trước khi chấm)'}

Trả về JSON: {"criteria":[{"name":"tên tiêu chí theo barem","got":0.25,"max":0.25,"comment":"nhận xét ngắn"}],"spelling":["lỗi chính tả/diễn đạt → cách sửa"],"comment":"lời phê ngắn gọn, động viên, chỉ ra hướng khắc phục"}`;

export function parseGrade(text: string, points: number) {
  const d = extractJson(text) as Record<string, unknown>;
  const criteria = (Array.isArray(d.criteria) ? d.criteria as Record<string, unknown>[] : []).map(c => {
    const max = toNum(c.max, 0);
    const got = Math.min(Number(String(c.got ?? 0).replace(',', '.')) || 0, max || Infinity);
    return { name: String(c.name ?? ''), got, max, comment: String(c.comment ?? '') };
  });
  const total = Math.min(points, Math.round(criteria.reduce((a, c) => a + c.got, 0) * 100) / 100);
  return { criteria, total, spelling: (Array.isArray(d.spelling) ? d.spelling : []).map(String), comment: String(d.comment ?? '') };
}

export const parseText = (text: string, key: string) => String((extractJson(text) as Record<string, unknown>)?.[key] ?? '');
