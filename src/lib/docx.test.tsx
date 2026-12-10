// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import JSZip from 'jszip';
import { Packer } from 'docx';
import { AnswerPaper, ExamPaper, MatrixPaper, SpecPaper } from '../components/Papers';
import { TEMPLATES } from './templates';
import { papersToDocx } from './docx';

const el = (jsx: React.ReactElement) => {
  const d = document.createElement('div');
  d.innerHTML = renderToStaticMarkup(jsx);
  return d.firstElementChild as HTMLElement;
};

async function xmlOf(papers: HTMLElement[]) {
  const buf = await Packer.toBuffer(papersToDocx(papers));
  const zip = await JSZip.loadAsync(buf);
  return (await zip.file('word/document.xml')!.async('string')) + (await zip.file('word/styles.xml')!.async('string'));
}

describe('xuất .docx', () => {
  const thcs = TEMPLATES.find(t => t.key === 'ck-thcs')!.build();

  test('đề thi: có chữ, in đậm/nghiêng, căn giữa, phương án trắc nghiệm', async () => {
    const xml = await xmlOf([el(<ExamPaper e={thcs} />)]);
    expect(xml).toContain('QUA ĐÈO NGANG');
    expect(xml).toContain('Bước tới Đèo Ngang bóng xế tà,');
    expect(xml).toMatch(/<w:b\/>[\s\S]*Câu 1 \(0,5 điểm\)/);
    expect(xml).toContain('<w:i/>');
    expect(xml).toContain('w:val="center"');
    expect(xml).toContain('Thất ngôn bát cú Đường luật');
    expect(xml).toContain('Times New Roman');
  });

  test('ma trận: gộp ô ngang (gridSpan) và dọc (vMerge), có kẻ khung', async () => {
    const xml = await xmlOf([el(<MatrixPaper e={thcs} />)]);
    expect(xml).toContain('<w:gridSpan w:val="6"/>');
    expect(xml).toContain('<w:vMerge');
    expect(xml).toMatch(/w:top w:val="single"/);
  });

  test('hướng dẫn chấm: xuống dòng trong barem giữ nguyên; nhiều trang thành nhiều section', async () => {
    const xml = await xmlOf([el(<ExamPaper e={thcs} />), el(<AnswerPaper e={thcs} />), el(<SpecPaper e={thcs} />)]);
    expect(xml).toContain('<w:br/>');
    expect((xml.match(/<w:sectPr/g) ?? []).length).toBe(3);
    expect(xml).not.toMatch(/<\/w:tbl><w:tbl>/); // hai bảng liền nhau sẽ bị Word gộp
  });
});
