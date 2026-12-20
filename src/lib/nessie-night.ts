// 固定星图随天球一起转动。尘埃暗带和密集暗星只在画布尺寸变化时生成。
function makeGalaxy(w: number, h: number, ratio: number) {
  let seed = 1207;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const grid = Float32Array.from({ length: 256 * 256 }, random);
  const sample = (x: number, y: number) => grid[(x & 255) + ((y & 255) << 8)];
  const ease = (t: number) => t * t * (3 - 2 * t);
  function noise(x: number, y: number) {
    const i = Math.floor(x), j = Math.floor(y);
    const u = ease(x - i), v = ease(y - j);
    return (1 - v) * ((1 - u) * sample(i, j) + u * sample(i + 1, j))
      + v * ((1 - u) * sample(i, j + 1) + u * sample(i + 1, j + 1));
  }
  const band = (x: number) => h * (0.65 - 0.52 * x / w + 0.035 * Math.sin(6 * x / w));
  const width = Math.min(w * 0.38, h * 0.25);
  const cloud = document.createElement('canvas');
  const scale = Math.min(0.65, 680 / Math.max(w, h));
  cloud.width = Math.ceil(w * scale);
  cloud.height = Math.ceil(h * scale);
  const fog = cloud.getContext('2d')!;
  const pixels = fog.createImageData(cloud.width, cloud.height);
  for (let j = 0; j < cloud.height; j++) {
    for (let i = 0; i < cloud.width; i++) {
      const x = i / scale, y = j / scale;
      const u = x / width, v = y / width;
      const d = (y - band(x)) / width;
      if (Math.abs(d) > 1.8) continue;
      let grain = 0;
      for (let f = 2; f <= 128; f *= 2) grain += (noise(u * f, v * f) - 0.5) / Math.sqrt(f);
      const ridge = d + grain * 0.38;
      const dust = 1 - 0.85 * Math.exp(-105 * ridge * ridge);
      const core = Math.exp(-18 * d * d - 14 * (x / w - 0.72) ** 2);
      const light = Math.exp(-2.8 * d * d) * (0.58 + grain) ** 2 * dust;
      const k = 4 * (j * cloud.width + i);
      pixels.data[k] = 125 + 120 * core;
      pixels.data[k + 1] = 156 + 50 * core;
      pixels.data[k + 2] = 237 - 58 * core;
      pixels.data[k + 3] = light * (105 + 105 * core);
    }
  }
  fog.putImageData(pixels, 0, 0);
  const map = document.createElement('canvas');
  map.width = Math.ceil(w * ratio);
  map.height = Math.ceil(h * ratio);
  const ctx = map.getContext('2d')!;
  ctx.scale(ratio, ratio);
  ctx.drawImage(cloud, 0, 0, w, h);
  const count = Math.min(26000, Math.round(w * h / 52));
  const bright = [];
  for (let i = 0; i < count; i++) {
    const x = random() * w;
    const field = i % 4 === 0;
    const y = field ? random() * h : band(x) + width * (random() + random() + random() - 1.5);
    const power = random() ** 6;
    const radius = 0.32 + power * (field ? 0.95 : 0.36);
    const color = i % 9 === 0 ? '#ffe1b8' : i % 3 === 0 ? '#aecaff' : '#f3f6ff';
    ctx.fillStyle = color;
    ctx.globalAlpha = field ? 0.28 + 0.5 * power : 0.1 + 0.28 * power;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
    if (field && power > 0.84) bright.push({ x, y, radius, color, phase: random() * 6.28, speed: 1.3 + random() * 3 });
  }
  return { map, bright };
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));

