import { useState } from 'react';
import type { Exam } from '../types';
import { inspectExam } from '../lib/inspect';
import { checkLucBat } from '../lib/prosody';
import { Modal } from './Dialogs';

export const VERSION = '2.1.1';

export function InspectDialog({ exam, onClose }: { exam: Exam; onClose: () => void }) {
  const r = inspectExam(exam);
  const s = r.stats;
  const verse = exam.passage.genre === 'Thơ';
  const lb = verse && exam.passage.layout === 'lucbat' ? checkLucBat(exam.passage.body) : null;
  const ok = !r.familiar && !r.duplicates.length && !r.baremIssues.length && !r.errors.length;
  return (
    <Modal title="🔍 Kiểm định ngữ liệu và đề" onClose={onClose}>
      <div className="stats">
        <div><b>{s.words}</b><span>Số tiếng</span></div>
        <div><b>{s.sentences}</b><span>Số câu{s.sentences ? ` (TB ${Math.round(s.words / s.sentences * 10) / 10} tiếng)` : ''}</span></div>
        <div><b>{s.stanzas}</b><span>{verse ? 'Khổ' : 'Đoạn'} · {s.lines} dòng</span></div>
        <div><b>{String(s.richness).replace('.', ',')}%</b><span>Độ phong phú từ</span></div>
      </div>
      <ul className="checks">
        <li className={r.familiar ? 'bad' : 'ok'}>{r.familiar
          ? `⚠ Ngữ liệu trùng tác phẩm quen thuộc: "${r.familiar.title}" (${r.familiar.where}). Đề đánh giá năng lực nên ưu tiên ngữ liệu ngoài SGK.`
          : '✓ Không trùng văn bản trong SGK Ngữ văn 6–12 bộ Kết nối tri thức và các tác phẩm quen thuộc khác (theo danh sách của ứng dụng).'}</li>
        <li className={r.duplicates.length ? 'bad' : 'ok'}>{r.duplicates.length
          ? `⚠ Câu hỏi gần trùng nhau: ${r.duplicates.map(d => d.join(' ↔ ')).join('; ')}`
          : '✓ Không có câu hỏi trùng lặp nội dung.'}</li>
        <li className={r.baremIssues.length ? 'bad' : 'ok'}>{r.baremIssues.length ? <>⚠ Barem lệch điểm:<ul>{r.baremIssues.map(x => <li key={x}>{x}</li>)}</ul></> : '✓ Barem các câu tự luận khớp điểm.'}</li>
        <li className={r.errors.length ? 'bad' : 'ok'}>{r.errors.length ? <>⚠ Cần hoàn thiện:<ul>{r.errors.map(x => <li key={x}>{x}</li>)}</ul></> : '✓ Đủ nội dung, đủ đáp án, tổng điểm đúng thang.'}</li>
        {lb && <li className={lb.issues.length ? 'bad' : 'ok'}>{lb.issues.length ? `⚠ Lục bát: ${lb.issues.length} điểm cần xem lại (mở “Kiểm tra vần nhịp lục bát” ở ô ngữ liệu).` : `✓ Lục bát: ${lb.lines.length} dòng đúng số tiếng, luật, vần.`}</li>}
      </ul>
      {s.keywords.length > 0 && <p><b>Từ khóa nổi bật:</b> {s.keywords.map(([w, n]) => `${w} (${n})`).join(', ')}</p>}
      <p>⏱ Thời gian học sinh đọc thầm ước tính: khoảng {s.readSeconds} giây.</p>
      <p className={ok ? 'lb-ok' : 'lb-bad'}>{ok ? '✓ Đề sẵn sàng in và xuất.' : 'Hãy xử lý các mục ⚠ trước khi phát hành đề.'}</p>
    </Modal>
  );
}

export const PAPERS = [
  ['de', 'Đề thi'], ['hdc', 'Hướng dẫn chấm (đáp án, barem)'], ['matran', 'Ma trận (CV 7991)'], ['dacta', 'Bản đặc tả (CV 7991)'],
  ['rubric', 'Phiếu chấm rubric 4 mức'], ['giay', 'Giấy làm bài A4'],
] as const;
export type PaperKey = typeof PAPERS[number][0];

