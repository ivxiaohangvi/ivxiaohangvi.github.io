import assert from 'node:assert/strict';
import test from 'node:test';
import { splitMood } from './lib/mood-line.mjs';

test('心情 emoji + 中文日期行', () => {
  const { mood, rest } = splitMood('😊 2026年10月25日星期日');
  assert.equal(mood, '😊');
  assert.equal(rest, '2026年10月25日星期日');
});

test('☺ 别名（含 VS16）', () => {
  const { mood, rest } = splitMood('☺️ 2026-10-25');
  assert.equal(mood, '☺️');
  assert.equal(rest, '2026-10-25');
});

test('独立的心情 emoji（无日期行）', () => {
  const { mood, rest } = splitMood('🙂');
  assert.equal(mood, '🙂');
  assert.equal(rest, '');
});

test('心情 emoji 带 VS16 变体', () => {
  const { mood, rest } = splitMood('😊️ 2026-10-25');
  assert.equal(mood, '😊️');
  assert.equal(rest, '2026-10-25');
});

test('非心情 emoji 不剥离', () => {
  for (const line of ['📷 今天拍了照', '🎮 玩了一晚上', '💪 健身日']) {
    const { mood, rest } = splitMood(line);
    assert.equal(mood, undefined);
    assert.equal(rest, line);
  }
});

test('普通文本行不剥离', () => {
  const { mood, rest } = splitMood('随便写的一行');
  assert.equal(mood, undefined);
  assert.equal(rest, '随便写的一行');
});

test('空行不剥离', () => {
  const { mood, rest } = splitMood('');
  assert.equal(mood, undefined);
  assert.equal(rest, '');
});
