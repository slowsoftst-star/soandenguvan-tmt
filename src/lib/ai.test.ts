import { describe, expect, test } from 'vitest';
import { checkScanFile, extractJson, parseAiAnswers, parseAiExam, parseAiQuestions, parseGrade, promptExam, promptGrade } from './ai';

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
    expect(e.passage).toMatchObject({ title: 'THU ĐIẾU', columns: 1, numbering: 'none', genre: 'Thơ' });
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

describe('chấm bài học sinh', () => {
  test('đọc kết quả chấm: điểm từng tiêu chí, tổng (không vượt điểm tối đa), chính tả, lời phê', () => {
    const g = parseGrade(JSON.stringify({
      criteria: [{ name: 'a. Hình thức', got: '0,25', max: 0.25, comment: 'Đủ dung lượng' }, { name: 'c. Triển khai', got: 1.5, max: 1 }],
      spelling: ['"sắc xảo" → "sắc sảo"'], comment: 'Bài viết có cảm xúc.',
    }), 2);
    expect(g.criteria.map(c => c.got)).toEqual([0.25, 1]);
    expect(g.total).toBe(1.25);
    expect(g.spelling).toEqual(['"sắc xảo" → "sắc sảo"']);
    expect(g.comment).toBe('Bài viết có cảm xúc.');
  });
  test('đề bài và barem được đưa vào yêu cầu chấm', () => {
    const p = promptGrade('Viết đoạn văn 200 chữ', 'a. Hình thức: 0,25 điểm', 2, 'Bài làm của em');
    expect(p).toContain('a. Hình thức: 0,25 điểm');
    expect(p).toContain('Bài làm của em');
    expect(p).toContain('2 điểm');
  });
});

describe('tạo đề trọn bộ', () => {
  test('yêu cầu tạo đề nêu đúng khối, thời gian, thể loại, cấu trúc', () => {
    const p = promptExam({ grade: 'Lớp 10', duration: '90 phút', genre: 'Truyện', topic: 'tình bạn' });
    expect(p).toMatch(/Lớp 10/);
    expect(p).toMatch(/90 phút/);
    expect(p).toMatch(/Truyện/);
    expect(p).toMatch(/tình bạn/);
    expect(p).toMatch(/"sections"/);
  });
});

describe('parseAiAnswers', () => {
  test('trả mảng chuỗi đáp án theo thứ tự', () => {
    expect(parseAiAnswers('["a", {"answer":"b"}]')).toEqual(['a', 'b']);
  });
});
