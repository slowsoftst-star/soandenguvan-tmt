import { describe, expect, test } from 'vitest';
import { TEMPLATES } from './templates';
import { checkLucBat, rhymeOf, rhymeMatch, syllables, tone } from './prosody';

describe('tiếng và thanh', () => {
  test('tách tiếng, bỏ dấu câu', () => {
    expect(syllables('Trăm năm trong cõi người ta,')).toEqual(['Trăm', 'năm', 'trong', 'cõi', 'người', 'ta']);
  });
  test('nhận thanh bằng/trắc (kể cả chữ có dấu mũ, móc)', () => {
    expect(['ta', 'người', 'trời', 'thương'].map(tone)).toEqual(['B', 'B', 'B', 'B']);
    expect(['cõi', 'tài', 'mệnh', 'khéo', 'bể', 'thấy'].map(tone)).toEqual(['T', 'B', 'T', 'T', 'T', 'T']);
  });
  test('phần vần bỏ phụ âm đầu và thanh', () => {
    expect(['nhau', 'dâu', 'người', 'gió', 'gì', 'quê', 'nghiêng'].map(rhymeOf)).toEqual(['au', 'âu', 'ươi', 'o', 'i', 'ê', 'iêng']);
  });
  test('vần chính, vần thông, lệch vần', () => {
    expect(rhymeMatch('ta', 'là')).toBe('chinh');
    expect(rhymeMatch('nhau', 'dâu')).toBe('thong');
    expect(rhymeMatch('trời', 'người')).toBe('thong');
    expect(rhymeMatch('trời', 'vài')).toBe('thong'); // Kiều: "chân trời" – "một vài"
    expect(rhymeMatch('nêm', 'lên')).toBe('thong');
    expect(rhymeMatch('xanh', 'hoa')).toBe('lech');
    expect(rhymeMatch('trời', 'cành')).toBe('lech');
  });
});

describe('checkLucBat', () => {
  test('đoạn Kiều chuẩn: không có lỗi', () => {
    const r = checkLucBat(`Trăm năm trong cõi người ta,
Chữ tài chữ mệnh khéo là ghét nhau.
Trải qua một cuộc bể dâu,
Những điều trông thấy mà đau đớn lòng.`);
    expect(r.issues).toEqual([]);
    expect(r.lines.map(l => l.count)).toEqual([6, 8, 6, 8]);
    expect(r.rhymes.map(x => x.kind)).toEqual(['chinh', 'thong', 'thong']);
  });
  test('báo sai số tiếng, lệch vần và sai luật bằng trắc', () => {
    const r = checkLucBat(`Cỏ non xanh tận chân trời,
Cành lê trắng điểm một cành bông hoa xanh.
Thanh tịnh trong tiết tháng ba`);
    const msg = r.issues.join('\n');
    expect(msg).toMatch(/Dòng 2: 9 tiếng/);
    expect(msg).toMatch(/Dòng 1 tiếng 6 "trời" – dòng 2 tiếng 6 "cành": không hiệp vần/);
    expect(msg).toMatch(/Dòng 3 tiếng 2 "tịnh" theo luật là thanh bằng/);
    expect(msg).not.toMatch(/Dòng 3 tiếng 4/); // "tiết" thanh trắc ở tiếng 4 câu lục là đúng luật
  });
  test('câu bát: tiếng 6 và 8 cùng thanh ngang thì nhắc', () => {
    expect(checkLucBat('Cỏ non xanh tận chân trời,\nCành lê trắng điểm một bông hoa xanh.').issues.join()).toMatch(/Dòng 2: tiếng 6 "bông" và tiếng 8 "xanh" cùng thanh/);
  });
  test('cả đoạn Cảnh ngày xuân (Truyện Kiều) không báo lỗi', () => {
    expect(checkLucBat(TEMPLATES.find(t => t.key === 'ck-thpt')!.build().passage.body).issues).toEqual([]);
  });
  test('bỏ qua dòng trống', () => {
    expect(checkLucBat('Trăm năm trong cõi người ta,\n\nChữ tài chữ mệnh khéo là ghét nhau.').lines).toHaveLength(2);
  });
});
