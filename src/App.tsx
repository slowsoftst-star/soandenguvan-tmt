import { useCallback, useEffect, useRef, useState } from 'react';
import type { Exam } from './types';
import { Editor } from './components/Editor';
import { AnswerPaper, ExamPaper, MatrixPaper, SpecPaper, fmt } from './components/Papers';
import { AiDialog, BankDialog, Modal, TemplateDialog, download } from './components/Dialogs';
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
type DialogName = 'tpl' | 'bank' | 'ai' | 'about' | null;

const WORD_CSS = `@page{size:21cm 29.7cm;margin:1.5cm 1.5cm 1.5cm 2cm}
body{font-family:"Times New Roman",serif;font-size:13pt;line-height:1.35}
table{border-collapse:collapse;width:100%}.p-head td{vertical-align:top;text-align:center;width:50%}
.p-table td,.p-table th{border:1px solid #000;padding:3pt 5pt;vertical-align:top}.p-table th{background:#eee}
.b{font-weight:bold}.i{font-style:italic}.center{text-align:center}.right{text-align:right}.small{font-size:11pt}
.pre{white-space:pre-wrap}.p-lineno{color:#555;font-size:10pt;padding-left:12pt}.rule{display:none}`;

// Word bỏ qua nhiều quy tắc CSS theo class, nên chép kiểu đã tính vào style của từng thẻ
const WORD_PROPS = ['text-align', 'font-weight', 'font-style', 'font-size', 'vertical-align', 'padding-left', 'border-top', 'border-right', 'border-bottom', 'border-left', 'background-color'];
function inlineStyles(panel: HTMLElement) {
  const wasHidden = panel.hidden;
  panel.hidden = false; // trang đang ẩn không có kiểu tính toán
  const src = [...panel.querySelectorAll<HTMLElement>('.paper *')];
  const clone = panel.querySelector('.paper')!.cloneNode(true) as HTMLElement;
  [...clone.querySelectorAll<HTMLElement>('*')].forEach((el, i) => {
    const cs = getComputedStyle(src[i]);
    const decl = WORD_PROPS.map(p => [p, cs.getPropertyValue(p)])
      .filter(([, v]) => v && !v.startsWith('0px') && !v.includes('rgba(0, 0, 0, 0)')); // bỏ giá trị mặc định: LibreOffice đọc sai rgba trong suốt
    el.setAttribute('style', decl.map(([p, v]) => `${p}:${v}`).join(';'));
  });
  clone.querySelectorAll('.pre').forEach(el => { el.innerHTML = el.innerHTML.replace(/\n/g, '<br>'); });
  panel.hidden = wasHidden;
  return clone.innerHTML;
}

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

  const exportWord = (all: boolean) => {
    if (!exam || !papersRef.current) return;
    const nodes = [...papersRef.current.querySelectorAll<HTMLElement>('[data-paper]')].filter(n => all || n.dataset.paper === tab);
    const body = nodes.map(inlineStyles).join('<br clear="all" style="page-break-before:always">');
    // shortcut: Word mở HTML có namespace Office dưới dạng .doc (chế độ tương thích); đổi sang thư viện docx nếu cần .docx thật
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${exam.name.replace(/[<>&]/g, '')}</title><style>${WORD_CSS}</style></head><body>${body}</body></html>`;
    const label = all ? 'tron-bo' : tab;
    download(`${exam.name.replace(/[^\p{L}\p{N} _-]/gu, ' ').replace(/\s+/g, ' ').trim() || 'de'} - ${label}.doc`, '﻿' + html, 'application/msword');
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
          <button type="button" className="btn ghost" onClick={() => setDialog('bank')}>Kho đề</button>
          <button type="button" className="btn ghost" onClick={save} disabled={!exam} title="Ctrl+S">💾 Lưu kho</button>
          <button type="button" className="btn ai" onClick={() => setDialog('ai')} disabled={!exam}>✨ AI Văn</button>
          <button type="button" className="btn" onClick={() => window.print()} disabled={!exam}>🖨 In / PDF</button>
          <button type="button" className="btn ghost" onClick={() => exportWord(false)} disabled={!exam}>Word (trang này)</button>
          <button type="button" className="btn ghost" onClick={() => exportWord(true)} disabled={!exam}>Word (trọn bộ)</button>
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
        <li><strong>In / PDF</strong>: in trang đang xem, chọn “Lưu dưới dạng PDF”. <strong>Word</strong>: tải file .doc mở bằng Word.</li>
        <li><strong>Lưu kho</strong> (Ctrl+S) để giữ đề trên máy; dùng được cả khi không có mạng sau lần mở đầu.</li>
      </ol>
      <p className="hint">Tác giả: Trần Minh Thuận — SHARE + LEARN. Đề mẫu dùng ngữ liệu đã hết thời hạn bảo hộ bản quyền; câu hỏi, đáp án do ứng dụng tự soạn, thầy cô cần rà lại trước khi dùng.</p>
    </Modal>
  );
}
