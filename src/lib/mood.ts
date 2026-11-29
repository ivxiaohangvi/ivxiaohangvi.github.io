export type MoodTone = 'joy' | 'ease' | 'still' | 'low' | 'sad';

/** 稳定的心情键：App 里可以换图标，所以 key 才是权威 */
export type MoodKey = 'veryHappy' | 'happy' | 'neutral' | 'sad' | 'verySad';

export interface MoodInfo {
  emoji: string;
  label: string;
  tone: MoodTone;
  /** 效价：veryHappy=+2 … verySad=−2，光谱的 y 轴高度由它决定 */
  valence: number;
}

const MOOD_KEY_INFO: Record<MoodKey, MoodInfo> = {
  veryHappy: { emoji: '😊', label: '开心', tone: 'joy', valence: 2 },
  happy: { emoji: '🙂', label: '愉悦', tone: 'ease', valence: 1 },
  neutral: { emoji: '😐', label: '平静', tone: 'still', valence: 0 },
  sad: { emoji: '😕', label: '低落', tone: 'low', valence: -1 },
  verySad: { emoji: '😔', label: '难过', tone: 'sad', valence: -2 },
};

const MOODS: Record<string, { label: string; tone: MoodTone; valence: number }> = {
  '😊': { label: '开心', tone: 'joy', valence: 2 },
  '🙂': { label: '愉悦', tone: 'ease', valence: 1 },
  '😐': { label: '平静', tone: 'still', valence: 0 },
  '😕': { label: '低落', tone: 'low', valence: -1 },
  '😔': { label: '难过', tone: 'sad', valence: -2 },
};

const normalize = (emoji: string): string => emoji.replace(/\uFE0F/g, '');

const ALIASES: Record<string, string> = {
  '☺': '😊',
};

const NORMALIZED = new Map(
  Object.entries(MOODS).map(([emoji, info]) => [normalize(emoji), { emoji, ...info }] as const),
);

export function moodKeyInfo(moodKey?: string): MoodInfo | null {
  if (!moodKey) return null;
  return MOOD_KEY_INFO[moodKey as MoodKey] ?? null;
}

/**
 * 先认 moodKey：认识就完全忽略 emoji（用户可能已经换了图标）。
 * key 缺失或不认识时，才回落到原来的 emoji 表。
 */
export function moodInfo(mood?: string, moodKey?: string): MoodInfo | null {
  const keyed = moodKeyInfo(moodKey);
  if (keyed) return keyed;
  if (!mood) return null;
  const key = normalize(mood);
  return NORMALIZED.get(ALIASES[key] ?? key) ?? null;
}

/** 光谱 y 轴：效价 → 星点高度（百分比）。开心在高处、难过在低处。 */
export function moodValenceY(valence: number): number {
  switch (valence) {
    case 2:
      return 24;
    case 1:
      return 36;
    case 0:
      return 48;
    case -1:
      return 60;
    case -2:
      return 72;
    default:
      return 48;
  }
}
