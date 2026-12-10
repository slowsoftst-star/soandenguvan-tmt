import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Exam } from '../types';
import { TEMPLATES } from '../lib/templates';
import { deleteExam, exportBank, getSetting, importBank, listExams, setSetting } from '../lib/store';
import { DEFAULT_MODEL, callGemini, fileToPart, parseAiAnswers, parseAiExam, parseAiQuestions, promptAnswers, promptQuestions, promptScan, type InlinePart } from '../lib/ai';
import { TOPICS, addMyEvidence, allEvidence, filterEvidence, removeMyEvidence, type Topic } from '../lib/evidence';
import { hasReading } from '../lib/exam';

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

export function BankDialog({ onOpen, onClose }: { onOpen: (e: Exam) => void; onClose: () => void }) {
  const [list, setList] = useState(listExams);
  const [msg, setMsg] = useState('');
  const onImport = async (f?: File) => {
    if (!f) return;
    try {
      setMsg(`Đã nhập ${importBank(await f.text())} đề.`);
      setList(listExams());
    } catch (err) {
      setMsg((err as Error).message);
    }
  };
  return (
    <Modal title="Kho đề của tôi" onClose={onClose}>
      <p className="hint">Đề được lưu ngay trên trình duyệt của máy này. Nên “Xuất kho” định kỳ để sao lưu hoặc chuyển sang máy khác.</p>
      <div className="row">
        <button type="button" className="btn" onClick={() => download(`kho-de-tmt-van-${new Date().toISOString().slice(0, 10)}.json`, exportBank())} disabled={!list.length}>⬇ Xuất kho (.json)</button>
        <label className="btn ghost file">⬆ Nhập kho
          <input type="file" accept=".json,application/json" onChange={e => onImport(e.target.files?.[0])} />
        </label>
      </div>
      <p role="status" aria-live="polite" className="hint">{msg}</p>
      {list.length ? (
        <ul className="bank">
          {list.map(e => (
            <li key={e.id}>
              <div><strong>{e.name}</strong><span className="hint"> · {e.header.grade} · {e.updatedAt ? new Date(e.updatedAt).toLocaleString('vi-VN') : ''}</span></div>
              <div className="row">
                <button type="button" className="btn" onClick={() => onOpen(e)}>Mở</button>
                <button type="button" className="btn ghost danger" aria-label={`Xóa đề ${e.name}`}
                  onClick={() => { if (confirm(`Xóa vĩnh viễn đề "${e.name}" khỏi kho?`)) { deleteExam(e.id); setList(listExams()); } }}>Xóa</button>
              </div>
            </li>
          ))}
        </ul>
      ) : <p>Kho trống. Bấm “Lưu kho” (Ctrl+S) khi đang soạn để lưu đề.</p>}
    </Modal>
  );
}

function useGemini() {
  const [key, setKey] = useState(() => getSetting('geminiKey'));
  const [model, setModel] = useState(() => getSetting('geminiModel') || DEFAULT_MODEL);
  const call = (prompt: string, files?: InlinePart[]) => {
    if (!key.trim()) throw new Error('Hãy nhập API key Gemini.');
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
      <p className="hint">Key chỉ lưu trên trình duyệt máy này và gửi thẳng tới Google. Không dùng máy công cộng.</p>
    </>
  );
  return { call, fields };
}

export function AiDialog({ exam, onApply, onClose }: { exam: Exam; onApply: (e: Exam) => void; onClose: () => void }) {
  const ai = useGemini();
  const [mode, setMode] = useState<'questions' | 'answers'>('questions');
  const [count, setCount] = useState(5);
  const [points, setPoints] = useState(4);
  const [replace, setReplace] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const readingIdx = exam.sections.findIndex(hasReading);
  const missing = exam.sections.flatMap((s, si) => s.questions.map((q, qi) => ({ q, si, qi }))).filter(x => x.q.type === 'tl' && x.q.text.trim() && !x.q.answer.trim());

  const run = async () => {
    setBusy(true);
    setMsg('Đang gọi Gemini…');
    try {
      const next = structuredClone(exam);
      if (mode === 'questions') {
        if (readingIdx < 0) throw new Error('Đề chưa có phần ĐỌC HIỂU.');
        if (!exam.passage.body.trim()) throw new Error('Hãy nhập ngữ liệu đọc hiểu trước.');
        const qs = parseAiQuestions(await ai.call(promptQuestions(exam.passage, exam.header.grade, count, points)));
        const sec = next.sections[readingIdx];
        sec.questions = replace ? qs : [...sec.questions, ...qs];
        setMsg(`Đã thêm ${qs.length} câu vào ${sec.title}. Hãy đọc lại và chỉnh sửa trước khi dùng.`);
      } else {
        if (!missing.length) throw new Error('Không có câu tự luận nào thiếu đáp án.');
        const ans = parseAiAnswers(await ai.call(promptAnswers(exam.passage, missing.map(m => m.q))));
        missing.forEach((m, i) => { if (ans[i]) next.sections[m.si].questions[m.qi].answer = ans[i]; });
        setMsg(`Đã viết hướng dẫn chấm cho ${Math.min(ans.length, missing.length)} câu. Hãy rà lại barem.`);
      }
      onApply(next);
    } catch (err) {
      setMsg('Lỗi: ' + (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Trợ lý AI Văn (Gemini)" onClose={onClose}>
      {ai.fields}
      <fieldset className="plain">
        <legend>Việc cần làm</legend>
        <label className="check"><input type="radio" name="aimode" checked={mode === 'questions'} onChange={() => setMode('questions')} /> Sinh câu hỏi đọc hiểu kèm barem từ ngữ liệu</label>
        <label className="check"><input type="radio" name="aimode" checked={mode === 'answers'} onChange={() => setMode('answers')} /> Viết hướng dẫn chấm cho {missing.length} câu tự luận chưa có đáp án</label>
      </fieldset>
      {mode === 'questions' && (
        <div className="row">
          <label className="field mini"><span>Số câu</span><input type="number" min={1} max={10} value={count} onChange={e => setCount(Number(e.target.value))} /></label>
          <label className="field mini"><span>Tổng điểm</span><input type="number" min={0.5} step={0.5} value={points} onChange={e => setPoints(Number(e.target.value))} /></label>
          <label className="check"><input type="checkbox" checked={replace} onChange={e => setReplace(e.target.checked)} /> Thay các câu hiện có</label>
        </div>
      )}
      <div className="row">
        <button type="button" className="btn" onClick={run} disabled={busy}>{busy ? 'Đang xử lý…' : '✨ Thực hiện'}</button>
      </div>
      <p role="status" aria-live="polite" className="hint">{msg}</p>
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

export function EvidenceDialog({ onClose }: { onClose: () => void }) {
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
              <button type="button" className="btn ghost push" onClick={() => copy(`${x.content} (${x.source})`)}>Sao chép</button>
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
