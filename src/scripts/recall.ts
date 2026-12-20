import { pick } from '../lib/recall.js';

type Note = { text: string; day: number; href: string };
const dayNow = () => Math.floor((Date.now() + 8 * 3600000) / 86400000);

function initRecall() {
  const stack = document.querySelector<HTMLElement>('[data-notes]');
  if (!stack || stack.dataset.bound) return;
  const notes: Note[] = JSON.parse(stack.dataset.notes!).filter((n: Note) => n.day < dayNow());
  if (!notes.length) return;
  stack.dataset.bound = '1';
  const front = stack.querySelector<HTMLElement>('[data-latest]')!;
  const memory = stack.querySelector<HTMLElement>('.memory')!;
  const corner = front.querySelector<HTMLButtonElement>('.corner')!;
  const line = memory.querySelector<HTMLElement>('.line')!;
  const next = memory.querySelector<HTMLButtonElement>('[data-next]')!;
  const back = memory.querySelector<HTMLButtonElement>('[data-back]')!;
  const time = memory.querySelector('time')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const { signal } = controller;
  let recent: string[] = [];
  try {
    const list = JSON.parse(sessionStorage.getItem('moxo:recall') || '[]');
    if (Array.isArray(list)) recent = list.filter((h) => notes.some((n) => n.href === h));
  } catch {
    /* Private browsing may disable storage. */
  }
  let current: Note;
  function prepare(note: Note = pick(notes, recent, dayNow())) {
    current = note;
    line.textContent = current.text;
    const date = new Date(current.day * 86400000).toISOString().slice(0, 10);
    time.dateTime = date;
    time.textContent = `${dayNow() - current.day} 天前的我 · ${date.replaceAll('-', '.')}`;
    memory.querySelector('a')!.href = current.href;
  }
  prepare();
  memory.hidden = corner.hidden = false;
  next.hidden = notes.length < 2;
  // Permanent backing: inserting a second shadow or translucent tape on click causes a flash.
  const under = memory.cloneNode(true) as HTMLElement;
  under.classList.add('under');
  under.classList.remove('memory');
  under.querySelector('[data-next]')!.removeAttribute('data-next');
  under.querySelector('[data-back]')!.removeAttribute('data-back');
  under.querySelector('a')!.replaceWith(document.createTextNode('回到那一天 →'));
  memory.before(under);
  let busy = false;
  let automatic = true;
  let reveal = 0;
  // Move the actual top sheet. Never replace the visible paper on pointer-down.
  async function peel(sheet: HTMLElement, manual: boolean) {
    if (busy) return;
    busy = true;
    automatic = false;
    clearInterval(timer);
    observer.disconnect();
    const bounds = stack!.getBoundingClientRect();
    const initialTransform = getComputedStyle(sheet).transform;
    if (sheet === front) {
      sheet.style.setProperty('--peel-corner', getComputedStyle(corner, '::after').transform);
    }
    const upcoming: Note | undefined = sheet === memory ? pick(notes, recent, dayNow()) : undefined;
    if (upcoming) under.querySelector('.line')!.textContent = upcoming.text;
    front.inert = memory.inert = true;
    sheet.classList.add('falling');
    memory.classList.remove('ready');
    const drop = innerHeight - bounds.top + bounds.height;
    const frames = [
      { offset: 0, transform: initialTransform },
      {
        offset: 0.21,
        transform: 'perspective(680px) rotateY(7deg) rotate(-3deg)',
        boxShadow: '-5px 7px 14px #22190433',
      },
      {
        offset: 0.45,
        transform: 'perspective(680px) rotateY(13deg) rotate(-17deg) skewY(-2deg)',
        boxShadow: '-12px 18px 24px #22190440',
      },
      {
        offset: 0.56,
        transform: 'perspective(680px) rotateY(11deg) rotate(-15deg)',
        easing: 'cubic-bezier(.42,0,.8,.6)',
      },
      {
        offset: 0.78,
        transform: `translate(-7%,${drop * 0.29}px) perspective(680px) rotateX(24deg) rotate(-6deg)`,
      },
      {
        offset: 1,
        transform: `translate(8%,${drop}px) perspective(680px) rotateX(-26deg) rotate(19deg)`,
      },
    ];
    const animation = sheet.animate(reduced.matches ? [{ opacity: 1 }, { opacity: 0 }] : frames, {
      duration: reduced.matches ? 180 : sheet === front ? 2800 : 1450,
      fill: 'forwards',
    });
    const cancel = () => animation.cancel();
    signal.addEventListener('abort', cancel, { once: true });
    await animation.finished.catch(() => {});
    signal.removeEventListener('abort', cancel);
    if (sheet === front) stack!.classList.add('showing');
    memory.classList.remove('ready');
    if (upcoming) prepare(upcoming);
    sheet.classList.remove('falling');
    sheet.style.removeProperty('--peel-corner');
    animation.cancel();
    if (signal.aborted) return;
    recent = [current.href, ...recent.filter((h) => h !== current.href)].slice(0, 8);
    try {
      sessionStorage.setItem('moxo:recall', JSON.stringify(recent));
    } catch {
      /* Optional */
    }
    memory.inert = false;
    if (manual) line.focus({ preventScroll: true });
    reveal = window.setTimeout(
      () => {
        memory.classList.add('ready');
        busy = false;
      },
      reduced.matches ? 0 : 2600,
    );
  }
  corner.onclick = () => void peel(front, true);
  next.onclick = () => void peel(memory, true);
  back.onclick = () => {
    if (busy) return;
    stack.classList.remove('showing');
    memory.inert = true;
    memory.classList.remove('ready');
    front.inert = false;
    prepare();
    corner.focus({ preventScroll: true });
  };
  front.addEventListener(
    'click',
    () => {
      automatic = false;
      clearInterval(timer);
      observer.disconnect();
    },
    { signal },
  );
  let remaining = 60000;
  let since = performance.now();
  let visible = !document.hidden;
  let inView = false;
  let safeAfter = 0;
  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = entry.intersectionRatio >= 0.65;
      safeAfter = performance.now() + 900;
    },
    { threshold: [0.65] },
  );
  observer.observe(stack);
  function tick() {
    const now = performance.now();
    if (visible) remaining -= now - since;
    since = now;
    visible = !document.hidden;
    if (!automatic || !visible || !inView || remaining > 0 || now < safeAfter) return;
    const selection = window.getSelection();
    if (
      stack!.matches(':hover,:focus-within') ||
      (selection && !selection.isCollapsed && selection.containsNode(front, true))
    )
      return;
    void peel(front, false);
  }
  document.addEventListener('visibilitychange', tick, { signal });
  const timer = window.setInterval(tick, 250);
  document.addEventListener(
    'astro:before-swap',
    () => {
      controller.abort();
      observer.disconnect();
      clearInterval(timer);
      clearTimeout(reveal);
    },
    { once: true },
  );
}
document.addEventListener('astro:page-load', initRecall);
initRecall();
