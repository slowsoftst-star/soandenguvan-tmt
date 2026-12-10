import { describe, expect, test } from 'vitest';
import { parseExamText } from './importText';
import { totalScore } from './exam';

const SAMPLE = `SỞ GIÁO DỤC VÀ ĐÀO TẠO CẦN THƠ
TRƯỜNG THCS VÀ THPT VĂN NGỌC CHÍNH
ĐỀ KIỂM TRA CUỐI HỌC KÌ I
NĂM HỌC 2026 - 2027
Môn: NGỮ VĂN – Lớp 11
Thời gian làm bài: 90 phút (không kể thời gian phát đề)

I. ĐỌC HIỂU (4,0 điểm)
Đọc văn bản sau và thực hiện các yêu cầu:
ĐÂY THÔN VĨ DẠ
Sao anh không về chơi thôn Vĩ?
Nhìn nắng hàng cau nắng mới lên.
Vườn ai mướt quá xanh như ngọc
Lá trúc che ngang mặt chữ điền.
(Hàn Mặc Tử, Đây thôn Vĩ Dạ)
Chú thích: Hàn Mặc Tử (1912 – 1940) là nhà thơ tiêu biểu của phong trào Thơ mới.
Câu 1 (0,5 điểm). Xác định thể thơ của văn bản.
Câu 2 (0,5 điểm): Chỉ ra những hình ảnh thiên nhiên
trong khổ thơ.
Câu 3. (1,0 điểm) Nêu tác dụng của câu hỏi tu từ ở câu đầu.
Câu 4 (1 điểm). Hình ảnh nào gợi tình yêu thiên nhiên?
A. Nắng hàng cau    B. Lá trúc
C. Vườn ai          D. Cả A, B, C
Câu 5 (1,0 điểm). Thông điệp anh/chị rút ra là gì?

II. VIẾT (6,0 điểm)
Câu 1 (2,0 điểm). Viết đoạn văn khoảng 200 chữ về vẻ đẹp xứ Huế.
Câu 2 (4,0 điểm). Viết bài văn phân tích khổ thơ đầu bài Đây thôn Vĩ Dạ.
--- HẾT ---`;

describe('parseExamText (dán đề từ Word)', () => {
  const e = parseExamText(SAMPLE);

  test('bóc tách phần đầu đề', () => {
    expect(e.header).toMatchObject({
      authority: 'SỞ GIÁO DỤC VÀ ĐÀO TẠO CẦN THƠ',
      school: 'TRƯỜNG THCS VÀ THPT VĂN NGỌC CHÍNH',
      examName: 'ĐỀ KIỂM TRA CUỐI HỌC KÌ I',
      schoolYear: 'NĂM HỌC 2026 - 2027',
      grade: 'LỚP 11',
      duration: '90 phút',
    });
  });

  test('bóc tách ngữ liệu: nhan đề, thân, nguồn, chú thích', () => {
    expect(e.passage.title).toBe('ĐÂY THÔN VĨ DẠ');
    expect(e.passage.body.split('\n')).toHaveLength(4);
    expect(e.passage.source).toBe('Hàn Mặc Tử, Đây thôn Vĩ Dạ');
    expect(e.passage.note).toMatch(/^Hàn Mặc Tử \(1912/);
    expect(e.passage.genre).toBe('Thơ');
  });

  test('bóc tách phần, câu hỏi, điểm, câu nhiều dòng, trắc nghiệm', () => {
    expect(e.sections.map(s => s.title)).toEqual(['I. ĐỌC HIỂU', 'II. VIẾT']);
    expect(e.sections[0].instruction).toBe('Đọc văn bản sau và thực hiện các yêu cầu:');
    const qs = e.sections[0].questions;
    expect(qs.map(q => q.points)).toEqual([0.5, 0.5, 1, 1, 1]);
    expect(qs[1].text).toBe('Chỉ ra những hình ảnh thiên nhiên trong khổ thơ.');
    expect(qs[3]).toMatchObject({ type: 'tn', text: 'Hình ảnh nào gợi tình yêu thiên nhiên?', options: ['Nắng hàng cau', 'Lá trúc', 'Vườn ai', 'Cả A, B, C'] });
    expect(qs.map(q => q.level)).toEqual(['B', 'B', 'H', 'H', 'VD']);
    expect(e.sections[1].questions.map(q => q.level)).toEqual(['VD', 'VD']);
    expect(totalScore(e)).toBe(10);
  });

  test('văn bản không có cấu trúc đề thì báo lỗi rõ ràng', () => {
    expect(() => parseExamText('xin chào')).toThrow(/không tìm thấy câu hỏi/i);
  });
});
