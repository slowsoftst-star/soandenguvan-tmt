// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import JSZip from 'jszip';
import { Packer } from 'docx';
import { AnswerPaper, AnswerSheetPaper, ExamPaper, MatrixPaper, RubricPaper, SpecPaper } from '../components/Papers';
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

  test('định dạng chữ, lục bát thụt dòng, văn xuôi căn đều, hình ảnh', async () => {
    const e = TEMPLATES.find(t => t.key === 'ck-thpt')!.build();
    e.passage.layout = 'lucbat';
    e.passage.columns = 1;
    e.sections[0].questions[0].text = 'Câu có **đậm** và __gạch chân__';
    e.passage2 = { ...e.passage, genre: 'Truyện', title: 'VB2', body: 'Một đoạn văn xuôi dài.', layout: 'thuong' };
    // ảnh PNG 1×1
    e.images = [{ id: 'i1', src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', caption: 'Hình 1', width: 50, ratio: 1 }];
    const xml = await xmlOf([el(<ExamPaper e={e} />)]);
    expect(xml).toMatch(/<w:u w:val="single"\/>[\s\S]*gạch chân/);
    expect(xml).toContain('<w:drawing>');
    expect(xml).toContain('w:val="both"');
    const lucIndent = xml.match(/<w:ind w:left="(\d+)"\/>(?:(?!<\/w:p>)[\s\S])*Ngày xuân con én/)?.[1];
    const batIndent = xml.match(/<w:ind w:left="(\d+)"\/>(?:(?!<\/w:p>)[\s\S])*Thiều quang/)?.[1];
    expect(Number(lucIndent)).toBeGreaterThan(Number(batIndent));
  });

  test('phiếu rubric và giấy làm bài (kẻ dòng chấm) xuất được sang Word, đúng phông chọn', async () => {
    const e = TEMPLATES.find(t => t.key === 'tn-thpt')!.build();
    const buf = await Packer.toBuffer(papersToDocx([el(<RubricPaper e={e} />), el(<AnswerSheetPaper e={e} />)], { font: 'Arial', size: 12 }));
    const zip = await JSZip.loadAsync(buf);
    const xml = await zip.file('word/document.xml')!.async('string');
    const styles = await zip.file('word/styles.xml')!.async('string');
    expect(xml).toContain('Mức 4 – Tốt');
    expect(xml).toContain('Triển khai vấn đề');
    expect(xml).toContain('w:val="dotted"');
    expect(styles).toContain('Arial');
    expect(styles).toContain('w:val="24"');
  });
});
