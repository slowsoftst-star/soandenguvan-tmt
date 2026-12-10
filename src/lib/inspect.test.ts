import { describe, expect, test } from 'vitest';
import { duplicateQuestions, familiarWork, inspectExam, textStats } from './inspect';
import { TEMPLATES } from './templates';

describe('kiểm định ngữ liệu và đề', () => {
  test('thống kê văn bản: tiếng, câu, đoạn/khổ, độ phong phú, từ khóa, thời gian đọc', () => {
    const s = textStats('Trăng sáng. Trăng soi sân nhà!\nGió thổi trăng lay.\n\nKhổ hai có trăng.');
    expect(s.words).toBe(14);
    expect(s.sentences).toBe(4);
    expect(s.stanzas).toBe(2);
    expect(s.richness).toBe(Math.round(11 / 14 * 1000) / 10);
    expect(s.keywords[0]).toEqual(['trăng', 4]);
    expect(s.readSeconds).toBeGreaterThan(0);
  });
  test('nhận ra tác phẩm quen thuộc trong SGK theo nhan đề / nguồn (không phân biệt dấu)', () => {
    expect(familiarWork({ title: 'THU ĐIẾU', source: 'Nguyễn Khuyến' })).toBe('Thu điếu');
    expect(familiarWork({ title: '', source: 'Nam Cao, Chi Pheo' })).toBe('Chí Phèo');
    expect(familiarWork({ title: 'BUỔI SỚM TRÊN CHỢ NỔI', source: 'Tự soạn' })).toBeNull();
  });
  test('rà câu hỏi trùng nhau', () => {
    expect(duplicateQuestions(['Xác định thể thơ của văn bản.', 'Nêu chủ đề.', 'Xác định thể thơ của văn bản trên.'])).toEqual([[1, 3]]);
  });
  test('báo cáo tổng: lệch barem, đề mẫu không có câu trùng', () => {
    const e = TEMPLATES.find(t => t.key === 'tn-thpt')!.build();
    e.sections[1].questions[0].points = 3; // barem đoạn văn cộng 2 điểm
    const r = inspectExam(e);
    expect(r.familiar).toBe('Thu điếu');
    expect(r.duplicates).toEqual([]);
    expect(r.baremIssues).toEqual(['II. VIẾT – Câu 1: barem cộng 2 điểm, câu ghi 3 điểm']);
  });
});
