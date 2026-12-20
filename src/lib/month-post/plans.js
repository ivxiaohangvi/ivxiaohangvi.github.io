import analyze from './events.js';
import { chronological, compose, extract } from './memory.js';

function plain(text = '') {
  return text
    .replace(/<span\b[^>]*\bredact\b[^>]*>[\s\S]*?<\/span>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .trim();
}

export function makePlans(rows) {
  const months = {};
  for (const { key, day, time, data, body } of rows) {
    const entries = (months[key] ??= []);
    // Keep the month, never pass a sealed entry's metadata or text to the engine.
    if (data.locked || data.sealedId || data.private || data.draft || data.sample) continue;
    entries.push({
      day,
      time: data.timeKnown ? time : '',
      title: plain(data.title),
      text: plain(body),
      mood: data.moodKey || data.mood,
      tags: data.tags?.map(plain),
      images: data.images?.length ? [true] : [],
    });
  }
  const events = analyze(months);
  return chronological(
    Object.entries(months).map(([key, entries]) => ({ ...extract(key, entries), events: events[key] })),
  ).map((f) => compose(f));
}
