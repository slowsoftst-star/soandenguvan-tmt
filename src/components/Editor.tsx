import { useId, useRef, useState } from 'react';
import type { Exam, ExamImage, Level, Passage, QType, Question } from '../types';
import { FONTS } from '../types';
import { itemFromPassage, itemFromWriting, putItem } from '../lib/db';
import { checkLucBat } from '../lib/prosody';
import { LEVELS, LEVEL_NAME, QTYPE_NAME } from '../types';
import { baremMismatch, blankPassage, countWords, hasReading, newQuestion, sectionScore, uid } from '../lib/exam';
import { QUESTION_TEMPLATES, RUBRIC_TEMPLATES } from '../lib/qbank';
import { fmt, isVerse } from './Papers';
import { Modal, PassageLibraryDialog } from './Dialogs';

type Update = (fn: (d: Exam) => void) => void;

function Field({ label, value, onChange, wide, id }: { label: string; value: string; onChange: (v: string) => void; wide?: boolean; id?: string }) {
  return (
    <label className={wide ? 'field wide' : 'field'}>
      <span>{label}</span>
      <input id={id} value={value} onChange={e => onChange(e.target.value)} />
    </label>
  );
}

// Ô soạn có thanh định dạng **đậm** *nghiêng* __gạch chân__ và nút mở cửa sổ soạn lớn
export function RichArea({ label, value, onChange, rows = 3, id }: { label: string; value: string; onChange: (v: string) => void; rows?: number; id?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [big, setBig] = useState(false);
  const auto = useId();
  const tid = id ?? auto;
  const wrap = (mark: string) => {
    const t = ref.current;
    if (!t) return;
    const { selectionStart: a, selectionEnd: b } = t;
    const sel = value.slice(a, b) || 'chữ';
    onChange(value.slice(0, a) + mark + sel + mark + value.slice(b));
    requestAnimationFrame(() => { t.focus(); t.setSelectionRange(a + mark.length, a + mark.length + sel.length); });
  };
  return (
    <div className="field wide rich">
      <div className="rich-bar">
        <label htmlFor={tid}>{label}</label>
        <span className="row tight">
          <button type="button" className="fmt" onClick={() => wrap('**')} aria-label={`In đậm – ${label}`}><b>B</b></button>
          <button type="button" className="fmt" onClick={() => wrap('*')} aria-label={`In nghiêng – ${label}`}><i>I</i></button>
          <button type="button" className="fmt" onClick={() => wrap('__')} aria-label={`Gạch chân – ${label}`}><u>U</u></button>
          <button type="button" className="fmt" onClick={() => setBig(true)} aria-label={`Soạn cửa sổ lớn – ${label}`}>⤢</button>
        </span>
      </div>
      <textarea id={tid} ref={ref} rows={rows} value={value} onChange={e => onChange(e.target.value)} />
      {big && (
        <Modal title={label} onClose={() => setBig(false)}>
          <textarea className="bigarea" aria-label={label} value={value} onChange={e => onChange(e.target.value)} autoFocus />
          <p className="hint">Định dạng: **đậm**, *nghiêng*, __gạch chân__. Nội dung tự lưu khi gõ.</p>
        </Modal>
      )}
    </div>
  );
}

function Radios<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg small" role="radiogroup" aria-label={label}>
      {options.map(([v, t]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{t}</button>
      ))}
    </div>
  );
}

const GENRES = ['Thơ', 'Truyện', 'Kí', 'Kịch', 'Văn bản nghị luận', 'Văn bản thông tin'];

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