// 星点使用银河本身的亮星列表和坐标系，只有连线短暂显现。
function hidePatterns(w: number, h: number, pad: number, bright: ReturnType<typeof makeGalaxy>['bright']) {
  const portrait = h > w;
  const size = Math.min(w * 0.21, h * 0.2, 185) / 100;
  return [
    { x: portrait ? 0.82 : 0.74, y: 0.24, start: 5,
      nodes: [[12,24],[28,39],[55,49],[82,71],[63,80],[12,52],[22,9],[45,22],[68,27],[88,36],[84,50],[48,8]],
      paths: [[0,1,2,3],[2,4],[1,5],[6,7,8,9],[8,10],[7,1],[7,11]] },
    { x: portrait ? 0.17 : 0.46, y: portrait ? 0.31 : 0.35, start: 16,
      nodes: [[48,9],[52,32],[50,47],[25,72],[80,80]], paths: [[0,1,2,3],[2,4]] },
    // 仅留双肩与双足：参宿四、参宿五、参宿七、参宿六。
    { x: portrait ? 0.2 : 0.86, y: portrait ? 0.49 : 0.33, start: 22, mist: true,
      nodes: [[24,3],[64,9],[82,86],[28,94]], paths: [[0,1,2,3,0]] },
    { x: portrait ? 0.7 : 0.23, y: portrait ? 0.46 : 0.73, start: 29,
      nodes: [[-14,38],[1,29],[13,37],[24,64],[50,52],[69,58],[88,72],[116,56]], paths: [[0,1,2,3,4,5,6,7]] },
  ].map(({ x, y, start, nodes, paths, mist }) => {
    const points = nodes.map(([a,b], i) => {
      const star = { x: pad + w*x + (a-50)*size, y: pad + h*y + (b-45)*size,
        radius: i === 0 ? 1.55 : 1.15, color: i % 3 ? '#daeaff' : '#ffe4be', phase: i*2.4, speed: 1.5 + i*0.12 };
      if (mist) {
        star.color = i === 0 ? '#ffad79' : '#cce4ff';
        star.radius = [1.85, 1.3, 1.7, 1.15][i];
        if (i === 0) star.speed = 0.85;
      }
      bright.push(star);
      return star;
    });
    const lines = paths.flatMap(path => path.slice(1).map((id, i) => [points[path[i]], points[id]]));
    return (ctx: CanvasRenderingContext2D, time: number) => {
      const t = time % 43 - start;
      if (t <= 0 || t >= 5.5) return;
      ctx.save();
      if (mist) {
        // 四边同时从雾中浮现，暖色只留在参宿四附近。
        const tint = ctx.createLinearGradient(points[0].x, points[0].y, points[2].x, points[2].y);
        tint.addColorStop(0, '#ffcb9c');
        tint.addColorStop(0.45, '#d3deff');
        tint.addColorStop(1, '#a3d8ff');
        ctx.strokeStyle = tint;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (const [, end] of lines) ctx.lineTo(end.x, end.y);
        ctx.closePath();
        const glow = Math.sin(Math.PI * t / 5.5) ** 2;
        for (const [width, alpha] of [[6, 0.03], [3, 0.06], [1, 0.2]]) {
          ctx.globalAlpha = glow * alpha;
          ctx.lineWidth = width;
          ctx.stroke();
        }
        ctx.restore();
        return;
      }
      ctx.strokeStyle = '#d5eaff';
      ctx.lineWidth = 0.85;
      ctx.globalAlpha = 0.62 * clamp(t * 2) * clamp((5.5 - t) / 2);
      ctx.beginPath();
      lines.forEach(([a,b], i) => {
        const progress = clamp(t / 2.4 * lines.length - i);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(a.x + (b.x-a.x)*progress, a.y + (b.y-a.y)*progress);
      });
      ctx.stroke();
      ctx.restore();
    };
  });
}

export function isBirthday(date: Date) {
  const lunar = new Intl.DateTimeFormat('en-u-ca-chinese', {
    timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric',
  });
  if (lunar.resolvedOptions().calendar !== 'chinese') return false;
  const parts = lunar.formatToParts(date);
  // 闰四月的月份带 bis 后缀，不重复触发。
  return parts.some(p => p.type === 'month' && p.value === '4') &&
    parts.some(p => p.type === 'day' && p.value === '27');
}

