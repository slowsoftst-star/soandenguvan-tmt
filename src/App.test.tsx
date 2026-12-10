// @vitest-environment jsdom
import { beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import App from './App';

beforeAll(() => {
  // jsdom chưa có showModal/close của <dialog>
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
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

  test('Lưu kho rồi thấy đề trong Kho đề', () => {
    openSample();
    fireEvent.click(screen.getByRole('button', { name: /lưu kho/i }));
    fireEvent.click(screen.getByRole('button', { name: /^kho đề/i }));
    const dlg = screen.getByRole('dialog', { name: /kho đề của tôi/i });
    expect(within(dlg).getByText('TN THPT – Thu điếu')).toBeTruthy();
  });

  test('chọn mẫu khác khi đang soạn: bấm Hủy thì giữ nguyên đề cũ', () => {
    openSample();
    window.confirm = () => false;
    fireEvent.click(screen.getByRole('button', { name: /mẫu đề/i }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /tuyển sinh/i }));
    expect(screen.getAllByText('THU ĐIẾU').length).toBeGreaterThan(0);
    expect(screen.queryByText('BÁNH TRÔI NƯỚC')).toBeNull();
  });

  test('không có lỗi accessibility (axe, WCAG 2 A/AA)', async () => {
    openSample();
    const res = await axe.run(document.body, { runOnly: ['wcag2a', 'wcag2aa'], rules: { 'color-contrast': { enabled: false } } });
    expect(res.violations.map(v => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  });
});
