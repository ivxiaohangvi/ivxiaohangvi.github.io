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
  function prepare() {
    current = pick(notes, recent, dayNow());
    line.textContent = current.text;
    const date = new Date(current.day * 86400000).toISOString().slice(0, 10);
    time.dateTime = date;
    time.textContent = `${dayNow() - current.day} 天前的我 · ${date.replaceAll('-', '.')}`;
    memory.querySelector('a')!.href = current.href;
  }
  prepare();
  memory.hidden = corner.hidden = false;
  next.hidden = notes.length < 2;
  let busy = false;
  let automatic = true;
  let reveal = 0;
  let layer: HTMLElement | undefined;

  // Animate a temporary copy in a clipped viewport so the falling paper never adds scrollbars.
  async function peel(sheet: HTMLElement, manual: boolean) {
    if (busy) return;
    busy = true;
    automatic = false;
    clearInterval(timer);
    observer.disconnect();
    const copy = sheet.cloneNode(true) as HTMLElement;
    copy.classList.add('falling');
    copy.inert = true;
    const bounds = stack!.getBoundingClientRect();
    layer = document.createElement('div');
    layer.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:30';
    Object.assign(copy.style, {
      top: `${bounds.top}px`,
      left: `${bounds.left}px`,
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
      bottom: 'auto',
      right: 'auto',
    });
    layer.append(copy);
    document.body.append(layer);
    front.inert = memory.inert = true;
    if (sheet === memory) prepare();
    memory.classList.remove('ready');
    stack!.classList.add('showing');
    const drop = innerHeight - bounds.top + bounds.height;
    const frames = [
      { offset: 0, transform: getComputedStyle(copy).transform },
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
    const animation = copy.animate(reduced.matches ? [{ opacity: 1 }, { opacity: 0 }] : frames, {
      duration: reduced.matches ? 180 : sheet === front ? 2800 : 1450,
      fill: 'forwards',
    });
    const cancel = () => animation.cancel();
    signal.addEventListener('abort', cancel, { once: true });
    await animation.finished.catch(() => {});
    signal.removeEventListener('abort', cancel);
    layer.remove();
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
      layer?.remove();
    },
    { once: true },
  );
}
document.addEventListener('astro:page-load', initRecall);
initRecall();
