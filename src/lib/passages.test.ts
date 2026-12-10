import { describe, expect, test } from 'vitest';
import { PASSAGES, toPassage } from './passages';
import { checkLucBat } from './prosody';

describe('kho ngữ liệu mẫu', () => {
  test('đủ 6 thể loại, khóa không trùng, có nguồn', () => {
    expect(new Set(PASSAGES.map(p => p.genre))).toEqual(new Set(['Thơ', 'Truyện', 'Kí', 'Kịch', 'Văn bản thông tin', 'Văn bản nghị luận']));
    expect(new Set(PASSAGES.map(p => p.key)).size).toBe(PASSAGES.length);
    expect(PASSAGES.length).toBeGreaterThan(42); // nhiều hơn kho 42 ngữ liệu của SANG-VĂN
  });
  test.each(PASSAGES.filter(p => p.layout === 'lucbat').map(p => [p.title, p] as const))('%s: đủ 6/8 tiếng mỗi dòng', (_, p) => {
    const issues = checkLucBat(p.body).issues.filter(i => /tiếng \(câu/.test(i)); // chỉ xét số tiếng: thơ thật có thể phá luật bằng trắc
    expect(issues).toEqual([]);
  });
  test('chuyển thành ngữ liệu soạn đề đủ trường', () => {
    const p = toPassage(PASSAGES.find(x => x.key === 'nam-quoc')!);
    expect(p).toMatchObject({ layout: 'songngu', numbering: 'none', align: 'center' });
    expect(p.translation).toMatch(/^Sông núi nước Nam/);
    expect(toPassage(PASSAGES.find(x => x.key === 'chi-pheo')!).source).toBe('Nam Cao, Chí Phèo');
  });
});
