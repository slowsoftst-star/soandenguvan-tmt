export type Level = 'B' | 'H' | 'VD'; // Biết, Hiểu, Vận dụng
export type QType = 'tn' | 'tl'; // trắc nghiệm nhiều lựa chọn, tự luận

export interface Question {
  id: string;
  type: QType;
  text: string;
  options: string[]; // chỉ dùng khi type = 'tn' (A–D)
  correct: number; // chỉ số phương án đúng, -1 nếu chưa chọn
  points: number;
  level: Level;
  outcome: string; // yêu cầu cần đạt (bản đặc tả)
  answer: string; // đáp án / hướng dẫn chấm, barem
}

export interface Section {
  id: string;
  title: string; // "I. ĐỌC HIỂU"
  unit: string; // nội dung / đơn vị kiến thức trong ma trận
  instruction: string;
  questions: Question[];
}

export interface Passage {
  genre: string;
  title: string;
  body: string;
  source: string;
  note: string;
  columns: 1 | 2;
  numbered: boolean;
}

export interface ExamHeader {
  authority: string;
  school: string;
  examName: string;
  schoolYear: string;
  grade: string;
  duration: string;
}

export interface Exam {
  id: string;
  name: string;
  header: ExamHeader;
  passage: Passage;
  sections: Section[];
  maxScore: number;
  updatedAt?: string;
}

export const LEVELS: Level[] = ['B', 'H', 'VD'];
export const LEVEL_NAME: Record<Level, string> = { B: 'Biết', H: 'Hiểu', VD: 'Vận dụng' };
export const QTYPE_NAME: Record<QType, string> = { tn: 'TNKQ nhiều lựa chọn', tl: 'Tự luận' };
