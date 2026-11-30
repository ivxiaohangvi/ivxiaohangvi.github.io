/**
 * 心情光谱（Canvas 2D 版）
 *
 * 曲线和星点由**同一个相位函数**驱动：算出来的纵向偏移既写给 DOM 的星点，
 * 也画进画布的曲线里，所以两者永远同步浮动，不存在"谁追谁"。
 *
 * 坐标全部来自构建期写进 data-stops 的百分比，运行期不做任何 DOM 测量
 * （没有 getBoundingClientRect / getPointAtLength / getTotalLength）。
 *
 * 一个光点从左走到右，碰到哪一站点亮哪一站：骤亮，然后按 GLOW_MS 缓缓变暗。
 * 遵循 animations.ts 的范式：astro:page-load 初始化、astro:before-swap 清理。
 */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** 走完全幅的时长 */
const TRAVEL_MS = 24000;
/** 走到右端后歇一会儿再从头开始 */
const PAUSE_MS = 900;
/** 一朵烟花从点亮到熄灭的时长 */
const GLOW_MS = 2400; // 节点本身：长平台 + 快灭
const BLOOM_MS = 1200; // 节点外那层辉光晕：只跟着光点路过，短促
const RAY_MS = 1700;
/** 光点经过每一站时的「停顿」：减速 → 静止 GLOW_MS*0.03 → 加速 */
const BEAT_MS = 240;
/** 节点 0→1 的上升占 GLOW_MS 的比例（3% ≈ 72ms） */
const PEAK_OFFSET = 0.03;
/** 光尾长度（占全宽百分比） */
const TAIL = 6;
/** 光尾折线点数 */
const TAIL_POINTS = 14;
/** 两端淡入淡出宽度 */
const EDGE = 3.2;
/** 星点上下浮动幅度（px），曲线的起伏用同一个值 */
const FLOAT_AMP = 8;
const MAX_DPR = 2;

type NodePoint = {
  x: number;
  y: number;
  color: string;
  dur: number;
  delay: number;
};

type Segment = { x0: number; y0: number; x1: number; y1: number; mx: number };

interface SpectrumSetup {
  root: HTMLElement;
  field: HTMLElement;
  curve: HTMLCanvasElement;
  trail: HTMLCanvasElement;
  curveCtx: CanvasRenderingContext2D;
  trailCtx: CanvasRenderingContext2D;
  now: HTMLElement;
  stops: HTMLElement[];
  stars: HTMLElement[];
  labels: string[];
  points: NodePoint[];
  gaps: boolean[];
  leftY: number;
  rightY: number;
  w: number;
  h: number;
  dpr: number;
  dark: boolean;
  segments: Segment[];
  /** 每个节点当前的浮动偏移（px） */
  floats: number[];
  /** 已经写到 DOM 的偏移，取整用于抑制重复写入 */
  written: number[];
  travel: number;
  /** 上一次停顿的起点（ms），0 表示没有在停顿 */
  beatStart: number;
  next: number;
  lastTime: number;
  curveDirty: boolean;
  lastCurveDraw: number;
  trailBox: [number, number, number, number] | null;
  raf: number;
  observer: IntersectionObserver | null;
}

const setups = new Set<SpectrumSetup>();
const cleanups: (() => void)[] = [];
let rafId = 0;
let resizeTimer = 0;
let fontsHooked = false;

/* ------------------------------------------------------------------ 数学 */

const smooth = (u: number): number => u * u * (3 - 2 * u);

