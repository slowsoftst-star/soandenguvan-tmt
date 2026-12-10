import { describe, expect, test } from 'vitest';
import { TEMPLATES } from './templates';
import { totalScore, validateExam } from './exam';

describe('kho mẫu', () => {
  test.each(TEMPLATES.map(t => [t.name, t] as const))('%s: tổng điểm đúng thang', (_, t) => {
    const e = t.build();
    expect(totalScore(e)).toBe(e.maxScore);
  });
  test.each(TEMPLATES.filter(t => t.kind === 'mau').map(t => [t.name, t] as const))('%s: đề mẫu hoàn chỉnh, không lỗi', (_, t) => {
    expect(validateExam(t.build())).toEqual([]);
  });
  test('mỗi lần dựng ra đề có id mới', () => {
    expect(TEMPLATES[0].build().id).not.toBe(TEMPLATES[0].build().id);
  });
});
