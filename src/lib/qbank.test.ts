import { describe, expect, test } from 'vitest';
import { QUESTION_TEMPLATES, RUBRIC_TEMPLATES } from './qbank';
import { sumBarem } from './exam';

describe('mẫu câu hỏi và barem', () => {
  test('đủ 3 mức độ, mỗi mức ≥ 10 mẫu, có đáp án và yêu cầu cần đạt', () => {
    for (const l of ['B', 'H', 'VD'] as const) expect(QUESTION_TEMPLATES.filter(t => t.level === l).length).toBeGreaterThanOrEqual(10);
    for (const t of QUESTION_TEMPLATES) {
      expect(t.answer.trim()).not.toBe('');
      expect(t.outcome.trim()).not.toBe('');
    }
  });
  test('barem mẫu cộng đúng bằng số điểm ghi trên tên', () => {
    for (const r of RUBRIC_TEMPLATES) expect([r.name, sumBarem(r.text)]).toEqual([r.name, r.points]);
  });
  test('sumBarem đọc dấu phẩy thập phân và bỏ qua dòng không có điểm', () => {
    expect(sumBarem('a. Ý 1: 0,25 điểm\n– gợi ý\nb. Ý 2: 1,0 điểm\nc. (0,5 điểm)')).toBe(1.75);
    expect(sumBarem('không có điểm')).toBe(0);
  });
});
