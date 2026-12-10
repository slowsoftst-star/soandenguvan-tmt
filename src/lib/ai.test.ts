import { describe, expect, test } from 'vitest';
import { checkScanFile, extractJson, parseAiAnswers, parseAiExam, parseAiQuestions } from './ai';

describe('extractJson', () => {
  test('đọc JSON nằm trong khối ```json và có chữ thừa', () => {
    expect(extractJson('Đây là kết quả:\n```json\n[{"a":1}]\n```\nHết.')).toEqual([{ a: 1 }]);
  });
  test('báo lỗi tiếng Việt khi không có JSON', () => {
    expect(() => extractJson('xin lỗi')).toThrow(/không đọc được/i);
  });
});

describe('parseAiQuestions', () => {
  test('chuẩn hóa mức độ, điểm, dạng câu; bỏ câu rỗng', () => {
    const qs = parseAiQuestions(JSON.stringify([
      { text: 'Xác định thể thơ.', level: 'Biết', points: '0,5', answer: 'Thất ngôn bát cú', outcome: 'Nhận biết thể thơ' },
      { text: 'Chọn đáp án đúng', type: 'tn', level: 'thông hiểu', points: 0.25, options: ['A', 'B', 'C', 'D'], correct: 'C' },
      { text: 'Thông điệp?', level: 'Vận dụng', points: 1, answer: 'HS nêu…' },
      { text: '' },
    ]));
    expect(qs).toHaveLength(3);
    expect(qs[0]).toMatchObject({ type: 'tl', level: 'B', points: 0.5, answer: 'Thất ngôn bát cú', outcome: 'Nhận biết thể thơ' });
    expect(qs[1]).toMatchObject({ type: 'tn', level: 'H', correct: 2, options: ['A', 'B', 'C', 'D'] });
    expect(qs[2].level).toBe('VD');
    expect(new Set(qs.map(q => q.id)).size).toBe(3);
  });
  test('chấp nhận object có khóa questions', () => {
    expect(parseAiQuestions('{"questions":[{"text":"x"}]}')).toHaveLength(1);
  });
});

describe('parseAiExam (quét đề)', () => {
  test('dựng đề đủ trường từ JSON AI, điền mặc định chỗ thiếu', () => {
    const e = parseAiExam(JSON.stringify({
      header: { school: 'TRƯỜNG THPT A', examName: 'KIỂM TRA GIỮA KÌ', grade: 'LỚP 10' },
      passage: { title: 'THU ĐIẾU', body: 'Ao thu lạnh lẽo nước trong veo', source: 'Nguyễn Khuyến' },
      sections: [
        { title: 'I. ĐỌC HIỂU', questions: [{ text: 'Thể thơ?', points: 0.5, level: 'Biết' }, { text: 'Chọn', type: 'tn', options: ['a', 'b', 'c', 'd'], correct: 'B' }] },
        { title: 'II. VIẾT', questions: [{ text: 'Viết bài văn', points: '4' }] },
      ],
      maxScore: 10,
    }));
    expect(e.header.school).toBe('TRƯỜNG THPT A');
    expect(e.header.authority).toBe('SỞ GIÁO DỤC VÀ ĐÀO TẠO');
    expect(e.passage).toMatchObject({ title: 'THU ĐIẾU', columns: 1, numbered: false, genre: 'Thơ' });
    expect(e.sections).toHaveLength(2);
    expect(e.sections[0].questions[1]).toMatchObject({ type: 'tn', correct: 1 });
    expect(e.sections[1].questions[0].points).toBe(4);
    expect(e.name).toBe('KIỂM TRA GIỮA KÌ');
    expect(e.id).toBeTruthy();
  });
  test('báo lỗi khi AI không trả về phần nào', () => {
    expect(() => parseAiExam('{"header":{}}')).toThrow(/không tìm thấy câu hỏi/i);
  });
});

describe('fileToPart', () => {
  test('chỉ nhận ảnh và PDF, tối đa 15 MB', () => {
    expect(() => checkScanFile({ type: 'text/plain', size: 10 })).toThrow(/ảnh .* hoặc PDF/);
    expect(() => checkScanFile({ type: 'application/pdf', size: 16 * 1024 * 1024 })).toThrow(/15 MB/);
    expect(() => checkScanFile({ type: 'image/png', size: 1000 })).not.toThrow();
  });
});

describe('parseAiAnswers', () => {
  test('trả mảng chuỗi đáp án theo thứ tự', () => {
    expect(parseAiAnswers('["a", {"answer":"b"}]')).toEqual(['a', 'b']);
  });
});
