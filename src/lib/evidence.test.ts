// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from 'vitest';
import { EVIDENCE, TOPICS, addMyEvidence, allEvidence, filterEvidence, removeMyEvidence } from './evidence';

beforeEach(() => localStorage.clear());

describe('kho dẫn chứng', () => {
  test('mỗi dẫn chứng có chủ đề hợp lệ, nội dung, nguồn; không trùng id', () => {
    expect(EVIDENCE.length).toBeGreaterThanOrEqual(20);
    for (const e of EVIDENCE) {
      expect(TOPICS).toContain(e.topic);
      expect(e.content.trim().length).toBeGreaterThan(20);
      expect(e.source.trim()).not.toBe('');
    }
    expect(new Set(EVIDENCE.map(e => e.id)).size).toBe(EVIDENCE.length);
  });
  test('lọc theo chủ đề và từ khóa không phân biệt dấu', () => {
    const r = filterEvidence(EVIDENCE, 'Nghị lực, vượt khó', 'nguyen ngoc ky');
    expect(r.map(e => e.source)).toContain('Thầy Nguyễn Ngọc Ký');
    expect(filterEvidence(EVIDENCE, 'Tất cả', '').length).toBe(EVIDENCE.length);
  });
  test('thêm, xóa dẫn chứng riêng (lưu trên máy)', () => {
    const mine = addMyEvidence({ topic: 'Học tập, tri thức', content: 'Dẫn chứng của tôi về việc tự học', source: 'Tôi' });
    expect(allEvidence()[0]).toMatchObject({ mine: true, source: 'Tôi' });
    removeMyEvidence(mine.id);
    expect(allEvidence().length).toBe(EVIDENCE.length);
  });
});
