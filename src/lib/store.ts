import type { Exam } from '../types';

const KEY = 'tmtvan.bank';
// shortcut: localStorage giới hạn ~5MB (vài trăm đề chữ), chuyển sang IndexedDB nếu cần lưu ảnh trong đề

export function listExams(): Exam[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

const write = (list: Exam[]) => localStorage.setItem(KEY, JSON.stringify(list));

export function saveExam(e: Exam) {
  const saved = { ...e, updatedAt: new Date().toISOString() };
  write([saved, ...listExams().filter(x => x.id !== e.id)]);
  return saved;
}

export const deleteExam = (id: string) => write(listExams().filter(x => x.id !== id));

export const exportBank = () => JSON.stringify(listExams(), null, 2);

const isExam = (x: unknown): x is Exam => {
  const e = x as Exam;
  return !!e && typeof e.id === 'string' && !!e.header && !!e.passage && Array.isArray(e.sections);
};

export function importBank(json: string): number {
  let data: unknown;
  try { data = JSON.parse(json); } catch { data = null; }
  const list = Array.isArray(data) ? data : [data];
  if (!list.length || !list.every(isExam)) throw new Error('File không đúng định dạng kho đề TMT-VĂN.');
  const ids = new Set(list.map(e => e.id));
  write([...list, ...listExams().filter(x => !ids.has(x.id))]);
  return list.length;
}

export const getSetting = (k: string) => localStorage.getItem('tmtvan.' + k) ?? '';
export const setSetting = (k: string, v: string) => localStorage.setItem('tmtvan.' + k, v);