const PRESETS: [string, PaperKey[]][] = [
  ['Chỉ đề', ['de']], ['Đề + đáp án', ['de', 'hdc']], ['Ma trận + đặc tả', ['matran', 'dacta']],
  ['Phiếu rubric 4 mức', ['rubric']], ['Giấy thi A4', ['giay']], ['Bộ đầy đủ', ['de', 'hdc', 'matran', 'dacta', 'rubric']],
];

export function ExportDialog({ onWord, onPrint, onPractice, onClose }: {
  onWord: (keys: PaperKey[], separate: boolean) => void; onPrint: (keys: PaperKey[]) => void; onPractice: (scorm: boolean, barem: boolean) => void; onClose: () => void;
}) {
  const [keys, setKeys] = useState<PaperKey[]>(['de', 'hdc']);
  const [separate, setSeparate] = useState(false);
  const [format, setFormat] = useState<'word' | 'pdf'>('word');
  const [barem, setBarem] = useState(true);
  const toggle = (k: PaperKey) => setKeys(ks => (ks.includes(k) ? ks.filter(x => x !== k) : PAPERS.map(p => p[0]).filter(x => x === k || ks.includes(x))));
  return (
    <Modal title="⬇ Xuất file (Word, PDF, SCORM)" onClose={onClose}>
      <p className="b">Chọn nhanh</p>
      <div className="chips">
        {PRESETS.map(([n, ks]) => <button key={n} type="button" className={ks.join() === keys.join() ? 'chip on' : 'chip'} aria-pressed={ks.join() === keys.join()} onClick={() => setKeys(ks)}>{n}</button>)}
      </div>
      <fieldset className="plain">
        <legend className="b">Gồm các phần</legend>
        {PAPERS.map(([k, n]) => <label key={k} className="check"><input type="checkbox" checked={keys.includes(k)} onChange={() => toggle(k)} /> {n}</label>)}
      </fieldset>
      <fieldset className="plain">
        <legend className="b">Định dạng</legend>
        <label className="check"><input type="radio" name="fmt" checked={format === 'word'} onChange={() => setFormat('word')} /> Word (.docx)</label>
        <label className="check"><input type="radio" name="fmt" checked={format === 'pdf'} onChange={() => setFormat('pdf')} /> PDF (mở hộp thoại In → chọn “Lưu dưới dạng PDF”)</label>
      </fieldset>
      {format === 'word' && (
        <fieldset className="plain">
          <legend className="b">Cách xuất</legend>
          <label className="check"><input type="radio" name="sep" checked={!separate} onChange={() => setSeparate(false)} /> Gộp thành 1 file</label>
          <label className="check"><input type="radio" name="sep" checked={separate} onChange={() => setSeparate(true)} /> Mỗi phần 1 file riêng (gói .zip)</label>
        </fieldset>
      )}
      <div className="row">
        <button type="button" className="btn" disabled={!keys.length} onClick={() => (format === 'word' ? onWord(keys, separate) : onPrint(keys))}>⬇ Xuất</button>
      </div>
      <hr />
      <p className="b">🎓 Bài luyện cho học sinh</p>
      <p className="hint">Bài làm có đồng hồ, bộ đếm chữ (200/600 chữ), chấm trắc nghiệm tự động, đối chiếu từ khóa ăn điểm.</p>
      <label className="check"><input type="checkbox" checked={barem} onChange={e => setBarem(e.target.checked)} /> Mở hướng dẫn chấm sau khi học sinh nộp bài (đáp án nằm trong file)</label>
      <div className="row">
        <button type="button" className="btn ghost" onClick={() => onPractice(true, barem)}>📦 Gói SCORM 1.2 (.zip cho K12Online / Moodle / LMS)</button>
        <button type="button" className="btn ghost" onClick={() => onPractice(false, barem)}>🌐 1 tệp Web offline (.html)</button>
      </div>
    </Modal>
  );
}

