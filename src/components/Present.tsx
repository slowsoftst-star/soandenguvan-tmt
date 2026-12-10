import { useEffect, useMemo, useRef, useState } from 'react';
import { THEMES, buildPresentHtml, type Slide } from '../lib/slides';
import { getSetting, setSetting } from '../lib/store';
import { Modal, download } from './Dialogs';

// Màn chiếu chạy trong iframe từ chính file HTML tải về: một bộ mã cho cả chiếu trong app và chiếu offline
function Player({ html, onClose }: { html: string; onClose: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => { if (e.data === 'tmtvan-close') onClose(); };
    addEventListener('message', onMsg);
    wrap.current?.requestFullscreen?.().catch(() => {});
    return () => {
      removeEventListener('message', onMsg);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [onClose]);
  return (
    <div className="present" ref={wrap} role="dialog" aria-modal="true" aria-label="Trình chiếu">
      <iframe title="Trình chiếu" srcDoc={html} allow="fullscreen; autoplay" onLoad={e => e.currentTarget.contentWindow?.focus()} />
      <button type="button" className="present-close" onClick={onClose} aria-label="Đóng trình chiếu">✕</button>
    </div>
  );
}

export function PresentSetup({ title, slides, minutes, onClose }: { title: string; slides: Slide[]; minutes: number; onClose: () => void }) {
  const [theme, setTheme] = useState(() => getSetting('presentTheme') || 'bien');
  const [playing, setPlaying] = useState(false);
  const html = useMemo(() => buildPresentHtml(title, slides, theme, minutes), [title, slides, theme, minutes]);
  const pick = (k: string) => { setTheme(k); setSetting('presentTheme', k); };
  const base = title.replace(/[^\p{L}\p{N} _-]/gu, ' ').replace(/\s+/g, ' ').trim() || 'trinh-chieu';

  if (playing) return <Player html={html} onClose={onClose} />;
  return (
    <Modal title="Chiếu chữa đề / bài giảng trên lớp" onClose={onClose}>
      <p>Slide tương tác: lật đáp án (A), bút vẽ (P), tô sáng chữ (H), giọng đọc (S), đồng hồ đếm ngược (T), toàn màn hình (F).</p>
      <p className="b">Chọn màu nền máy chiếu</p>
      <div className="swatches" role="radiogroup" aria-label="Màu nền máy chiếu">
        {Object.entries(THEMES).map(([k, t]) => (
          <button key={k} type="button" role="radio" aria-checked={theme === k} className={theme === k ? 'swatch on' : 'swatch'}
            style={{ background: t.bg, color: t.fg }} onClick={() => pick(k)}>
            <span style={{ color: t.accent }}>Aa</span> {t.name}
          </button>
        ))}
      </div>
      <div className="row">
        <button type="button" className="btn" onClick={() => setPlaying(true)}>▶ Mở trình chiếu ngay</button>
        <button type="button" className="btn ghost" onClick={() => download(`${base} - trinh-chieu.html`, html, 'text/html')}>⬇ Tải 1 file HTML dạy offline</button>
      </div>
      <p className="hint">File HTML mở được trên mọi máy tính có trình duyệt, không cần mạng.</p>
    </Modal>
  );
}
