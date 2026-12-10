import { describe, expect, test } from 'vitest';
import { extractJson, parseAiAnswers, parseAiQuestions } from './ai';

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

describe('parseAiAnswers', () => {
  test('trả mảng chuỗi đáp án theo thứ tự', () => {
    expect(parseAiAnswers('["a", {"answer":"b"}]')).toEqual(['a', 'b']);
  });
});