type Point = { x: number; y: number };
type Source = { ready: boolean; paused: () => boolean; scan: () => Point[] };

function birthdayDust(w: number, h: number, stageTop: number, source: Source, stars: Point[], fieldCount: number) {
  const mask = document.createElement('canvas');
  mask.width = 360;
  mask.height = 84;
  const ink = mask.getContext('2d')!;
  ink.font = 'bold 64px serif';
  ink.textAlign = 'center';
  ink.textBaseline = 'middle';
  ink.fillStyle = '#ffedca';
  ink.fillText('生日快乐🐟', 180, 43, 344);
  const pixels = ink.getImageData(0, 0, 360, 84).data;
  // 光晕只烘焙一次，避免每帧对文字做模糊处理。
  const lettering = document.createElement('canvas');
  lettering.width = 400;
  lettering.height = 124;
  const glow = lettering.getContext('2d')!;
  glow.shadowColor = '#ffc87d';
  glow.shadowBlur = 9;
  glow.drawImage(mask, 20, 20);
  const dust = [];
  let slot = 0;
  for (let y = 0; y < 84; y += 3) {
    for (let x = 0; x < 360; x += 3) {
      if (pixels[(y * 360 + x) * 4 + 3] < 80) continue;
      // 每 12 个采样点保留全部 4 个星座点、1 个模型点和 1 个散星点。
      const i = slot++;
      const phase = Math.random()*6.28, delay = Math.random()*0.8;
      if (i % 3 !== 1 && i % 12 !== 0 && i % 12 !== 5) continue;
      dust.push({ x, y, i, phase, delay, arcX: Math.sin(phase)*38, arcY: 24 + 24*Math.cos(phase) });
    }
  }
  const scale = Math.min(w * 0.62 / 360, h * 0.095 / 84, 1.2);
  let scan: Point[] | undefined;
  return (ctx: CanvasRenderingContext2D, t: number, sky: DOMMatrix, reduced: boolean) => {
    // 显影完成后等待 4 秒，汇聚 3 秒，完整停留 27 秒，再回到星海。
    if (t < 4 || t >= (reduced ? 31 : 37)) return;
    const points = scan ??= source.scan();
    const cx = w * 0.5, cy = Math.max(h * 0.19, stageTop + 44 * scale);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-180, -42);
    const hold = reduced ? 1 : clamp((t - 6.6) / 0.4) * clamp((34.4 - t) / 0.4);
    ctx.globalAlpha = hold * 0.78;
    if (hold > 0) ctx.drawImage(lettering, -20, -20);
    ctx.restore();
    if (reduced) return;
    dust.forEach(p => {
      const i = p.i;
      const u = clamp((Math.min(t - 4, 37 - t) - p.delay) / 2.2);
      if (!u) return;
      const k = u*u*(3 - 2*u);
      // 三路分别来自模型扫描点、四组星座的全部节点，以及银河散星。
      const n = Math.floor(i / 3);
      const star = stars[i % 3 === 1 || !fieldCount ? fieldCount + n % (stars.length - fieldCount) : n % fieldCount];
      let x = cx + (p.x-180)*scale, y = cy + (p.y-42)*scale;
      const bend = 4*k*(1-k);
      if (k < 1) {
        const point = i % 3 === 0 && points.length ? points[n % points.length] : null;
        const ox = point ? point.x : sky.a*star.x + sky.c*star.y + sky.e;
        const oy = point ? point.y : sky.b*star.x + sky.d*star.y + sky.f;
        x += (ox-x)*(1-k) + p.arcX*bend;
        y += (oy-y)*(1-k) - p.arcY*bend;
      }
      ctx.globalAlpha = clamp(u*6) * (0.65 + 0.33 * Math.sin(t * 3 + p.phase));
      ctx.fillStyle = p.x > 275 ? '#a5eaff' : '#fff3ce';
      const size = 2.1*scale + 1.4*bend;
      ctx.fillRect(x, y, size, size);
    });
    ctx.globalAlpha = 1;
  };
}

