import { useCallback, useEffect, useRef, useState } from 'react';
import type { Exam, Passage } from './types';
import { Editor } from './components/Editor';
import { AnswerPaper, AnswerSheetPaper, ExamPaper, MatrixPaper, RubricPaper, SpecPaper, fmt } from './components/Papers';
import { AiDialog, EvidenceDialog, KhoDialog, KhoView, PassageLibraryDialog, PasteDialog, ScanDialog, TemplateDialog, download, type KhoActions } from './components/Dialogs';
import { PresentSetup } from './components/Present';
import { LessonPicker, LessonWorkspace } from './components/Lessons';
import { AboutDialog, ExportDialog, InspectDialog, NotesDialog, PAPERS, StartPanel, VERSION, type PaperKey } from './components/Panels';
import { hasReading, newQuestion, normalizeExam, totalScore, uid, validateExam } from './lib/exam';
import { itemFromExam, putItem } from './lib/db';
import { examSlides } from './lib/slides';
import type { Lesson } from './lib/lessons';
import { getSetting, setSetting } from './lib/store';
import './App.css';

const DRAFT = 'tmtvan.draft';
const LESSON = 'tmtvan.lessonDraft';
const PAPER_COMP: Record<PaperKey, (p: { e: Exam }) => React.ReactElement> = {
  de: ExamPaper, hdc: AnswerPaper, matran: MatrixPaper, dacta: SpecPaper, rubric: RubricPaper, giay: AnswerSheetPaper,
};
const TAB_LABEL: Record<PaperKey, string> = { de: 'Đề thi', hdc: 'Đáp án', matran: 'Ma trận', dacta: 'Đặc tả', rubric: 'Rubric', giay: 'Giấy thi' };
type DialogName = 'start' | 'tpl' | 'bank' | 'ai' | 'grade' | 'scan' | 'paste' | 'passages' | 'evidence' | 'inspect' | 'present' | 'lessons' | 'export' | 'notes' | 'about' | null;
const THEMES = [['light', '☀️ Sáng'], ['sepia', '📜 Giấy kem'], ['dark', '🌙 Tối']] as const;
type Theme = typeof THEMES[number][0];
interface InstallEvent extends Event { prompt: () => Promise<void> }

function load<T>(key: string, norm: (x: unknown) => T): T | null {
  try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v ? norm(v) : null; } catch { return null; }
}
const loadDraft = () => load(DRAFT, normalizeExam);

// Ô soạn tương ứng với phần được bấm trên bản in
const fieldFor = (src: string) => {
  const [k, id] = src.split(':');
  return ({ header: 'f-header', passage: 'f-passage', passage2: 'f-passage2', q: `f-q:${id}`, a: `f-a:${id}`, sec: `f-sec:${id}`, img: `f-img:${id}` } as Record<string, string>)[k];
};

