import { describe, expect, test } from 'vitest';
import {
  blankExam, buildMatrix, buildSpec, countWords, newQuestion, numberLines,
  sectionScore, splitColumns, totalScore, validateExam,
} from './exam';
import type { Exam } from '../types';

const q = (p: Partial<ReturnType<typeof newQuestion>>) => ({ ...newQuestion(), text: 'Câu', answer: 'Đáp án', ...p });

function sample(): Exam {
  const e = blankExam();
  e.passage.body = 'Ao thu lạnh lẽo nước trong veo';
  e.sections = [
    { id: 's1', title: 'I. ĐỌC HIỂU', unit: 'Thơ', instruction: '', questions: [
      q({ points: 0.5, level: 'B' }),
      q({ points: 0.5, level: 'B', type: 'tn', options: ['a', 'b', 'c', 'd'], correct: 1 }),
      q({ points: 1, level: 'H' }),
      q({ points: 1, level: 'H' }),
      q({ points: 1, level: 'VD' }),
    ] },
    { id: 's2', title: 'II. VIẾT', unit: 'Nghị luận', instruction: '', questions: [
      q({ points: 2, level: 'VD' }),
      q({ points: 4, level: 'VD' }),
    ] },
  ];
  return e;
}

describe('điểm', () => {
  test('cộng điểm từng phần và toàn đề', () => {
    const e = sample();
    expect(sectionScore(e.sections[0])).toBe(4);
    expect(totalScore(e)).toBe(10);
  });
  test('không lệch số thực khi cộng 0.25', () => {
    const e = sample();
    e.sections = [{ ...e.sections[0], questions: Array.from({ length: 3 }, () => q({ points: 0.1 })) }];
    expect(totalScore(e)).toBe(0.3);
  });
});

describe('validateExam', () => {
  test('đề đủ thì không có lỗi', () => {
    expect(validateExam(sample())).toEqual([]);
  });
  test('báo tổng điểm sai, câu trống, thiếu đáp án, thiếu ngữ liệu, TN chưa chọn đáp án', () => {
    const e = sample();
    e.passage.body = '  ';
    e.sections[0].questions[0].text = '';
    e.sections[0].questions[2].answer = '';
    e.sections[0].questions[1].correct = -1;
    e.sections[1].questions[1].points = 3;
    const errs = validateExam(e).join('\n');
    expect(errs).toMatch(/Tổng điểm 9 ≠ 10/);
    expect(errs).toMatch(/I\. ĐỌC HIỂU – Câu 1: chưa có nội dung/);
    expect(errs).toMatch(/Câu 3: chưa có đáp án/);
    expect(errs).toMatch(/Câu 2: chưa chọn phương án đúng/);
    expect(errs).toMatch(/ngữ liệu/);
  });
  test('đề không có phần Đọc hiểu (VD: HSG) thì không đòi ngữ liệu', () => {
    const e = sample();
    e.passage.body = '';
    e.sections[0].title = 'Câu 1';
    expect(validateExam(e)).toEqual([]);
  });
});

describe('buildMatrix', () => {
  test('đếm số câu theo dạng × mức độ, điểm và tỉ lệ từng phần', () => {
    const m = buildMatrix(sample());
    const r1 = m.rows[0];
    expect(r1.counts.tl).toEqual({ B: 1, H: 2, VD: 1 });
    expect(r1.counts.tn).toEqual({ B: 1, H: 0, VD: 0 });
    expect(r1.questions).toBe(5);
    expect(r1.points).toBe(4);
    expect(r1.percent).toBe(40);
    expect(m.total.questions).toBe(7);
    expect(m.total.points).toBe(10);
    expect(m.levelPoints).toEqual({ B: 1, H: 2, VD: 7 });
    expect(m.levelPercent).toEqual({ B: 10, H: 20, VD: 70 });
  });
});

describe('buildSpec', () => {
  test('mỗi phần × mức độ liệt kê số câu toàn đề', () => {
    const s = buildSpec(sample());
    const doc = s.filter(x => x.sectionId === 's1');
    expect(doc.map(x => [x.level, x.numbers])).toEqual([['B', [1, 2]], ['H', [3, 4]], ['VD', [5]]]);
    expect(s.find(x => x.sectionId === 's2')!.numbers).toEqual([1, 2]);
  });
});

describe('ngữ liệu', () => {
  test('đếm chữ (tiếng) bỏ dấu câu', () => {
    expect(countWords('Ao thu lạnh lẽo, nước trong veo.\nMột chiếc  thuyền')).toBe(10);
    expect(countWords('  ')).toBe(0);
  });
  test('chia 2 cột cân đối, cột trái nhiều hơn khi lẻ', () => {
    expect(splitColumns(['1', '2', '3', '4', '5'])).toEqual([['1', '2', '3'], ['4', '5']]);
  });
  test('đánh số dòng mỗi 5 dòng, bỏ dòng trống', () => {
    const n = numberLines('a\nb\n\nc\nd\ne\nf');
    expect(n.map(x => x.no)).toEqual([null, null, null, null, null, 5, null]);
    expect(n[2].text).toBe('');
  });
});
