import { beijingParts } from '../lib/date';
import { createWatchRandom, getWatchPeriod, selectWatchEntry, type WatchEntry } from '../lib/day-watch';

import { paintOcean } from './voyage-ocean';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let teardown: (() => void) | undefined;

function parseEntries(value: string | undefined): WatchEntry[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is WatchEntry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof entry.id === 'string' &&
        typeof entry.minutes === 'number' &&
        typeof entry.href === 'string' &&
        typeof entry.quote === 'string',
    );
  } catch {
    return [];
  }
}

function initDayWatch(): void {
  teardown?.();
  teardown = undefined;

  const root = document.querySelector<HTMLElement>('[data-day-watch]');
  if (!root) return;
  const entries = parseEntries(
    root.querySelector<HTMLScriptElement>('[data-watch-entries]')?.textContent ?? undefined,
  );
  if (entries.length === 0) return;

  const find = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const quote = find('[data-watch-quote]');
  const stamp = find<HTMLTimeElement>('[data-watch-time]');
  const link = find<HTMLAnchorElement>('[data-watch-link]');
  const clock = find<HTMLTimeElement>('[data-watch-clock]');
  const next = find<HTMLButtonElement>('[data-watch-next]');
  const canvas = find<HTMLCanvasElement>('canvas');
  if (!quote || !stamp || !link || !clock || !next || !canvas) return;

  let minutes = -1;
  let slot = '';
  let queue: WatchEntry[] = [];
  let frame = 0;
  function redraw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => paintOcean(canvas!, minutes));
  }
  const display = (entry: WatchEntry, animate = false) => {
    quote.textContent = entry.quote;
    stamp.textContent = entry.dateLabel;
    stamp.dateTime = entry.iso;
    link.href = entry.href;
    if (animate && !reduceMotion.matches) {
      quote.animate(
        [
          { opacity: 0.2, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420 },
      );
    }
  };
  const advance = () => {
    if (queue.length < 2) return;
    queue.push(queue.shift()!);
    display(queue[0], true);
  };
  const refresh = () => {
    const now = new Date();
    const parts = beijingParts(now);
    const value = Number(parts.hour) * 60 + Number(parts.minute);
    if (value !== minutes) {
      minutes = value;
      clock.textContent = `${parts.hour}:${parts.minute}`;
      clock.dateTime = now.toISOString();
      redraw();
    }
    // 更新天色时不打断阅读；下一个半小时再重新选文。
    const period = getWatchPeriod(minutes);
    const key = `${parts.year}-${parts.month}-${parts.day}:${period.id}:${Math.floor(minutes / 30)}`;
    if (key === slot) return;
    slot = key;
    const first = selectWatchEntry(entries, minutes, createWatchRandom(key));
    if (!first) return;
    queue = [first.entry];
    const remaining = entries.filter((e) => e.id !== first.entry.id);
    while (queue.length < 8 && remaining.length) {
      const choice = selectWatchEntry(remaining, minutes, () => 0);
      if (!choice) break;
      queue.push(choice.entry);
      remaining.splice(remaining.indexOf(choice.entry), 1);
    }
    next.hidden = queue.length < 2;
    display(first.entry);
  };
  refresh();
  const observer = new ResizeObserver(redraw);
  observer.observe(canvas);
  const visible = () => {
    if (!document.hidden) refresh();
  };
  const interval = window.setInterval(visible, 10000);
  next.addEventListener('click', advance);
  document.addEventListener('visibilitychange', visible);
  window.addEventListener('pageshow', refresh);
  teardown = () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.clearInterval(interval);
    next.removeEventListener('click', advance);
    document.removeEventListener('visibilitychange', visible);
    window.removeEventListener('pageshow', refresh);
  };
}
document.addEventListener('astro:page-load', initDayWatch);
document.addEventListener('astro:before-swap', () => {
  teardown?.();
  teardown = undefined;
});