export function StartPanel({ go, onClose }: { go: (what: 'tpl' | 'scan' | 'paste' | 'passages' | 'evidence' | 'present' | 'grade' | 'export' | 'lesson') => void; onClose: () => void }) {
  const card = (t: string, d: string, btns: [string, Parameters<typeof go>[0]][]) => (
    <div className="start-card">
      <p className="b">{t}</p>
      <p className="hint">{d}</p>
      <div className="row">{btns.map(([l, k]) => <button key={k} type="button" className="btn ghost" onClick={() => go(k)}>{l}</button>)}</div>
    </div>
  );
  return (
    <Modal title="✨ Bắt đầu trong 30 giây" onClose={onClose}>
      <p>Thầy cô chọn đúng việc cần làm:</p>
      <div className="start-grid">
        {card('📚 1. Chọn mẫu đề hoặc bài giảng', 'Đề tốt nghiệp THPT, cuối kì THCS/THPT, tuyển sinh 10, HSG, khung trống; 11 mẫu bài giảng, phiếu học tập.', [['📚 Mẫu đề', 'tpl'], ['🎞 Mẫu bài giảng', 'lesson']])}
        {card('📷 2. Quét ảnh đề / dán từ Word', 'Dán ảnh Zalo bằng Ctrl+V, kéo PDF scan hoặc dán đề Word cũ để tự điền vào form.', [['📷 Quét ảnh / PDF', 'scan'], ['⚡ Dán đề Word', 'paste']])}
        {card('📜 3. Ngữ liệu & dẫn chứng', 'Ngữ liệu mẫu (thơ 2 cột, lục bát, song ngữ), nhận định lí luận văn học và dẫn chứng nghị luận xã hội.', [['📜 Ngữ liệu mẫu', 'passages'], ['💎 Dẫn chứng', 'evidence']])}
        {card('🎞 4. Chiếu chữa đề & chấm bài AI', 'Chiếu từng câu, lật đáp án, tô sáng, giọng đọc, đồng hồ; nhờ AI chấm thử bài học sinh.', [['▶ Chiếu chữa đề', 'present'], ['🩺 AI chấm bài', 'grade']])}
      </div>
      <p className="hint">Mẹo: soạn xong, bấm “⬇ Xuất” để có cùng lúc đề, đáp án, ma trận, bản đặc tả, phiếu rubric dạng Word hoặc PDF.</p>
      <div className="row"><button type="button" className="btn" onClick={() => go('export')}>⬇ Xuất trọn bộ ngay</button></div>
    </Modal>
  );
}

const NOTES: [string, string, string[]][] = [
  ['2.1.1', '11/12/2026', [
    'Danh mục SGK Ngữ văn 6–12 Kết nối tri thức đủ tập 1, tập 2 và từng bài (tên bài học, văn bản đọc, thực hành đọc). Cảnh báo ghi rõ: lớp – tập – Bài – tên bài.',
  ]],
  ['2.1.0', '11/12/2026', [
    'Kho ngữ liệu mẫu tăng lên 51 (thêm 17 văn bản: Thu ẩm, Chiều hôm nhớ nhà, Thăng Long thành hoài cổ, Đi thi tự vịnh, Đập đá ở Côn Lôn, Muốn làm thằng Cuội, Thề non nước, ca dao than thân / lao động / Nam Bộ, Thư gửi các học sinh, Lời kêu gọi toàn quốc kháng chiến và 6 văn bản tự soạn).',
    'Cảnh báo ngữ liệu SGK theo danh mục văn bản đọc SGK Ngữ văn 6–12 bộ Kết nối tri thức, ghi rõ lớp; nhan đề ngắn trùng tên chỉ cảnh báo khi đúng tác giả.',
    'Kho ngữ liệu gắn nhãn "Có trong SGK…" / "Ngoài SGK" và có bộ lọc chỉ hiện ngữ liệu ngoài SGK.',
  ]],
  ['2.0.0', '10/12/2026', [
    'Dán đề từ Word tự bóc tách; quét ảnh/PDF bằng AI; chèn hình (chọn, kéo thả, Ctrl+V).',
    'Thơ lục bát thụt dòng 6/8, song ngữ Phiên âm – Dịch nghĩa – Dịch thơ, căn lề, đánh số dòng/đoạn, Văn bản 2 để so sánh, in đậm/nghiêng/gạch chân.',
    'Kho ngữ liệu mẫu, mẫu câu hỏi đọc hiểu theo mức độ, barem mẫu đoạn 200 chữ/bài 600 chữ, kiểm tra barem lệch điểm.',
    'Kiểm định 2025: đếm tiếng/câu/khổ, độ phong phú từ, từ khóa, thời gian đọc, cảnh báo ngữ liệu SGK, rà câu trùng.',
    'Xuất: phiếu chấm rubric 4 mức, giấy làm bài A4, chọn phần, gộp hoặc tách .zip; 9 phông chữ.',
    'AI: tạo đề trọn bộ, phân tích ngữ liệu, dàn ý & bài mẫu, chấm bài học sinh (chữ hoặc ảnh) kèm lời phê.',
    'Chiếu chữa đề: 6 màu nền, đồng hồ, giọng đọc, bút vẽ, tô sáng, tải 1 file HTML chiếu offline. Bài giảng với 11 mẫu.',
    'Kho IndexedDB dạng cây (theo bài học / theo kỳ thi), đề – ngữ liệu – đề viết – bài giảng, xuất/nhập .zip, xem kho cạnh khung soạn.',
    'Giao diện Sáng / Giấy kem / Tối; bảng Bắt đầu 30 giây.',
  ]],
  ['1.1.0', '10/12/2026', ['Word .docx, quét đề, trình chiếu, kiểm tra lục bát, kho dẫn chứng, gói SCORM 1.2.']],
  ['1.0.0', '10/12/2026', ['Soạn đề, xem trước A4, hướng dẫn chấm, ma trận, bản đặc tả, kho mẫu, AI Gemini, dùng offline.']],
];

