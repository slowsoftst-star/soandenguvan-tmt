import { useState } from 'react';
import type { Exam, Level, QType } from '../types';
import { checkLucBat } from '../lib/prosody';
import { LEVELS, LEVEL_NAME, QTYPE_NAME } from '../types';
import { countWords, newQuestion, sectionScore, uid } from '../lib/exam';
import { fmt } from './Papers';

type Update = (fn: (d: Exam) => void) => void;

function Field({ label, value, onChange, wide }: { label: string; value: string; onChange: (v: string) => void; wide?: boolean }) {
  return (
    <label className={wide ? 'field wide' : 'field'}>
      <span>{label}</span>
      <input value={value} onChange={e => onChange(e.target.value)} />
    </label>
  );
}

const GENRES = ['Thơ', 'Truyện', 'Kí', 'Kịch', 'Văn bản nghị luận', 'Văn bản thông tin'];

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

export function Editor({ exam, update }: { exam: Exam; update: Update }) {
  const h = exam.header;
  const p = exam.passage;
  const setH = (k: keyof typeof h) => (v: string) => update(d => { d.header[k] = v; });
  const [showLb, setShowLb] = useState(false);

  return (
    <div className="editor">
      <section className="card" aria-labelledby="h-tieude">
        <h2 id="h-tieude">Tiêu đề đề thi</h2>
        <div className="grid2">
          <Field label="Tên đề (để lưu kho)" value={exam.name} onChange={v => update(d => { d.name = v; })} wide />
          <Field label="Sở / Phòng GD&ĐT" value={h.authority} onChange={setH('authority')} />
          <Field label="Trường" value={h.school} onChange={setH('school')} />
          <Field label="Kỳ thi / kiểm tra" value={h.examName} onChange={setH('examName')} />
          <Field label="Năm học" value={h.schoolYear} onChange={setH('schoolYear')} />
          <Field label="Khối lớp" value={h.grade} onChange={setH('grade')} />
          <Field label="Thời gian làm bài" value={h.duration} onChange={setH('duration')} />
          <label className="field">
            <span>Thang điểm</span>
            <select value={exam.maxScore} onChange={e => update(d => { d.maxScore = Number(e.target.value); })}>
              <option value={10}>10 điểm</option>
              <option value={20}>20 điểm</option>
            </select>
          </label>
        </div>
      </section>

      <section className="card" aria-labelledby="h-ngulieu">
        <h2 id="h-ngulieu">Ngữ liệu đọc hiểu</h2>
        <div className="chips" role="radiogroup" aria-label="Thể loại">
          {GENRES.map(g => (
            <button key={g} type="button" role="radio" aria-checked={p.genre === g} className={p.genre === g ? 'chip on' : 'chip'}
              onClick={() => update(d => { d.passage.genre = g; })}>{g}</button>
          ))}
        </div>
        <Field label="Nhan đề" value={p.title} onChange={v => update(d => { d.passage.title = v; })} wide />
        <label className="field wide">
          <span>Văn bản (mỗi câu thơ một dòng)</span>
          <textarea rows={9} value={p.body} onChange={e => update(d => { d.passage.body = e.target.value; })} />
        </label>
        <p className="hint" aria-live="polite">{countWords(p.body)} chữ · {p.body.split('\n').filter(l => l.trim()).length} dòng</p>
        <div className="row">
          <label className="check"><input type="checkbox" checked={p.columns === 2} onChange={e => update(d => { d.passage.columns = e.target.checked ? 2 : 1; })} /> Chia 2 cột</label>
          <label className="check"><input type="checkbox" checked={p.numbered} onChange={e => update(d => { d.passage.numbered = e.target.checked; })} /> Đánh số dòng (mỗi 5 dòng)</label>
        </div>
        <button type="button" className="btn ghost" aria-expanded={showLb} onClick={() => setShowLb(v => !v)}>🎵 Kiểm tra vần nhịp lục bát</button>
        {showLb && <LucBatReport text={p.body} />}
        <Field label="Nguồn (tác giả, tác phẩm)" value={p.source} onChange={v => update(d => { d.passage.source = v; })} wide />
        <label className="field wide">
          <span>Chú thích</span>
          <textarea rows={2} value={p.note} onChange={e => update(d => { d.passage.note = e.target.value; })} />
        </label>
      </section>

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
            <Field label="Tên phần" value={s.title} onChange={v => update(d => { d.sections[si].title = v; })} />
            <Field label="Nội dung / đơn vị kiến thức (ma trận)" value={s.unit} onChange={v => update(d => { d.sections[si].unit = v; })} />
            <Field label="Lời dẫn" value={s.instruction} onChange={v => update(d => { d.sections[si].instruction = v; })} wide />
          </div>

          {s.questions.map((q, qi) => {
            const setQ = (fn: (x: typeof q) => void) => update(d => fn(d.sections[si].questions[qi]));
            const name = `${s.title} câu ${qi + 1}`;
            return (
              <fieldset key={q.id} className="q">
                <legend>Câu {qi + 1}</legend>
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
                    <button type="button" className="icon" aria-label={`Đưa ${name} lên`} onClick={() => update(d => move(d.sections[si].questions, qi, -1))}>↑</button>
                    <button type="button" className="icon" aria-label={`Đưa ${name} xuống`} onClick={() => update(d => move(d.sections[si].questions, qi, 1))}>↓</button>
                    <button type="button" className="icon danger" aria-label={`Xóa ${name}`} onClick={() => update(d => { d.sections[si].questions.splice(qi, 1); })}>✕</button>
                  </div>
                </div>
                <label className="field wide"><span>Nội dung câu hỏi</span>
                  <textarea rows={2} value={q.text} onChange={e => setQ(x => { x.text = e.target.value; })} />
                </label>
                {q.type === 'tn' && (
                  <div className="opts" role="group" aria-label={`Phương án ${name}`}>
                    {q.options.map((o, oi) => (
                      <div key={oi} className="opt">
                        <input type="radio" name={`c-${q.id}`} checked={q.correct === oi} aria-label={`Chọn ${'ABCD'[oi]} là đáp án đúng`}
                          onChange={() => setQ(x => { x.correct = oi; })} />
                        <label className="field grow"><span>{'ABCD'[oi]}.</span>
                          <input value={o} onChange={e => setQ(x => { x.options[oi] = e.target.value; })} />
                        </label>
                      </div>
                    ))}
                  </div>
                )}
                <Field label="Yêu cầu cần đạt (bản đặc tả)" value={q.outcome} onChange={v => setQ(x => { x.outcome = v; })} wide />
                {q.type === 'tl' && (
                  <label className="field wide"><span>Đáp án / hướng dẫn chấm, barem</span>
                    <textarea rows={3} value={q.answer} onChange={e => setQ(x => { x.answer = e.target.value; })} />
                  </label>
                )}
              </fieldset>
            );
          })}
          <button type="button" className="btn ghost" onClick={() => update(d => { d.sections[si].questions.push(newQuestion()); })}>＋ Thêm câu vào {s.title}</button>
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
