import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Exam } from '../types';
import { TEMPLATES } from '../lib/templates';
import { getSetting, setSetting } from '../lib/store';
import { KIND_NAME, buildTree, deleteItem, exportZip, importZip, itemFromExam, listItems, putItem, type Item, type ItemKind, type WritingItem } from '../lib/db';
import type { Lesson } from '../lib/lessons';
import { DEFAULT_MODEL, callGemini, fileToPart, parseAiAnswers, parseAiExam, parseAiQuestions, parseGrade, parseText, promptAnalyze, promptAnswers, promptExam, promptGrade, promptOutline, promptQuestions, promptScan, type InlinePart } from '../lib/ai';
import { writingQuestions } from '../lib/rubric';
import { TOPICS, addMyEvidence, allEvidence, filterEvidence, removeMyEvidence, type Topic } from '../lib/evidence';
import { hasReading, normalizeExam } from '../lib/exam';
import { PASSAGES, toPassage } from '../lib/passages';
import { familiarWork } from '../lib/inspect';
import { parseExamText } from '../lib/importText';
import type { Passage } from '../types';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="modal" aria-label={title} onClose={onClose}>
      <div className="modal-head">
        <h2>{title}</h2>
        <button type="button" className="icon" aria-label="Đóng" onClick={() => ref.current?.close()}>✕</button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}

export function TemplateDialog({ onPick, onClose }: { onPick: (e: Exam) => void; onClose: () => void }) {
  const [lv, setLv] = useState<'all' | 'THCS' | 'THPT'>('all');
  const [q, setQ] = useState('');
  const list = TEMPLATES.filter(t => (lv === 'all' || t.level === lv) && (t.name + t.desc).toLowerCase().includes(q.toLowerCase()));
  return (
    <Modal title="Chọn mẫu đề để bắt đầu" onClose={onClose}>
      <div className="row">
        <div className="seg" role="radiogroup" aria-label="Cấp học">
          {(['all', 'THCS', 'THPT'] as const).map(v => (
            <button key={v} type="button" role="radio" aria-checked={lv === v} className={lv === v ? 'on' : ''} onClick={() => setLv(v)}>{v === 'all' ? `Tất cả (${TEMPLATES.length})` : v}</button>
          ))}
        </div>
        <label className="field grow"><span className="sr-only">Tìm mẫu</span>
          <input type="search" placeholder="Tìm: lớp 10, tuyển sinh, HSG…" value={q} onChange={e => setQ(e.target.value)} />
        </label>
      </div>
      <div className="tpl-grid">
        {list.map(t => (
          <button key={t.key} type="button" className="tpl" onClick={() => onPick(t.build())}>
            <span className="tpl-kind">{t.kind === 'mau' ? 'Đề mẫu có đáp án' : 'Khung trống'} · {t.level}</span>
            <strong>{t.name}</strong>
            <span>{t.desc}</span>
          </button>
        ))}
        {!list.length && <p>Không có mẫu phù hợp.</p>}
      </div>
    </Modal>
  );
}

const download = (name: string, data: BlobPart, type = 'application/json') => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
export { download };

export interface KhoActions {
  openExam: (e: Exam) => void;
  usePassage: (p: Passage) => void;
  useWriting: (w: WritingItem) => void;
  openLesson: (l: Lesson) => void;
}