/** CSS 动画相位：delay 为负表示提前起步 */
function lightRgb(light: string): [number, number, number] {
  const match = /^#?([0-9a-f]{6})$/i.exec(light.trim());
  if (!match) return [98, 214, 200];
  const value = match[1];
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

let inkCache: [number, number, number] | null = null;

/** 画布外的「墨色」，日间靠它把心情色压暗成可读的浓度 */
function inkRgb(): [number, number, number] {
  if (!inkCache) {
    const value = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    const rgb = lightRgb(value);
    inkCache = rgb[0] === 98 && rgb[1] === 214 && rgb[2] === 200 ? [28, 36, 34] : rgb;
  }
  return inkCache;
}

function floatOffset(ms: number, node: NodePoint): number {
  let phase = ((ms / 1000 - node.delay) / node.dur) % 1;
  if (phase < 0) phase += 1;
  const u = phase < 0.5 ? phase * 2 : (1 - phase) * 2;
  return -FLOAT_AMP * smooth(u);
}

/** 三次贝塞尔中点曲线：由 y 反解 t，再回代求 y —— x(t) 单调，牛顿三次足够 */
function solveT(seg: Segment, x: number): number {
  const d = seg.x1 - seg.x0;
  if (d === 0) return 0;
  const target = x - seg.x0;
  let t = Math.min(1, Math.max(0, target / d));
  for (let i = 0; i < 3; i += 1) {
    const f = 1.5 * d * t * (1 - t) + d * t * t * t - target;
    const slope = 1.5 * d * (1 - 2 * t) + 3 * d * t * t;
    if (Math.abs(slope) < 1e-9) break;
    t = Math.min(1, Math.max(0, t - f / slope));
  }
  return t;
}

function buildSegments(setup: SpectrumSetup): Segment[] {
  const { points, floats, h } = setup;
  const ys = points.map((point, i) => point.y + (floats[i] ?? 0) / h * 100);
  const segments: Segment[] = [];
  const first = points[0];
  if (!first) return segments;

  segments.push({ x0: 0, y0: setup.leftY, x1: first.x, y1: ys[0], mx: first.x / 2 });
  for (let i = 1; i < points.length; i += 1) {
    const x0 = points[i - 1].x;
    const x1 = points[i].x;
    segments.push({ x0, y0: ys[i - 1], x1, y1: ys[i], mx: (x0 + x1) / 2 });
  }
  const lastPoint = points[points.length - 1];
  const lastY = ys[ys.length - 1];
  segments.push({
    x0: lastPoint.x,
    y0: lastY,
    x1: 100,
    y1: setup.rightY,
    mx: (lastPoint.x + 100) / 2,
  });
  return segments;
}

function segmentAt(setup: SpectrumSetup, x: number): Segment {
  const list = setup.segments;
  let lo = 0;
  let hi = list.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].x1 < x) lo = mid + 1;
    else hi = mid;
  }
  return list[lo] ?? list[list.length - 1];
}

/** 曲线上任意 x 处的 y（百分比） */
function yAt(setup: SpectrumSetup, x: number): number {
  const seg = segmentAt(setup, x);
  const t = solveT(seg, Math.min(seg.x1, Math.max(seg.x0, x)));
  return seg.y0 + (seg.y1 - seg.y0) * (3 * t * t - 2 * t * t * t);
}

/* ------------------------------------------------------------------ 绘制 */

