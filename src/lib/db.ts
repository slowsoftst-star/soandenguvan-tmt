import type JSZip from 'jszip';
import type { Exam, Passage, Question } from '../types';
import type { Lesson } from './lessons';
import { normalizeExam, uid } from './exam';

// Kho cá nhân trên IndexedDB: chứa được đề có ảnh, ngữ liệu, đề viết, bài giảng.
export type ItemKind = 'exam' | 'passage' | 'writing' | 'lesson';
export interface WritingItem { question: Question; section: string }
export interface Item {
  id: string; kind: ItemKind; name: string; grade: string; genre: string; examType: string; updatedAt: string;
  data: Exam | Passage | WritingItem | Lesson;
}

export const KIND_NAME: Record<ItemKind, string> = { exam: 'Đề thi', passage: 'Ngữ liệu', writing: 'Đề viết', lesson: 'Bài giảng' };

const DB = 'tmtvan';
const STORE = 'items';
const OLD_BANK = 'tmtvan.bank';
let dbp: Promise<IDBDatabase> | null = null;
export const resetDb = () => { dbp = null; };

const req = <T>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

function db() {
  dbp ??= new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  }).then(async d => {
    // kho cũ trong localStorage (bản 1.x) chuyển sang một lần
    const old = localStorage.getItem(OLD_BANK);
    if (old) {
      try {
        const list = JSON.parse(old);
        if (Array.isArray(list)) for (const e of list) await tx(d, 'readwrite', s => s.put(itemFromExam(normalizeExam(e), e.updatedAt)));
        localStorage.removeItem(OLD_BANK);
      } catch { /* dữ liệu hỏng: giữ nguyên để không mất */ }
    }
    return d;
  });
  return dbp;
}

function tx<T>(d: IDBDatabase, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) {
  return req(fn(d.transaction(STORE, mode).objectStore(STORE)));
}

export async function listItems(): Promise<Item[]> {
  const all = await tx(await db(), 'readonly', s => s.getAll() as IDBRequest<Item[]>);
  return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
export async function putItem(it: Item) { await tx(await db(), 'readwrite', s => s.put(it)); return it; }
export async function deleteItem(id: string) { await tx(await db(), 'readwrite', s => s.delete(id)); }

export function gradeOf(text: string) {
  const m = text.match(/lớp\s*(\d+)/i);
  return m ? `Lớp ${m[1]}` : 'Chưa rõ khối';
}
export function examType(name: string) {
  const n = name.toLowerCase();
  if (/tốt nghiệp/.test(n)) return 'Thi tốt nghiệp THPT';
  if (/tuyển sinh|vào lớp 10/.test(n)) return 'Tuyển sinh 10';
  if (/học sinh giỏi|hsg/.test(n)) return 'Học sinh giỏi';
  if (/15 phút/.test(n)) return 'Kiểm tra 15 phút';
  if (/giữa/.test(n)) return 'Giữa kì';
  if (/cuối|học kì/.test(n)) return 'Cuối kì';
  return 'Khác';
}

let last = 0;
// thời điểm tăng dần, để hai lần lưu trong cùng mili giây vẫn xếp đúng thứ tự
const now = () => { last = Math.max(Date.now(), last + 1); return new Date(last).toISOString(); };
export const itemFromExam = (e: Exam, at = now()): Item => ({
  id: e.id, kind: 'exam', name: e.name, grade: gradeOf(e.header.grade), genre: e.passage.genre, examType: examType(e.header.examName), updatedAt: at, data: e,
});
export const itemFromPassage = (p: Passage, grade: string, id = uid()): Item => ({
  id, kind: 'passage', name: `${p.title || 'Ngữ liệu'}${p.source ? ` (${p.source})` : ''}`, grade: gradeOf(grade), genre: p.genre, examType: 'Ngữ liệu', updatedAt: now(), data: p,
});
export const itemFromWriting = (q: Question, section: string, grade: string): Item => ({
  id: uid(), kind: 'writing', name: q.text.slice(0, 90), grade: gradeOf(grade), genre: 'Viết', examType: 'Đề viết', updatedAt: now(), data: { question: q, section },
});
export const itemFromLesson = (l: Lesson): Item => ({
  id: l.id, kind: 'lesson', name: l.name, grade: gradeOf(l.grade), genre: 'Bài giảng', examType: 'Bài giảng', updatedAt: now(), data: l,
});

export interface TreeNode { label: string; children: { label: string; items: Item[] }[] }
const vi = (a: string, b: string) => a.localeCompare(b, 'vi', { numeric: true });

export function buildTree(items: Item[], mode: 'bai' | 'kythi'): TreeNode[] {
  const top = new Map<string, Map<string, Item[]>>();
  for (const it of items) {
    const [a, b] = mode === 'bai' ? [it.grade, it.genre] : [it.examType, it.grade];
    if (!top.has(a)) top.set(a, new Map());
    const m = top.get(a)!;
    m.set(b, [...(m.get(b) ?? []), it]);
  }
  return [...top].sort(([x], [y]) => vi(x, y)).map(([label, m]) => ({
    label, children: [...m].sort(([x], [y]) => vi(x, y)).map(([l, its]) => ({ label: l, items: its })),
  }));
}

export async function exportZip() {
  const { default: JSZip } = await import('jszip'); // chỉ tải khi xuất/nhập kho
  const zip = new JSZip();
  zip.file('tmtvan-kho.json', JSON.stringify({ app: 'TMT-VĂN', version: 2, exportedAt: now() }));
  for (const it of await listItems()) zip.file(`${it.kind}/${it.id}.json`, JSON.stringify(it));
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

export async function importZip(data: Uint8Array | ArrayBuffer | Blob) {
  const { default: Zip } = await import('jszip');
  let zip: JSZip;
  try { zip = await Zip.loadAsync(data); } catch { throw new Error('Đây không phải file kho TMT-VĂN (.zip).'); }
  if (!zip.file('tmtvan-kho.json')) throw new Error('Đây không phải file kho TMT-VĂN (.zip).');
  const files = Object.values(zip.files).filter(f => !f.dir && /^(exam|passage|writing|lesson)\/.+\.json$/.test(f.name));
  let n = 0;
  for (const f of files) {
    const it = JSON.parse(await f.async('string')) as Item;
    if (!it?.id || !it.kind || !it.data) continue;
    if (it.kind === 'exam') it.data = normalizeExam(it.data);
    await putItem(it);
    n++;
  }
  return n;
}