function PassageEditor({ p, set, which, title, onRemove, onSave }: { p: Passage; set: (fn: (x: Passage) => void) => void; which: 'passage' | 'passage2'; title: string; onRemove?: () => void; onSave: () => void }) {
  const [showLb, setShowLb] = useState(false);
  const [lib, setLib] = useState(false);
  const verse = isVerse(p);
  return (
    <section className="card" aria-label={title}>
      <div className="sec-head">
        <h2>{title}</h2>
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => setLib(true)}>✨ Ngữ liệu mẫu</button>
          <button type="button" className="btn ghost" onClick={onSave} disabled={!p.body.trim()} aria-label={`Lưu ${title} vào kho`}>💾</button>
          {onRemove && <button type="button" className="icon danger" aria-label="Bỏ văn bản 2" onClick={onRemove}>✕</button>}
        </div>
      </div>
      <div className="chips" role="radiogroup" aria-label={`Thể loại – ${title}`}>
        {GENRES.map(g => (
          <button key={g} type="button" role="radio" aria-checked={p.genre === g} className={p.genre === g ? 'chip on' : 'chip'} onClick={() => set(x => { x.genre = g; })}>{g}</button>
        ))}
      </div>
      <Field label="Nhan đề" value={p.title} onChange={v => set(x => { x.title = v; })} wide />
      <RichArea id={`f-${which}`} label={p.layout === 'songngu' ? 'Phiên âm (mỗi câu một dòng)' : verse ? 'Văn bản (mỗi câu thơ một dòng)' : 'Văn bản (mỗi đoạn một dòng)'} rows={9} value={p.body} onChange={v => set(x => { x.body = v; })} />
      <p className="hint" aria-live="polite">{countWords(p.body)} chữ · {p.body.split('\n').filter(l => l.trim()).length} {verse ? 'dòng' : 'đoạn'}</p>
      {verse && (
        <div className="opt-grid">
          <span>Kiểu trình bày</span>
          <Radios label="Kiểu trình bày thơ" value={p.layout === 'songngu' ? 'songngu' : p.layout === 'lucbat' ? 'lucbat' : p.columns === 2 ? 'cot2' : 'cot1'}
            options={[['cot1', '1 cột chuẩn'], ['cot2', '2 cột cân đối'], ['lucbat', 'Lục bát 6/8'], ['songngu', 'Song ngữ']]}
            onChange={v => set(x => { x.layout = v === 'lucbat' ? 'lucbat' : v === 'songngu' ? 'songngu' : 'thuong'; x.columns = v === 'cot2' ? 2 : 1; })} />
          <span>Căn lề</span>
          <Radios label="Căn lề thơ" value={p.align} options={[['center', 'Giữa trang'], ['indent', 'Thụt vào'], ['left', 'Sát lề trái']]} onChange={v => set(x => { x.align = v; })} />
        </div>
      )}
      <div className="opt-grid">
        <span>Đánh số</span>
        <Radios label="Đánh số dòng, đoạn" value={p.numbering}
          options={[['none', 'Không'], ['every5', 'Cách 5 dòng'], ['all', 'Mọi dòng'], ['para', 'Theo đoạn [1]']]} onChange={v => set(x => { x.numbering = v; })} />
      </div>
      {p.layout === 'songngu' && verse && (
        <>
          <RichArea label="Dịch nghĩa" rows={4} value={p.meaning} onChange={v => set(x => { x.meaning = v; })} />
          <RichArea label="Dịch thơ" rows={4} value={p.translation} onChange={v => set(x => { x.translation = v; })} />
        </>
      )}
      {verse && <button type="button" className="btn ghost" aria-expanded={showLb} onClick={() => setShowLb(v => !v)}>🎵 Kiểm tra vần nhịp lục bát</button>}
      {showLb && verse && <LucBatReport text={p.body} />}
      <Field label="Nguồn (tác giả, tác phẩm)" value={p.source} onChange={v => set(x => { x.source = v; })} wide />
      <RichArea label="Chú thích" rows={2} value={p.note} onChange={v => set(x => { x.note = v; })} />
      {lib && <PassageLibraryDialog onPick={np => { set(x => Object.assign(x, np)); setLib(false); }} onClose={() => setLib(false)} />}
    </section>
  );
}

