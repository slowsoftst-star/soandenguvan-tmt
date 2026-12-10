// Cài đặt nhỏ của từng máy (API key, mô hình, giao diện). Đề và tài liệu lưu trong IndexedDB (db.ts).
export const getSetting = (k: string) => { try { return localStorage.getItem('tmtvan.' + k) ?? ''; } catch { return ''; } };
export const setSetting = (k: string, v: string) => { try { localStorage.setItem('tmtvan.' + k, v); } catch { /* chế độ riêng tư */ } };
