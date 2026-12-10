import JSZip from 'jszip';
import type { Exam } from '../types';

// Bài làm cho học sinh: bỏ hướng dẫn chấm tự luận và các trường chỉ giáo viên cần.
// shortcut: đáp án trắc nghiệm vẫn nằm trong trang để chấm ngay trên máy học sinh; cần chấm trên máy chủ nếu dùng cho thi thật
export const studentData = (e: Exam, barem = false) => ({
  name: e.name,
  header: e.header,
  minutes: Number(e.header.duration.match(/\d+/)?.[0]) || 0,
  passage: e.passage,
  passage2: e.passage2,
  sections: e.sections.map(s => ({
    title: s.title,
    instruction: s.instruction,
    questions: s.questions.map(q => ({
      type: q.type, text: q.text, points: q.points, options: q.type === 'tn' ? q.options : [], correct: q.type === 'tn' ? q.correct : -1,
      answer: barem ? q.answer : '', keywords: barem ? q.keywords : '',
    })),
  })),
});

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!));

const PLAYER_JS = String.raw`
const D = JSON.parse(document.getElementById('data').textContent);
const $ = (t, cls, txt) => { const el = document.createElement(t); if (cls) el.className = cls; if (txt != null) el.textContent = txt; return el; };
const fmt = n => String(n).replace('.', ',');
const KEY = 'tmtvan.lam.' + D.name;
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}

// SCORM 1.2: tìm API ở cửa sổ cha
function findAPI(w) { let n = 0; while (w && !w.API && w.parent && w.parent !== w && n++ < 10) w = w.parent; return w && w.API; }
const API = window.SCORM ? (findAPI(window) || (window.opener && findAPI(window.opener))) : null;
if (API) {
  API.LMSInitialize('');
  try { const s = API.LMSGetValue('cmi.suspend_data'); if (s) saved = JSON.parse(s); } catch (e) {}
  if (API.LMSGetValue('cmi.core.lesson_status') === 'not attempted') API.LMSSetValue('cmi.core.lesson_status', 'incomplete');
  addEventListener('beforeunload', () => { API.LMSCommit(''); API.LMSFinish(''); });
}

const h = D.header;
const app = document.getElementById('app');
const head = $('header', 'head');
const clock = $('div', 'clock'); clock.id = 'clock'; clock.setAttribute('role', 'timer'); clock.setAttribute('aria-label', 'Thời gian còn lại');
head.append($('div', 'b', h.school), $('h1', null, h.examName), $('div', null, 'Môn: Ngữ văn · ' + h.grade + ' · ' + h.duration), clock);
app.append(head);
// đồng hồ đếm ngược, hết giờ tự nộp bài
let left = D.minutes * 60, done = false;
const pad = n => String(n).padStart(2, '0');
const drawClock = () => { clock.textContent = D.minutes ? pad(Math.floor(Math.max(left, 0) / 60)) + ':' + pad(Math.max(left, 0) % 60) : ''; };
drawClock();
const timer = D.minutes ? setInterval(() => { left--; drawClock(); if (left <= 0) { clearInterval(timer); if (!done) { result.textContent = 'Hết giờ! '; submit.click(); } } }, 1000) : null;

const inputs = [];
const save = () => {
  const a = {};
  inputs.forEach(x => { a[x.id] = x.get(); });
  try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
  if (API) { API.LMSSetValue('cmi.suspend_data', JSON.stringify(a).slice(0, 4096)); }
};

D.sections.forEach((s, si) => {
  const sec = $('section', 'card');
  sec.append($('h2', null, s.title));
  if (s.instruction) sec.append($('p', 'i', s.instruction));
  if (si === 0 && /ĐỌC/i.test(s.title)) [D.passage, D.passage2].filter(x => x && x.body.trim()).forEach(P => {
    const p = $('div', 'passage');
    if (P.title) p.append($('div', 'b center', P.title));
    p.append($('div', 'pre', P.body));
    if (P.source) p.append($('div', 'i right', '(' + P.source + ')'));
    sec.append(p);
  });
  s.questions.forEach((q, qi) => {
    const id = 's' + si + 'q' + qi;
    const box = $('div', 'q');
    const lab = $('p', null);
    lab.append($('b', null, 'Câu ' + (qi + 1) + ' (' + fmt(q.points) + ' điểm). '), document.createTextNode(q.text));
    box.append(lab);
    if (q.type === 'tn') {
      const g = $('div', 'opts'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', 'Câu ' + (qi + 1));
      q.options.forEach((o, oi) => {
        const l = $('label', 'opt'); const r = $('input'); r.type = 'radio'; r.name = id; r.value = oi;
        if (saved[id] === oi) r.checked = true;
        r.onchange = save;
        l.append(r, document.createTextNode(' ' + 'ABCD'[oi] + '. ' + o)); g.append(l);
      });
      box.append(g);
      inputs.push({ id, q, box, get: () => { const c = g.querySelector('input:checked'); return c ? Number(c.value) : -1; } });
    } else {
      const ta = $('textarea'); ta.rows = 6; ta.setAttribute('aria-label', 'Bài làm câu ' + (qi + 1)); ta.value = saved[id] || '';
      const m = q.text.match(/khoảng\s*(\d+)\s*chữ/i);
      const cnt = $('div', 'count'); cnt.setAttribute('aria-live', 'polite');
      const upd = () => { const n = ta.value.split(/[\s.,;:!?…"“”()–-]+/).filter(Boolean).length; cnt.textContent = n + (m ? ' / khoảng ' + m[1] : '') + ' chữ'; };
      ta.oninput = () => { upd(); save(); }; upd();
      box.append(ta, cnt);
      inputs.push({ id, q, box, get: () => ta.value });
    }
    sec.append(box);
  });
  app.append(sec);
});

const result = $('div', 'result'); result.setAttribute('role', 'status'); result.setAttribute('aria-live', 'polite');
const bar = $('div', 'bar');
const submit = $('button', 'btn', 'Nộp bài');
bar.append(submit);
if (!API) { const dl = $('button', 'btn ghost', 'Tải bài làm (.txt)'); dl.onclick = () => {
  const txt = D.name + '\n\n' + inputs.map((x, i) => x.q.text + '\n→ ' + (x.q.type === 'tn' ? ('ABCD'[x.get()] || '(bỏ trống)') : x.get())).join('\n\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = 'bai-lam.txt'; a.click(); }; bar.append(dl); }
app.append(bar, result);

submit.onclick = () => {
  done = true;
  if (timer) clearInterval(timer);
  let got = 0, max = 0, right = 0, tn = 0;
  inputs.forEach(x => {
    if (x.q.type !== 'tn') {
      const kws = (x.q.keywords || '').split(',').map(k => k.trim()).filter(Boolean);
      if (kws.length) {
        const txt = x.get().toLowerCase();
        const has = kws.filter(k => txt.includes(k.toLowerCase())), miss = kws.filter(k => !has.includes(k));
        let kw = x.box.querySelector('.kw'); if (!kw) { kw = $('div', 'kw'); x.box.append(kw); }
        kw.textContent = 'Từ khóa ăn điểm: ' + has.length + '/' + kws.length + (has.length ? ' (có: ' + has.join(', ') + ')' : '') + (miss.length ? ' – thiếu: ' + miss.join(', ') : '');
      }
      if (x.q.answer && !x.box.querySelector('.barem')) { const b = $('div', 'barem pre', 'Hướng dẫn chấm:\n' + x.q.answer); x.box.append(b); }
      return;
    }
    tn++; max += x.q.points;
    const ok = x.get() === x.q.correct;
    if (ok) { got += x.q.points; right++; }
    x.box.classList.remove('ok', 'no'); x.box.classList.add(ok ? 'ok' : 'no');
    let tag = x.box.querySelector('.tag'); if (!tag) { tag = $('div', 'tag'); x.box.append(tag); }
    tag.textContent = ok ? '✓ Đúng' : '✗ Chưa đúng – đáp án: ' + 'ABCD'[x.q.correct];
  });
  got = Math.round(got * 100) / 100;
  // khóa bài sau khi nộp để không sửa theo hướng dẫn chấm
  document.querySelectorAll('#app textarea, #app input').forEach(el => { el.disabled = true; });
  submit.disabled = true;
  result.textContent = (tn ? 'Trắc nghiệm: đúng ' + right + '/' + tn + ' câu (' + fmt(got) + '/' + fmt(max) + ' điểm). ' : '') + 'Phần tự luận sẽ được giáo viên chấm.';
  save();
  if (API) {
    if (max > 0) { API.LMSSetValue('cmi.core.score.min', '0'); API.LMSSetValue('cmi.core.score.max', '100'); API.LMSSetValue('cmi.core.score.raw', String(Math.round(got / max * 100))); }
    const essays = inputs.filter(x => x.q.type !== 'tn').map(x => x.q.text.slice(0, 60) + '\n' + x.get()).join('\n---\n');
    API.LMSSetValue('cmi.comments', essays.slice(0, 4096));
    API.LMSSetValue('cmi.core.lesson_status', 'completed');
    API.LMSCommit('');
  }
};
`;