const MAX_IMG = 1600;
// Thu nhỏ ảnh về tối đa 1600 px để đề lưu kho và xuất Word không quá nặng
export async function readImage(f: Blob): Promise<Pick<ExamImage, 'src' | 'ratio'>> {
  const url = URL.createObjectURL(f);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, MAX_IMG / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return { src: c.toDataURL(f.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.85), ratio: c.height / c.width };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function ImagesEditor({ images, update }: { images: ExamImage[]; update: Update }) {
  const [msg, setMsg] = useState('');
  const add = async (files: FileList | File[] | null | undefined) => {
    for (const f of [...(files ?? [])].filter(f => f.type.startsWith('image/'))) {
      try {
        const r = await readImage(f);
        update(d => { d.images.push({ id: uid(), caption: '', width: 60, ...r }); });
        setMsg('Đã thêm hình.');
      } catch {
        setMsg('Không đọc được ảnh này.');
      }
    }
  };
  return (
    <section className="card" aria-label="Hình ảnh trong đề" onPaste={e => add(e.clipboardData.files)}>
      <h2>Hình ảnh trong đề</h2>
      <label className="drop small" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); add(e.dataTransfer.files); }}>
        <span>🖼 Bấm để chọn, kéo thả hoặc dán (Ctrl+V) ảnh minh họa, sơ đồ, bảng số liệu</span>
        <input type="file" accept="image/*" multiple onChange={e => add(e.target.files)} />
      </label>
      <p className="hint" role="status" aria-live="polite">{msg}</p>
      {images.map((img, i) => (
        <div key={img.id} className="img-row">
          <img src={img.src} alt={img.caption || `Hình ${i + 1}`} />
          <div className="grow">
            <Field id={`f-img:${img.id}`} label={`Chú thích hình ${i + 1}`} value={img.caption} onChange={v => update(d => { d.images[i].caption = v; })} wide />
            <label className="field"><span>Độ rộng: {img.width}% trang</span>
              <input type="range" min={20} max={100} step={5} value={img.width} onChange={e => update(d => { d.images[i].width = Number(e.target.value); })} />
            </label>
          </div>
          <button type="button" className="icon danger" aria-label={`Xóa hình ${i + 1}`} onClick={() => update(d => { d.images.splice(i, 1); })}>✕</button>
        </div>
      ))}
    </section>
  );
}

function QuestionEditor({ q, no, name, setQ, onMove, onRemove, onSave }: { q: Question; no: number; name: string; setQ: (fn: (x: Question) => void) => void; onMove: (d: number) => void; onRemove: () => void; onSave?: () => void }) {
  const barem = baremMismatch(q);
  return (
    <fieldset className="q">
      <legend>Câu {no}</legend>
      <div className="q-bar">
        <label className="field mini"><span>Dạng</span>
          <select value={q.type} onChange={e => setQ(x => { x.type = e.target.value as QType; })}>
            {(['tl', 'tn'] as QType[]).map(t => <option key={t} value={t}>{QTYPE_NAME[t]}</option>)}
          </select>
        </label>
        <label className="field mini"><span>Mức độ</span>
          <select value={q.level} onChange={e => setQ(x => { x.level = e.target.value as Level; })}>
            {LEVELS.map(l => <option key={l} value={l}>{LEVEL_NAME[l]}</option>)}
          </select>
        </label>
        <label className="field mini"><span>Điểm</span>
          <input type="number" min={0} step={0.25} value={q.points} onChange={e => setQ(x => { x.points = Number(e.target.value); })} />
        </label>
        <div className="row push">
          <button type="button" className="icon" aria-label={`Đưa ${name} lên`} onClick={() => onMove(-1)}>↑</button>
          <button type="button" className="icon" aria-label={`Đưa ${name} xuống`} onClick={() => onMove(1)}>↓</button>
          <button type="button" className="icon danger" aria-label={`Xóa ${name}`} onClick={onRemove}>✕</button>
        </div>
      </div>
      <RichArea id={`f-q:${q.id}`} label="Nội dung câu hỏi" rows={2} value={q.text} onChange={v => setQ(x => { x.text = v; })} />
      {q.type === 'tn' && (
        <div className="opts" role="group" aria-label={`Phương án ${name}`}>
          {q.options.map((o, oi) => (
            <div key={oi} className="opt">
              <input type="radio" name={`c-${q.id}`} checked={q.correct === oi} aria-label={`Chọn ${'ABCD'[oi]} là đáp án đúng`} onChange={() => setQ(x => { x.correct = oi; })} />
              <label className="field grow"><span>{'ABCD'[oi]}.</span>
                <input value={o} onChange={e => setQ(x => { x.options[oi] = e.target.value; })} />
              </label>
            </div>
          ))}
        </div>
      )}
      <Field label="Yêu cầu cần đạt (bản đặc tả)" value={q.outcome} onChange={v => setQ(x => { x.outcome = v; })} wide />
      {q.type === 'tl' && (
        <>
          <RichArea id={`f-a:${q.id}`} label="Đáp án / hướng dẫn chấm, barem" rows={4} value={q.answer} onChange={v => setQ(x => { x.answer = v; })} />
          <div className="row">
            <label className="field grow"><span className="sr-only">Chèn barem mẫu</span>
              <select value="" onChange={e => { const r = RUBRIC_TEMPLATES.find(t => t.key === e.target.value); if (r) setQ(x => { x.answer = r.text; x.points = r.points; }); }}>
                <option value="">📋 Chèn barem mẫu…</option>
                {RUBRIC_TEMPLATES.map(r => <option key={r.key} value={r.key}>{r.name}</option>)}
              </select>
            </label>
            {onSave && <button type="button" className="btn ghost" onClick={onSave} disabled={!q.text.trim()}>💾 Lưu đề viết vào kho</button>}
            {barem !== null && <span className="warn" role="status">⚠ Barem cộng {fmt(barem)} điểm, câu ghi {fmt(q.points)} điểm</span>}
          </div>
          <Field label="Từ khóa ăn điểm (cách nhau dấu phẩy, dùng cho bài luyện Web)" value={q.keywords} onChange={v => setQ(x => { x.keywords = v; })} wide />
        </>
      )}
    </fieldset>
  );
}

