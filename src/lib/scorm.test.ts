import { describe, expect, test } from 'vitest';
import JSZip from 'jszip';
import { buildManifest, buildPlayerHtml, makeScormZip, studentData } from './scorm';
import { TEMPLATES } from './templates';

const thcs = () => TEMPLATES.find(t => t.key === 'ck-thcs')!.build();

describe('gói SCORM / bài luyện Web', () => {
  test('dữ liệu gửi cho học sinh không lộ hướng dẫn chấm tự luận', () => {
    const d = studentData(thcs());
    const json = JSON.stringify(d);
    expect(json).not.toContain('0,5 điểm.\\n– Tác dụng'); // barem câu 9
    expect(json).not.toContain('"answer"');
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
});
