import { useCallback, useEffect, useRef, useState } from 'react';
import type { Exam } from './types';
import { Editor } from './components/Editor';
import { AnswerPaper, ExamPaper, MatrixPaper, SpecPaper, fmt } from './components/Papers';
import { AiDialog, BankDialog, EvidenceDialog, Modal, ScanDialog, TemplateDialog, download } from './components/Dialogs';
import { Present } from './components/Present';
import { totalScore, validateExam } from './lib/exam';
import { saveExam } from './lib/store';
import './App.css';

const DRAFT = 'tmtvan.draft';
const TABS = [
  { key: 'de', label: 'Đề thi', Paper: ExamPaper },
  { key: 'hdc', label: 'Hướng dẫn chấm', Paper: AnswerPaper },
  { key: 'matran', label: 'Ma trận', Paper: MatrixPaper },
  { key: 'dacta', label: 'Bản đặc tả', Paper: SpecPaper },
] as const;
type Tab = typeof TABS[number]['key'];
type DialogName = 'tpl' | 'bank' | 'ai' | 'scan' | 'evidence' | 'present' | 'about' | null;

function loadDraft(): Exam | null {
  try { return JSON.parse(localStorage.getItem(DRAFT) || 'null'); } catch { return null; }
}

export default function App() {
  const [exam, setExam] = useState<Exam | null>(loadDraft);
  const [tab, setTab] = useState<Tab>('de');
  const [dialog, setDialog] = useState<DialogName>(() => (loadDraft() ? null : 'tpl'));
  const [toast, setToast] = useState('');
  const papersRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (exam) localStorage.setItem(DRAFT, JSON.stringify(exam)); }, [exam]);

  const update = useCallback((fn: (d: Exam) => void) => setExam(prev => {
    if (!prev) return prev;
    const d = structuredClone(prev);
    fn(d);
    return d;
  }), []);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 2500); };
  const save = useCallback(() => { if (exam) { saveExam(exam); flash(`Đã lưu “${exam.name}” vào Kho đề`); } }, [exam]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  const open = (e: Exam) => {
    if (exam && !confirm('Đề đang soạn sẽ được thay bằng đề mới. Nếu cần giữ, hãy bấm Hủy rồi “Lưu kho” trước. Tiếp tục?')) return;
    setExam(e); setDialog(null); setTab('de');
  };

  const fileBase = () => exam!.name.replace(/[^\p{L}\p{N} _-]/gu, ' ').replace(/\s+/g, ' ').trim() || 'de';

  const exportWord = async (all: boolean) => {
    if (!exam || !papersRef.current) return;
    const papers = [...papersRef.current.querySelectorAll<HTMLElement>('[data-paper]')]
      .filter(n => all || n.dataset.paper === tab)
      .map(n => n.querySelector<HTMLElement>('.paper')!);
    const [{ Packer }, { papersToDocx }] = await Promise.all([import('docx'), import('./lib/docx')]); // tải thư viện khi cần
    const blob = await Packer.toBlob(papersToDocx(papers));
    download(`${fileBase()} - ${all ? 'tron-bo' : tab}.docx`, blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  };

  const exportPractice = async (scorm: boolean) => {
    if (!exam) return;
    const m = await import('./lib/scorm');
    if (scorm) download(`${fileBase()} - SCORM12.zip`, await m.makeScormZip(exam) as Uint8Array<ArrayBuffer>, 'application/zip');
    else download(`${fileBase()} - luyen-viet.html`, m.buildPlayerHtml(exam, false), 'text/html');
  };

  const errors = exam ? validateExam(exam) : [];
  const total = exam ? totalScore(exam) : 0;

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
          <button type="button" className="btn ghost" onClick={() => setDialog('tpl')}>📄 Mẫu đề</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('scan')}>📷 Quét đề</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('bank')}>Kho đề</button>
          <button type="button" className="btn ghost" onClick={save} disabled={!exam} title="Ctrl+S">💾 Lưu kho</button>
          <button type="button" className="btn ai" onClick={() => setDialog('ai')} disabled={!exam}>✨ AI Văn</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('evidence')}>📚 Dẫn chứng</button>
          <button type="button" className="btn ghost" onClick={() => setDialog('present')} disabled={!exam}>▶ Trình chiếu</button>
          <button type="button" className="btn" onClick={() => window.print()} disabled={!exam}>🖨 In / PDF</button>
          <details className="menu">
            <summary className="btn">⬇ Xuất file</summary>
            <div className="menu-list" onClick={e => (e.currentTarget.parentElement as HTMLDetailsElement).open = false}>
              <button type="button" onClick={() => exportWord(false)} disabled={!exam}>Word .docx – trang đang xem</button>
              <button type="button" onClick={() => exportWord(true)} disabled={!exam}>Word .docx – trọn bộ (đề, HDC, ma trận, đặc tả)</button>
              <button type="button" onClick={() => exportPractice(true)} disabled={!exam}>Gói SCORM 1.2 (.zip) cho LMS</button>
              <button type="button" onClick={() => exportPractice(false)} disabled={!exam}>Bài luyện viết Web (.html)</button>
            </div>
          </details>
          <button type="button" className="btn ghost" onClick={() => setDialog('about')} aria-label="Giới thiệu và hướng dẫn">ⓘ</button>
        </nav>
      </header>

      {exam ? (
        <main className="split">
          <Editor exam={exam} update={update} />
          <div className="preview">
            <div className="preview-bar">
              <div className="seg" role="tablist" aria-label="Bản xem trước">
                {TABS.map(t => (
                  <button key={t.key} type="button" role="tab" id={`tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`panel-${t.key}`}
                    className={tab === t.key ? 'on' : ''} onClick={() => setTab(t.key)}>{t.label}</button>
                ))}
              </div>
              <span role="status" aria-label="Tổng điểm" className={total === exam.maxScore ? 'score ok' : 'score bad'}>
                {total === exam.maxScore ? '✓' : '⚠'} {fmt(total)}/{exam.maxScore}đ
              </span>
            </div>
            {errors.length > 0 && (
              <details className="issues" open={errors.length <= 3}>
                <summary>⚠ {errors.length} điểm cần kiểm tra</summary>
                <ul>{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
              </details>
            )}
            <div className="papers" ref={papersRef}>
              {TABS.map(({ key, Paper }) => (
                <div key={key} role="tabpanel" id={`panel-${key}`} aria-labelledby={`tab-${key}`} data-paper={key} hidden={tab !== key} className="paper-wrap">
                  <Paper e={exam} />
                </div>
              ))}
            </div>
          </div>
        </main>
      ) : (
        <main className="empty">
          <p>Chưa có đề nào đang soạn.</p>
          <button type="button" className="btn" onClick={() => setDialog('tpl')}>Chọn mẫu đề để bắt đầu</button>
        </main>
      )}

      <p className="toast" role="status" aria-live="polite">{toast}</p>

      {dialog === 'tpl' && <TemplateDialog onPick={open} onClose={() => setDialog(null)} />}
      {dialog === 'bank' && <BankDialog onOpen={open} onClose={() => setDialog(null)} />}
      {dialog === 'ai' && exam && <AiDialog exam={exam} onApply={setExam} onClose={() => setDialog(null)} />}
      {dialog === 'scan' && <ScanDialog onOpen={open} onClose={() => setDialog(null)} />}
      {dialog === 'evidence' && <EvidenceDialog onClose={() => setDialog(null)} />}
      {dialog === 'present' && exam && <Present exam={exam} onClose={() => setDialog(null)} />}
      {dialog === 'about' && <About onClose={() => setDialog(null)} />}
    </div>
  );
}

function About({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Giới thiệu TMT-VĂN" onClose={onClose}>
      <p><strong>TMT-VĂN</strong> giúp thầy cô soạn đề kiểm tra Ngữ văn THCS, THPT theo Chương trình GDPT 2018: đề thi, hướng dẫn chấm có barem, ma trận và bản đặc tả.</p>
      <ol>
        <li>Chọn <strong>Mẫu đề</strong> hoặc khung trống.</li>
        <li>Soạn ở cột trái; cột phải hiện ngay bản A4. Mỗi câu ghi <em>mức độ</em> và <em>yêu cầu cần đạt</em> để ma trận, đặc tả tự tính.</li>
        <li><strong>In / PDF</strong>: in trang đang xem, chọn “Lưu dưới dạng PDF”. <strong>Xuất file</strong>: Word .docx, gói SCORM 1.2 cho LMS (Moodle…), bài luyện viết Web.</li>
        <li><strong>Quét đề</strong>: chụp ảnh/PDF đề cũ, Gemini chuyển thành đề soạn được. <strong>Trình chiếu</strong>: ←/→ chuyển câu, A hiện đáp án, P bút đánh dấu, C xóa nét, Esc thoát.</li>
        <li><strong>Lưu kho</strong> (Ctrl+S) để giữ đề trên máy; dùng được cả khi không có mạng sau lần mở đầu.</li>
      </ol>
      <p className="hint">Tác giả: Trần Minh Thuận — SHARE + LEARN. Đề mẫu dùng ngữ liệu đã hết thời hạn bảo hộ bản quyền; câu hỏi, đáp án do ứng dụng tự soạn, thầy cô cần rà lại trước khi dùng.</p>
    </Modal>
  );
}
