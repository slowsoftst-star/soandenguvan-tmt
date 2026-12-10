// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from 'vitest';
import { deleteExam, exportBank, importBank, listExams, saveExam } from './store';
import { blankExam } from './exam';

beforeEach(() => localStorage.clear());

describe('kho đề', () => {
  test('lưu, cập nhật cùng id, liệt kê mới nhất trước, xóa', () => {
    const a = { ...blankExam(), name: 'A' };
    const b = { ...blankExam(), name: 'B' };
    saveExam(a);
    saveExam(b);
    saveExam({ ...a, name: 'A2' });
    const list = listExams();
    expect(list.map(e => e.name)).toEqual(['A2', 'B']);
    expect(list[0].updatedAt).toBeTruthy();
    deleteExam(a.id);
    expect(listExams().map(e => e.name)).toEqual(['B']);
  });
  test('dữ liệu hỏng trong localStorage không làm sập app', () => {
    localStorage.setItem('tmtvan.bank', '{hỏng');
    expect(listExams()).toEqual([]);
  });
  test('xuất rồi nhập lại; nhập file sai thì báo lỗi và không ghi đè', () => {
    saveExam({ ...blankExam(), name: 'X' });
    const json = exportBank();
    localStorage.clear();
    expect(importBank(json)).toBe(1);
    expect(listExams()[0].name).toBe('X');
    expect(() => importBank('[{"name":"thiếu sections"}]')).toThrow(/không đúng định dạng/);
    expect(listExams()).toHaveLength(1);
  });
});