export default function App() {
  const [exam, setExam] = useState<Exam | null>(loadDraft);
  const [lesson, setLessonState] = useState<Lesson | null>(() => load(LESSON, x => x as Lesson));
  const [view, setView] = useState<'exam' | 'lesson'>('exam');
  const [tab, setTab] = useState<PaperKey>('de');
  const [dialog, setDialog] = useState<DialogName>(() => (loadDraft() ? null : 'tpl'));
  const [toast, setToast] = useState('');
  const [zoom, setZoom] = useState(1);
  const [side, setSide] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => (getSetting('theme') as Theme) || 'light');
  const [printKeys, setPrintKeys] = useState<PaperKey[] | null>(null);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const papersRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (exam) localStorage.setItem(DRAFT, JSON.stringify(exam)); }, [exam]);
  useEffect(() => { if (lesson) localStorage.setItem(LESSON, JSON.stringify(lesson)); }, [lesson]);
  useEffect(() => { document.documentElement.dataset.theme = theme; setSetting('theme', theme); }, [theme]);
  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    addEventListener('beforeinstallprompt', onPrompt);
    return () => removeEventListener('beforeinstallprompt', onPrompt);
  }, []);
  useEffect(() => {
    if (!printKeys) return;
    const done = () => setPrintKeys(null);
    addEventListener('afterprint', done, { once: true });
    const t = setTimeout(() => window.print(), 50);
    return () => { clearTimeout(t); removeEventListener('afterprint', done); };
  }, [printKeys]);

  const update = useCallback((fn: (d: Exam) => void) => setExam(prev => {
    if (!prev) return prev;
    const d = structuredClone(prev);
    fn(d);
    return d;
  }), []);
  const setLesson = useCallback((fn: (l: Lesson) => void) => setLessonState(prev => {
    if (!prev) return prev;
    const d = structuredClone(prev);
    fn(d);
    return d;
  }), []);

  const flash = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(''), 2500); }, []);
  const save = useCallback(async () => {
    if (!exam) return;
    try { await putItem(itemFromExam(exam)); flash(`Đã lưu “${exam.name}” vào Kho đề`); } catch (err) { flash('Không lưu được: ' + (err as Error).message); }
  }, [exam, flash]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [save]);

  const open = (e: Exam) => {
    if (exam && !confirm('Đề đang soạn sẽ được thay bằng đề mới. Nếu cần giữ, hãy bấm Hủy rồi “Lưu kho” trước. Tiếp tục?')) return;
    setExam(normalizeExam(e)); setDialog(null); setTab('de'); setView('exam');
  };
  const openLesson = (l: Lesson) => {
    if (lesson && lesson.id !== l.id && !confirm('Bài giảng đang soạn sẽ được thay. Tiếp tục?')) return;
    setLessonState(l); setDialog(null); setView('lesson');
  };
  const writingSection = (d: Exam) => {
    let s = d.sections.find(x => !hasReading(x));
    if (!s) { s = { id: uid(), title: 'II. VIẾT', unit: 'Viết', instruction: '', questions: [] }; d.sections.push(s); }
    return s;
  };
  const khoActions: KhoActions = {
    openExam: open,
    usePassage: (p: Passage) => { if (!exam) return; if (!exam.passage.body.trim() || confirm('Thay ngữ liệu đang soạn bằng ngữ liệu trong kho?')) { update(d => { d.passage = normalizeExam({ passage: p }).passage; }); setDialog(null); flash('Đã nạp ngữ liệu.'); } },
    useWriting: w => { if (!exam) return; update(d => { writingSection(d).questions.push({ ...newQuestion(), ...w.question, id: uid() }); }); setDialog(null); flash('Đã thêm đề viết vào phần Viết.'); },
    openLesson,
  };

  const fileBase = (name: string) => name.replace(/[^\p{L}\p{N} _-]/gu, ' ').replace(/\s+/g, ' ').trim() || 'de';
  const paperEls = (keys: PaperKey[]) => keys.map(k => papersRef.current?.querySelector<HTMLElement>(`[data-paper="${k}"] .paper`)).filter(Boolean) as HTMLElement[];

  const exportWord = async (keys: PaperKey[], separate: boolean) => {
    if (!exam) return;
    const [{ Packer }, { papersToDocx }] = await Promise.all([import('docx'), import('./lib/docx')]); // tải thư viện khi cần
    const base = fileBase(exam.name);
    if (!separate) {
      download(`${base}${keys.length === 1 ? ` - ${TAB_LABEL[keys[0]]}` : ''}.docx`, await Packer.toBlob(papersToDocx(paperEls(keys), exam.style)), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    } else {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      for (const k of keys) zip.file(`${base} - ${TAB_LABEL[k]}.docx`, await Packer.toBlob(papersToDocx(paperEls([k]), exam.style)));
      download(`${base} - tron-bo.zip`, await zip.generateAsync({ type: 'blob' }), 'application/zip');
    }
    setDialog(null);
  };

  const exportPractice = async (scorm: boolean, barem: boolean) => {
    if (!exam) return;
    const m = await import('./lib/scorm');
    if (scorm) download(`${fileBase(exam.name)} - SCORM12.zip`, await m.makeScormZip(exam, barem) as Uint8Array<ArrayBuffer>, 'application/zip');
    else download(`${fileBase(exam.name)} - luyen-viet.html`, m.buildPlayerHtml(exam, false, barem), 'text/html');
  };

  const jump = (e: React.MouseEvent) => {
    const src = (e.target as HTMLElement).closest<HTMLElement>('[data-src]')?.dataset.src;
    const id = src && fieldFor(src);
    const el = id && (document.getElementById(id) ?? (src!.startsWith('a:') ? document.getElementById(`f-q:${src!.slice(2)}`) : null));
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.focus({ preventScroll: true });
    el.classList.add('jumped');
    setTimeout(() => el.classList.remove('jumped'), 1200);
  };

  const go = (what: Parameters<Parameters<typeof StartPanel>[0]['go']>[0]) => {
    if (what === 'lesson') setDialog('lessons');
    else if (what === 'grade') setDialog(exam ? 'grade' : 'tpl');
    else if ((what === 'present' || what === 'export') && !exam) setDialog('tpl');
    else setDialog(what);
  };

  const errors = exam ? validateExam(exam) : [];
  const total = exam ? totalScore(exam) : 0;
  const nextTheme = THEMES[(THEMES.findIndex(t => t[0] === theme) + 1) % THEMES.length];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">V</span>
          <div>
            <h1>TMT-VĂN</h1>
            <p>Soạn đề · Barem · Ma trận Ngữ văn — SHARE + LEARN</p>
          </div>
        </div>
        <nav className="tools" aria-label="Công cụ">
          <button type="button" className="btn ghost" onClick={() => setDialog('start')}>✨ Bắt đầu</button>
          <button type="button" className="btn ai" onClick={() => setDialog('ai')} disabled={!exam}>🤖 AI Văn</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('scan')}>📷 Quét ảnh</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('paste')}>⚡ Dán đề Word</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('evidence')}>💎 Dẫn chứng</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('tpl')}>📚 Mẫu đề</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('inspect')} disabled={!exam}>🔍 Kiểm định</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('present')} disabled={!exam}>▶ Chiếu đề</button>
          <button type="button" className="btn ghost" onClick={() => (lesson ? setView(view === 'lesson' ? 'exam' : 'lesson') : setDialog('lessons'))}>{view === 'lesson' ? '📝 Soạn đề' : '🎞 Bài giảng'}</button>
          <button type="button" className="btn ghost" onClick={save} disabled={!exam} title="Ctrl+S">💾 Lưu kho</button>
          <button type="button" className="btn ghost" aria-pressed={side} onClick={() => setSide(v => !v)}>📂 Xem kho</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('bank')}>🗂 Kho đề</button>
          <button type="button" className="btn" onClick={() => setDialog('export')} disabled={!exam}>⬇ Xuất</button>
          <button type="button" className="btn ghost" onClick={() => setTheme(nextTheme[0])} aria-label={`Giao diện: ${THEMES.find(t => t[0] === theme)![1]}. Bấm để chuyển sang ${nextTheme[1]}`}>{THEMES.find(t => t[0] === theme)![1]}</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('notes')}>v{VERSION}</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('about')}>☕ Tác giả</button>
          {install && <button type="button" className="btn ghost" onClick={() => install.prompt()}>📲 Cài app</button>}
        </nav>
      </header>

      {view === 'lesson' && lesson ? (
        <LessonWorkspace lesson={lesson} setLesson={setLesson} onBack={() => setView('exam')} flash={flash} />
      ) : exam ? (
        <main className={side ? 'split with-side' : 'split'}>
          <Editor exam={exam} update={update} notify={flash} />
          <div className="preview">
            <div className="preview-bar">
              <div className="seg" role="tablist" aria-label="Bản xem trước">
                {PAPERS.map(([k]) => (
                  <button key={k} type="button" role="tab" id={`tab-${k}`} aria-selected={tab === k} aria-controls={`panel-${k}`}
                    className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{TAB_LABEL[k]}</button>
                ))}
              </div>
              <div className="row tight">
                <button type="button" className="icon" onClick={() => setZoom(z => Math.max(0.4, Math.round((z - 0.1) * 10) / 10))} aria-label="Thu nhỏ bản xem trước">🔍−</button>
                <button type="button" className="icon" onClick={() => setZoom(1)} aria-label="Cỡ thật 100%">{Math.round(zoom * 100)}%</button>
                <button type="button" className="icon" onClick={() => setZoom(z => Math.min(1.6, Math.round((z + 0.1) * 10) / 10))} aria-label="Phóng to bản xem trước">🔍+</button>
                <button type="button" className="icon" onClick={() => setPrintKeys([tab])} aria-label="In trang đang xem">🖨</button>
                <span role="status" aria-label="Tổng điểm" className={total === exam.maxScore ? 'score ok' : 'score bad'}>
                  {total === exam.maxScore ? '✓' : '⚠'} {fmt(total)}/{exam.maxScore}đ
                </span>
              </div>
            </div>
            {errors.length > 0 && (
              <details className="issues" open={errors.length <= 3}>
                <summary>⚠ {errors.length} điểm cần kiểm tra</summary>
                <ul>{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
              </details>
            )}
            <p className="hint">Bấm vào một dòng trên bản in để nhảy tới ô soạn tương ứng.</p>
            <div className="papers" ref={papersRef} onClick={jump} style={{ zoom }}>
              {PAPERS.map(([k]) => {
                const Paper = PAPER_COMP[k];
                return (
                  <div key={k} role="tabpanel" id={`panel-${k}`} aria-labelledby={`tab-${k}`} data-paper={k} hidden={tab !== k}
                    className={(printKeys ? printKeys.includes(k) : tab === k) ? 'paper-wrap print-on' : 'paper-wrap'}>
                    <Paper e={exam} />
                  </div>
                );
              })}
            </div>
          </div>
          {side && (
            <aside className="side" aria-label="Xem kho">
              <div className="sec-head"><h2>📂 Kho</h2><button type="button" className="icon" aria-label="Đóng xem kho" onClick={() => setSide(false)}>✕</button></div>
              <KhoView actions={khoActions} compact />
            </aside>
          )}
        </main>
      ) : (
        <main className="empty">
          <p>Chưa có đề nào đang soạn.</p>
          <button type="button" className="btn" onClick={() => setDialog('tpl')}>Chọn mẫu đề để bắt đầu</button>
        </main>
      )}

      <p className="toast" role="status" aria-live="polite">{toast}</p>

      {dialog === 'start' && <StartPanel go={go} onClose={() => setDialog(null)} />}
      {dialog === 'tpl' && <TemplateDialog onPick={open} onClose={() => setDialog(null)} />}
      {dialog === 'bank' && <KhoDialog actions={khoActions} onClose={() => setDialog(null)} />}
      {(dialog === 'ai' || dialog === 'grade') && exam && <AiDialog exam={exam} initial={dialog === 'grade' ? 'grade' : 'questions'} onApply={e => setExam(normalizeExam(e))} onOpen={open} onClose={() => setDialog(null)} />}
      {dialog === 'scan' && <ScanDialog onOpen={open} onClose={() => setDialog(null)} />}
      {dialog === 'paste' && <PasteDialog onOpen={open} onClose={() => setDialog(null)} />}
      {dialog === 'passages' && <PassageLibraryDialog onPick={p => khoActions.usePassage(p)} onClose={() => setDialog(null)} />}
      {dialog === 'evidence' && <EvidenceDialog onClose={() => setDialog(null)} onInsert={exam ? text => update(d => {
        const s = writingSection(d);
        const q = s.questions[s.questions.length - 1] ?? (s.questions.push(newQuestion()), s.questions[0]);
        q.answer = `${q.answer}\nDẫn chứng gợi ý: ${text}`.trim();
      }) : undefined} />}
      {dialog === 'inspect' && exam && <InspectDialog exam={exam} onClose={() => setDialog(null)} />}
      {dialog === 'present' && exam && <PresentSetup title={exam.name} slides={examSlides(exam)} minutes={Number(exam.header.duration.match(/\d+/)?.[0]) || 0} onClose={() => setDialog(null)} />}
      {dialog === 'lessons' && <LessonPicker onPick={openLesson} onClose={() => setDialog(null)} />}
      {dialog === 'export' && exam && <ExportDialog onWord={exportWord} onPrint={keys => { setDialog(null); setPrintKeys(keys); }} onPractice={exportPractice} onClose={() => setDialog(null)} />}
      {dialog === 'notes' && <NotesDialog onClose={() => setDialog(null)} />}
      {dialog === 'about' && <AboutDialog installable={!!install} onInstall={() => install?.prompt()} onClose={() => setDialog(null)} />}
    </div>
  );
}
