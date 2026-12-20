const mix = (a: number, b: number, t: number) => a + (b - a) * t,
  clamp = (t: number) => Math.min(1, Math.max(0, t)),
  smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
// Top sky, lower sky, horizon, far water, foreground, reflected light.
const colors: [number, number[][]][] = (
  [
    [0, '0e1d36 253e5e 677e94 263e55 11283d d1e6f4'],
    [230, '202b49 505777 9395aa 536581 293d59 ccd8f0'],
    [320, '8699b7 c7bccc ffdbbc a4b3c2 708899 fff1d6'],
    [415, '94b8c9 c6d8d9 ffe8c3 8eb6bd 528e9d fffbe4'],
    [700, '62a4c3 a6d4de e1f2ee 6eb1b9 267a8f fffef1'],
    [935, '83adc0 c4d0cb ffe8c3 75a3a9 4c838e fff8ca'],
    [1055, '867991 e7a17c ffcd82 c28368 6b6577 fff2ac'],
    [1110, '554968 c47b79 f09a6a 906572 383e5a ffc379'],
    [1180, '202b4a 45496c 9d7483 4c5068 232c47 f1e0da'],
    [1320, '122039 273d5f 637b93 29425c 152940 d1e6f4'],
    [1440, '0e1d36 253e5e 677e94 263e55 11283d d1e6f4'],
  ] as [number, string][]
).map(([m, s]) => [m, s.split(' ').map((h) => h.match(/../g)!.map((x) => parseInt(x, 16)))]);
export function paintOcean(canvas: HTMLCanvasElement, m: number) {
  const context = canvas.getContext('2d');
  const panel = canvas.parentElement;
  if (!context || !panel) return;
  const ctx = context;
  const W = panel.clientWidth,
    H = panel.clientHeight,
    Y = H * 0.64;
  if (!W || !H) return;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  ctx.scale(ratio, ratio);
  let seed = 218;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const n = colors.findIndex(([t]) => t > m),
    [a, p] = colors[n - 1],
    [b, q] = colors[n];
  const [top, mid, edge, far, near, shine] = p.map(
    (rgb, i) => `rgb(${rgb.map((v, j) => Math.round(mix(v, q[i][j], smooth((m - a) / (b - a))))).join(',')})`,
  );
  const night = 1 - smooth((m - 235) / 80) + smooth((m - 1110) / 80),
    mist = Math.exp(-(((m - 321) / 72) ** 2)),
    gold = Math.exp(-(((m - 1055) / 89) ** 2)),
    day = Math.exp(-(((m - 706) / 260) ** 2));
  const x = W * (0.5 + 0.302 * Math.sin(((m - 755) * Math.PI) / 720)),
    sy = H * 0.67;
  panel.style.setProperty('--x', `${(100 * x) / W}%`);
  panel.style.setProperty('--lamp', String(0.08 + 0.92 * night + 0.38 * gold));
  function fill(c: string | CanvasGradient, o = 1) {
    ctx.globalAlpha = clamp(o);
    ctx.fillStyle = c;
  }
  function rect(x: number, y: number, w: number, h: number, c: string | CanvasGradient, o = 1) {
    fill(c, o);
    ctx.fillRect(x, y, w, h);
  }
  function ellipse(x: number, y: number, w: number, h: number, c: string, o: number) {
    fill(c, o);
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function gradient(x: number, y: number, u: number, v: number, stops: [number, string][]) {
    let g = ctx.createLinearGradient(x, y, u, v);
    for (let [at, c] of stops) g.addColorStop(at, c);
    return g;
  }
  function halo(x: number, y: number, w: number, h: number, c: string, o: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, c);
    g.addColorStop(1, 'transparent');
    rect(-1, -1, 2, 2, g, o);
    ctx.restore();
  }
  rect(
    0,
    0,
    W,
    Y + 1,
    gradient(0, 0, 0, Y, [
      [0, top],
      [0.56, mid],
      [1, edge],
    ]),
  );
  const u = clamp((m - 282) / 828),
    sun = W * (0.76 - 0.52 * u),
    sunY = Y + H * 0.015 - H * 0.45 * Math.sin(u * Math.PI),
    moonU = clamp(((m + 330) % 1440) / 612),
    moon = W * (0.23 + 0.52 * moonU),
    moonY = Y - H * 0.43 * Math.sin(moonU * Math.PI),
    r = H * (0.043 + 0.029 * gold + 0.013 * mist);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, Y);
  ctx.clip();
  for (let i = 0; i < W * 0.14; i++) {
    let px = rand() * W,
      py = rand() * Y * 0.9,
      s = rand() ** 4 * 1.3 + 0.33;
    ellipse(px, py, s, s, '#fff9e3', night * (0.35 + rand() * 0.65));
    if (s > 1.48) halo(px, py, 6, 6, '#cfebff', night * 0.65);
  }
  halo(sun, sunY, H * 0.86, H * 0.6, shine, 0.56 * (1 - night));
  halo(sun, sunY, r * 3, r * 3, shine, 0.55 * (1 - night));
  ellipse(sun, sunY, r, r, '#fffbe0', 1 - night);
  halo(moon, moonY, H * 0.28, H * 0.28, '#b3dcff', night * 0.27);
  ctx.save();
  ctx.translate(moon, moonY);
  ctx.rotate(-0.52);
  ctx.beginPath();
  ctx.arc(0, 0, H * 0.047, Math.PI * 0.5, Math.PI * 1.5);
  ctx.bezierCurveTo(-H * 0.027, -H * 0.032, -H * 0.027, H * 0.032, 0, H * 0.047);
  fill('#ffefcc', night);
  ctx.fill();
  ctx.restore();
  // Layered, wind-stretched banks of light.
  for (let i = 0; i < 18; i++) {
    let l = rand() * W,
      y = Y * (0.24 + rand() * 0.7),
      w = W * (0.05 + rand() * 0.15),
      h = H * (0.007 + rand() * 0.016);
    for (let j = 0; j < 8; j++)
      halo(
        l + w * (rand() - 0.5),
        y + h * (rand() - 0.5),
        w * rand() + 3,
        h * (rand() + 0.4),
        i % 4 ? shine : top,
        (1 - night) * (0.09 + gold * 0.08 + day * 0.06),
      );
  }
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.moveTo(0, Y);
    for (let j = 0; j <= 160; j++) {
      let z = j / 160,
        reach = Math.max(0, Math.abs(z - 0.54) - 0.18);
      ctx.lineTo(
        z * W,
        Y -
          H *
            reach *
            (0.16 + 0.07 * Math.sin(28 * z + k * 2) + 0.05 * Math.sin(z * 46 + k) + rand() * 0.017) *
            (1 - k * 0.26),
      );
    }
    ctx.lineTo(W, Y);
    fill(near, 0.15 + mist * 0.23);
    ctx.fill();
  }
  ctx.restore();
  rect(
    0,
    Y,
    W,
    H - Y,
    gradient(0, Y, 0, H, [
      [0, far],
      [0.8, near],
      [1, near],
    ]),
  );
  for (let i = 0; i < 20; i++)
    halo(
      rand() * W,
      Y + (rand() - 0.55) * H * 0.14,
      W * 0.32,
      H * (0.015 + rand() * 0.037),
      '#faf1ed',
      mist * 0.32,
    );
  rect(0, Y, W, 0.8, shine, 0.53 - mist * 0.35);
  // Broad reflected colour behind fine ripples.
  const beam = (cx: number, opacity: number) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, Y, W, H - Y);
    ctx.clip();
    halo(cx, Y, W * (0.075 + gold * 0.085), H * 0.44, shine, opacity * 0.74);
    ctx.restore();
  };
  beam(sun, 1 - night);
  beam(moon, night * 0.55);
  seed = 738;
  for (let i = 0; i < W * 1.7; i++) {
    let t = rand() ** 1.6,
      l = rand() * W,
      y = Y + t * (H - Y),
      length = (0.004 + 0.034 * rand()) * W * (0.28 + t * 1.8);
    ellipse(
      l,
      y,
      length,
      0.22 + t * rand() * 1.16,
      i % 3 ? near : shine,
      (0.1 + rand() * 0.38) * (1 - mist * 0.58),
    );
  }
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 240; i++) {
      let t = rand(),
        y = Y + t * (H - Y),
        l = (j ? moon : sun) + (rand() + rand() - 1) * (0.027 + t * 0.087) * W;
      ellipse(
        l,
        y,
        (1 + rand() ** 2 * W * 0.014) * (0.4 + t),
        0.24 + rand() * 0.85,
        shine,
        (j ? night * 0.76 : 1 - night) * (1 - t * 0.74) * (0.45 + rand()),
      );
    }
  for (let i = 0; i < W * 0.12; i++) {
    let px = rand() * W,
      py = Y + rand() * H * 0.27,
      s = rand();
    ellipse(px, py, 1 + s * 3, 0.7, 'white', s * day);
    if (s > 0.9) rect(px, py - 2, 0.7, 5, 'white', day * 0.92);
  }
  for (let i = 0; i < 58; i++) {
    let t = rand();
    ellipse(
      x + (rand() - 0.5) * (64 - 28 * t),
      sy + 1 + t * H * 0.16,
      rand() * 13 + 0.5,
      0.65,
      i % 6 ? '#172637' : '#ffcc78',
      (0.5 - 0.44 * t) * (i % 6 ? 1 : night),
    );
  }
  // Feather the pigment into the page rather than framing a landscape card.
  ctx.globalCompositeOperation = 'destination-in';
  rect(
    0,
    0,
    W,
    H,
    gradient(0, 0, 0, H, [
      [0, 'transparent'],
      [0.16, '#000d'],
      [0.35, 'black'],
      [0.71, 'black'],
      [0.88, '#000a'],
      [1, 'transparent'],
    ]),
  );
  rect(
    0,
    0,
    W,
    H,
    gradient(0, 0, W, 0, [
      [0, 'transparent'],
      [0.06, '#000b'],
      [0.15, 'black'],
      [0.85, 'black'],
      [0.94, '#000b'],
      [1, 'transparent'],
    ]),
  );
  ctx.globalCompositeOperation = 'source-over';
}
