/**
 * Daily You 心情行解析（导入器共享模块）：
 * 只有落在心情 emoji 白名单里的行首 emoji 才算「心情」，
 * 其余 emoji（📷 🎮 等）留在正文里，不再被误吞进 frontmatter mood。
 * 白名单与 src/lib/mood.ts 的心情表保持一致（含别名 ☺ 与 VS16 变体）。
 */

/** 行首 emoji 簇提取：沿用原导入器的规则，先整簇取出来再查白名单 */
export const MOOD_RE =
  /^(?<run>\u263a\ufe0f?|(?:\p{Emoji_Presentation}|\p{Emoji_Modifier_Base}|\p{Emoji_Modifier}|\u200d|\ufe0f)+)\s*/u;

const normalize = (emoji) => emoji.replace(/\uFE0F/g, '');

/** 心情 emoji 白名单：😊 开心 / 🙂 愉悦 / 😐 平静 / 😕 低落 / 😔 难过，☺ 是 😊 的别名 */
const MOOD_SET = new Set(['😊', '☺', '🙂', '😐', '😕', '😔'].map(normalize));

/**
 * 从行首剥离心情 emoji。
 * 白名单内的 emoji → { mood: <原文>, rest: 剩余行 }；
 * 白名单外的 emoji 或普通文本 → { mood: undefined, rest: 原行 }。
 */
export function splitMood(line) {
  const match = line.match(MOOD_RE);
  const run = match?.groups.run;
  if (!run || !MOOD_SET.has(normalize(run))) return { mood: undefined, rest: line };
  return { mood: run, rest: line.slice(match[0].length) };
}
