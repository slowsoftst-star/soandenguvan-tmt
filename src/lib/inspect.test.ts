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
  test('nhận ra văn bản SGK Ngữ văn KNTT 6–12 kèm lớp, rồi tác phẩm quen thuộc khác', () => {
    expect(familiarWork({ title: 'THU ĐIẾU', source: 'Nguyễn Khuyến' })).toEqual({ title: 'Thu điếu', where: 'SGK Ngữ văn 8 – Kết nối tri thức' });
    expect(familiarWork({ title: '', source: 'Nam Cao, Chi Pheo' })?.title).toBe('Chí Phèo');
    expect(familiarWork({ title: 'CHỊ EM THÚY KIỀU', source: 'Nguyễn Du, Truyện Kiều' })?.where).toBe('SGK Ngữ văn 9, 11 – Kết nối tri thức');
    expect(familiarWork({ title: 'CẢNH NGÀY HÈ', source: 'Nguyễn Trãi, Bảo kính cảnh giới, bài 43' })?.title).toBe('Bảo kính cảnh giới');
    expect(familiarWork({ title: 'SƠN TINH, THỦY TINH', source: '' })?.where).toMatch(/Ngữ văn 6, 9/);
    // nhan đề ngắn trùng tên: chỉ báo khi đúng tác giả trong SGK
    expect(familiarWork({ title: 'QUÊ HƯƠNG (trích)', source: 'Tế Hanh' })?.title).toBe('Quê hương');
    expect(familiarWork({ title: 'QUÊ HƯƠNG', source: 'Giang Nam' })).toBeNull();
    // ngoài KNTT nhưng quen thuộc; giữ dấu nên "Sóng" không khớp "sông"
    expect(familiarWork({ title: 'ĐÂY THÔN VĨ DẠ', source: 'Hàn Mặc Tử' })?.where).toBe('chương trình 2006 hoặc bộ SGK khác');
    expect(familiarWork({ title: 'CHIỀU TRÊN SÔNG', source: 'Tự soạn' })).toBeNull();
    expect(familiarWork({ title: 'BUỔI SỚM TRÊN CHỢ NỔI', source: 'Tự soạn' })).toBeNull();
  });
  test('rà câu hỏi trùng nhau', () => {
    expect(duplicateQuestions(['Xác định thể thơ của văn bản.', 'Nêu chủ đề.', 'Xác định thể thơ của văn bản trên.'])).toEqual([[1, 3]]);
  });
  test('báo cáo tổng: lệch barem, đề mẫu không có câu trùng', () => {
    const e = TEMPLATES.find(t => t.key === 'tn-thpt')!.build();
    e.sections[1].questions[0].points = 3; // barem đoạn văn cộng 2 điểm
    const r = inspectExam(e);
    expect(r.familiar?.title).toBe('Thu điếu');
    expect(r.duplicates).toEqual([]);
    expect(r.baremIssues).toEqual(['II. VIẾT – Câu 1: barem cộng 2 điểm, câu ghi 3 điểm']);
  });
});