export function KhoView({ actions, compact }: { actions: KhoActions; compact?: boolean }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [kind, setKind] = useState<'all' | ItemKind>('all');
  const [mode, setMode] = useState<'bai' | 'kythi'>('bai');
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const reload = () => listItems().then(setItems).catch(err => setMsg('Không mở được kho: ' + (err as Error).message));
  useEffect(() => { reload(); }, []);
  const plain = (x: string) => x.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
  const shown = (items ?? []).filter(i => (kind === 'all' || i.kind === kind) && plain(i.name).includes(plain(q)));

  const use = (it: Item) => {
    if (it.kind === 'exam') actions.openExam(normalizeExam(it.data));
    else if (it.kind === 'passage') actions.usePassage(it.data as Passage);
    else if (it.kind === 'writing') actions.useWriting(it.data as WritingItem);
    else actions.openLesson(it.data as Lesson);
  };
  const onImport = async (f?: File) => {
    if (!f) return;
    try {
      let n = 0;
      if (/\.json$/i.test(f.name)) { // kho xuất từ bản 1.x
        const list = JSON.parse(await f.text());
        for (const e of Array.isArray(list) ? list : [list]) { await putItem(itemFromExam(normalizeExam(e))); n++; }
      } else n = await importZip(f);
      setMsg(`Đã nhập ${n} mục.`);
      reload();
    } catch (err) {
      setMsg((err as Error).message);
    }
  };
  const row = (it: Item) => (
    <li key={it.id}>
      <div><span aria-hidden="true">{({ exam: '📄', passage: '📜', writing: '✍️', lesson: '🎞' } as const)[it.kind]} </span><strong>{it.name}</strong>
        {!compact && <span className="hint"> · {new Date(it.updatedAt).toLocaleString('vi-VN')}</span>}</div>
      <div className="row">
        <button type="button" className="btn" onClick={() => use(it)}>{it.kind === 'exam' || it.kind === 'lesson' ? 'Mở soạn' : 'Dùng'}</button>
        <button type="button" className="icon danger" aria-label={`Xóa ${it.name}`}
          onClick={async () => { if (confirm(`Xóa vĩnh viễn "${it.name}" khỏi kho?`)) { await deleteItem(it.id); reload(); } }}>🗑</button>
      </div>
    </li>
  );

  return (
    <div className="kho">
      <div className="seg wrap" role="radiogroup" aria-label="Loại mục trong kho">
        {(['all', 'exam', 'passage', 'writing', 'lesson'] as const).map(k => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>
            {k === 'all' ? '🌳 Cây kho' : KIND_NAME[k]}
          </button>
        ))}
      </div>
      <div className="row">
        <label className="field grow"><span className="sr-only">Tìm trong kho</span>
          <input type="search" placeholder="Tìm trong kho…" value={q} onChange={e => setQ(e.target.value)} />
        </label>
        <label className="field"><span className="sr-only">Cách xếp kho</span>
          <select value={mode} onChange={e => setMode(e.target.value as 'bai' | 'kythi')}>
            <option value="bai">Theo bài học: Khối › Thể loại</option>
            <option value="kythi">Theo kỳ thi: Loại đề › Khối</option>
          </select>
        </label>
      </div>
      {!compact && (
        <div className="row">
          <button type="button" className="btn" disabled={!items?.length} onClick={async () => download(`kho-tmt-van-${new Date().toISOString().slice(0, 10)}.zip`, await exportZip() as Uint8Array<ArrayBuffer>, 'application/zip')}>⬇ Xuất kho (.zip)</button>
          <label className="btn ghost file">⬆ Nhập kho (.zip / .json)
            <input type="file" accept=".zip,.json,application/zip,application/json" onChange={e => onImport(e.target.files?.[0])} />
          </label>
        </div>
      )}
      <p role="status" aria-live="polite" className="hint">{items === null ? 'Đang mở kho…' : `${shown.length} mục. ${msg}`}</p>
      {items && !items.length && <p>Kho trống. Bấm “Lưu kho” (Ctrl+S) khi đang soạn để lưu đề; lưu ngữ liệu, đề viết, bài giảng bằng các nút 💾 tương ứng.</p>}
      {buildTree(shown, mode).map(g => (
        <details key={g.label} open className="tree">
          <summary>📁 {g.label} <span className="hint">· {g.children.reduce((a, c) => a + c.items.length, 0)} mục</span></summary>
          {g.children.map(c => (
            <details key={c.label} open className="tree sub">
              <summary>📁 {c.label} <span className="hint">· {c.items.length} mục</span></summary>
              <ul className="bank">{c.items.map(row)}</ul>
            </details>
          ))}
        </details>
      ))}
      {!compact && <p className="hint">Kho lưu ngay trên trình duyệt của máy này (IndexedDB). Nên “Xuất kho” định kỳ để sao lưu hoặc chuyển sang máy khác.</p>}
    </div>
  );
}

export function KhoDialog({ actions, onClose }: { actions: KhoActions; onClose: () => void }) {
  return <Modal title="Ngân hàng dữ liệu Ngữ văn cá nhân" onClose={onClose}><KhoView actions={actions} /></Modal>;
}

