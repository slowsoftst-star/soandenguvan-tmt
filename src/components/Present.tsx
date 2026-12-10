import { useEffect, useRef, useState } from 'react';
import type { Exam } from '../types';
import { fmt } from './Papers';

interface Slide { kind: 'cover' | 'passage' | 'q' | 'end'; sec?: string; no?: number; si?: number; qi?: number }

export function slidesOf(e: Exam): Slide[] {
  const out: Slide[] = [{ kind: 'cover' }];
  e.sections.forEach((s, si) => {
    if (si === 0 && /ĐỌC/i.test(s.title) && e.passage.body.trim()) out.push({ kind: 'passage', sec: s.title });
    s.questions.forEach((_, qi) => out.push({ kind: 'q', sec: s.title, no: qi + 1, si, qi }));
  });
  out.push({ kind: 'end' });
  return out;
}

export function Present({ exam, onClose }: { exam: Exam; onClose: () => void }) {
  const slides = slidesOf(exam);
  const [i, setI] = useState(0);
  const [showAns, setShowAns] = useState(false);
  const [pen, setPen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const clear = () => { const c = canvas.current; c?.getContext('2d')?.clearRect(0, 0, c.width, c.height); };
  const go = (d: number) => { setI(x => Math.min(slides.length - 1, Math.max(0, x + d))); setShowAns(false); clear(); };

  useEffect(() => {
    root.current?.focus();
    root.current?.requestFullscreen?.().catch(() => {});
    return () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, []);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const fit = () => { c.width = innerWidth; c.height = innerHeight; };
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (['arrowright', 'pagedown', ' ', 'enter'].includes(k)) go(1);
    else if (['arrowleft', 'pageup', 'backspace'].includes(k)) go(-1);
    else if (k === 'a') setShowAns(v => !v);
    else if (k === 'p') setPen(v => !v);
    else if (k === 'c') clear();
    else if (k === '+' || k === '=') setZoom(z => Math.min(2, z + 0.1));
    else if (k === '-') setZoom(z => Math.max(0.6, z - 0.1));
    else if (k === 'escape') onClose();
    else return;
    e.preventDefault();
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pen || e.buttons !== 1) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(e.clientX - e.movementX, e.clientY - e.movementY);
    ctx.lineTo(e.clientX, e.clientY);
    ctx.stroke();
  };

  const s = slides[i];
  const q = s.kind === 'q' ? exam.sections[s.si!].questions[s.qi!] : null;
  const p = exam.passage;

  return (
    <div className="present" ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Trình chiếu đề" onKeyDown={onKey}>
      <div className="slide" style={{ fontSize: `${zoom * 100}%` }} aria-live="polite">
        {s.kind === 'cover' && (
          <div className="cover">
            <p>{exam.header.school}</p>
            <h2>{exam.header.examName}</h2>
            <p>Môn Ngữ văn · {exam.header.grade} · {exam.header.duration}</p>
          </div>
        )}
        {s.kind === 'passage' && (
          <div>
            <p className="kicker">{s.sec} – Ngữ liệu</p>
            {p.title && <h2 className="center">{p.title}</h2>}
            <div className={p.body.split('\n').length > 14 ? 'verse two' : 'verse'}>{p.body}</div>
            {p.source && <p className="src">({p.source})</p>}
          </div>
        )}
        {q && (
          <div>
            <p className="kicker">{s.sec}</p>
            <h2>Câu {s.no} <span className="pts">({fmt(q.points)} điểm)</span></h2>
            <p className="qtext">{q.text}</p>
            {q.type === 'tn' && (
              <ol className="sopts">
                {q.options.map((o, k) => (
                  <li key={k} className={showAns && k === q.correct ? 'right' : ''}>
                    <b>{'ABCD'[k]}.</b> {o} {showAns && k === q.correct && <span aria-label="đáp án đúng">✓</span>}
                  </li>
                ))}
              </ol>
            )}
            {showAns && q.type === 'tl' && <div className="ans"><b>Gợi ý đáp án:</b><div className="pre">{q.answer || '(chưa nhập)'}</div></div>}
          </div>
        )}
        {s.kind === 'end' && <div className="cover"><h2>--- HẾT ---</h2><p>Chúc các em làm bài tốt!</p></div>}
      </div>
      <canvas ref={canvas} className={pen ? 'ink on' : 'ink'} onPointerMove={draw} aria-hidden="true" />
      <div className="pbar">
        <button type="button" onClick={() => go(-1)} aria-label="Trang trước">◀</button>
        <span>{i + 1}/{slides.length}</span>
        <button type="button" onClick={() => go(1)} aria-label="Trang sau">▶</button>
        {q && <button type="button" aria-pressed={showAns} onClick={() => setShowAns(v => !v)}>Đáp án (A)</button>}
        <button type="button" aria-pressed={pen} onClick={() => setPen(v => !v)}>🖍 Bút (P)</button>
        <button type="button" onClick={clear}>Xóa nét (C)</button>
        <button type="button" onClick={() => setZoom(z => Math.max(0.6, z - 0.1))} aria-label="Thu nhỏ chữ">A−</button>
        <button type="button" onClick={() => setZoom(z => Math.min(2, z + 0.1))} aria-label="Phóng to chữ">A+</button>
        <button type="button" onClick={onClose}>Thoát (Esc)</button>
      </div>
    </div>
  );
}
