import { useRef, useState } from 'react';
import { LESSON_TEMPLATES, lessonSlides, newLesson, type Lesson, type LessonTemplate } from '../lib/lessons';
import { uid } from '../lib/exam';
import { itemFromLesson, putItem } from '../lib/db';
import { Modal, download } from './Dialogs';
import { RichArea, readImage } from './Editor';
import { PresentSetup } from './Present';
import { Rich } from './Papers';

export function LessonPicker({ onPick, onClose }: { onPick: (l: Lesson) => void; onClose: () => void }) {
  const groups = [...new Set(LESSON_TEMPLATES.map(t => t.group))];
  const card = (t?: LessonTemplate) => (
    <button key={t?.key ?? 'blank'} type="button" className="tpl" onClick={() => onPick(newLesson(t))}>
      <span className="tpl-kind">{t ? `${t.icon} ${t.use}` : '➕ Tự soạn'}</span>
      <strong>{t?.name ?? 'Bài giảng trống'}</strong>
      <span>{t?.desc ?? 'Bắt đầu từ một trang trắng.'}</span>
    </button>
  );
  return (
    <Modal title="Bài giảng: chọn mẫu để bắt đầu" onClose={onClose}>
      {groups.map(g => (
        <section key={g}>
          <h3 className="grp">{g}</h3>
          <div className="tpl-grid">{LESSON_TEMPLATES.filter(t => t.group === g).map(t => card(t))}</div>
        </section>
      ))}
      <div className="tpl-grid">{card()}</div>
    </Modal>
  );
}

const Body = ({ text }: { text: string }) => {
  const lines = text.split('\n');
  return lines.every(l => !l.trim() || l.startsWith('- ')) && lines.some(l => l.startsWith('- '))
    ? <ul>{lines.filter(l => l.trim()).map((l, i) => <li key={i}><Rich text={l.slice(2)} /></li>)}</ul>
    : <div className="pre"><Rich text={text} /></div>;
};

export function LessonPaper({ l }: { l: Lesson }) {
  return (
    <div className="paper">
      <p className="center b">{l.name.toUpperCase()}</p>
      {l.grade && <p className="center i">{l.grade}</p>}
      {l.slides.map((s, i) => (
        <section key={s.id} data-src={`slide:${s.id}`}>
          <p className="p-sec b">{i + 1}. {s.title}</p>
          {s.image && <figure className="p-fig center"><img src={s.image} alt={s.title} style={{ width: '60%' }} /></figure>}
          {s.body && <Body text={s.body} />}
        </section>
      ))}
    </div>
  );
}

const MAX_AUDIO = 8 * 1024 * 1024;