export function mountNight(canvas: HTMLCanvasElement, birthday: boolean, source: Source) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let elapsed = 0;
  let age = 0;
  let started = false;
  // 独立透明层让粒子能从实体表面飞出，且不拦截触摸。
  const layer = birthday ? document.createElement('canvas') : null;
  const overlay = layer?.getContext('2d');
  if (layer) {
    layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
    layer.setAttribute('aria-hidden', 'true');
    canvas.closest('.darkroom')?.append(layer);
  }
  function resize() {
    cancelAnimationFrame(frame);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || document.hidden) return;
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2400000 / (w * h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const pad = Math.ceil(Math.max(w, h) * 0.115);
    const { map, bright } = makeGalaxy(w + pad * 2, h + pad * 2, ratio);
    const fieldCount = bright.length;
    const patterns = hidePatterns(w, h, pad, bright);
    const stage = canvas.closest('.darkroom')?.querySelector('.stage');
    const stageTop = stage ? stage.getBoundingClientRect().top - canvas.getBoundingClientRect().top : 0;
    const dustRatio = Math.min(ratio, 1.5);
    if (layer) { layer.width = Math.ceil(w * dustRatio); layer.height = Math.ceil(h * dustRatio); }
    const greeting = birthday ? birthdayDust(w, h, stageTop, source, bright, fieldCount) : null;
    let last = performance.now();
    let skyDelay = 0;
    let sky = new DOMMatrix();
    let lastDust = -Infinity;
    function draw() {
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx!.clearRect(0, 0, w, h);
      ctx!.translate(w / 2, h / 2);
      ctx!.rotate(0.18 * Math.sin(elapsed / 23));
      ctx!.translate(-w / 2 - pad, -h / 2 - pad);
      if (greeting) sky = new DOMMatrix().scale(1 / ratio).multiply(ctx!.getTransform());
      ctx!.drawImage(map, 0, 0, w + pad * 2, h + pad * 2);
      patterns.forEach(trace => trace(ctx!, elapsed + (birthday ? 32 : 0)));
      for (const star of bright) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * star.speed + star.phase);
        ctx!.globalAlpha = 0.12 + 0.85 * pulse;
        ctx!.fillStyle = star.color;
        ctx!.shadowColor = star.color;
        ctx!.shadowBlur = 5 * ratio;
        ctx!.beginPath();
        ctx!.arc(star.x, star.y, star.radius * (0.65 + 0.65 * pulse), 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.shadowBlur = 0;
      ctx!.globalAlpha = 1;
    }
    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const delta = Math.max(0, now - last) / 1000;
      last = now;
      if (source.paused()) return;
      // 银河低频刷新；粒子飞行不跟随背景限帧，成字后只需低频闪烁。
      skyDelay += delta;
      if (!reduced.matches && skyDelay >= 1 / 24) {
        elapsed += skyDelay;
        skyDelay = 0;
        draw();
      }
      if (greeting && overlay && source.ready && age < 37) {
        if (started) age += delta;
        started = true;
        if (age < 4) return;
        if (age > 7.05 && age < 34 && age - lastDust < 1 / 20) return;
        lastDust = age;
        overlay.setTransform(dustRatio, 0, 0, dustRatio, 0, 0);
        overlay.clearRect(0, 0, w, h);
        greeting(overlay, age, sky, reduced.matches);
      }
    }
    draw();
    if (!reduced.matches || birthday) frame = requestAnimationFrame(tick);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  reduced.addEventListener('change', resize);
  document.addEventListener('visibilitychange', resize);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    layer?.remove();
    reduced.removeEventListener('change', resize);
    document.removeEventListener('visibilitychange', resize);
  };
}
