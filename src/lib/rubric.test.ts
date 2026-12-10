import { describe, expect, test } from 'vitest';
import { rubricRows, writingQuestions } from './rubric';
import { RUBRIC_TEMPLATES } from './qbank';
import { TEMPLATES } from './templates';

describe('phiếu chấm rubric 4 mức', () => {
  test('tách tiêu chí và mức điểm từ barem', () => {
    const rows = rubricRows(RUBRIC_TEMPLATES.find(r => r.key === 'doan-xh')!.text);
    expect(rows.map(r => [r.label, r.points])).toEqual([['a', 0.25], ['b', 0.25], ['c', 1], ['d', 0.25], ['đ', 0.25]]);
    expect(rows[2].name).toMatch(/^Triển khai vấn đề/);
    expect(rows[2].levels).toEqual(['1', '0,75', '0,5', '0 – 0,25']);
    expect(rows[0].levels).toEqual(['0,25', '0,25', '0,125', '0']);
  });
  test('lấy các câu viết (tự luận ở phần không phải đọc hiểu)', () => {
    const e = TEMPLATES.find(t => t.key === 'tn-thpt')!.build();
    expect(writingQuestions(e).map(x => x.no)).toEqual([1, 2]);
  });
  test('barem không có tiêu chí dạng a./b. thì trả rỗng', () => {
    expect(rubricRows('Thể thơ: lục bát (0,5 điểm)')).toEqual([]);
  });
});
