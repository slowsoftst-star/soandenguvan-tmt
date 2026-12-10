import { describe, expect, test } from 'vitest';
import JSZip from 'jszip';
import { buildManifest, buildPlayerHtml, makeScormZip, studentData } from './scorm';
import { TEMPLATES } from './templates';

const thcs = () => TEMPLATES.find(t => t.key === 'ck-thcs')!.build();

describe('gói SCORM / bài luyện Web', () => {
  test('mặc định không lộ hướng dẫn chấm; bật "mở barem" thì có đáp án và từ khóa', () => {
    const e = thcs();
    e.sections[0].questions[8].keywords = 'phép đối, nhớ nước';
    const withBarem = studentData(e, true);
    expect(withBarem.sections[0].questions[8]).toMatchObject({ keywords: 'phép đối, nhớ nước' });
    expect(withBarem.sections[0].questions[8].answer).toMatch(/phép đối/);
    expect(withBarem.minutes).toBe(90);
    const d = studentData(thcs());
    const json = JSON.stringify(d);
    expect(json).not.toContain('0,5 điểm.\\n– Tác dụng'); // barem câu 9
    expect(json).not.toContain('"answer":"–');
    expect(d.sections[0].questions[8].answer).toBe('');
    expect(d.sections[0].questions[0]).toMatchObject({ type: 'tn', options: expect.any(Array) });
  });

  test('trang làm bài nhúng dữ liệu an toàn (không thể đóng thẻ script sớm)', () => {
    const e = thcs();
    e.passage.body = 'x</script><script>alert(1)</script>';
    const html = buildPlayerHtml(e, true);
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html).not.toContain('x</script><script>alert(1)');
    expect(html).toContain('LMSSetValue');
  });

  test('manifest SCORM 1.2 hợp lệ, tên đề được thoát kí tự XML', () => {
    const e = { ...thcs(), name: 'Đề <A> & B' };
    const xml = buildManifest(e);
    expect(xml).toContain('<schemaversion>1.2</schemaversion>');
    expect(xml).toContain('adlcp:scormtype="sco"');
    expect(xml).toContain('Đề &lt;A&gt; &amp; B');
  });

  test('file zip có imsmanifest.xml ở gốc và index.html', async () => {
    const zip = await JSZip.loadAsync(await makeScormZip(thcs()));
    expect(Object.keys(zip.files).sort()).toEqual(['imsmanifest.xml', 'index.html']);
  });

  test('bài làm Web: đồng hồ đếm ngược, đối chiếu từ khóa, mở barem sau khi nộp', async () => {
    const { JSDOM } = await import('jsdom');
    const e = thcs();
    e.sections[0].questions[8].keywords = 'phép đối, nhớ nước, thương nhà';
    const dom = new JSDOM(buildPlayerHtml(e, false, true), { runScripts: 'dangerously', pretendToBeVisual: true });
    const d = dom.window.document;
    expect(d.getElementById('clock')!.textContent).toBe('90:00');
    const ta = d.querySelectorAll('textarea')[0] as HTMLTextAreaElement;
    ta.value = 'Tác giả dùng phép đối để nói nỗi nhớ nước.';
    ta.dispatchEvent(new dom.window.Event('input'));
    (d.querySelector('button.btn') as HTMLButtonElement).click();
    const tag = d.querySelectorAll('.q')[8].querySelector('.kw')!.textContent!;
    expect(tag).toMatch(/2\/3/);
    expect(tag).toMatch(/thiếu: thương nhà/);
    expect(d.querySelectorAll('.q')[8].querySelector('.barem')!.textContent).toMatch(/Chỉ ra phép đối/);
  });
});