function useGemini() {
  const [key, setKey] = useState(() => getSetting('geminiKey'));
  const [model, setModel] = useState(() => getSetting('geminiModel') || DEFAULT_MODEL);
  const [check, setCheck] = useState('');
  const call = (prompt: string, files?: InlinePart[]) => {
    if (!key.trim()) { setSetting('geminiKey', ''); throw new Error('Hãy nhập API key Gemini.'); }
    setSetting('geminiKey', key.trim());
    setSetting('geminiModel', model.trim());
    return callGemini(key.trim(), model.trim() || DEFAULT_MODEL, prompt, files);
  };
  const fields = (
    <>
      <div className="grid2">
        <label className="field"><span>API key Gemini</span>
          <input type="password" autoComplete="off" value={key} onChange={e => setKey(e.target.value)} placeholder="Dán key từ aistudio.google.com" />
        </label>
        <label className="field"><span>Mô hình</span>
          <input value={model} onChange={e => setModel(e.target.value)} />
        </label>
      </div>
      <div className="row">
        <button type="button" className="btn ghost" onClick={async () => {
          setCheck('Đang kiểm tra…');
          try { await call('Trả về JSON {"ok":true}'); setCheck('✓ Key hoạt động.'); } catch (err) { setCheck('✗ ' + (err as Error).message); }
        }}>✔ Kiểm tra key</button>
        <span role="status" aria-live="polite" className="hint">{check}</span>
      </div>
      <p className="hint">Lấy key miễn phí tại aistudio.google.com (mục Get API key). Key chỉ lưu trên trình duyệt máy này và gửi thẳng tới Google. Để trống rồi kiểm tra để xóa khóa khỏi máy. Không dùng máy công cộng.</p>
    </>
  );
  return { call, fields };
}

type AiMode = 'exam' | 'questions' | 'answers' | 'analyze' | 'outline' | 'grade';
const AI_MODES: [AiMode, string][] = [
  ['exam', '📝 Tạo đề trọn bộ'], ['questions', '✨ Sinh câu hỏi đọc hiểu'], ['answers', '💡 AI lập barem còn thiếu'],
  ['analyze', '🔍 Phân tích ngữ liệu'], ['outline', '✍️ Dàn ý & bài mẫu'], ['grade', '🩺 Chấm bài học sinh'],
];

