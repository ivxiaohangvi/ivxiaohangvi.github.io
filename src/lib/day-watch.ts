export const WATCH_PERIODS = [
  {
    id: 'dawn',
    name: '黎明',
    english: 'FIRST LIGHT',
    range: '03:00—06:00',
    caption: '天将亮未亮，梦还没有走远。',
    start: 3 * 60,
    end: 6 * 60,
  },
  {
    id: 'day',
    name: '曙暮之间',
    english: 'BETWEEN LIGHTS',
    range: '06:00—16:00',
    caption: '日光把琐碎照得清楚。',
    start: 6 * 60,
    end: 16 * 60,
  },
  {
    id: 'dusk',
    name: '向晚桑榆',
    english: 'THE SLOW FAREWELL',
    range: '16:00—19:00',
    caption: '光落得很慢，话也说得慢。',
    start: 16 * 60,
    end: 19 * 60,
  },
  {
    id: 'night',
    name: '夜航',
    english: 'NIGHT FLIGHT',
    range: '19:00—03:00',
    caption: '城市睡去以后，记忆开始航行。',
    start: 19 * 60,
    end: 3 * 60,
  },
] as const;

export type WatchPeriodId = (typeof WATCH_PERIODS)[number]['id'];
export type WatchPeriod = (typeof WATCH_PERIODS)[number];

export interface WatchEntry {
  id: string;
  minutes: number;
  href: string;
  iso: string;
  dateLabel: string;
  quote: string;
}

export interface WatchSelection {
  entry: WatchEntry;
  period: WatchPeriod;
  distance: number;
  poolSize: number;
  fallback: boolean;
}

export interface WatchFace {
  dayProgress: number;
  sunX: number;
  sunY: number;
  sunOpacity: number;
  moonX: number;
  moonY: number;
  moonOpacity: number;
}

const MINUTES_PER_DAY = 24 * 60;

export function normalizeMinutes(minutes: number): number {
  return ((Math.floor(minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

export function getWatchPeriod(minutes: number): WatchPeriod {
  const value = normalizeMinutes(minutes);
  if (value >= 3 * 60 && value < 6 * 60) return WATCH_PERIODS[0];
  if (value >= 6 * 60 && value < 16 * 60) return WATCH_PERIODS[1];
  if (value >= 16 * 60 && value < 19 * 60) return WATCH_PERIODS[2];
  return WATCH_PERIODS[3];
}

/** 夜航跨零点：把 00:00—03:00 映到 24:00—27:00，距离仍按真实先后计算。 */
function periodTimelineMinutes(minutes: number, period: WatchPeriod): number {
  const value = normalizeMinutes(minutes);
  return period.id === 'night' && value < period.end ? value + MINUTES_PER_DAY : value;
}

function circularDistance(a: number, b: number): number {
  const distance = Math.abs(normalizeMinutes(a) - normalizeMinutes(b));
  return Math.min(distance, MINUTES_PER_DAY - distance);
}

/**
 * 从当前时段里取离此刻最近的三篇，再按 6:3:1 加权随机。
 * 调用方传入按日期 / 时段 / 半小时生成的随机函数，刷新页面就不会频繁换文。
 * 若未来某时段没有可读迹忆，则退回全天最近的一组，并用 fallback 标明。
 */
export function selectWatchEntry(
  entries: readonly WatchEntry[],
  currentMinutes: number,
  random: () => number = Math.random,
): WatchSelection | undefined {
  if (entries.length === 0) return undefined;

  const period = getWatchPeriod(currentMinutes);
  const inPeriod = entries.filter((entry) => getWatchPeriod(entry.minutes).id === period.id);
  const fallback = inPeriod.length === 0;
  const pool = fallback ? [...entries] : inPeriod;
  const timelineNow = periodTimelineMinutes(currentMinutes, period);

  const nearest = pool
    .map((entry) => ({
      entry,
      distance: fallback
        ? circularDistance(entry.minutes, currentMinutes)
        : Math.abs(periodTimelineMinutes(entry.minutes, period) - timelineNow),
    }))
    .sort((a, b) => a.distance - b.distance || a.entry.id.localeCompare(b.entry.id))
    .slice(0, 3);

  // 最近的一篇始终拥有最高权重，但不会把随机性完全抹掉。
  const weights = [6, 3, 1];
  const totalWeight = nearest.reduce((sum, _, index) => sum + weights[index], 0);
  let cursor = random() * totalWeight;
  let selected = nearest[0];
  for (let index = 0; index < nearest.length; index += 1) {
    cursor -= weights[index];
    if (cursor < 0) {
      selected = nearest[index];
      break;
    }
  }

  return {
    entry: selected.entry,
    period,
    distance: selected.distance,
    poolSize: pool.length,
    fallback,
  };
}

/** 字符串种子 → [0, 1) 随机序列；同一种子在构建端与浏览器得到相同结果。 */
export function createWatchRandom(seed: string): () => number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** 日月共用同一条东升西落的弧线，只在各自可见的十二小时里发光。 */
export function getWatchFace(minutes: number): WatchFace {
  const value = normalizeMinutes(minutes);
  const sunProgress = (value - 6 * 60) / (12 * 60);
  const moonProgress = normalizeMinutes(value - 18 * 60) / (12 * 60);
  // sin(π) 的浮点残差会让地平线附近的日月留下几乎不可见的透明度。
  const altitude = (progress: number) => (progress <= 0 || progress >= 1 ? 0 : Math.sin(progress * Math.PI));
  const sunAltitude = altitude(sunProgress);
  const moonAltitude = altitude(moonProgress);
  const reveal = (altitude: number) => Math.max(0, Math.min(1, altitude * 4));

  return {
    dayProgress: (value / MINUTES_PER_DAY) * 100,
    sunX: 10 + sunProgress * 80,
    sunY: 72 - sunAltitude * 60,
    sunOpacity: reveal(sunAltitude),
    moonX: 10 + moonProgress * 80,
    moonY: 72 - moonAltitude * 60,
    moonOpacity: reveal(moonAltitude),
  };
}