export function LessonWorkspace({ lesson, setLesson, onBack, flash }: { lesson: Lesson; setLesson: (fn: (l: Lesson) => void) => void; onBack: () => void; flash: (m: string) => void }) {
  const [present, setPresent] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);
  const set = (i: number, fn: (s: Lesson['slides'][number]) => void) => setLesson(l => fn(l.slides[i]));
  const move = (i: number, d: number) => setLesson(l => { const j = i + d; if (j >= 0 && j < l.slides.length) [l.slides[i], l.slides[j]] = [l.slides[j], l.slides[i]]; });
  const addMedia = async (i: number, f?: File) => {
    if (!f) return;
    if (f.type.startsWith('image/')) { const r = await readImage(f); set(i, s => { s.image = r.src; }); }
    else if (f.type.startsWith('audio/')) {
      if (f.size > MAX_AUDIO) { flash('File âm thanh quá 8 MB.'); return; }
      const data = await new Promise<string>(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsDataURL(f); });
      set(i, s => { s.audio = data; });
    }
  };
  const exportWord = async () => {
    const el = paperRef.current?.querySelector<HTMLElement>('.paper');
    if (!el) return;
    const [{ Packer }, { papersToDocx }] = await Promise.all([import('docx'), import('../lib/docx')]);
    download(`${lesson.name.replace(/[^\p{L}\p{N} _-]/gu, ' ').trim() || 'bai-giang'}.docx`, await Packer.toBlob(papersToDocx([el])), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  };

  return (
    <main className="split lesson">
      <div className="editor">
        <section className="card" aria-label="Thông tin bài giảng">
          <div className="sec-head">
            <h2>🎞 Bài giảng</h2>
            <button type="button" className="btn ghost" onClick={onBack}>← Về soạn đề</button>
          </div>
          <div className="grid2">
            <label className="field wide"><span>Tên bài giảng</span><input value={lesson.name} onChange={e => setLesson(l => { l.name = e.target.value; })} /></label>
            <label className="field"><span>Khối lớp</span><input value={lesson.grade} onChange={e => setLesson(l => { l.grade = e.target.value; })} placeholder="Lớp 10" /></label>
          </div>
          <div className="row">
            <button type="button" className="btn" onClick={() => setPresent(true)}>▶ Trình chiếu / tải HTML</button>
            <button type="button" className="btn ghost" onClick={() => window.print()}>🖨 In tài liệu A4</button>
            <button type="button" className="btn ghost" onClick={exportWord}>⬇ Word .docx</button>
            <button type="button" className="btn ghost" onClick={async () => { await putItem(itemFromLesson(lesson)); flash('Đã lưu bài giảng vào kho.'); }}>💾 Lưu kho</button>
          </div>
        </section>
        {lesson.slides.map((s, i) => (
          <fieldset key={s.id} className="q card">
            <legend>Trang {i + 1}</legend>
            <div className="q-bar">
              <label className="field grow"><span>Tiêu đề</span><input value={s.title} onChange={e => set(i, x => { x.title = e.target.value; })} /></label>
              <div className="row push">
                <button type="button" className="icon" aria-label={`Đưa trang ${i + 1} lên`} onClick={() => move(i, -1)}>↑</button>
                <button type="button" className="icon" aria-label={`Đưa trang ${i + 1} xuống`} onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="icon danger" aria-label={`Xóa trang ${i + 1}`} onClick={() => setLesson(l => { l.slides.splice(i, 1); })}>✕</button>
              </div>
            </div>
            <RichArea label="Nội dung (dòng bắt đầu bằng “- ” là gạch đầu dòng)" rows={5} value={s.body} onChange={v => set(i, x => { x.body = v; })} />
            <div className="row">
              <label className="btn ghost file">🖼 Ảnh<input type="file" accept="image/*" onChange={e => addMedia(i, e.target.files?.[0])} /></label>
              <label className="btn ghost file">🎧 Âm thanh<input type="file" accept="audio/*" onChange={e => addMedia(i, e.target.files?.[0])} /></label>
              {s.image && <button type="button" className="btn ghost danger" onClick={() => set(i, x => { delete x.image; })}>Bỏ ảnh</button>}
              {s.audio && <><audio controls src={s.audio} /><button type="button" className="btn ghost danger" onClick={() => set(i, x => { delete x.audio; })}>Bỏ âm thanh</button></>}
              <label className="check"><input type="checkbox" checked={!!s.printOnly} onChange={e => set(i, x => { x.printOnly = e.target.checked; })} /> 📄 Chỉ in (không chiếu)</label>
            </div>
          </fieldset>
        ))}
        <button type="button" className="btn ghost" onClick={() => setLesson(l => { l.slides.push({ id: uid(), title: `Trang ${l.slides.length + 1}`, body: '' }); })}>＋ Thêm trang</button>
      </div>
      <div className="preview" ref={paperRef}>
        <div className="paper-wrap print-on"><LessonPaper l={lesson} /></div>
      </div>
      {present && <PresentSetup title={lesson.name} slides={lessonSlides(lesson)} minutes={45} onClose={() => setPresent(false)} />}
    </main>
  );
}
