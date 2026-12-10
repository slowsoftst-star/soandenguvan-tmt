import type { Exam } from '../types';
import { hasReading } from './exam';

// Một slide trình chiếu; chữ dùng định dạng **đậm** *nghiêng* __gạch chân__, dòng bắt đầu "- " là gạch đầu dòng
export interface Slide {
  kicker?: string;
  title?: string;
  body?: string;
  verse?: boolean;
  options?: string[];
  correct?: number;
  answer?: string;
  cover?: string[];
  image?: string;
  audio?: string;
}

const pts = (n: number) => String(n).replace('.', ',');

export function examSlides(e: Exam): Slide[] {
  const h = e.header;
  const out: Slide[] = [{ cover: [h.school, h.examName, `Môn Ngữ văn · ${h.grade} · ${h.duration}`] }];
  const passages = [e.passage, e.passage2].filter(p => p?.body.trim());
  e.sections.forEach((s, si) => {
    if (si === 0 && hasReading(s)) {
      passages.forEach((p, k) => out.push({
        kicker: `${s.title} – Ngữ liệu${passages.length > 1 ? ` (Văn bản ${k + 1})` : ''}`,
        title: p!.title,
        body: p!.layout === 'songngu' ? [p!.body, p!.translation].filter(Boolean).join('\n\n') : p!.body,
        verse: p!.genre === 'Thơ',
        answer: p!.source ? `(${p!.source})` : undefined,
      }));
      e.images.forEach(img => out.push({ kicker: `${s.title} – Hình ảnh`, title: img.caption, image: img.src }));
    }
    s.questions.forEach((q, qi) => out.push({
      kicker: s.title,
      title: `Câu ${qi + 1} (${pts(q.points)} điểm)`,
      body: q.text,
      ...(q.type === 'tn' ? { options: q.options, correct: q.correct } : { answer: q.answer || undefined }),
    }));
  });
  out.push({ cover: ['--- HẾT ---', 'Chúc các em làm bài tốt!'] });
  return out;
}

export const THEMES: Record<string, { name: string; bg: string; fg: string; accent: string; kicker: string }> = {
  bien: { name: 'Xanh biển', bg: '#0b2e4f', fg: '#ffffff', accent: '#fde68a', kicker: '#7dd3fc' },
  giay: { name: 'Giấy cổ điển', bg: '#f5ecd7', fg: '#2b2118', accent: '#8a2b0e', kicker: '#7c5a1e' },
  hoanghon: { name: 'Hoàng hôn', bg: '#3b1f2b', fg: '#fff7ed', accent: '#fdba74', kicker: '#fca5a5' },
  rung: { name: 'Rừng xanh', bg: '#0b2e2b', fg: '#ffffff', accent: '#fde68a', kicker: '#5eead4' },
  tim: { name: 'Hoa tím', bg: '#2e1b4f', fg: '#ffffff', accent: '#f9a8d4', kicker: '#c4b5fd' },
  dem: { name: 'Ban đêm', bg: '#0f172a', fg: '#e2e8f0', accent: '#facc15', kicker: '#93c5fd' },
};

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

const CSS = (Object.entries(THEMES).map(([k, t]) => `body[data-theme=${k}]{--bg:${t.bg};--fg:${t.fg};--ac:${t.accent};--kk:${t.kicker}}`).join('\n')) + `
*{box-sizing:border-box}html,body{height:100%;margin:0}
body{background:var(--bg);color:var(--fg);font-family:"Times New Roman",Times,serif;display:flex;flex-direction:column;overflow:hidden}
#slide{flex:1;overflow:auto;padding:4vh 6vw 2vh;font-size:var(--z,100%)}
.kicker{font:600 1.1em system-ui,sans-serif;color:var(--kk);margin:0}
h2{font-size:2.6em;margin:.2em 0 .4em;color:var(--ac)}
.body{font-size:2.1em;line-height:1.45;white-space:pre-wrap}.body ul{margin:.2em 0;padding-left:1.2em;white-space:normal}
.verse{white-space:pre-wrap;font-size:2em;line-height:1.6;width:fit-content;max-width:100%;margin:0 auto}
.verse.two{columns:2;column-gap:6vw;width:auto}
.src{text-align:right;font-style:italic;font-size:1.3em;opacity:.85}
.cover{height:100%;display:grid;place-content:center;text-align:center;font-size:1.7em;gap:.3em}.cover p:nth-child(2){font-size:1.5em;color:var(--ac);font-weight:700}
ol.opts{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:.4em 2em;font-size:2em;margin-top:.8em}
ol.opts li{padding:.2em .5em;border-radius:10px}ol.opts li.right{background:#166534;color:#fff;outline:3px solid #86efac}
.ans{margin-top:1em;padding:.6em 1em;background:rgba(127,127,127,.18);border-left:6px solid var(--ac);font-size:1.5em;line-height:1.5;white-space:pre-wrap}
.pic{max-width:100%;max-height:62vh;display:block;margin:0 auto;border-radius:8px}
mark{background:#facc15;color:#111;border-radius:4px}
canvas{position:fixed;inset:0;pointer-events:none;opacity:.45}canvas.on{pointer-events:auto;cursor:crosshair}
.bar{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;padding:8px;background:#111827;font:15px system-ui,sans-serif;color:#fff}
.bar button,.bar select{min-height:44px;min-width:44px;padding:6px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.6);background:transparent;color:#fff;cursor:pointer;font:inherit}
.bar select option{color:#000}.bar [aria-pressed=true]{background:#0f766e}#clock{font:700 20px ui-monospace,monospace;min-width:4.5em;text-align:center}
#clock.over{color:#fca5a5}
@media(max-width:700px){ol.opts{grid-template-columns:1fr}.verse.two{columns:1}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}`;

