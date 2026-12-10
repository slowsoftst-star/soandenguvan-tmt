// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { buildTree, deleteItem, examType, exportZip, gradeOf, importZip, itemFromExam, itemFromPassage, listItems, putItem, resetDb } from './db';
import { TEMPLATES } from './templates';
import { blankPassage } from './exam';

beforeEach(async () => {
  localStorage.clear();
  globalThis.indexedDB = new IDBFactory();
  resetDb();
});

const tpl = (k: string) => TEMPLATES.find(t => t.key === k)!.build();

describe('kho IndexedDB', () => {
  test('lưu, cập nhật cùng id, mới nhất lên đầu, xóa', async () => {
    const a = tpl('tn-thpt');
    await putItem(itemFromExam(a));
    await putItem(itemFromExam(tpl('ck-thcs')));
    await putItem(itemFromExam({ ...a, name: 'A2' }));
    expect((await listItems()).map(i => i.name)).toEqual(['A2', 'Cuối kì THCS – Qua Đèo Ngang']);
    await deleteItem(a.id);
    expect(await listItems()).toHaveLength(1);
  });

  test('chuyển kho cũ (localStorage) sang IndexedDB một lần', async () => {
    localStorage.setItem('tmtvan.bank', JSON.stringify([{ ...tpl('ts10'), numbered: true }]));
    const items = await listItems();
    expect(items.map(i => [i.kind, i.name])).toEqual([['exam', 'Tuyển sinh 10 – Bánh trôi nước']]);
    expect(localStorage.getItem('tmtvan.bank')).toBeNull();
  });

  test('phân loại khối lớp và loại đề', () => {
    expect(gradeOf('LỚP 10')).toBe('Lớp 10');
    expect(gradeOf('Dành cho thí sinh lớp 9')).toBe('Lớp 9');
    expect(gradeOf('')).toBe('Chưa rõ khối');
    expect(examType('KỲ THI TỐT NGHIỆP TRUNG HỌC PHỔ THÔNG')).toBe('Thi tốt nghiệp THPT');
    expect(examType('KIỂM TRA GIỮA HỌC KÌ I')).toBe('Giữa kì');
    expect(examType('KỲ THI TUYỂN SINH VÀO LỚP 10 THPT')).toBe('Tuyển sinh 10');
  });

  test('cây kho theo bài học (Khối › Thể loại) và theo kỳ thi (Loại đề › Khối)', async () => {
    await putItem(itemFromExam(tpl('tn-thpt')));
    await putItem(itemFromExam(tpl('ck-thpt')));
    await putItem(itemFromPassage({ ...blankPassage('Kí'), title: 'CHỢ NỔI', body: 'x' }, 'Lớp 10'));
    const items = await listItems();
    const byLesson = buildTree(items, 'bai');
    expect(byLesson.map(g => g.label)).toEqual(['Lớp 10', 'Lớp 12']);
    expect(byLesson[0].children.map(c => c.label)).toEqual(['Kí', 'Thơ']);
    const byExam = buildTree(items, 'kythi');
    expect(byExam.map(g => g.label)).toEqual(['Cuối kì', 'Ngữ liệu', 'Thi tốt nghiệp THPT']);
  });

  test('xuất ZIP rồi nhập lại; file ZIP sai báo lỗi', async () => {
    await putItem(itemFromExam(tpl('tn-thpt')));
    await putItem(itemFromPassage({ ...blankPassage(), title: 'NL', body: 'y' }, ''));
    const zip = await exportZip();
    globalThis.indexedDB = new IDBFactory();
    resetDb();
    expect(await importZip(zip)).toBe(2);
    expect((await listItems()).map(i => i.kind).sort()).toEqual(['exam', 'passage']);
    await expect(importZip(new Uint8Array([1, 2, 3]))).rejects.toThrow(/không phải file kho/i);
  });
});
