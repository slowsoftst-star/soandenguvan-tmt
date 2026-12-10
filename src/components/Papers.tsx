import type { Exam, Question } from '../types';
import { LEVELS, LEVEL_NAME } from '../types';
import { buildMatrix, buildSpec, numberLines, sectionScore, splitColumns, totalScore } from '../lib/exam';

export const fmt = (n: number) => String(n).replace('.', ',');
const LETTERS = 'ABCD';

function Head({ e, title }: { e: Exam; title?: string }) {
  const h = e.header;
  return (
    <table className="p-head">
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

function Lines({ lines }: { lines: { text: string; no: number | null }[] }) {
  return (
    <div className="p-lines">
      {lines.map((l, i) => (
        <div key={i} className="p-line">
          <span>{l.text || ' '}</span>
          {l.no && <span className="p-lineno" aria-label={`dòng ${l.no}`}>{l.no}</span>}
        </div>
      ))}
    </div>
  );
}

function PassageView({ e }: { e: Exam }) {
  const p = e.passage;
  if (!p.body.trim()) return null;
  const lines = p.numbered ? numberLines(p.body) : p.body.split('\n').map(text => ({ text, no: null }));
  const cols = p.columns === 2 ? splitColumns(lines) : [lines];
  return (
    <div className="p-passage">
      {p.title && <div className="center b">{p.title}</div>}
      {/* bảng thay cho CSS grid để Word giữ được bố cục 2 cột */}
      <table className="p-cols"><tbody><tr>
        {cols.map((c, i) => <td key={i}><Lines lines={c} /></td>)}
      </tr></tbody></table>
      {p.source && <div className="right i">({p.source})</div>}
      {p.note && <div className="p-note"><span className="b i">Chú thích: </span><span className="i">{p.note}</span></div>}
    </div>
  );
}

const QText = ({ q, no }: { q: Question; no: number }) => (
  <div className="p-q">
    <p><span className="b">Câu {no} ({fmt(q.points)} điểm). </span>{q.text}</p>
    {q.type === 'tn' && (
      <table className="p-opts"><tbody>
        {[0, 2].map(r => (
          <tr key={r}>{[r, r + 1].map(i => <td key={i} width="50%"><span className="b">{LETTERS[i]}.</span> {q.options[i]}</td>)}</tr>
        ))}
      </tbody></table>
    )}
  </div>
);

export function ExamPaper({ e }: { e: Exam }) {
  return (
    <div className="paper">
      <Head e={e} />
      {e.sections.map((s, si) => (
        <section key={s.id}>
          <p className="p-sec"><span className="b">{s.title} ({fmt(sectionScore(s))} điểm)</span>{s.instruction && <span className="i"> {s.instruction}</span>}</p>
          {si === 0 && /ĐỌC/i.test(s.title) && <PassageView e={e} />}
          {s.questions.map((q, i) => <QText key={q.id} q={q} no={i + 1} />)}
        </section>
      ))}
      <p className="center b">--- HẾT ---</p>
      <p className="center i small">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</p>
    </div>
  );
}

const pre = (t: string) => <div className="pre">{t}</div>;

export function AnswerPaper({ e }: { e: Exam }) {
  return (
    <div className="paper">
      <Head e={e} title="HƯỚNG DẪN CHẤM" />
      <p className="i">(Hướng dẫn chấm gồm đáp án và barem điểm. Giám khảo vận dụng linh hoạt, trân trọng sáng tạo của học sinh.)</p>
      <table className="p-table">
        <thead><tr><th style={{ width: '15%' }}>Phần</th><th style={{ width: '7%' }}>Câu</th><th>Nội dung</th><th style={{ width: '9%' }}>Điểm</th></tr></thead>
        <tbody>
          {e.sections.flatMap(s => s.questions.map((q, i) => (
            <tr key={q.id}>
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
    <div className="paper landscape-ok">
      <Head e={e} title="MA TRẬN ĐỀ KIỂM TRA" />
      <table className="p-table small">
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
    <div className="paper">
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
