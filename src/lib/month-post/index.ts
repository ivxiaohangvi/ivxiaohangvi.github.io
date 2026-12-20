import { getCollection } from 'astro:content';
import { withBase } from '../../config';
import { beijingParts } from '../date';
import { makePlans } from './plans.js';

async function buildPlans() {
  const entries = await getCollection('diary');
  const rows = [...entries]
    .sort((a, b) => +a.data.date - +b.data.date || a.id.localeCompare(b.id))
    .map((entry) => {
      const { year, month, day, hour, minute } = beijingParts(entry.data.date);
      return {
        key: `${year}-${month}`,
        day: Number(day),
        time: `${hour}:${minute}`,
        data: entry.data,
        body: entry.body,
      };
    });
  return makePlans(rows);
}

let pending: ReturnType<typeof buildPlans> | undefined;
export function getPlans() {
  if (import.meta.env.DEV) return buildPlans();
  return (pending ??= buildPlans());
}

// Only these labels and a static image URL reach the archive markup.
export async function getPostcards() {
  const cards: Record<string, { title: string; scene: string; stamp: string; src: string }> = {};
  for (const { key, title, scene, stamp } of await getPlans()) {
    cards[key] = { title, scene, stamp, src: withBase(`/diary/archive/cards/${key}.webp`) };
  }
  return cards;
}