function paintCurve(setup: SpectrumSetup): void {
  const { curveCtx: ctx, w, h } = setup;
  const nodes = setup.points;

  ctx.clearRect(0, 0, w, h);

  const gradient = ctx.createLinearGradient(0, 0, w, 0);
  if (nodes.length === 1) {
    gradient.addColorStop(0.5, nodes[0].color);
  } else {
    gradient.addColorStop(0, nodes[0].color);
    for (const node of nodes) gradient.addColorStop(node.x / 100, node.color);
    gradient.addColorStop(1, nodes[nodes.length - 1].color);
  }

  const start = setup.segments[0];
  const stroke = new Path2D();
  stroke.moveTo(0, (start ? start.y0 : 48) / 100 * h);
  for (const seg of setup.segments) {
    stroke.bezierCurveTo(
      seg.mx / 100 * w, seg.y0 / 100 * h,
      seg.mx / 100 * w, seg.y1 / 100 * h,
      seg.x1 / 100 * w, seg.y1 / 100 * h,
    );
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = gradient;

  // 两遍近似辉光（避免整画布 blur 滤镜）
  ctx.globalAlpha = setup.dark ? 0.045 : 0.04;
  ctx.lineWidth = 7;
  ctx.stroke(stroke);
  ctx.globalAlpha = setup.dark ? 0.1 : 0.09;
  ctx.lineWidth = 2.6;
  ctx.stroke(stroke);

  // 主曲线
  ctx.globalAlpha = setup.dark ? 0.55 : 0.6;
  ctx.lineWidth = setup.dark ? 1.1 : 1.4;
  ctx.stroke(stroke);

  // 大空档：叠一层稀疏虚线，线本身不断
  if (setup.gaps.some(Boolean)) {
    ctx.globalAlpha = setup.dark ? 0.4 : 0.32;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([2, 6]);
    for (let i = 0; i < setup.gaps.length; i += 1) {
      if (!setup.gaps[i]) continue;
      const seg = setup.segments[i + 1];
      if (!seg) continue;
      const dash = new Path2D();
      dash.moveTo(seg.x0 / 100 * w, seg.y0 / 100 * h);
      dash.bezierCurveTo(
        seg.mx / 100 * w, seg.y0 / 100 * h,
        seg.mx / 100 * w, seg.y1 / 100 * h,
        seg.x1 / 100 * w, seg.y1 / 100 * h,
      );
      ctx.stroke(dash);
    }
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
}

function paintTrail(setup: SpectrumSetup, progress: number, alpha: number): void {
  const { trailCtx: ctx, w, h } = setup;
  const from = Math.max(0, progress - TAIL);
  const points: [number, number][] = [];
  for (let i = 0; i < TAIL_POINTS; i += 1) {
    const x = from + (progress - from) * (i / (TAIL_POINTS - 1));
    points.push([x / 100 * w, yAt(setup, x) / 100 * h]);
  }

  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const pad = 34;
  const box: [number, number, number, number] = [
    Math.min(...xs) - pad,
    Math.min(...ys) - pad,
    Math.max(...xs) + pad,
    Math.max(...ys) + pad,
  ];

  // 只清掉上一帧和这一帧经过的矩形，避免整画布 clear
  if (setup.trailBox) {
    const [x0, y0, x1, y1] = setup.trailBox;
    ctx.clearRect(
      Math.min(x0, box[0]), Math.min(y0, box[1]),
      Math.max(x1, box[2]) - Math.min(x0, box[0]),
      Math.max(y1, box[3]) - Math.min(y0, box[1]),
    );
  } else {
    ctx.clearRect(0, 0, w, h);
  }
  setup.trailBox = box;

  if (alpha <= 0.001) return;

  const ink = setup.dark ? '255, 255, 255' : '150, 104, 34';
  const strength = setup.dark ? 1 : 0.52;
  ctx.save();
  ctx.globalCompositeOperation = setup.dark ? 'lighter' : 'source-over';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const head = points[points.length - 1];
  const start = points[0];
  const count = points.length;

  // 彗尾：沿法线加宽成一条逐点收细的带子，尾端收到 0
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i < count; i += 1) {
    const point = points[i];
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(count - 1, i + 1)];
    let dx = next[0] - prev[0];
    let dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const k = i / (count - 1);
    const half = 1.7 * Math.pow(k, 2.2);
    left.push([point[0] - dy * half, point[1] + dx * half]);
    right.push([point[0] + dy * half, point[1] - dx * half]);
  }

  const ribbon = new Path2D();
  ribbon.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < count; i += 1) ribbon.lineTo(left[i][0], left[i][1]);
  for (let i = count - 1; i >= 0; i -= 1) ribbon.lineTo(right[i][0], right[i][1]);
  ribbon.closePath();

  const tail = ctx.createLinearGradient(start[0], 0, head[0], 0);
  tail.addColorStop(0, `rgba(${ink}, 0)`);
  tail.addColorStop(0.45, `rgba(${ink}, ${0.1 * alpha * strength})`);
  tail.addColorStop(0.8, `rgba(${ink}, ${0.36 * alpha * strength})`);
  tail.addColorStop(1, `rgba(${ink}, ${0.72 * alpha * strength})`);
  ctx.fillStyle = tail;
  ctx.globalAlpha = 1;
  ctx.fill(ribbon);

  // 亮芯：只点亮靠近头部的一小段，给光一个焦点
  const core = ctx.createLinearGradient(start[0], 0, head[0], 0);
  core.addColorStop(0, `rgba(${ink}, 0)`);
  core.addColorStop(0.7, `rgba(${ink}, 0)`);
  core.addColorStop(1, `rgba(${ink}, ${alpha * (setup.dark ? 1 : 0.85)})`);
  const line = new Path2D();
  line.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < count; i += 1) line.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = core;
  ctx.lineWidth = 1.2;
  ctx.stroke(line);

  // 头部光晕：深色底上才是「光」，浅色纸面上会糊成一团脏点，只留亮芯
  if (setup.dark) {
    const [hx, hy] = head;
    const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 16);
    glow.addColorStop(0, `rgba(${ink}, ${0.58 * alpha})`);
    glow.addColorStop(0.35, `rgba(${ink}, ${0.16 * alpha})`);
    glow.addColorStop(1, `rgba(${ink}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(hx, hy, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/* ------------------------------------------------------------------ 点亮 */

function lightNode(setup: SpectrumSetup, index: number): void {
  const stop = setup.stops[index];
  if (!stop) return;
  const reduced = reduceMotion.matches;
  const glow = reduced ? 1 : GLOW_MS;

  const halo = stop.querySelector<HTMLElement>('.spectrum-halo');
  const star = setup.stars[index];
  const ray = stop.querySelector<HTMLElement>('.spectrum-ray');
  const glyph = stop.querySelector<HTMLElement>('.spectrum-glyph');
  const day = !setup.dark;

  // 形状：快入（3% 到峰值）、长平台（到 42% 仍接近峰值）、之后匀加速下落。
  // 每一段的斜率是递增的，没有明显折角，所以「灭」看起来是利落的而不是被切断的。
  const PEAK = PEAK_OFFSET;
  const HOLD = 0.42;
  const FALL = 0.55;
  const MID = 0.7;
  const DIM = 0.85;

  // 节点本身：快入、长平台（到 42% 仍近峰值）、之后斜率递增地灭下去
  const nodeShape = [
    { opacity: 0, offset: 0, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' },
    { opacity: 1, offset: PEAK, easing: 'linear' },
    { opacity: 0.88, offset: HOLD, easing: 'linear' },
    { opacity: 0.74, offset: FALL, easing: 'linear' },
    { opacity: 0.5, offset: MID, easing: 'linear' },
    { opacity: 0.24, offset: DIM, easing: 'linear' },
    { opacity: 0, offset: 1 },
  ];

  // 辉光晕：只有光点经过时的那一下，随光点一起走，不陪节点久留
  // 日间的晕是「减色洇开」，突变到接近满不透明会在纸上闪一下，
  // 所以日间改成慢起、低峰、长收；夜间保持原来的一下打到满。
  const bloomShape = day
    ? [
        { opacity: 0, offset: 0, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
        { opacity: 0.46, offset: 0.2, easing: 'linear' },
        { opacity: 0.34, offset: 0.46, easing: 'linear' },
        { opacity: 0.16, offset: 0.75, easing: 'linear' },
        { opacity: 0, offset: 1 },
      ]
    : [
        { opacity: 0, offset: 0, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' },
        { opacity: 1, offset: 0.05, easing: 'linear' },
        { opacity: 0.62, offset: 0.28, easing: 'linear' },
        { opacity: 0.28, offset: 0.62, easing: 'linear' },
        { opacity: 0, offset: 1 },
      ];

  // 圆点本身也要亮：底色、阴影随同一时间线提亮再退回去
  const [r, g, b] = lightRgb(stop.style.getPropertyValue('--light'));
  const tint = (k: number) => `rgba(${r}, ${g}, ${b}, ${k})`;
  const hotMix = (k: number) =>
    `rgb(${Math.round(r * (1 - k) + 255 * k)}, ${Math.round(g * (1 - k) + 255 * k)}, ${Math.round(b * (1 - k) + 255 * k)})`;
  const hot = hotMix(0.58);
  const restShadow =
    `0 0 0 1px ${tint(0.3)}, 0 0 7px 1px ${tint(0.34)}, 0 0 18px 5px ${tint(0.16)}`;
  const peakShadow =
    `0 0 14px 5px ${tint(0.72)}, 0 0 34px 14px ${tint(0.4)}, 0 0 60px 24px ${tint(0.18)}`;
  const holdShadow =
    `0 0 13px 5px ${tint(0.68)}, 0 0 32px 13px ${tint(0.36)}, 0 0 56px 22px ${tint(0.16)}`;
  const midShadow =
    `0 0 9px 3px ${tint(0.44)}, 0 0 22px 8px ${tint(0.22)}, 0 0 38px 13px ${tint(0.1)}`;
  const dimShadow =
    `0 0 9px 3px ${tint(0.42)}, 0 0 22px 8px ${tint(0.2)}, 0 0 36px 12px ${tint(0.08)}`;

  // 日间是减色（multiply）：往白里混等于自我抹除，只有「更浓的墨」才看得见。
  // 所以日间把点亮理解成「同色相、更高浓度 + 更紧的一圈洇开」，而不是变白。
  // 另外每种心情往墨色里混的比例不同（--depth 由 CSS 给出），
  // 于是五种心情在明度上自成一列（开心最浅、难过最深），不靠色相也能分档。
  const depth = Number.parseFloat(getComputedStyle(stop).getPropertyValue('--depth')) / 100;
  const k = Number.isFinite(depth) && depth > 0 ? Math.min(0.92, depth) : 0.5;
  const [ir, ig, ib] = inkRgb();
  const deepW = (w: number, a: number) => {
    const t = Math.max(0, Math.min(1, w));
    return `rgba(${Math.round(r * (1 - t) + ir * t)}, ${Math.round(g * (1 - t) + ig * t)}, ${Math.round(b * (1 - t) + ib * t)}, ${a})`;
  };
  const deep = (a: number, extra = 0) => deepW(k + extra, a);
  // 峰值要「把颜色还回去」：只压一点点墨（--vivid），让五种心情在这一刻各是各的色相；
  // 之后沿 (k - vivid) 的斜坡一路退回未激发的浓度，所以熄完正好接上静态那一版。
  const vivid = 0.08;
  const back = (t: number) => vivid + (k - vivid) * t;
  const bgRest = day ? deepW(k, 0.34) : tint(0.46);
  const bgPeak = day ? deepW(vivid, 1) : hot;
  const bgHold = day ? deepW(back(0.25), 0.95) : hotMix(0.56);
  const bgMid = day ? deepW(back(0.6), 0.7) : hotMix(0.36);
  const bgDim = day ? deepW(back(0.85), 0.48) : hotMix(0.2);
  // 必须与 CSS 里日间静止态的 box-shadow 一字不差，否则动画结束的那一帧会「突然亮一圈」
  const dayRestShadow =
    `0 0 0 1px ${deepW(k, 0.5)}, 0 0 7px 2px ${tint(0.24)}`;
  // 描边在激发的一刻收成发丝，随后一路长回静止态的 1px——
  // 亮着的时候颜色自己会说话，不需要再箍一圈；落回去时那道边才算轮廓。
  const dayPeakShadow =
    `0 0 0 0.25px ${deep(0.92, 0.18)}, 0 0 10px 3px ${deep(0.36)}, 0 0 22px 8px ${deep(0.16)}`;
  const dayHoldShadow =
    `0 0 0 0.3px ${deep(0.88, 0.18)}, 0 0 9px 3px ${deep(0.34)}, 0 0 19px 7px ${deep(0.15)}`;
  const dayMidShadow =
    `0 0 0 0.55px ${deep(0.62, 0.18)}, 0 0 7px 2px ${deep(0.24)}, 0 0 15px 6px ${deep(0.1)}`;
  const dayDimShadow =
    `0 0 0 0.8px ${deep(0.44, 0.18)}, 0 0 6px 1px ${deep(0.14)}`;

  halo?.animate(bloomShape, { duration: reduced ? 1 : BLOOM_MS, easing: 'linear' });
  star?.animate(
    [
      {
        scale: '1',
        opacity: 0.62,
        backgroundColor: bgRest,
        boxShadow: day ? dayRestShadow : restShadow,
        offset: 0,
        easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
      },
      {
        scale: '1.62',
        opacity: 1,
        backgroundColor: bgPeak,
        boxShadow: day ? dayPeakShadow : peakShadow,
        offset: PEAK,
        easing: 'linear',
      },
      {
        scale: '1.6',
        opacity: 1,
        backgroundColor: bgHold,
        boxShadow: day ? dayHoldShadow : holdShadow,
        offset: HOLD,
        easing: 'linear',
      },
      {
        scale: '1.34',
        opacity: 0.86,
        backgroundColor: bgMid,
        boxShadow: day ? dayMidShadow : midShadow,
        offset: MID,
        easing: 'linear',
      },
      {
        scale: '1.14',
        opacity: 0.72,
        backgroundColor: bgDim,
        boxShadow: day ? dayDimShadow : restShadow,
        offset: DIM,
        easing: 'linear',
      },
      {
        scale: '1',
        opacity: 0.62,
        backgroundColor: bgRest,
        boxShadow: day ? dayRestShadow : restShadow,
        offset: 1,
      },
    ],
    { duration: glow, easing: 'linear' },
  );
  ray?.animate(
    day
      ? [
          { opacity: 0.4, filter: 'blur(14px) saturate(1.2) brightness(1)', offset: 0, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
          { opacity: 0.62, filter: 'blur(14px) saturate(1.35) brightness(1.18)', offset: 0.14, easing: 'linear' },
          { opacity: 0.56, filter: 'blur(14px) saturate(1.28) brightness(1.1)', offset: HOLD, easing: 'linear' },
          { opacity: 0.48, filter: 'blur(14px) saturate(1.22) brightness(1.04)', offset: MID, easing: 'linear' },
          { opacity: 0.42, filter: 'blur(14px) saturate(1.2) brightness(1)', offset: DIM, easing: 'linear' },
          { opacity: 0.4, filter: 'blur(14px) saturate(1.2) brightness(1)', offset: 1 },
        ]
      : [
          { opacity: 0.52, filter: 'blur(13px) saturate(1) brightness(0.6)', offset: 0, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' },
          { opacity: 0.95, filter: 'blur(13px) saturate(1.25) brightness(1.35)', offset: PEAK, easing: 'linear' },
          { opacity: 0.9, filter: 'blur(13px) saturate(1.2) brightness(1.24)', offset: HOLD, easing: 'linear' },
          { opacity: 0.76, filter: 'blur(13px) saturate(1.12) brightness(1)', offset: FALL, easing: 'linear' },
          { opacity: 0.64, filter: 'blur(13px) saturate(1.04) brightness(0.8)', offset: MID, easing: 'linear' },
          { opacity: 0.56, filter: 'blur(13px) saturate(1) brightness(0.66)', offset: DIM, easing: 'linear' },
          { opacity: 0.52, filter: 'blur(13px) saturate(1) brightness(0.6)', offset: 1 },
        ],
    { duration: reduced ? 1 : RAY_MS, easing: 'linear' },
  );
  glyph?.animate(
    [
      { opacity: 0, transform: 'translate(-50%, 0.4rem)', offset: 0, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' },
      { opacity: 0.92, transform: 'translate(-50%, 0)', offset: PEAK, easing: 'linear' },
      { opacity: 0.88, transform: 'translate(-50%, 0)', offset: HOLD, easing: 'linear' },
      { opacity: 0.66, transform: 'translate(-50%, 0.04rem)', offset: FALL, easing: 'linear' },
      { opacity: 0.36, transform: 'translate(-50%, 0.1rem)', offset: MID, easing: 'linear' },
      { opacity: 0.12, transform: 'translate(-50%, 0.16rem)', offset: DIM, easing: 'linear' },
      { opacity: 0, transform: 'translate(-50%, 0.2rem)', offset: 1 },
    ],
    { duration: glow, easing: 'linear' },
  );

  // 顶部占位符：同一时间线，同步骤亮、同步变暗
  const word = setup.now.querySelector<HTMLElement>('.spectrum-now-word');
  if (word) word.textContent = setup.labels[index] ?? '';
  const light = stop.style.getPropertyValue('--light') || '';
  if (light) setup.now.style.setProperty('--light', light);
  setup.now.animate(
    [
      { opacity: 1, offset: 0, easing: 'linear' },
      { opacity: 1, offset: HOLD, easing: 'linear' },
      { opacity: 0.78, offset: FALL, easing: 'linear' },
      { opacity: 0.56, offset: MID, easing: 'linear' },
      { opacity: 0.4, offset: DIM, easing: 'linear' },
      { opacity: 0.32, offset: 1 },
    ],
    { duration: Math.max(glow, 2400), easing: 'linear' },
  );
}

/* ------------------------------------------------------------------ 每帧 */

/* 停顿的速度系数：前 35% 平滑减速，中间 30% 静止（正好是节点 0→1 的时间），后 35% 平滑加速 */
function beatSpeed(p: number): number {
  if (p >= 1) return 1;
  if (p <= 0) return 1;
  const hold = Math.min(0.8, Math.max(0.1, (GLOW_MS * PEAK_OFFSET) / BEAT_MS));
  const ramp = (1 - hold) / 2;
  const smooth = (u: number) => u * u * (3 - 2 * u);
  if (p < ramp) return 1 - smooth(p / ramp);
  if (p >= ramp + hold) return smooth((p - ramp - hold) / ramp);
  return 0;
}

function frame(setup: SpectrumSetup, ms: number): void {
  const previous = setup.lastTime || ms;
  const dt = Math.min(64, Math.max(0, ms - previous));
  setup.lastTime = ms;

  // 1 · 浮动：同一份偏移同时用于 DOM 与画布
  for (let i = 0; i < setup.points.length; i += 1) {
    const offset = floatOffset(ms, setup.points[i]);
    setup.floats[i] = offset;
    const rounded = Math.round(offset * 10) / 10;
    if (rounded !== setup.written[i]) {
      setup.written[i] = rounded;
      setup.curveDirty = true;
      const star = setup.stars[i];
      // 浮动写 top 而不是 translate：绝对定位只影响自己，而且不会被 scale 放大
      if (star) star.style.setProperty('--float', `${rounded}px`);
    }
  }
  const dark = document.documentElement.dataset.theme === 'dark';
  if (dark !== setup.dark) {
    setup.dark = dark;
    setup.curveDirty = true;
    setup.lastCurveDraw = 0;
    setup.trailBox = null;
    setup.trailCtx.clearRect(0, 0, setup.w, setup.h);
  }

  setup.segments = buildSegments(setup);
  if (setup.curveDirty && ms - setup.lastCurveDraw > 70) {
    paintCurve(setup);
    setup.curveDirty = false;
    setup.lastCurveDraw = ms;
  }

  // 2 · 前进
  const cycle = TRAVEL_MS + PAUSE_MS;
  const beat = setup.beatStart ? (ms - setup.beatStart) / BEAT_MS : 1;
  setup.travel += dt * beatSpeed(beat);
  if (setup.travel >= cycle) {
    setup.travel -= cycle;
    setup.next = 0;
    setup.beatStart = 0;
    setup.trailBox = null;
    setup.trailCtx.clearRect(0, 0, setup.w, setup.h);
  }
  const progress = Math.min(1, setup.travel / TRAVEL_MS) * 100;

  // 3 · 碰到哪一站：点亮，并在这里顿一下
  while (setup.next < setup.points.length && setup.points[setup.next].x <= progress) {
    lightNode(setup, setup.next);
    setup.beatStart = ms;
    setup.next += 1;
  }

  // 4 · 光点
  const fade =
    setup.travel >= TRAVEL_MS
      ? 0
      : Math.min(1, progress / EDGE, (100 - progress) / EDGE);
  paintTrail(setup, progress, Math.max(0, Math.min(1, fade)));
}

function tick(ms: number): void {
  for (const setup of setups) frame(setup, ms);
  rafId = setups.size > 0 ? requestAnimationFrame(tick) : 0;
}

function startLoop(setup: SpectrumSetup): void {
  if (setup.raf !== 0) return;
  setup.lastTime = 0;
  setups.add(setup);
  setup.raf = 1;
  if (rafId === 0) rafId = requestAnimationFrame(tick);
}

function stopLoop(setup: SpectrumSetup): void {
  setups.delete(setup);
  setup.raf = 0;
  if (setups.size === 0 && rafId !== 0) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

/* ------------------------------------------------------------------ 尺寸 */

function resizeCanvases(setup: SpectrumSetup): void {
  // clientWidth/clientHeight 是布局尺寸，不受页面切换时的 transform / scale 影响。
  // getBoundingClientRect 会把过渡动画里的缩放算进去，量到的可能是 0.6 倍高；
  // 一旦把那种数字写成 canvas 的内联像素，就再也改不回来了 —— 线会跑到框外。
  const w = setup.field.clientWidth;
  const h = setup.field.clientHeight;
  if (!w || !h) return;

  const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
  if (w === setup.w && h === setup.h && dpr === setup.dpr) return;

  setup.w = w;
  setup.h = h;
  setup.dpr = dpr;
  setup.dark = document.documentElement.dataset.theme === 'dark';

  for (const canvas of [setup.curve, setup.trail]) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // 显示尺寸交给 CSS 的 width/height:100%，这里不写死像素
    canvas.style.removeProperty('width');
    canvas.style.removeProperty('height');
  }
  setup.curveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  setup.trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  setup.trailBox = null;
  setup.trailCtx.clearRect(0, 0, setup.w, setup.h);

  setup.segments = buildSegments(setup);
  paintCurve(setup);
  setup.lastCurveDraw = performance.now();
}

/* ------------------------------------------------------------------ 标签去重 */

function declutter(root: HTMLElement): void {
  let previousRight = -Infinity;
  for (const event of root.querySelectorAll<HTMLElement>('.spectrum-event')) {
    const mark = event.querySelector<HTMLElement>('.spectrum-mark');
    if (!mark) continue;
    const rect = mark.getBoundingClientRect();
    const crowded = rect.width > 0 && rect.left < previousRight - 1;
    event.classList.toggle('is-crowded', crowded);
    if (!crowded) previousRight = Math.max(previousRight, rect.right);
  }
}

function declutterAll(): void {
  document.querySelectorAll<HTMLElement>('.spectrum').forEach(declutter);
}

const onResize = (): void => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    declutterAll();
    for (const setup of setups) resizeCanvases(setup);
  }, 140);
};

/* ------------------------------------------------------------------ 初始化 */

function initSpectrum(): void {
  cleanups.forEach((fn) => fn());
  cleanups.length = 0;
  for (const setup of setups) setup.raf = 0;
  setups.clear();
  if (rafId !== 0) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  document.querySelectorAll<HTMLElement>('.spectrum').forEach((root) => {
    const field = root.querySelector<HTMLElement>('.spectrum-field');
    const curve = root.querySelector<HTMLCanvasElement>('canvas.spectrum-thread');
    const trail = root.querySelector<HTMLCanvasElement>('canvas.spectrum-trail');
    const now = root.querySelector<HTMLElement>('.spectrum-now');
    const stops = [...root.querySelectorAll<HTMLElement>('.spectrum-stop')];
    const stars = [...root.querySelectorAll<HTMLElement>('.spectrum-star')];
    if (!field || !curve || !trail || !now || stops.length === 0) return;

    const ctxA = curve.getContext('2d');
    const ctxB = trail.getContext('2d');
    if (!ctxA || !ctxB) return;

    let points: NodePoint[] = [];
    try {
      const raw = JSON.parse(curve.dataset.stops ?? '[]') as [number, number, string, number, number][];
      points = raw
        .filter((row) => Array.isArray(row) && typeof row[2] === 'string')
        .map(([x, y, color, dur, delay]) => ({ x, y, color, dur, delay }));
    } catch {
      points = [];
    }
    if (points.length === 0) return;

    let gaps: boolean[] = [];
    try {
      gaps = JSON.parse(curve.dataset.gaps ?? '[]') as boolean[];
    } catch {
      gaps = [];
    }

    const setup: SpectrumSetup = {
      root,
      field,
      curve,
      trail,
      curveCtx: ctxA,
      trailCtx: ctxB,
      now,
      stops,
      stars,
      labels: stops.map((stop) => stop.dataset.mood ?? ''),
      points,
      gaps,
      leftY: Number(curve.dataset.leftY ?? '48'),
      rightY: Number(curve.dataset.rightY ?? '48'),
      w: 0,
      h: 0,
      dpr: 1,
      dark: document.documentElement.dataset.theme === 'dark',
      segments: [],
      floats: points.map(() => 0),
      written: points.map(() => Number.NaN),
      travel: 0,
      next: 0,
      lastTime: 0,
      curveDirty: true,
      lastCurveDraw: 0,
      trailBox: null,
      raf: 0,
      observer: null,
    };

    declutter(root);
    resizeCanvases(setup);

    // 从书架返回时，这块区域可能在页面切换动画里还没落定：
    // 用 ResizeObserver 盯着真实布局尺寸，落定后再量一次，曲线就不会错位。
    if (typeof ResizeObserver !== 'undefined') {
      const sizeObserver = new ResizeObserver(() => resizeCanvases(setup));
      sizeObserver.observe(field);
      cleanups.push(() => sizeObserver.disconnect());
    }

    if (reduceMotion.matches) {
      const word = now.querySelector<HTMLElement>('.spectrum-now-word');
      if (word) word.textContent = setup.labels[0] ?? '';
      const light = stops[0].style.getPropertyValue('--light');
      if (light) now.style.setProperty('--light', light);
      now.style.opacity = '0.55';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) startLoop(setup);
          else stopLoop(setup);
        }
      },
      { rootMargin: '80px' },
    );
    observer.observe(root);
    setup.observer = observer;
    cleanups.push(() => observer.disconnect());
    cleanups.push(() => stopLoop(setup));
  });

  window.addEventListener('resize', onResize, { passive: true });
  cleanups.push(() => {
    window.clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
  });

  if (!fontsHooked && document.fonts?.ready) {
    fontsHooked = true;
    document.fonts.ready.then(declutterAll);
  }
}

document.addEventListener('astro:page-load', initSpectrum);

document.addEventListener('astro:before-swap', () => {
  cleanups.forEach((fn) => fn());
  cleanups.length = 0;
  setups.clear();
  if (rafId !== 0) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
});