export function Editor({ exam, update, notify }: { exam: Exam; update: Update; notify: (m: string) => void }) {
  const h = exam.header;
  const setH = (k: keyof typeof h) => (v: string) => update(d => { d.header[k] = v; });
  const genre = exam.passage.genre;
  const tpls = QUESTION_TEMPLATES.filter(t => t.genre === genre || t.genre === 'Chung');
  const store = (it: Parameters<typeof putItem>[0], m: string) => putItem(it).then(() => notify(m), err => notify('Không lưu được: ' + (err as Error).message));

  return (
    <div className="editor">
      <section className="card" aria-labelledby="h-tieude">
        <h2 id="h-tieude">Tiêu đề đề thi</h2>
        <div className="grid2">
          <Field label="Tên đề (để lưu kho)" value={exam.name} onChange={v => update(d => { d.name = v; })} wide />
          <Field id="f-header" label="Sở / Phòng GD&ĐT" value={h.authority} onChange={setH('authority')} />
          <Field label="Trường" value={h.school} onChange={setH('school')} />
          <Field label="Kỳ thi / kiểm tra" value={h.examName} onChange={setH('examName')} />
          <Field label="Năm học" value={h.schoolYear} onChange={setH('schoolYear')} />
          <Field label="Khối lớp" value={h.grade} onChange={setH('grade')} />
          <Field label="Thời gian làm bài" value={h.duration} onChange={setH('duration')} />
          <label className="field">
            <span>Phông chữ bản in</span>
            <select value={exam.style.font} onChange={e => update(d => { d.style.font = e.target.value; })}>
              {FONTS.map(f => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Cỡ chữ</span>
            <select value={exam.style.size} onChange={e => update(d => { d.style.size = Number(e.target.value); })}>
              {[12, 13, 14].map(n => <option key={n} value={n}>{n} pt</option>)}
            </select>
          </label>
          <label className="field">
            <span>Thang điểm</span>
            <select value={exam.maxScore} onChange={e => update(d => { d.maxScore = Number(e.target.value); })}>
              <option value={10}>10 điểm</option>
              <option value={20}>20 điểm</option>
            </select>
          </label>
        </div>
      </section>

      <PassageEditor p={exam.passage} which="passage" title={exam.passage2 ? 'Văn bản 1 (ngữ liệu đọc hiểu)' : 'Ngữ liệu đọc hiểu'} set={fn => update(d => fn(d.passage))}
        onSave={() => store(itemFromPassage(exam.passage, h.grade), 'Đã lưu ngữ liệu vào kho.')} />
      {exam.passage2
        ? <PassageEditor p={exam.passage2} which="passage2" title="Văn bản 2 (so sánh)" set={fn => update(d => fn(d.passage2!))} onRemove={() => update(d => { d.passage2 = null; })}
          onSave={() => store(itemFromPassage(exam.passage2!, h.grade), 'Đã lưu ngữ liệu vào kho.')} />
        : <button type="button" className="btn ghost" onClick={() => update(d => { d.passage2 = blankPassage(d.passage.genre); })}>＋ Thêm Văn bản 2 (đề so sánh hai văn bản)</button>}

      <ImagesEditor images={exam.images} update={update} />

      {exam.sections.map((s, si) => (
        <section key={s.id} className="card" aria-label={`Phần ${s.title}`}>
          <div className="sec-head">
            <h2>{s.title || 'Phần mới'} <span className="pill">{fmt(sectionScore(s))} điểm</span></h2>
            <div className="row">
              <button type="button" className="icon" aria-label={`Đưa phần ${s.title} lên`} onClick={() => update(d => move(d.sections, si, -1))}>↑</button>
              <button type="button" className="icon" aria-label={`Đưa phần ${s.title} xuống`} onClick={() => update(d => move(d.sections, si, 1))}>↓</button>
              <button type="button" className="icon danger" aria-label={`Xóa phần ${s.title}`}
                onClick={() => confirm(`Xóa phần "${s.title}" và toàn bộ câu hỏi?`) && update(d => { d.sections.splice(si, 1); })}>✕</button>
            </div>
          </div>
          <div className="grid2">
            <Field id={`f-sec:${s.id}`} label="Tên phần" value={s.title} onChange={v => update(d => { d.sections[si].title = v; })} />
            <Field label="Nội dung / đơn vị kiến thức (ma trận)" value={s.unit} onChange={v => update(d => { d.sections[si].unit = v; })} />
            <Field label="Lời dẫn" value={s.instruction} onChange={v => update(d => { d.sections[si].instruction = v; })} wide />
          </div>

          {s.questions.map((q, qi) => (
            <QuestionEditor key={q.id} q={q} no={qi + 1} name={`${s.title} câu ${qi + 1}`}
              setQ={fn => update(d => fn(d.sections[si].questions[qi]))}
              onMove={dd => update(d => move(d.sections[si].questions, qi, dd))}
              onRemove={() => update(d => { d.sections[si].questions.splice(qi, 1); })}
              onSave={!hasReading(s) && q.type === 'tl' ? () => store(itemFromWriting(q, s.title, h.grade), 'Đã lưu đề viết vào kho.') : undefined} />
          ))}
          <div className="row">
            <button type="button" className="btn ghost" onClick={() => update(d => { d.sections[si].questions.push(newQuestion()); })}>＋ Thêm câu</button>
            <label className="field grow"><span className="sr-only">Thêm nhanh câu hỏi từ mẫu</span>
              <select value="" onChange={e => {
                const t = tpls[Number(e.target.value)];
                if (t) update(d => { d.sections[si].questions.push({ ...newQuestion(), text: t.text, level: t.level, points: t.points, outcome: t.outcome, answer: t.answer }); });
              }}>
                <option value="">⚡ Thêm nhanh câu hỏi mẫu ({genre})…</option>
                {LEVELS.map(l => (
                  <optgroup key={l} label={LEVEL_NAME[l]}>
                    {tpls.map((t, i) => t.level === l && <option key={i} value={i}>{t.text}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
          </div>
        </section>
      ))}
      <button type="button" className="btn ghost" onClick={() => update(d => { d.sections.push({ id: uid(), title: 'PHẦN MỚI', unit: '', instruction: '', questions: [newQuestion()] }); })}>＋ Thêm phần</button>
    </div>
  );
}

const KIND = { chinh: 'vần chính', thong: 'vần thông', lech: 'lệch vần' };

function LucBatReport({ text }: { text: string }) {
  const r = checkLucBat(text);
  if (!r.lines.length) return <p className="hint">Chưa có ngữ liệu.</p>;
  return (
    <div className="lb" role="region" aria-label="Kết quả kiểm tra lục bát">
      <p className={r.issues.length ? 'lb-bad' : 'lb-ok'}>
        {r.issues.length ? `⚠ ${r.issues.length} điểm cần xem lại` : `✓ ${r.lines.length} dòng đúng thể lục bát (số tiếng, luật bằng trắc, vần)`}
      </p>
      {r.issues.length > 0 && <ul>{r.issues.map((x, i) => <li key={i}>{x}</li>)}</ul>}
      <details>
        <summary>Chi tiết vần và số tiếng</summary>
        <ul>
          {r.lines.map(l => <li key={l.no}>Dòng {l.no}: {l.count}/{l.expect} tiếng</li>)}
          {r.rhymes.map((x, i) => <li key={'r' + i}>{x.from} ↔ {x.to}: {KIND[x.kind]}</li>)}
        </ul>
      </details>
      <p className="hint">Luật: câu lục tiếng 2-4-6 là B-T-B; câu bát tiếng 2-4-6-8 là B-T-B-B (tiếng 6 và 8 khác huyền/ngang). Vần: tiếng 6 câu lục ↔ tiếng 6 câu bát ↔ tiếng 8 câu bát ↔ tiếng 6 câu lục sau.</p>
    </div>
  );
}