const JS = String.raw`
const S = JSON.parse(document.getElementById('data').textContent);
const MIN = Number(document.body.dataset.minutes) || 0;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/__(.+?)__/g,'<u>$1</u>').replace(/\*(\S(?:[^*]*?\S)?)\*/g,'<i>$1</i>');
const block = s => { const L = s.split('\n'); return L.every(l => !l.trim() || /^- /.test(l)) && L.some(l => /^- /.test(l))
  ? '<ul>' + L.filter(l => l.trim()).map(l => '<li>' + rich(l.slice(2)) + '</li>').join('') + '</ul>' : rich(s); };
let i = 0, show = false, zoom = 1, pen = false, hl = false;
function render() {
  const s = S[i]; let h = '';
  if (s.cover) h = '<div class="cover">' + s.cover.filter(Boolean).map(t => '<p>' + rich(t) + '</p>').join('') + '</div>';
  else {
    if (s.kicker) h += '<p class="kicker">' + esc(s.kicker) + '</p>';
    if (s.title) h += '<h2' + (s.verse ? ' style="text-align:center"' : '') + '>' + rich(s.title) + '</h2>';
    if (s.image) h += '<img class="pic" alt="' + esc(s.title || 'Hình') + '" src="' + esc(s.image) + '">';
    if (s.audio) h += '<audio controls src="' + esc(s.audio) + '"></audio>';
    if (s.body) h += s.verse ? '<div class="verse' + (s.body.split('\n').length > 14 ? ' two' : '') + '">' + rich(s.body) + '</div>' : '<div class="body">' + block(s.body) + '</div>';
    if (s.options) h += '<ol class="opts">' + s.options.map((o, k) => '<li' + (show && k === s.correct ? ' class="right"' : '') + '><b>' + 'ABCD'[k] + '.</b> ' + rich(o) + (show && k === s.correct ? ' ✓' : '') + '</li>').join('') + '</ol>';
    if (s.answer && (show || s.verse)) h += s.verse ? '<p class="src">' + esc(s.answer) + '</p>' : '<div class="ans"><b>Gợi ý đáp án:</b>\n' + block(s.answer) + '</div>';
  }
  $('slide').innerHTML = h;
  $('slide').style.setProperty('--z', (zoom * 100) + '%');
  $('pos').textContent = (i + 1) + '/' + S.length;
  $('ans').hidden = !(S[i].options || (S[i].answer && !S[i].verse));
  $('ans').setAttribute('aria-pressed', show);
}
function go(d) { const n = Math.min(S.length - 1, Math.max(0, i + d)); if (n !== i) { i = n; show = false; clearInk(); if ('speechSynthesis' in window) speechSynthesis.cancel(); render(); } }
// đồng hồ đếm ngược theo thời gian làm bài
let left = MIN * 60, tick = null;
const fmtT = t => (t < 0 ? '-' : '') + String(Math.floor(Math.abs(t) / 60)).padStart(2, '0') + ':' + String(Math.abs(t) % 60).padStart(2, '0');
function drawClock() { $('clock').textContent = fmtT(left); $('clock').classList.toggle('over', left < 0); }
function toggleClock() { if (tick) { clearInterval(tick); tick = null; } else tick = setInterval(() => { left--; drawClock(); }, 1000); $('timer').setAttribute('aria-pressed', !!tick); }
function resetClock() { left = MIN * 60; drawClock(); }
// giọng đọc tiếng Việt của trình duyệt
function speak() {
  if (!('speechSynthesis' in window)) { alert('Trình duyệt này chưa hỗ trợ đọc.'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance($('slide').innerText);
  u.lang = 'vi-VN'; const v = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)); if (v) u.voice = v; u.rate = .95;
  speechSynthesis.speak(u);
}
// bút vẽ và tô sáng
const cv = $('ink'), cx = cv.getContext && cv.getContext('2d');
function fit() { cv.width = innerWidth; cv.height = innerHeight; }
function clearInk() { cx && cx.clearRect(0, 0, cv.width, cv.height); }
cv.addEventListener('pointermove', e => { if (!pen || e.buttons !== 1 || !cx) return; cx.strokeStyle = '#facc15'; cx.lineWidth = 22; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(e.clientX - e.movementX, e.clientY - e.movementY); cx.lineTo(e.clientX, e.clientY); cx.stroke(); });
function setPen(v) { pen = v; if (pen) setHl(false); cv.classList.toggle('on', pen); $('pen').setAttribute('aria-pressed', pen); }
function setHl(v) { hl = v; if (hl) setPen(false); $('hl').setAttribute('aria-pressed', hl); }
$('slide').addEventListener('mouseup', () => {
  if (!hl) return; const sel = getSelection(); if (!sel.rangeCount || sel.isCollapsed) return;
  const r = sel.getRangeAt(0); const m = document.createElement('mark');
  try { m.appendChild(r.extractContents()); r.insertNode(m); } catch (e) {} sel.removeAllRanges();
});
function close() { if (parent !== window) parent.postMessage('tmtvan-close', '*'); else if (document.fullscreenElement) document.exitFullscreen(); }
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (e.target.tagName === 'SELECT') return;
  if (['arrowright','pagedown',' ','enter'].includes(k)) go(1);
  else if (['arrowleft','pageup','backspace'].includes(k)) go(-1);
  else if (k === 'a') { show = !show; render(); }
  else if (k === 'p') setPen(!pen);
  else if (k === 'h') setHl(!hl);
  else if (k === 'c') { clearInk(); render(); }
  else if (k === 't') toggleClock();
  else if (k === 's') speak();
  else if (k === '+' || k === '=') { zoom = Math.min(2, zoom + .1); render(); }
  else if (k === '-') { zoom = Math.max(.6, zoom - .1); render(); }
  else if (k === 'f') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); }
  else if (k === 'escape') close();
  else return;
  e.preventDefault();
});
$('prev').onclick = () => go(-1); $('next').onclick = () => go(1);
$('ans').onclick = () => { show = !show; render(); };
$('pen').onclick = () => setPen(!pen); $('hl').onclick = () => setHl(!hl);
$('clr').onclick = () => { clearInk(); render(); };
$('timer').onclick = toggleClock; $('reset').onclick = resetClock; $('say').onclick = speak;
$('zm').onclick = () => { zoom = Math.max(.6, zoom - .1); render(); }; $('zp').onclick = () => { zoom = Math.min(2, zoom + .1); render(); };
$('theme').onchange = e => { document.body.dataset.theme = e.target.value; };
$('exit').onclick = close;
addEventListener('resize', fit); fit(); drawClock(); render();
`;