const PLAYER_CSS = `
body{margin:0;background:#f3f4f6;color:#1f2937;font:18px/1.6 "Times New Roman",Times,serif}
#app{max-width:820px;margin:0 auto;padding:16px}
.head{text-align:center;margin-bottom:12px}.head h1{font-size:24px;margin:4px 0;color:#115e59}
.card{background:#fff;border:1px solid #d1d5db;border-radius:12px;padding:12px 18px;margin-bottom:14px}
.card h2{font-size:20px;color:#115e59;margin:4px 0}
.passage{background:#f9fafb;border-left:4px solid #0f766e;padding:8px 14px;margin:8px 0}
.pre{white-space:pre-wrap}.b{font-weight:700}.i{font-style:italic}.center{text-align:center}.right{text-align:right}
.q{margin:10px 0;padding:8px;border-radius:8px}.q.ok{background:#dcfce7}.q.no{background:#fee2e2}
.opts{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}.opt{display:flex;gap:6px;align-items:center;min-height:44px;cursor:pointer}
.opt input{width:20px;height:20px}
textarea{width:100%;font:inherit;padding:8px;border:1px solid #9ca3af;border-radius:8px;box-sizing:border-box}
.count{color:#4b5563;font-size:15px;text-align:right}.tag{font-weight:700;margin-top:4px}.kw{font:600 15px system-ui,sans-serif;color:#9a3412;margin-top:4px}.barem{margin-top:6px;padding:8px 12px;background:#f0fdfa;border-left:4px solid #0f766e;font-size:16px}
.clock{position:sticky;top:0;font:700 20px ui-monospace,monospace;color:#115e59}
.bar{display:flex;gap:8px;flex-wrap:wrap}.btn{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #0f766e;background:#0f766e;color:#fff;font:600 17px system-ui,sans-serif;cursor:pointer}
.btn.ghost{background:#fff;color:#115e59}.result{margin:12px 0;font-weight:700;font-family:system-ui,sans-serif}
:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
@media(max-width:600px){.opts{grid-template-columns:1fr}}`;

export function buildPlayerHtml(e: Exam, scorm: boolean, barem = false) {
  const json = JSON.stringify(studentData(e, barem)).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(e.name)} – Luyện viết</title><style>${PLAYER_CSS}</style></head>
<body><main id="app"></main>
<script type="application/json" id="data">${json}</script>
<script>window.SCORM=${scorm};${PLAYER_JS}</script>
<footer style="text-align:center;color:#6b7280;font:13px system-ui;padding:12px">Tạo bằng TMT-VĂN · SHARE + LEARN</footer>
</body></html>`;
}

export function buildManifest(e: Exam) {
  const t = esc(e.name);
  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="TMTVAN-${e.id}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="ORG-1">
    <organization identifier="ORG-1">
      <title>${t}</title>
      <item identifier="ITEM-1" identifierref="RES-1" isvisible="true"><title>${t}</title></item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-1" type="webcontent" adlcp:scormtype="sco" href="index.html"><file href="index.html"/></resource>
  </resources>
</manifest>`;
}

export async function makeScormZip(e: Exam, barem = false) {
  const zip = new JSZip();
  zip.file('imsmanifest.xml', buildManifest(e));
  zip.file('index.html', buildPlayerHtml(e, true, barem));
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}
