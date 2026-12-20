import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createWatchRandom,
  getWatchFace,
  getWatchPeriod,
  normalizeMinutes,
  selectWatchEntry,
} from '../src/lib/day-watch.ts';

const entry = (id, time) => {
  const [hour, minute] = time.split(':').map(Number);
  return {
    id,
    minutes: hour * 60 + minute,
    href: `/diary/${id}/`,
    iso: '',
    dateLabel: time,
    quote: id,
  };
};

test('四个时段严格按左闭右开边界划分', () => {
  const cases = [
    [0, 'night'],
    [179, 'night'],
    [180, 'dawn'],
    [359, 'dawn'],
    [360, 'day'],
    [959, 'day'],
    [960, 'dusk'],
    [1139, 'dusk'],
    [1140, 'night'],
    [1439, 'night'],
  ];
  for (const [minutes, expected] of cases) {
    assert.equal(getWatchPeriod(minutes).id, expected);
  }
  assert.equal(normalizeMinutes(-1), 1439);
  assert.equal(normalizeMinutes(1440), 0);
});

test('随机始终限定在当前时段，random=0 时取最近一篇', () => {
  const entries = [
    entry('dawn-near', '04:10'),
    entry('dawn-middle', '04:20'),
    entry('dawn-far', '04:40'),
    entry('day', '12:00'),
    entry('dusk', '18:00'),
    entry('night', '23:00'),
  ];
  const nearest = selectWatchEntry(entries, 4 * 60 + 11, () => 0);
  assert.equal(nearest.entry.id, 'dawn-near');
  assert.equal(nearest.distance, 1);
  assert.equal(nearest.poolSize, 3);
  assert.equal(nearest.fallback, false);

  const third = selectWatchEntry(entries, 4 * 60 + 11, () => 0.999);
  assert.equal(third.entry.id, 'dawn-far');
  assert.equal(getWatchPeriod(third.entry.minutes).id, 'dawn');
});

test('夜航跨零点的距离不会绕回当天中午', () => {
  const entries = [entry('before-midnight', '23:50'), entry('after-midnight', '00:10')];
  const selection = selectWatchEntry(entries, 5, () => 0);
  assert.equal(selection.entry.id, 'after-midnight');
  assert.equal(selection.distance, 5);
  assert.equal(selection.period.id, 'night');
});

test('时段为空时回退全天，完全为空时不渲染', () => {
  const selection = selectWatchEntry([entry('day', '12:00'), entry('night', '23:00')], 4 * 60, () => 0);
  assert.equal(selection.fallback, true);
  assert.equal(selection.period.id, 'dawn');
  assert.equal(selectWatchEntry([], 240), undefined);
});

test('相同种子得到相同随机序列', () => {
  const a = createWatchRandom('2026-12-01:night:0');
  const b = createWatchRandom('2026-12-01:night:0');
  const c = createWatchRandom('2026-12-01:night:1');
  const sequenceA = [a(), a(), a()];
  const sequenceB = [b(), b(), b()];
  assert.deepEqual(sequenceA, sequenceB);
  assert.notDeepEqual(sequenceA, [c(), c(), c()]);
  assert.ok(sequenceA.every((value) => value >= 0 && value < 1));
});

test('日月位置连续，并在地平线下隐去', () => {
  const dawn = getWatchFace(6 * 60);
  const noon = getWatchFace(12 * 60);
  const dusk = getWatchFace(18 * 60);
  const midnight = getWatchFace(0);
  assert.equal(dawn.sunOpacity, 0);
  assert.equal(noon.sunOpacity, 1);
  assert.equal(dusk.sunOpacity, 0);
  assert.equal(midnight.moonOpacity, 1);
  assert.ok(noon.sunY < dawn.sunY);
  assert.ok(midnight.moonY < dusk.moonY);
  assert.equal(getWatchFace(11 * 60).dayProgress, (660 / 1440) * 100);
});