export function buildPresentHtml(title: string, slides: Slide[], theme = 'bien', minutes = 0) {
  const data = JSON.stringify(slides).replace(/</g, '\\u003c');
  const options = Object.entries(THEMES).map(([k, t]) => `<option value="${k}"${k === theme ? ' selected' : ''}>${t.name}</option>`).join('');
  return `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} – Trình chiếu</title><style>${CSS}</style></head>
<body data-theme="${esc(theme)}" data-minutes="${Number(minutes) || 0}">
<main id="slide" aria-live="polite"></main>
<canvas id="ink" aria-hidden="true"></canvas>
<nav class="bar" aria-label="Điều khiển trình chiếu">
<button id="prev" aria-label="Trang trước">◀</button><span id="pos"></span><button id="next" aria-label="Trang sau">▶</button>
<button id="ans" aria-pressed="false">Đáp án (A)</button>
<button id="say" aria-label="Giọng đọc (S)">🔊 Đọc</button>
<button id="timer" aria-label="Đồng hồ: bắt đầu/tạm dừng (T)" aria-pressed="false">⏱</button><span id="clock" role="timer"></span><button id="reset" aria-label="Đặt lại đồng hồ">↺</button>
<button id="pen" aria-label="Bút vẽ (P)" aria-pressed="false">🖍</button>
<button id="hl" aria-label="Tô sáng chữ được chọn (H)" aria-pressed="false">🖊 Tô</button>
<button id="clr" aria-label="Xóa nét và tô sáng (C)">🧽</button>
<button id="zm" aria-label="Thu nhỏ chữ">A−</button><button id="zp" aria-label="Phóng to chữ">A+</button>
<select id="theme" aria-label="Màu nền máy chiếu">${options}</select>
<button id="exit" aria-label="Thoát (Esc)">✕</button>
</nav>
<script type="application/json" id="data">${data}</script>
<script>${JS}</script>
</body></html>`;
}