export function AiDialog({ exam, onApply, onOpen, onClose, initial = 'questions' }: { exam: Exam; onApply: (e: Exam) => void; onOpen: (e: Exam) => void; onClose: () => void; initial?: AiMode }) {
  const ai = useGemini();
  const [mode, setMode] = useState<AiMode>(initial);
  const [count, setCount] = useState(5);
  const [points, setPoints] = useState(4);
  const [replace, setReplace] = useState(true);
  const [cfg, setCfg] = useState({ grade: 'Lớp 12', duration: '120 phút', genre: 'Tự động', topic: '' });
  const writing = writingQuestions(exam);
  const [wi, setWi] = useState(0);
  const [student, setStudent] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [out, setOut] = useState<{ text?: string; grade?: ReturnType<typeof parseGrade> } | null>(null);
  const readingIdx = exam.sections.findIndex(hasReading);
  const missing = exam.sections.flatMap((s, si) => s.questions.map((q, qi) => ({ q, si, qi }))).filter(x => x.q.type === 'tl' && x.q.text.trim() && !x.q.answer.trim());
  const wq = writing[wi];

  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); setMsg('Đã chép.'); } catch { setMsg('Trình duyệt chặn sao chép; hãy bôi đen để chép.'); } };

  const run = async () => {
    setBusy(true);
    setOut(null);
    setMsg('Đang gọi Gemini…');
    try {
      const next = structuredClone(exam);
      if (mode === 'exam') {
        const e = parseAiExam(await ai.call(promptExam(cfg)));
        setMsg('');
        onOpen(e);
        return;
      }
      if (mode === 'questions') {
        if (readingIdx < 0) throw new Error('Đề chưa có phần ĐỌC HIỂU.');
        if (!exam.passage.body.trim()) throw new Error('Hãy nhập ngữ liệu đọc hiểu trước.');
        const qs = parseAiQuestions(await ai.call(promptQuestions(exam.passage, exam.header.grade, count, points)));
        const sec = next.sections[readingIdx];
        sec.questions = replace ? qs : [...sec.questions, ...qs];
        onApply(next);
        setMsg(`Đã thêm ${qs.length} câu vào ${sec.title}. Hãy đọc lại và chỉnh sửa trước khi dùng.`);
      } else if (mode === 'answers') {
        if (!missing.length) throw new Error('Không có câu tự luận nào thiếu đáp án.');
        const ans = parseAiAnswers(await ai.call(promptAnswers(exam.passage, missing.map(m => m.q))));
        missing.forEach((m, i) => { if (ans[i]) next.sections[m.si].questions[m.qi].answer = ans[i]; });
        onApply(next);
        setMsg(`Đã viết hướng dẫn chấm cho ${Math.min(ans.length, missing.length)} câu. Hãy rà lại barem.`);
      } else if (mode === 'analyze') {
        if (!exam.passage.body.trim()) throw new Error('Hãy nhập ngữ liệu trước.');
        setOut({ text: parseText(await ai.call(promptAnalyze(exam.passage)), 'analysis') });
        setMsg('');
      } else if (mode === 'outline') {
        if (!wq) throw new Error('Đề chưa có câu viết.');
        const r = await ai.call(promptOutline(wq.q.text, exam.passage));
        setOut({ text: `DÀN Ý\n${parseText(r, 'outline')}\n\nBÀI MẪU\n${parseText(r, 'sample')}` });
        setMsg('');
      } else {
        if (!wq) throw new Error('Đề chưa có câu viết.');
        if (!student.trim() && !photos.length) throw new Error('Hãy dán bài làm hoặc chọn ảnh bài viết tay.');
        const parts = await Promise.all(photos.map(fileToPart));
        setOut({ grade: parseGrade(await ai.call(promptGrade(wq.q.text, wq.q.answer, wq.q.points, student), parts), wq.q.points) });
        setMsg('');
      }
    } catch (err) {
      setMsg('Lỗi: ' + (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const pickWriting = writing.length > 0 && (
    <label className="field wide"><span>Câu viết</span>
      <select value={wi} onChange={e => setWi(Number(e.target.value))}>
        {writing.map((w, i) => <option key={w.q.id} value={i}>{w.s.title} – Câu {w.no}: {w.q.text.slice(0, 70)}</option>)}
      </select>
    </label>
  );

  return (
    <Modal title="Trợ lý AI Văn (Gemini)" onClose={onClose}>
      {ai.fields}
      <div className="seg wrap" role="radiogroup" aria-label="Việc cần làm">
        {AI_MODES.map(([m, t]) => <button key={m} type="button" role="radio" aria-checked={mode === m} className={mode === m ? 'on' : ''} onClick={() => { setMode(m); setOut(null); setMsg(''); }}>{t}</button>)}
      </div>
      {mode === 'exam' && (
        <div className="grid2">
          <label className="field"><span>Khối lớp</span>
            <select value={cfg.grade} onChange={e => setCfg({ ...cfg, grade: e.target.value })}>
              {['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9 (tuyển sinh vào 10)', 'Lớp 10', 'Lớp 11', 'Lớp 12 (ôn thi tốt nghiệp THPT)'].map(x => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label className="field"><span>Thời gian làm bài</span>
            <select value={cfg.duration} onChange={e => setCfg({ ...cfg, duration: e.target.value })}>
              {['120 phút', '90 phút', '60 phút', '45 phút'].map(x => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label className="field"><span>Thể loại ngữ liệu</span>
            <select value={cfg.genre} onChange={e => setCfg({ ...cfg, genre: e.target.value })}>
              {['Tự động', 'Thơ', 'Truyện', 'Kí', 'Kịch', 'Văn bản nghị luận', 'Văn bản thông tin'].map(x => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label className="field"><span>Chủ đề gợi ý (không bắt buộc)</span>
            <input value={cfg.topic} onChange={e => setCfg({ ...cfg, topic: e.target.value })} placeholder="vd: quê hương, tình bạn, môi trường" />
          </label>
        </div>
      )}
      {mode === 'questions' && (
        <div className="row">
          <label className="field mini"><span>Số câu</span><input type="number" min={1} max={10} value={count} onChange={e => setCount(Number(e.target.value))} /></label>
          <label className="field mini"><span>Tổng điểm</span><input type="number" min={0.5} step={0.5} value={points} onChange={e => setPoints(Number(e.target.value))} /></label>
          <label className="check"><input type="checkbox" checked={replace} onChange={e => setReplace(e.target.checked)} /> Thay các câu hiện có</label>
        </div>
      )}
      {mode === 'answers' && <p className="hint">{missing.length} câu tự luận chưa có đáp án sẽ được viết hướng dẫn chấm.</p>}
      {mode === 'analyze' && <p className="hint">Phân tích ngữ liệu đang soạn: thể loại, chủ đề, nghệ thuật, gợi ý hướng ra câu hỏi.</p>}
      {(mode === 'outline' || mode === 'grade') && (pickWriting || <p className="hint">Đề chưa có câu viết tự luận.</p>)}
      {mode === 'grade' && (
        <>
          <label className="field wide"><span>Bài làm của học sinh (gõ hoặc dán)</span>
            <textarea rows={7} value={student} onChange={e => setStudent(e.target.value)} />
          </label>
          <label className="drop small">
            <span>🖼 Hoặc chọn ảnh chụp bài viết tay (tối đa 4 ảnh){photos.length ? ` – đã chọn ${photos.length}` : ''}</span>
            <input type="file" accept="image/*" multiple onChange={e => setPhotos([...(e.target.files ?? [])].slice(0, 4))} />
          </label>
          {photos.length > 0 && <button type="button" className="btn ghost" onClick={() => setPhotos([])}>🗑 Bỏ ảnh</button>}
        </>
      )}
      <div className="row">
        <button type="button" className="btn" onClick={run} disabled={busy}>{busy ? 'Đang xử lý…' : '✨ Thực hiện'}</button>
      </div>
      <p role="status" aria-live="polite" className="hint">{msg}</p>
      {out?.text && (
        <div className="ai-out">
          <div className="pre">{out.text}</div>
          <div className="row">
            <button type="button" className="btn ghost" onClick={() => copy(out.text!)}>📋 Chép</button>
            {mode === 'outline' && wq && <button type="button" className="btn ghost" onClick={() => {
              const next = structuredClone(exam);
              const sec = next.sections.find(s => s.id === wq.s.id)!;
              const q = sec.questions.find(x => x.id === wq.q.id)!;
              q.answer = `${q.answer}\n\nGỢI Ý DÀN Ý (AI):\n${out.text!.split('\n\nBÀI MẪU')[0].replace(/^DÀN Ý\n/, '')}`.trim();
              onApply(next);
              setMsg('Đã chèn dàn ý vào hướng dẫn chấm.');
            }}>Chèn dàn ý vào hướng dẫn chấm</button>}
          </div>
        </div>
      )}
      {out?.grade && wq && (
        <div className="ai-out" aria-label="Kết quả chấm">
          <p className="b">Điểm gợi ý: {String(out.grade.total).replace('.', ',')}/{String(wq.q.points).replace('.', ',')}</p>
          <table className="grade">
            <thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Nhận xét</th></tr></thead>
            <tbody>{out.grade.criteria.map((c, i) => <tr key={i}><td>{c.name}</td><td>{String(c.got).replace('.', ',')}/{String(c.max).replace('.', ',')}</td><td>{c.comment}</td></tr>)}</tbody>
          </table>
          {out.grade.spelling.length > 0 && <><p className="b">🔤 Chính tả & diễn đạt</p><ul>{out.grade.spelling.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
          <p className="b">✍️ Lời phê gợi ý</p>
          <p>{out.grade.comment}</p>
          <button type="button" className="btn ghost" onClick={() => copy(out.grade!.comment)}>📋 Chép lời phê</button>
          <p className="hint">Điểm AI chỉ để tham khảo; giáo viên quyết định điểm cuối cùng.</p>
        </div>
      )}
    </Modal>
  );
}

export function ScanDialog({ onOpen, onClose }: { onOpen: (e: Exam) => void; onClose: () => void }) {
  const ai = useGemini();
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const add = (list: FileList | File[] | null | undefined) => {
    const ok = [...(list ?? [])].filter(f => /^image\/|^application\/pdf$/.test(f.type));
    if (ok.length) setFiles(fs => [...fs, ...ok]);
  };
  const run = async () => {
    if (!files.length && !text.trim()) return setMsg('Hãy chọn ảnh/PDF, dán ảnh (Ctrl+V) hoặc dán chữ của đề.');
    setBusy(true);
    setMsg('Gemini đang đọc đề… (có thể mất 20 – 60 giây)');
    try {
      const parts = await Promise.all(files.map(fileToPart));
      const exam = parseAiExam(await ai.call(promptScan(text.trim()), parts));
      setMsg('');
      onOpen(exam);
    } catch (err) {
      setMsg('Lỗi: ' + (err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title="Quét ảnh / PDF thành đề" onClose={onClose}>
      <div onPaste={e => add(e.clipboardData.files)}>
        {ai.fields}
        <label className="drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); add(e.dataTransfer.files); }}>
          <span>📷 Bấm để chọn, kéo thả, hoặc dán (Ctrl+V) ảnh chụp đề / file PDF</span>
          <input type="file" accept="image/*,application/pdf" multiple onChange={e => add(e.target.files)} />
        </label>
        {files.length > 0 && (
          <ul className="files">
            {files.map((f, i) => (
              <li key={i}>{f.name || 'ảnh dán'} · {(f.size / 1024).toFixed(0)} KB
                <button type="button" className="icon danger" aria-label={`Bỏ ${f.name || 'ảnh dán'}`} onClick={() => setFiles(fs => fs.filter((_, k) => k !== i))}>✕</button>
              </li>
            ))}
          </ul>
        )}
        <label className="field wide"><span>Hoặc dán chữ của đề (chép từ Word, PDF có chữ)</span>
          <textarea rows={5} value={text} onChange={e => setText(e.target.value)} />
        </label>
        <div className="row">
          <button type="button" className="btn" onClick={run} disabled={busy}>{busy ? 'Đang đọc…' : '✨ Chuyển thành đề'}</button>
        </div>
        <p role="status" aria-live="polite" className="hint">{msg}</p>
        <p className="hint">AI có thể đọc nhầm chữ mờ hoặc chữ viết tay: thầy cô soát lại ngữ liệu, điểm, mức độ sau khi nhận đề.</p>
      </div>
    </Modal>
  );
}

export function EvidenceDialog({ onClose, onInsert }: { onClose: () => void; onInsert?: (text: string) => void }) {
  const [topic, setTopic] = useState('Tất cả');
  const [q, setQ] = useState('');
  const [list, setList] = useState(allEvidence);
  const [msg, setMsg] = useState('');
  const [draft, setDraft] = useState({ topic: TOPICS[0] as Topic, content: '', source: '' });
  const shown = filterEvidence(list, topic, q);
  const copy = async (t: string) => {
    try { await navigator.clipboard.writeText(t); setMsg('Đã sao chép dẫn chứng.'); } catch { setMsg('Trình duyệt chặn sao chép; hãy bôi đen để chép.'); }
  };
  return (
    <Modal title="Kho dẫn chứng" onClose={onClose}>
      <div className="row">
        <label className="field"><span>Chủ đề</span>
          <select value={topic} onChange={e => setTopic(e.target.value)}>
            <option>Tất cả</option>
            {TOPICS.map(t => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="field grow"><span>Tìm</span>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="vd: nam cao, nghị lực, môi trường" />
        </label>
      </div>
      <p role="status" aria-live="polite" className="hint">{shown.length} dẫn chứng. {msg}</p>
      <ul className="evi">
        {shown.map(x => (
          <li key={x.id}>
            <span className="tpl-kind">{x.topic}{x.mine ? ' · của tôi' : ''}</span>
            <p>{x.content}</p>
            <div className="row">
              <span className="hint">— {x.source}</span>
              <button type="button" className="btn ghost push" onClick={() => copy(`${x.content} (${x.source})`)}>📋 Chép</button>
              {onInsert && <button type="button" className="btn ghost" onClick={() => { onInsert(`${x.content} (${x.source})`); setMsg('Đã đưa vào hướng dẫn chấm câu viết.'); }}>＋ Đưa vào barem viết</button>}
              {x.mine && <button type="button" className="btn ghost danger" onClick={() => { removeMyEvidence(x.id); setList(allEvidence()); }}>Xóa</button>}
            </div>
          </li>
        ))}
      </ul>
      <details className="card">
        <summary>＋ Thêm dẫn chứng của tôi</summary>
        <label className="field wide"><span>Chủ đề</span>
          <select value={draft.topic} onChange={e => setDraft({ ...draft, topic: e.target.value as Topic })}>{TOPICS.map(t => <option key={t}>{t}</option>)}</select>
        </label>
        <label className="field wide"><span>Nội dung</span><textarea rows={3} value={draft.content} onChange={e => setDraft({ ...draft, content: e.target.value })} /></label>
        <label className="field wide"><span>Nguồn</span><input value={draft.source} onChange={e => setDraft({ ...draft, source: e.target.value })} /></label>
        <div className="row">
          <button type="button" className="btn" disabled={!draft.content.trim() || !draft.source.trim()}
            onClick={() => { addMyEvidence(draft); setList(allEvidence()); setDraft({ ...draft, content: '', source: '' }); setMsg('Đã thêm.'); }}>Lưu dẫn chứng</button>
        </div>
      </details>
      <p className="hint">Dẫn chứng chọn lọc từ nguồn phổ biến; thầy cô nên đối chiếu nguồn gốc trước khi đưa vào đáp án.</p>
    </Modal>
  );
}

export function PassageLibraryDialog({ onPick, onClose }: { onPick: (p: Passage) => void; onClose: () => void }) {
  const [genre, setGenre] = useState('Tất cả');
  const [q, setQ] = useState('');
  const plain = (x: string) => x.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
  const [outside, setOutside] = useState(false);
  const tagged = PASSAGES.map(p => ({ p, f: familiarWork({ title: p.title, source: p.source ?? p.author }) }));
  const list = tagged.filter(({ p, f }) => (genre === 'Tất cả' || p.genre === genre) && !(outside && f)
    && plain(p.title + p.author + p.body).includes(plain(q)));
  const genres = ['Tất cả', ...new Set(PASSAGES.map(p => p.genre))];
  return (
    <Modal title={`Kho ngữ liệu mẫu (${PASSAGES.length})`} onClose={onClose}>
      <div className="row">
        <div className="seg" role="radiogroup" aria-label="Thể loại ngữ liệu">
          {genres.map(g => <button key={g} type="button" role="radio" aria-checked={genre === g} className={genre === g ? 'on' : ''} onClick={() => setGenre(g)}>{g}</button>)}
        </div>
        <label className="field grow"><span className="sr-only">Tìm ngữ liệu</span>
          <input type="search" placeholder="Tìm: Nguyễn Du, mùa thu, lục bát…" value={q} onChange={e => setQ(e.target.value)} />
        </label>
      </div>
      <label className="check"><input type="checkbox" checked={outside} onChange={e => setOutside(e.target.checked)} /> Chỉ hiện ngữ liệu ngoài SGK (Kết nối tri thức 6–12 và tác phẩm quen thuộc)</label>
      <p className="hint">Gồm tác phẩm đã hết thời hạn bảo hộ bản quyền và văn bản TMT-VĂN tự soạn. Nhãn vàng cho biết ngữ liệu có trong SGK; thầy cô vẫn đối chiếu bản in trước khi dùng cho đề chính thức.</p>
      <ul className="evi">
        {list.map(({ p, f }) => (
          <li key={p.key}>
            <span className="tpl-kind">{p.genre} · {p.level}</span>
            <span className={f ? 'tag-sgk' : 'tag-new'}>{f ? `Có trong ${f.where}` : 'Ngoài SGK'}</span>
            <p><strong>{p.title}</strong> — {p.author}</p>
            <p className="clip">{p.body.slice(0, 160)}{p.body.length > 160 ? '…' : ''}</p>
            <div className="row"><button type="button" className="btn push" onClick={() => onPick(toPassage(p))}>Nạp vào đề</button></div>
          </li>
        ))}
        {!list.length && <li>Không có ngữ liệu phù hợp.</li>}
      </ul>
    </Modal>
  );
}

export function PasteDialog({ onOpen, onClose }: { onOpen: (e: Exam) => void; onClose: () => void }) {
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const run = () => {
    try { onOpen(parseExamText(text)); } catch (err) { setMsg((err as Error).message); }
  };
  return (
    <Modal title="Dán đề từ Word (tự bóc tách)" onClose={onClose}>
      <p className="hint">Mở đề cũ trong Word, bấm Ctrl+A rồi Ctrl+C, dán vào ô dưới. TMT-VĂN tự nhận Sở, Trường, Kì thi, Năm học, ngữ liệu, các phần "I. ĐỌC HIỂU", "II. VIẾT", "Câu 1 (0,5 điểm)…", phương án A. B. C. D. Không cần mạng.</p>
      <label className="field wide"><span>Nội dung đề</span>
        <textarea rows={14} value={text} onChange={e => setText(e.target.value)} />
      </label>
      <div className="row"><button type="button" className="btn" onClick={run} disabled={!text.trim()}>🚀 Bóc tách và điền vào form</button></div>
      <p role="status" aria-live="polite" className="hint">{msg}</p>
      <p className="hint">Mức độ câu hỏi được ước lượng theo thứ tự câu; thầy cô soát lại mức độ, nguồn, chú thích sau khi nhập.</p>
    </Modal>
  );
}
