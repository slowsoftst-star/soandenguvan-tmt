// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import App from './App';

beforeAll(() => {
  // jsdom chưa có showModal/close của <dialog>
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  Element.prototype.scrollIntoView = function () {};
  HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event('close')); };
});
beforeEach(() => { cleanup(); localStorage.clear(); });

const openSample = () => {
  render(<App />);
  const dlg = screen.getByRole('dialog', { name: /chọn mẫu đề/i });
  fireEvent.click(within(dlg).getByRole('button', { name: /tốt nghiệp THPT/i }));
};

describe('App', () => {
  test('lần đầu mở hiện kho mẫu; chọn mẫu thì đề hiện ở bản xem trước', () => {
    openSample();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getAllByText('THU ĐIẾU').length).toBeGreaterThan(0);
    expect(screen.getByRole('status', { name: /tổng điểm/i }).textContent).toMatch('10/10');
  });

  test('sửa điểm một câu thì tổng điểm và cảnh báo cập nhật ngay', () => {
    openSample();
    fireEvent.change(screen.getAllByLabelText('Điểm')[0], { target: { value: '1' } });
    expect(screen.getByRole('status', { name: /tổng điểm/i }).textContent).toMatch('10,5/10');
    expect(screen.getByText(/Tổng điểm 10.5 ≠ 10/)).toBeTruthy();
  });

  test('tự lưu bản nháp, mở lại không mất đề', () => {
    openSample();
    cleanup();
    render(<App />);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getAllByText('THU ĐIẾU').length).toBeGreaterThan(0);
  });

  test('Lưu kho rồi thấy đề trong Kho đề (IndexedDB, dạng cây)', async () => {
    openSample();
    fireEvent.click(screen.getByRole('button', { name: /lưu kho/i }));
    await screen.findByText(/Đã lưu “TN THPT – Thu điếu”/);
    fireEvent.click(screen.getByRole('button', { name: /kho đề/i }));
    const dlg = screen.getByRole('dialog', { name: /ngân hàng dữ liệu/i });
    expect(await within(dlg).findByText('TN THPT – Thu điếu')).toBeTruthy();
    expect(within(dlg).getByText(/📁 Lớp 12/)).toBeTruthy();
  });

  test('chọn mẫu khác khi đang soạn: bấm Hủy thì giữ nguyên đề cũ', () => {
    openSample();
    window.confirm = () => false;
    fireEvent.click(screen.getByRole('button', { name: /^📚 mẫu đề/i }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /tuyển sinh vào lớp 10/i }));
    expect(screen.getAllByText('THU ĐIẾU').length).toBeGreaterThan(0);
    expect(screen.queryByText('BÁNH TRÔI NƯỚC')).toBeNull();
  });

  test('chiếu đề: chọn màu nền rồi mở màn chiếu (iframe chứa đề)', () => {
    openSample();
    fireEvent.click(screen.getByRole('button', { name: /chiếu đề/i }));
    const setup = screen.getByRole('dialog', { name: /chiếu chữa đề/i });
    fireEvent.click(within(setup).getByRole('radio', { name: /hoa tím/i }));
    fireEvent.click(within(setup).getByRole('button', { name: /mở trình chiếu ngay/i }));
    const frame = screen.getByTitle('Trình chiếu') as HTMLIFrameElement;
    expect(frame.getAttribute('srcdoc')).toContain('Xác định thể thơ của văn bản.');
    expect(frame.getAttribute('srcdoc')).toContain('data-theme="tim"');
    fireEvent.click(screen.getByRole('button', { name: /đóng trình chiếu/i }));
    expect(screen.queryByTitle('Trình chiếu')).toBeNull();
  });

  test('dán đề Word: bóc tách và mở đề', () => {
    render(<App />);
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /đóng/i }));
    fireEvent.click(screen.getByRole('button', { name: /dán đề word/i }));
    const dlg = screen.getByRole('dialog', { name: /dán đề từ word/i });
    fireEvent.change(within(dlg).getByRole('textbox'), { target: { value: 'TRƯỜNG THPT A\nKIỂM TRA GIỮA KÌ I\nI. ĐỌC HIỂU (4,0 điểm)\nCâu 1 (4,0 điểm). Nêu chủ đề.\nII. VIẾT (6,0 điểm)\nCâu 1 (6,0 điểm). Viết bài văn.' } });
    fireEvent.click(within(dlg).getByRole('button', { name: /bóc tách/i }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getAllByText('Nêu chủ đề.').length).toBeGreaterThan(0);
  });

  test('kiểm định: cảnh báo ngữ liệu quen thuộc trong SGK', () => {
    openSample();
    fireEvent.click(screen.getByRole('button', { name: /kiểm định/i }));
    expect(screen.getByRole('dialog', { name: /kiểm định/i }).textContent).toMatch(/tác phẩm quen thuộc.*Thu điếu.*Ngữ văn 8 – Kết nối tri thức, tập 1, Bài 2/);
  });

  test('kho ngữ liệu mẫu: gắn nhãn SGK và lọc chỉ ngữ liệu ngoài SGK', () => {
    openSample();
    fireEvent.click(screen.getByRole('button', { name: /ngữ liệu mẫu/i }));
    const dlg = screen.getByRole('dialog', { name: /kho ngữ liệu mẫu/i });
    const all = within(dlg).getAllByRole('button', { name: 'Nạp vào đề' }).length;
    expect(within(dlg).getAllByText(/Có trong SGK Ngữ văn 8/).length).toBeGreaterThan(0);
    fireEvent.click(within(dlg).getByRole('checkbox', { name: /ngoài SGK/i }));
    expect(within(dlg).queryByText(/Có trong/)).toBeNull();
    expect(within(dlg).getAllByRole('button', { name: 'Nạp vào đề' }).length).toBeLessThan(all);
  });

  test('bấm vào câu hỏi trên bản in thì nhảy tới ô soạn câu đó', () => {
    openSample();
    const target = screen.getAllByText('Xác định thể thơ của văn bản.').find(el => el.closest('.paper'))!;
    fireEvent.click(target);
    expect((document.activeElement as HTMLTextAreaElement).value).toBe('Xác định thể thơ của văn bản.');
  });

  test('đổi giao diện Sáng → Giấy kem → Tối', () => {
    openSample();
    fireEvent.click(screen.getByRole('button', { name: /giao diện: ☀️ sáng/i }));
    expect(document.documentElement.dataset.theme).toBe('sepia');
    fireEvent.click(screen.getByRole('button', { name: /giao diện: 📜 giấy kem/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  test('bài giảng: chọn mẫu, có trang, quay lại soạn đề', () => {
    openSample();
    fireEvent.click(screen.getByRole('button', { name: /bài giảng/i }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /đọc hiểu bài thơ/i }));
    expect(screen.getByRole('group', { name: /trang 1/i })).toBeTruthy();
    expect(screen.getAllByText(/Phân tích khổ 1/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /về soạn đề/i }));
    expect(screen.getByRole('tab', { name: 'Đề thi' })).toBeTruthy();
  });

  test('kiểm tra lục bát cho đoạn Cảnh ngày xuân', () => {
    render(<App />);
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /cuối kì · THPT/i }));
    fireEvent.click(screen.getByRole('button', { name: /vần nhịp lục bát/i }));
    expect(screen.getByRole('region', { name: /kiểm tra lục bát/i }).textContent).toMatch('18 dòng đúng thể lục bát');
  });

  test('kho dẫn chứng: tìm không dấu', () => {
    openSample();
    fireEvent.click(screen.getByRole('button', { name: /dẫn chứng/i }));
    const dlg = screen.getByRole('dialog', { name: /kho dẫn chứng/i });
    fireEvent.change(within(dlg).getByRole('searchbox'), { target: { value: 'nam cao' } });
    expect(within(dlg).getByText(/^4 dẫn chứng/)).toBeTruthy();
  });

  test('không có lỗi accessibility (axe, WCAG 2 A/AA)', async () => {
    openSample();
    const res = await axe.run(document.body, { runOnly: ['wcag2a', 'wcag2aa'], rules: { 'color-contrast': { enabled: false } } });
    expect(res.violations.map(v => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  });
});

describe('accessibility các hộp thoại mới', () => {
  test.each([/quét ảnh/i, /dẫn chứng/i, /chiếu đề/i, /kiểm định/i, /^⬇ xuất/i, /bắt đầu/i, /^🤖 ai văn/i])('%s: axe 0 vi phạm', async name => {
    openSample();
    fireEvent.click(screen.getByRole('button', { name }));
    const res = await axe.run(document.body, { runOnly: ['wcag2a', 'wcag2aa'], rules: { 'color-contrast': { enabled: false } } });
    expect(res.violations.map(v => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  });
});
