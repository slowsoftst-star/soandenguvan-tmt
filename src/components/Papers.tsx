import { Fragment } from 'react';
import type { Exam, Passage, Question } from '../types';
import { LEVELS, LEVEL_NAME } from '../types';
import { buildMatrix, buildSpec, numberLines, parseRich, sectionScore, splitColumns, totalScore } from '../lib/exam';
import { RUBRIC_DESC, RUBRIC_LEVELS, rubricRows, writingQuestions } from '../lib/rubric';

export const fmt = (n: number) => String(n).replace('.', ',');
export const paperStyle = (e: Exam) => ({ fontFamily: `"${e.style.font}", serif`, fontSize: `${e.style.size}pt` });
const LETTERS = 'ABCD';

function Head({ e, title }: { e: Exam; title?: string }) {
  const h = e.header;
  return (
    <table className="p-head" data-src="header">
      <tbody>
        <tr>
          <td width="45%" className="center">
            <div>{h.authority}</div>
            <div className="b">{h.school}</div>
            <div className="rule" />
          </td>
          <td width="55%" className="center">
            <div className="b">{title ?? h.examName}</div>
            {title && <div className="b">{h.examName}</div>}
            <div className="b">{h.schoolYear}</div>
            <div>Môn: NGỮ VĂN · {h.grade}</div>
            {!title && <div className="i">Thời gian làm bài: {h.duration}, không kể thời gian phát đề</div>}
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function Rich({ text }: { text: string }) {
  return <>{parseRich(text).map((g, k) => {
    let n: React.ReactNode = g.t;
    if (g.u) n = <u className="u">{n}</u>;
    if (g.i) n = <i className="i">{n}</i>;
    if (g.b) n = <b className="b">{n}</b>;
    return <Fragment key={k}>{n}</Fragment>;
  })}</>;
}

type Line = ReturnType<typeof numberLines>[number];

function Lines({ lines, cls }: { lines: Line[]; cls: string }) {
  return (
    <div className={`p-lines ${cls}`}>
      {lines.map((l, i) => (
        <div key={i} className={l.luc && cls.includes('lucbat') ? 'p-line p-luc' : 'p-line'}>
          <span>{l.para && <b className="b">[{l.para}] </b>}<Rich text={l.text || '\u00a0'} /></span>
          {l.no && <span className="p-lineno" aria-label={`dòng ${l.no}`}>{l.no}</span>}
        </div>
      ))}
    </div>
  );
}

export const isVerse = (p: Passage) => p.genre === 'Thơ';

function PassageView({ p, label, src }: { p: Passage; label?: string; src: string }) {
  if (!p.body.trim()) return null;
  const lines = numberLines(p.body, p.numbering);
  const verse = isVerse(p);
  const cls = verse ? `al-${p.align}${p.layout === 'lucbat' ? ' lucbat' : ''}` : 'p-prose';
  const cols = verse && p.columns === 2 && p.layout !== 'songngu' ? splitColumns(lines) : [lines];
  const bilingual = p.layout === 'songngu' ? ([['Phiên âm', p.body], ['Dịch nghĩa', p.meaning], ['Dịch thơ', p.translation]] as const).filter(([, t]) => t.trim()) : [];
  return (
    <div className="p-passage" data-src={src}>
      {label && <div className="b">{label}</div>}
      {p.title && <div className="center b">{p.title}</div>}
      {bilingual.length ? (
        <table className="p-table p-bi"><tbody>
          <tr>{bilingual.map(([h]) => <th key={h}>{h}</th>)}</tr>
          <tr>{bilingual.map(([h, t]) => <td key={h} className="pre"><Rich text={t} /></td>)}</tr>
        </tbody></table>
      ) : (
        /* bảng thay cho CSS grid để Word giữ được bố cục 2 cột */
        <table className="p-cols"><tbody><tr>
          {cols.map((c, i) => <td key={i}><Lines lines={c} cls={cls} /></td>)}
        </tr></tbody></table>
      )}
      {p.source && <div className="right i">({p.source})</div>}
      {p.note && <div className="p-note"><span className="b i">Chú thích: </span><span className="i"><Rich text={p.note} /></span></div>}
    </div>
  );
}

function Passages({ e }: { e: Exam }) {
  const two = !!e.passage2?.body.trim();
  return (
    <>
      <PassageView p={e.passage} label={two ? 'VĂN BẢN 1:' : undefined} src="passage" />
      {two && <PassageView p={e.passage2!} label="VĂN BẢN 2:" src="passage2" />}
      {e.images.map(img => (
        <figure key={img.id} className="p-fig center" data-src={`img:${img.id}`}>
          <img src={img.src} alt={img.caption || 'Hình minh họa'} style={{ width: `${img.width}%` }} data-ratio={img.ratio} />
          {img.caption && <figcaption className="center i small">{img.caption}</figcaption>}
        </figure>
      ))}
    </>
  );
}

const QText = ({ q, no }: { q: Question; no: number }) => (
  <div className="p-q" data-src={`q:${q.id}`}>
    <p><span className="b">Câu {no} ({fmt(q.points)} điểm). </span><Rich text={q.text} /></p>
    {q.type === 'tn' && (
      <table className="p-opts"><tbody>
        {[0, 2].map(r => (
          <tr key={r}>{[r, r + 1].map(i => <td key={i} width="50%"><span className="b">{LETTERS[i]}.</span> <Rich text={q.options[i]} /></td>)}</tr>
        ))}
      </tbody></table>
    )}
  </div>
);

export function ExamPaper({ e }: { e: Exam }) {
  return (
    <div className="paper" style={paperStyle(e)}>
      <Head e={e} />
      {!e.sections.some(s => /ĐỌC/i.test(s.title)) && <Passages e={e} />}
      {e.sections.map((s, si) => (
        <section key={s.id}>
          <p className="p-sec" data-src={`sec:${s.id}`}><span className="b">{s.title} ({fmt(sectionScore(s))} điểm)</span>{s.instruction && <span className="i"> <Rich text={s.instruction} /></span>}</p>
          {si === 0 && /ĐỌC/i.test(s.title) && <Passages e={e} />}
          {s.questions.map((q, i) => <QText key={q.id} q={q} no={i + 1} />)}
        </section>
      ))}
      <p className="center b">--- HẾT ---</p>
      <p className="center i small">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</p>
    </div>
  );
}

const pre = (t: string) => <div className="pre"><Rich text={t} /></div>;

export function AnswerPaper({ e }: { e: Exam }) {
  return (
    <div className="paper" style={paperStyle(e)}>
      <Head e={e} title="HƯỚNG DẪN CHẤM" />
      <p className="i">(Hướng dẫn chấm gồm đáp án và barem điểm. Giám khảo vận dụng linh hoạt, trân trọng sáng tạo của học sinh.)</p>
      <table className="p-table">
        <thead><tr><th style={{ width: '15%' }}>Phần</th><th style={{ width: '7%' }}>Câu</th><th>Nội dung</th><th style={{ width: '9%' }}>Điểm</th></tr></thead>
        <tbody>
          {e.sections.flatMap(s => s.questions.map((q, i) => (
            <tr key={q.id} data-src={`a:${q.id}`}>
              {i === 0 && <td rowSpan={s.questions.length} className="b center">{s.title}</td>}
              <td className="center">{i + 1}</td>
              <td>{q.type === 'tn' ? <span className="b">{q.correct >= 0 ? LETTERS[q.correct] : '?'}</span> : pre(q.answer)}</td>
              <td className="center">{fmt(q.points)}</td>
            </tr>
          )))}
          <tr><td colSpan={3} className="b center">Tổng điểm</td><td className="b center">{fmt(totalScore(e))}</td></tr>
        </tbody>
      </table>
    </div>
  );
}

export function MatrixPaper({ e }: { e: Exam }) {
  const m = buildMatrix(e);
  const types = ['tn', 'tl'] as const;
  return (
    <div className="paper" style={paperStyle(e)}>
      <Head e={e} title="MA TRẬN ĐỀ KIỂM TRA" />
      <table className="p-table small">
        <colgroup>{[4, 10, 18, 7, 7, 7, 7, 7, 7, 8.5, 8.5, 9].map((w, i) => <col key={i} width={`${w}%`} />)}</colgroup>
        <thead>
          <tr>
            <th rowSpan={3}>TT</th><th rowSpan={3}>Phần / kĩ năng</th><th rowSpan={3}>Nội dung / đơn vị kiến thức</th>
            <th colSpan={6}>Số câu theo dạng thức và mức độ</th>
            <th rowSpan={3}>Tổng số câu</th><th rowSpan={3}>Tổng điểm</th><th rowSpan={3}>Tỉ lệ %</th>
          </tr>
          <tr><th colSpan={3}>TNKQ nhiều lựa chọn</th><th colSpan={3}>Tự luận</th></tr>
          <tr>{types.flatMap(t => LEVELS.map(l => <th key={t + l}>{LEVEL_NAME[l]}</th>))}</tr>
        </thead>
        <tbody>
          {m.rows.map((r, i) => (
            <tr key={r.sectionId}>
              <td className="center">{i + 1}</td><td className="b">{r.title}</td><td>{r.unit}</td>
              {types.flatMap(t => LEVELS.map(l => <td key={t + l} className="center">{r.counts[t][l] || ''}</td>))}
              <td className="center">{r.questions}</td><td className="center">{fmt(r.points)}</td><td className="center">{fmt(r.percent)}</td>
            </tr>
          ))}
          <tr className="b">
            <td colSpan={3} className="center">Tổng số câu</td>
            {types.flatMap(t => LEVELS.map(l => <td key={t + l} className="center">{m.total.counts[t][l] || ''}</td>))}
            <td className="center">{m.total.questions}</td><td className="center">{fmt(m.total.points)}</td><td className="center">100</td>
          </tr>
          <tr className="b">
            <td colSpan={3} className="center">Tỉ lệ % điểm theo mức độ</td>
            <td colSpan={9} className="center">{LEVELS.map(l => `${LEVEL_NAME[l]}: ${fmt(m.levelPercent[l])}% (${fmt(m.levelPoints[l])} đ)`).join(' · ')}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function SpecPaper({ e }: { e: Exam }) {
  const rows = buildSpec(e);
  return (
    <div className="paper" style={paperStyle(e)}>
      <Head e={e} title="BẢN ĐẶC TẢ ĐỀ KIỂM TRA" />
      <table className="p-table small">
        <thead>
          <tr>{([['TT', 5], ['Phần / kĩ năng', 12], ['Nội dung', 16], ['Mức độ', 9], ['Yêu cầu cần đạt', 38], ['Số câu', 8], ['Câu số', 12]] as const).map(([t, w]) => <th key={t} style={{ width: `${w}%` }}>{t}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.sectionId + r.level}>
              <td className="center">{i + 1}</td><td className="b">{r.title}</td><td>{r.unit}</td>
              <td className="center">{LEVEL_NAME[r.level]}</td>
              <td>{r.outcomes.length ? <ul>{r.outcomes.map((o, k) => <li key={k}>{o}</li>)}</ul> : <span className="muted">(chưa nhập)</span>}</td>
              <td className="center">{r.numbers.length}</td><td className="center">{r.numbers.join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RubricPaper({ e }: { e: Exam }) {
  const qs = writingQuestions(e);
  return (
    <div className="paper" style={paperStyle(e)}>
      <Head e={e} title="PHIẾU CHẤM THEO RUBRIC 4 MỨC" />
      <p className="i">Họ và tên học sinh: ........................................................ Lớp: .............. Giám khảo: ..............................</p>
      {!qs.length && <p className="muted">(Đề chưa có câu viết tự luận.)</p>}
      {qs.map(({ s, q, no }) => {
        const rows = rubricRows(q.answer);
        return (
          <section key={q.id} data-src={`a:${q.id}`}>
            <p className="p-sec"><span className="b">{s.title} – Câu {no} ({fmt(q.points)} điểm). </span><Rich text={q.text} /></p>
            {rows.length ? (
              <table className="p-table small">
                <thead>
                  <tr><th style={{ width: '30%' }}>Tiêu chí</th>{RUBRIC_LEVELS.map(l => <th key={l}>{l}</th>)}<th style={{ width: '9%' }}>Điểm chấm</th></tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.label}>
                      <td><span className="b">{r.label}.</span> {r.name} <span className="i">({fmt(r.points)} đ)</span></td>
                      {r.levels.map((x, k) => <td key={k} className="center">{x}</td>)}
                      <td />
                    </tr>
                  ))}
                  <tr><td className="b">Mô tả mức</td>{RUBRIC_DESC.map(d => <td key={d} className="i small center">{d}</td>)}<td /></tr>
                  <tr><td colSpan={5} className="b right">Tổng điểm câu {no}</td><td /></tr>
                </tbody>
              </table>
            ) : <p className="muted">(Barem câu này chưa chia tiêu chí dạng "a. …: 0,25 điểm"; hãy chèn barem mẫu để có rubric.)</p>}
          </section>
        );
      })}
      <p className="i">Nhận xét của giám khảo: ...........................................................................................................................</p>
    </div>
  );
}

const SHEET_LINES = 26;
export function AnswerSheetPaper({ e }: { e: Exam }) {
  return (
    <div className="paper" style={paperStyle(e)}>
      <Head e={e} title="GIẤY LÀM BÀI" />
      <table className="p-table small">
        <tbody>
          <tr><td style={{ width: '60%' }}>Họ và tên: </td><td>Lớp: </td></tr>
          <tr><td>Số báo danh: </td><td>Phòng thi: </td></tr>
        </tbody>
      </table>
      <table className="p-table small">
        <tbody>
          <tr><th style={{ width: '20%' }}>Điểm (bằng số)</th><th style={{ width: '20%' }}>Điểm (bằng chữ)</th><th>Lời phê của giáo viên</th></tr>
          <tr className="sheet-score"><td /><td /><td /></tr>
        </tbody>
      </table>
      <p className="center b">BÀI LÀM</p>
      <table className="p-ruled"><tbody>
        {Array.from({ length: SHEET_LINES }, (_, i) => <tr key={i}><td>{'\u00a0'}</td></tr>)}
      </tbody></table>
    </div>
  );
}