export function NotesDialog({ onClose }: { onClose: () => void }) {
  return (
    <Modal title={`📢 Có gì mới ở TMT-VĂN v${VERSION}`} onClose={onClose}>
      {NOTES.map(([v, d, items]) => (
        <section key={v}>
          <h3 className="grp">v{v} <span className="hint">· {d}</span></h3>
          <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>
        </section>
      ))}
    </Modal>
  );
}

export function AboutDialog({ onInstall, installable, onClose }: { onInstall: () => void; installable: boolean; onClose: () => void }) {
  return (
    <Modal title="Tác giả & cài ứng dụng" onClose={onClose}>
      <p className="b">Trần Minh Thuận — SHARE + LEARN</p>
      <p><strong>TMT-VĂN</strong> giúp thầy cô soạn đề kiểm tra Ngữ văn THCS, THPT theo Chương trình GDPT 2018: đề thi, hướng dẫn chấm có barem, ma trận, bản đặc tả, phiếu rubric, bài giảng; xuất Word/PDF ngay trên máy, không cần tài khoản.</p>
      <h3 className="grp">📲 Cài app để dùng offline</h3>
      <p>Sau lần mở đầu tiên, ứng dụng đã lưu sẵn trên máy: mất mạng vẫn mở và soạn được (trừ các chức năng AI).</p>
      {installable
        ? <button type="button" className="btn" onClick={onInstall}>📲 Cài TMT-VĂN vào máy</button>
        : <p className="hint">Máy tính (Chrome, Edge): bấm biểu tượng cài đặt ở cuối thanh địa chỉ. iPhone/iPad (Safari): nút Chia sẻ → “Thêm vào MH chính”. Android (Chrome): menu ⋮ → “Cài đặt ứng dụng”.</p>}
      <h3 className="grp">Phím tắt</h3>
      <ul>
        <li>Ctrl/⌘ + S: lưu đề vào kho</li>
        <li>Trình chiếu: ←/→ chuyển trang · A đáp án · P bút · H tô sáng · C xóa nét · S đọc · T đồng hồ · F toàn màn hình · Esc thoát</li>
      </ul>
      <p className="hint">Đề mẫu dùng ngữ liệu đã hết thời hạn bảo hộ bản quyền hoặc văn bản tự soạn; câu hỏi, đáp án, nội dung AI tạo cần được thầy cô rà lại trước khi dùng.</p>
    </Modal>
  );
}
