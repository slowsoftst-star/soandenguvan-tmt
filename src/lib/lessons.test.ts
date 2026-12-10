import { describe, expect, test } from 'vitest';
import { LESSON_TEMPLATES, lessonSlides, newLesson } from './lessons';
import { rubricRows } from './rubric';

describe('bài giảng', () => {
  test('11 mẫu, mỗi mẫu có trang nội dung', () => {
    expect(LESSON_TEMPLATES).toHaveLength(11);
    for (const t of LESSON_TEMPLATES) expect(t.slides().length).toBeGreaterThanOrEqual(4);
  });
  test('trang chỉ dùng để in không xuất hiện khi trình chiếu', () => {
    const l = newLesson(LESSON_TEMPLATES.find(t => t.key === 'viet-doan'));
    const shown = lessonSlides(l);
    expect(shown[0].cover).toContain(l.name);
    expect(shown.map(s => s.title)).not.toContain('Barem chấm (2,0 điểm)');
    expect(shown).toHaveLength(1 + l.slides.filter(x => !x.printOnly).length);
  });
  test('barem trong mẫu bài giảng cộng đúng điểm', () => {
    const t = LESSON_TEMPLATES.find(x => x.key === 'viet-bai')!.slides();
    expect(rubricRows(t.find(x => x.title.startsWith('Barem'))!.body).reduce((a, r) => a + r.points, 0)).toBe(4);
  });
});
