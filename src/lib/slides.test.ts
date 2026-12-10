// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
import { JSDOM } from 'jsdom';
import { THEMES, buildPresentHtml, examSlides } from './slides';
import { TEMPLATES } from './templates';

const exam = () => TEMPLATES.find(t => t.key === 'ck-thcs')!.build();

function open(html: string) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true });
  const w = dom.window;
  const key = (k: string) => w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true }));
  const text = () => w.document.getElementById('slide')!.textContent ?? '';
  return { w, key, text };
}

describe('slide từ đề', () => {
  test('bìa, ngữ liệu, mỗi câu một slide, kết thúc', () => {
    const s = examSlides(exam());
    expect(s[0].cover?.[1]).toBe('KIỂM TRA CUỐI HỌC KÌ I');
    expect(s[1]).toMatchObject({ kicker: 'I. ĐỌC HIỂU – Ngữ liệu', title: 'QUA ĐÈO NGANG', verse: true });
    expect(s[2]).toMatchObject({ title: 'Câu 1 (0,5 điểm)', correct: 1 });
    expect(s).toHaveLength(1 + 1 + 11 + 1);
  });
});

describe('trình chiếu (file HTML chạy độc lập)', () => {
  test('chuyển trang bằng phím, A hiện đáp án, có nút giọng đọc, đồng hồ, bút, tô sáng', () => {
    const { w, key, text } = open(buildPresentHtml('Đề thử', examSlides(exam()), 'bien', 90));
    expect(text()).toContain('KIỂM TRA CUỐI HỌC KÌ I');
    key('ArrowRight');
    expect(text()).toContain('Bước tới Đèo Ngang');
    key('ArrowRight');
    expect(text()).toContain('Bài thơ được viết theo thể thơ nào?');
    expect(w.document.querySelector('.right')).toBeNull();
    key('a');
    expect(w.document.querySelector('.right')!.textContent).toContain('Thất ngôn bát cú Đường luật');
    key('ArrowLeft');
    expect(text()).toContain('Bước tới Đèo Ngang');
    for (const label of ['Giọng đọc', 'Đồng hồ', 'Bút', 'Tô sáng']) expect(w.document.querySelector(`[aria-label^="${label}"]`)).not.toBeNull();
    expect(w.document.getElementById('clock')!.textContent).toBe('90:00');
  });
  test('đổi màu nền máy chiếu', () => {
    const { w } = open(buildPresentHtml('Đề thử', examSlides(exam()), 'giay', 45));
    expect(w.document.body.dataset.theme).toBe('giay');
    expect(Object.keys(THEMES)).toHaveLength(6);
  });
  test('nội dung đề không chèn được mã HTML', () => {
    const e = exam();
    e.sections[0].questions[0].text = '<img src=x onerror=alert(1)> **đậm**';
    const { w, key } = open(buildPresentHtml('x', examSlides(e), 'bien', 0));
    key('ArrowRight'); key('ArrowRight');
    expect(w.document.querySelector('#slide img')).toBeNull();
    expect(w.document.querySelector('#slide b')!.textContent).toBe('đậm');
  });
});
