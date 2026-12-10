// @vitest-environment jsdom
import { expect, test } from 'vitest';
import { getSetting, setSetting } from './store';

test('lưu và đọc cài đặt theo máy', () => {
  expect(getSetting('x')).toBe('');
  setSetting('x', 'y');
  expect(getSetting('x')).toBe('y');
});
