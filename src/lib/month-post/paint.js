import { Path2D, createCanvas } from '@napi-rs/canvas';
import { postage } from './stamp.js';
import { goods } from './goods.js';
import { inside } from './inside.js';
import { outside } from './outside.js';
import { rooms, crowd } from './rooms.js';
import { skyDetails, basin, details, placeSetting } from './details.js';
export function postcardImage(plan) {
  const canvas = createCanvas(1200, 680);
  paint(canvas, plan);
  return canvas.toBuffer('image/webp', 86);
}
function paint(canvas, o) {
  const { far: distance, mid, front, surface, light: time, weather, indoor } = o.plan;
  const scene = o.scene,
    has = (id) => o.used.includes(id),
    night = time === '夜间',
    n = night ? 2 : distance === '海面' ? 3 : distance === '林带' ? 1 : 0,
    s = 0,
    v = 2;
  function stream(id) {
    seed = 1;
    for (let c of o.key + ':' + (o.variant || 0) + id)
      seed = ((seed * 131 + c.charCodeAt(0)) % 2147483646) + 1;
  }
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.scale(2, 2);
  let seed = 141 + n;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [sky, haze, light, far, blue, deep, ink, red, gold, white, green] = [
    [
      [
        '#37868c',
        '#92b8b4',
        '#ffdfa5',
        '#72a3aa',
        '#367587',
        '#205468',
        '#123541',
        '#d84129',
        '#ed993d',
        '#fff2d2',
        '#52817a',
      ],
      [
        '#5267a0',
        '#f6a6a5',
        '#ffe5ad',
        '#b1a1c1',
        '#687da4',
        '#374e78',
        '#202e54',
        '#cb4b44',
        '#ffb752',
        '#fff2dc',
        '#437985',
      ],
    ],
    [
      [
        '#66a599',
        '#b7cda4',
        '#ffdb80',
        '#87a99a',
        '#478680',
        '#1a5956',
        '#15393a',
        '#d95120',
        '#ffa525',
        '#ffebbd',
        '#729046',
      ],
      [
        '#74b9ce',
        '#ffdbac',
        '#fff3b5',
        '#9eb6bb',
        '#689491',
        '#396366',
        '#243d48',
        '#eb7336',
        '#ffc259',
        '#fff4d9',
        '#93b568',
      ],
    ],
    [
      [
        '#215260',
        '#43858a',
        '#e9b16b',
        '#30717b',
        '#225665',
        '#103a4b',
        '#102b38',
        '#d9472c',
        '#ffa835',
        '#ffe7ac',
        '#39847a',
      ],
      [
        '#3f426d',
        '#9174a0',
        '#ffab90',
        '#65658d',
        '#4a5278',
        '#2a3858',
        '#192742',
        '#bd4240',
        '#ff984c',
        '#ffe4a2',
        '#447683',
      ],
    ],
    [
      [
        '#298997',
        '#98c4b4',
        '#f5d495',
        '#699e97',
        '#107988',
        '#104e61',
        '#123844',
        '#e54c2d',
        '#f7b634',
        '#fff0ca',
        '#62905a',
      ],
      [
        '#609ed5',
        '#c2e3e8',
        '#fff2d2',
        '#95bbcf',
        '#419eb7',
        '#27657b',
        '#1b4656',
        '#fc705c',
        '#ffd475',
        '#fff9df',
        '#6d9c68',
      ],
    ],
  ][n][s];
  // Reframe the illustration only. Postage and paper stay fixed.
  g.save();
  if (o.view === 1) {
    g.translate(-28, -31);
    g.scale(1.105, 1.105);
  }
  if (o.view === 2) {
    g.translate(-76, -8);
    g.scale(1.15, 1.15);
  }
  function rect(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function oval(x, y, a, b, c, t = 0) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, a, b, t, 0, 7);
    g.fill();
  }
  function p(d, c) {
    g.fillStyle = c;
    g.fill(new Path2D(d));
  }
  function l(d, c, w = 1) {
    g.lineWidth = w;
    g.strokeStyle = c;
    g.stroke(new Path2D(d));
  }
  function grad(y, z, ...cols) {
    let a = g.createLinearGradient(0, y, 0, z);
    cols.forEach((v, i) => a.addColorStop(i / (cols.length - 1), v));
    return a;
  }
  function glow(x, y, a, c) {
    if (!s) return;
    let q = g.createRadialGradient(x, y, 0, x, y, a);
    q.addColorStop(0, c);
    q.addColorStop(1, c.slice(0, 7) + '00');
    rect(x - a, y - a, 2 * a, 2 * a, q);
  }
  function at(x, y, k, f) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    f();
    g.restore();
  }
  function cloud(x, y, k) {
    at(x, y, k, () => {
      if (v <= 1) {
        p('M-30 0H12Q22 -12 39 -9Q49 -27 74 -20Q92 -18 96 -7L154 0Z', white);
        rect(46, 4, 82, 1.6, white);
        return;
      }
      let f = n === 2 ? '#96a3b2' : white;
      if (v === 2) {
        g.scale(1, 0.7 + 0.45 * Math.sin(x));
        const shape =
          'M-38 3Q-22 -4 -10 -3Q-4 -14 14 -11Q21 -30 38 -26C39 -44 58 -61 76 -50Q94 -47 94 -29Q114 -35 118 -17Q142 -20 148 -7Q170 -6 182 0Q120 7 75 4T-38 3Z';
        p(shape, grad(-52, 4, f, f, n === 2 ? '#66768c' : '#f7d9ad'));
        p(
          'M-13 2Q40 0 48 -12Q54 -24 71 -18Q80 -37 95 -25L92 -19Q109 -22 112 -9Q124 -15 143 -4L165 0Q99 6 71 2Z',
          far + '77',
        );
        p('M-24 7L71 6L122 9L44 10Z', f + 'bb');
      } else {
        g.rotate(-0.075);
        g.scale(1.4, 0.55);
        p('M-56 0Q-7 -4 15 -12Q53 -24 88 -14L47 -12Q71 -8 99 -12L185 -14Q124 -8 89 -4Q32 1 -56 0Z', f + 'ac');
        p('M-20 9Q46 3 124 4L55 10Z M80 16L155 11L117 16Z', light + 'bb');
        for (let i = 0; i < 14; i++) {
          let u = Math.sin(x + i * 71) * 56 + 55;
          oval(u, Math.sin(i * 25 + x) * 14, 7 + i, 0.6, f + '77', -0.04);
        }
      }
    });
  }
  function birds(x, y) {
    for (let [u, v, k] of [
      [0, 0, 1],
      [32, -13, 0.65],
      [51, 2, 0.42],
    ])
      at(x + u, y + v, k, () => p('M-15 -6Q-5 -6 0 0Q6 -8 17 -8Q5 -4 0 4Q-5 -2 -15 -6', ink));
  }
  function water(y, x) {
    rect(0, y, 600, 340 - y, s ? grad(y, 340, haze, blue, deep) : blue);
    for (let i = 0; i < 390; i++) {
      let a = r() * 600,
        b = y + r() * (340 - y);
      rect(
        a,
        b,
        2 + r() * 32,
        0.4 + r() * 1.6,
        Math.abs(a - x) < r() * 65 ? white + 'cc' : i % 2 ? deep + '55' : white + '55',
      );
    }
    glow(x, y, 85, light + '99');
  }
  function pine(x, y, h, c) {
    at(x, y, h / 100, () =>
      p(
        'M-3 0V-15L-26 -12L-12 -37L-21 -35L-10 -57L-15 -55L0 -100L15 -55L10 -57L21 -35L12 -37L26 -12L3 -15V0Z',
        c,
      ),
    );
  }
  function bike(x, y, k) {
    at(x, y, k, () => {
      for (let a of [-39, 39]) {
        oval(a, -22, 23, 23, ink);
        oval(a, -22, 20, 20, far);
        for (let i = 0; i < 8; i++)
          l(`M${a} -22l${20 * Math.cos(i * 0.785)} ${20 * Math.sin(i * 0.785)}`, white, 1);
      }
      l('M-39 -22L-18 -54L0 -22H-39M0 -22L26 -56L-18 -54L-22 -63M-32 -63H-13M39 -22L22 -70H35', ink, 5);
      l('M-39 -22L-18 -54L0 -22H-39M0 -22L26 -56L-18 -54', red, 3);
    });
  }
  function tree(x, y, k) {
    at(x, y, k, () => {
      p('M-10 0L-3 -80L-39 -142L1 -97L10 -178L10 -110L51 -151L11 -90L12 0Z', ink);
      for (let j = 0; j < 30; j++) {
        let u = r() * 130 - 65;
        oval(
          u,
          -155 + 0.008 * u * u - r() * 47,
          21 + r() * 29,
          19 + r() * 25,
          [deep, green, gold, red, green][j % 5],
        );
      }
    });
  }
  function camera(x, y, k) {
    at(x, y, k, () => {
      rect(-38, -45, 76, 45, ink);
      rect(-38, -45, 76, 10, white);
      rect(-16, -52, 31, 12, deep);
      rect(21, -49, 10, 5, red);
      for (let [a, c] of [
        [22, white],
        [19, ink],
        [14, blue],
        [10, deep],
      ])
        oval(0, -22, a, a, c);
      oval(-5, -27, 4, 3, white);
    });
  }
  const objects = {
    自行车: bike,
    相机: camera,
    狗: (x, y, k) =>
      at(x, y, k, () => {
        p(
          'M-44 -38Q-24 -28 2 -39L18 -61L16 -76L32 -66L44 -68L49 -56L65 -51L58 -41L38 -37L27 -16L30 0H19L14 -16H-17L-26 0H-39L-34 -17L-41 -24Q-73 -29 -63 -53Q-46 -67 -42 -47Q-63 -49 -44 -38Z',
          ink,
        );
        p('M36 -39L57 -43L38 -34L27 -16L19 -18Z', white);
        oval(41, -56, 2, 2, white);
        l('M10 -52L36 -37', red, 5);
      }),
    猫: (x, y, k) =>
      at(x, y, k, () => {
        p('M-20 0Q-29 -24 -13 -38L-20 -66L-4 -56L12 -55L24 -67L20 -38Q37 -13 24 0Z', ink);
        l('M15 -5Q66 3 60 -22', ink, 7);
        oval(0, -45, 2, 2, gold);
        oval(12, -45, 2, 2, gold);
      }),
  };
  for (let id of ['耳机', '电脑', '咖啡', '面条', '手机', '书'])
    objects[id] = (x, y, k) =>
      at(x - 32 * k, y - 62 * k, k * 2, () => {
        l(motifs[id], white, 4);
        l(motifs[id], ink, 2.5);
      });
  const rust = '#9b3825',
    cherry = '#e75d36',
    brass = '#dc9946',
    ivory = '#fff1cd';
  const ctx = {
    scene,
    has,
    g,
    rect,
    oval,
    p,
    l,
    grad,
    at,
    cloud,
    ink,
    white,
    blue,
    deep,
    red,
    green,
    gold,
    light,
    haze,
    far,
    night,
    stream,
    r,
  };
  Object.assign(objects, inside(ctx), outside(ctx), goods(ctx), {
    水盆: basin(ctx),
    餐具: placeSetting(ctx),
  });
  stream('天空');
  rect(
    0,
    0,
    600,
    340,
    grad(
      0,
      240,
      ...(night
        ? ['#102142', '#455882', '#df997c']
        : time === '暮色'
          ? ['#554978', '#df8265', '#ffda8a']
          : time === '晨光'
            ? ['#7296bf', '#f8b198', '#ffdfa5']
            : [sky, haze, light]),
    ),
  );
  if (has('星空')) for (let i = 0; i < 95; i++) oval(500 * r(), 130 * r(), 0.35 + r(), 1, white);
  if (!weather || has('月亮')) oval(315, 79, 33, 33, night ? white : light);
  g.globalAlpha = night ? 0.36 : 0.94;
  stream('云层');
  cloud(3 + r() * 31, 82 + 20 * r(), 1.33);
  cloud(370 + r() * 30, 106 + 20 * r(), 1.32);
  cloud(190 + r() * 40, 44, 0.57);
  g.globalAlpha = 1;
  if (has('飞机'))
    at(174, 55, 1, () => {
      g.rotate(-0.27);
      p('M-210 -4L-27 -2L-27 0L-210 3Z M-210 7L-27 3L-27 5L-210 11Z', white + '99');
      p(
        'M-30 -3L-39 -14H-33L-20 -5H-4L-17 -24H-10L12 -5H30Q47 0 30 4H12L-11 24H-17L-5 4H-21L-34 12H-40L-30 3Z',
        night ? white : ink,
      );
      p('M-30 -3L-39 -14H-33L-20 -5Z', red);
    });
  if (has('烟花')) {
    stream('灯会·烟花');
    for (let [x, y, k] of [
      [185, 68, 1],
      [327, 52, 0.72],
      [408, 91, 0.51],
    ])
      at(x, y, k, () => {
        for (let j = 0; j < 36; j++) {
          g.rotate(Math.PI / 18);
          let a = 39 + 18 * r();
          l(`M0 -18L0 -${a - 9}`, j % 3 ? gold : white, 1.3);
          oval(0, -a, 1.4, 2, light);
        }
      });
  }
  skyDetails(ctx);
  stream('地貌');
  if (distance === '山峦') {
    p('M0 155L62 92L108 113L213 49L253 85L280 78L361 136L435 77L532 137L600 111V245H0Z', far);
    p(
      'M109 113L213 49L253 85L234 83L212 69L201 88L188 78L159 103L158 94Z M408 99L435 77L480 104L437 91L431 98L424 93Z',
      white,
    );
    p('M213 49L253 85L280 78L361 136L315 146L245 104L263 121L223 100Z', blue + 'aa');
    p('M0 116Q124 127 192 166L365 141L454 115L512 142L600 112V256H0Z', blue);
    cloud(225, 155, 0.72);
    p('M0 129Q150 171 317 182L600 147V340H0Z', deep);
  } else if (distance === '楼群') {
    p('M0 109L88 139L178 117L251 151L336 138L392 152L497 128L600 162V340H0Z', far);
    stream('远城');
    for (let x = 0; x < 600; ) {
      const w = 9 + 18 * r(),
        h = 12 + r() * (x < 210 ? 52 : x < 355 ? 21 : 39),
        y = 176 - h;
      rect(x, y, w, h, deep);
      rect(x, y, 3, h, blue);
      if (w > 17) rect(x + 5, y - 4, w - 9, 4, deep);
      for (let i = 5; i < w - 3; i += 5)
        for (let j = y + 5; j < 173; j += 7) if (r() < 0.4) rect(x + i, j, 2, 3, light);
      x += w + 1;
    }
  } else if (distance === '林带') {
    p('M0 76L82 116L147 100L284 155L399 118L426 124L600 80V209H0Z', far);
    p('M0 98L90 148L204 133L308 167L371 148L477 155L600 105V210H0Z', blue);
    for (let x = 0; x < 600; x += 8) pine(x, 197, 20 + 63 * r(), deep);
  } else if (distance === '海面' || distance === '水面') {
    birds(197, 63);
    p('M343 163L424 139L468 144L536 117L600 127V170H340Z', far);
    water(161, 218);
    if (distance === '水面') for (let x = 0; x < 600; x += 9) pine(x, 166, 10 + r() * 30, deep);
  } else {
    cloud(58, 201, 1.64);
    cloud(360, 177, 1.48);
    cloud(210, 239, 1.75);
  }
  if (scene === '留白') {
    cloud(85, 330, 2.5);
    cloud(377, 312, 2);
  } else {
    if (!['海面', '水面'].includes(distance))
      rect(0, 176, 600, 164, distance === '楼群' ? blue : distance === '天际' ? haze : green);
    p('M0 222Q210 256 600 213V340H0Z', weather === '雪' ? '#cee4e5' : deep);
    if (has('雾')) rect(0, 0, 600, 260, grad(0, 260, '#e0ece200', '#e0ece2be', '#e0ece210'));
    stream('设施');
    if (mid === '铁路') {
      rect(0, 191, 600, 38, ink);
      rect(0, 194, 600, 3, haze);
      rect(0, 209, 600, 3, far);
      for (let x of [98, 444]) {
        rect(x, 83, 5, 111, deep);
        rect(x - 22, 92, 63, 4, deep);
        l(`M${x} 115l30 -20`, deep, 3);
      }
      l('M0 90L99 92Q263 121 445 92L600 120 M0 110L100 105Q271 126 447 106L600 128', ink, 1.6);
      if (has('列车')) {
        for (let x of [-98, 89, 276])
          at(x, 125, 1, () => {
            p('M0 75V8Q0 0 10 0H159Q177 0 181 26L184 73Z', white);
            rect(0, 8, 174, 4, gold);
            rect(0, 50, 183, 18, red);
            rect(0, 68, 183, 6, deep);
            for (let j = 0; j < 6; j++) {
              rect(7 + 22 * j, 16, 18, 28, ink);
              rect(10 + 22 * j, 19, 12, 20, j % 3 ? blue : light);
            }
            rect(142, 13, 26, 53, deep);
            rect(145, 17, 20, 26, haze);
            rect(154, 14, 2, 51, ink);
            for (let u of [21, 154]) {
              oval(u, 74, 8, 8, ink);
              oval(u, 74, 4, 4, blue);
            }
          });
        p('M451 125Q482 124 512 178L517 199H451Z', white);
        p('M462 135H475L502 166H467Z', ink);
        p('M451 175H510L516 194H451Z', red);
        rect(493, 179, 14, 6, light);
      }
      rect(0, 216, 600, 124, night ? blue : haze);
      rect(0, 217, 600, 10, gold);
      for (let x = 0; x < 600; x += 14) rect(x, 220, 9, 4, white);
      for (let x = -150; x < 800; x += 84) l(`M${x} 230L${x * 1.5 - 150} 340`, deep + '66', 1.5);
      for (let y of [239, 260, 293, 335]) rect(0, y, 600, 1, deep + '77');
    } else if (mid === '台架') {
      rect(76, 48, 448, 184, '#192344');
      rect(97, 69, 406, 150, grad(69, 219, '#4a3260', '#e77456'));
      oval(300, 158, 71, 71, '#ffb35d');
      for (let j = 0; j < 7; j++) rect(222, 148 + 10 * j, 158, 2 + j * 0.74, '#bc5052');
      for (let x = 78; x < 505; x += 22) l(`M${x} 50l11 15 11 -15`, '#6a6381', 3);
      for (let x of [86, 512])
        for (let y = 70; y < 212; y += 22) l(`M${x - 7} ${y}l15 11 -15 11`, '#6a6381', 2);
      for (let j = 0; j < 8; j++) {
        const x = 118 + j * 51,
          dx = j % 2 ? 87 : -87;
        p(`M${x - 5} 73h10L${x + dx + 37} 232h-74Z`, j % 3 ? '#ffe9ae4d' : '#8de5eb66');
        oval(x, 72, 10, 6, ink);
        oval(x, 75, 6, 3, white);
      }
      for (let x of [32, 526])
        for (let y of [116, 172]) {
          rect(x, y, 44, 55, '#191c37');
          oval(x + 22, y + 30, 18, 18, '#695173');
          oval(x + 22, y + 30, 13, 13, ink);
          oval(x + 22, y + 30, 5, 5, '#443757');
        }
      rect(66, 214, 468, 37, ink);
      for (let x of [202, 285, 392])
        at(x, 218, x === 285 ? 1.18 : 0.95, () => {
          oval(0, -59, 8, 10, ink);
          p('M-9 -50H8L14 -22H-12Z', ink);
          l('M-5 -25L-15 0M4 -25L13 0M-7 -46L-15 -35L5 -27M5 -48L14 -30', ink, 6);
          if (x === 285) l('M6 0V-54H-1M6 -5L18 0M6 -5L-6 0', ink, 2.5);
          else {
            oval(-7, -28, 15, 9, red, -0.32);
            l('M-10 -26L32 -40', gold, 4);
          }
        });
    } else if (mid === '棚摊') {
      function stall(x, y, k, c) {
        at(x, y, k, () => {
          rect(0, -126, 180, 126, ink);
          rect(8, -102, 164, 72, grad(-102, -30, white, gold, red));
          for (let u = 0; u < 9; u++) {
            rect(u * 19 + 7, -47, 16, 11, white);
            oval(15 + u * 19, -48, 9, 5, u % 2 ? green : red);
          }
          for (let u of [15, 52, 122, 159]) {
            rect(u, -93, 5, 26, deep);
            oval(u + 2, -70, 10, 9, deep);
            oval(u + 2, -70, 6, 5, gold);
          }
          for (let u = 0; u < 10; u++) {
            p(`M${u * 18} -129h18l${u * 2 - 8} 38h-20Z`, u % 2 ? white : c);
            oval(0 + 20 * u, -92, 10, 8, u % 2 ? white : c);
          }
          rect(-5, -134, 191, 6, ink);
          rect(-3, -35, 186, 7, white);
          rect(4, -28, 173, 25, c);
          rect(12, -23, 157, 14, ink + '66');
        });
      }
      stall(165, 216, 0.54, blue);
      stall(328, 216, 0.58, red);
      stall(-16, 242, 1.12, red);
      stall(401, 244, 1.18, blue);
    } else if (mid === '营地') {
      // Lit A-frame tent, pitched across the clearing.
      oval(242, 259, 134, 10, ink);
      p('M118 246L178 151L280 136L350 252L220 262Z', gold);
      p('M178 151L280 136L350 252L220 262Z', red);
      p('M182 156L277 142L335 239L221 250Z', gold);
      p('M132 248L177 165L205 258Z', light);
      p('M150 250L176 180L174 254Z', ink);
      l('M98 254L178 149L280 134L375 258M178 149L221 265M115 245L220 263L353 253', white, 2);
      l('M101 243L97 259M370 247L378 264', ink, 4);
    } else if (mid === '拱桥') {
      p('M0 185Q300 62 600 185V226H397Q301 91 203 226H0Z', ink);
      l('M0 184Q300 61 600 184M0 170Q300 47 600 170', gold, 3);
      for (let x = 12; x < 600; x += 24) {
        let y = 110 + 60 * ((x - 300) / 300) ** 2;
        rect(x, y - 4, 3, 21, gold);
      }
    } else if (mid === '道路') {
      // The coastal road curves away to the right, leaving two flat foreground shoulders.
      p('M600 183Q455 182 290 226L0 258V340H600Z', deep);
      p('M600 187Q445 186 270 241L0 280V340H600Z', haze);
      p('M600 191C454 188 340 212 167 340H421Q424 211 600 197Z', ink);
      l('M600 192C455 190 344 216 179 340M409 340Q424 209 600 196', white, 2);
      p(
        'M279 340L307 313H316L292 340ZM327 295L343 280H350L337 295ZM362 265L377 254H382L369 265ZM400 239L414 231H418L404 239Z',
        gold,
      );
      for (let [x, y, k] of [
        [42, 275, 1],
        [235, 245, 0.6],
        [389, 209, 0.35],
        [493, 193, 0.2],
      ])
        at(x, y, k, () => {
          l('M0 0V-120Q0 -136 16 -136H37', ink, 6);
          rect(24, -137, 24, 6, ink);
          rect(26, -131, 20, 4, white);
        });
      if (has('公交'))
        at(304, 247, 0.92, () => {
          oval(0, 0, 61, 5, ink + '99');
          p('M-56 -6V-55Q-56 -63 -48 -63H22L59 -52V-15L22 -6Z', red);
          p('M22 -63L59 -52V-15L22 -6Z', deep);
          rect(-50, -54, 66, 29, ink);
          rect(-47, -51, 60, 22, light);
          rect(-21, -51, 3, 22, deep);
          for (let i = 0; i < 4; i++) p(`M${26 + i * 8} ${-55 + i * 2}l6 1v24l-6 1Z`, haze);
          rect(-56, -23, 78, 6, white);
          rect(-49, -14, 9, 4, gold);
          rect(6, -14, 9, 4, gold);
          for (let x of [-45, 11, 31, 52]) oval(x, x < 22 ? -7 : x === 31 ? -9 : -14, 6, 7, ink);
        });
      stream('路肩');
      for (let i = 0; i < 100; i++) {
        const x = r() * 600;
        if (x < 165 || x > 430) l(`M${x} 342l${r() * 26 - 13} ${-4 - r() * 17}`, i % 3 ? deep : green, 3);
      }
    } else if (mid === '街铺') {
      rect(195, 43, 311, 201, ink);
      rect(207, 51, 288, 57, blue);
      for (let x = 216; x < 490; x += 39) {
        rect(x, 60, 30, 38, deep);
        rect(x + 2, 62, 12, 33, x === 333 ? gold : far);
      }
      rect(203, 141, 290, 91, s ? grad(141, 232, white, gold, red) : gold);
      for (let j = 0; j < 3; j++) {
        for (let x = 211; x < 483; x += 9)
          rect(x, 166 + 21 * j - r() * 6, 6, 11 + r() * 5, [red, white, blue, deep][Math.floor(r() * 4)]);
        rect(203, 179 + 21 * j, 290, 3, ink);
      }
      for (let x of [241, 306, 357, 442, 481]) rect(x, 145, 5, 90, ink);
      rect(311, 151, 46, 81, deep);
      rect(315, 155, 38, 52, gold);
      rect(323, 175, 22, 10, white);
      for (let i = 0; i < 16; i++) {
        let x = 195 + i * 19;
        p(`M${x} 109h19l${(i - 7) * 1.4} 34h-20.4Z`, i % 2 ? red : white);
        oval(x + (i - 7) * 1.4 + 10, 143, 10.4, 8, i % 2 ? red : white);
      }
      rect(180, 101, 337, 9, ink);
      rect(81, 15, 7, 241, ink);
      rect(47, 30, 77, 4, ink);
      l('M0 20L81 29Q283 97 601 10M0 42L81 36Q325 148 601 40', ink, 2);
      l('M82 113Q82 79 134 87', ink, 5);
      oval(134, 91, 12, 6, white);
      glow(134, 93, 63, '#ffdc94dd');
    } else if (mid === '步道') {
      p('M0 154Q209 226 347 181Q505 163 600 189V340H0Z', green);
      p(
        'M354 179Q470 193 335 214C202 234 334 241 367 253Q424 271 427 340H184Q358 275 295 255C137 199 496 207 354 179Z',
        night ? haze : light,
      );
      p('M0 211Q177 269 279 241L302 256L361 286L484 236L600 208V340H0Z', green);
      p('M250 240Q415 262 294 297L179 340H389Q469 273 263 236Z', night ? haze : light);
      for (let x of [20, 60, 553, 590]) pine(x, 257, 88 + r() * 140, ink);
    } else if (mid === '岸线') {
      p('M0 165Q70 168 93 202L182 223L123 257H0Z', deep);
      p('M600 161L538 176L514 197L420 218L402 245H600Z', deep);
      p('M0 204Q102 208 192 262Q462 205 600 194V340H0Z', green);
      p('M0 230Q154 309 301 267T600 211V340H0Z', ink);
      glow(213, 174, 111, '#fffdda80');
    }
    if (has('彩灯')) {
      l('M18 38Q185 161 384 116Q450 109 562 48', ink, 2);
      for (let j = 1; j <= 12; j++) {
        const t = j / 14,
          x = 18 + 334 * t + 32 * t * t,
          y = 38 + 246 * t - 168 * t * t;
        rect(x - 1, y, 2, 7, ink);
        oval(x, y + 9, 5, 6, light);
        oval(x, y + 9, 2, 4, white);
      }
    }
    if (has('灯笼')) {
      function lantern(x, y, k) {
        at(x, y, k, () => {
          rect(-1, 0, 2, 72, gold);
          oval(0, 30, 19, 23, '#c63a29');
          oval(0, 30, 13, 23, '#f76a34');
          oval(0, 30, 6, 22, '#ffb943');
          rect(-9, 5, 18, 5, ink);
          rect(-9, 51, 18, 5, ink);
          rect(-3, 60, 6, 13, red);
        });
      }
      for (let [x, y, k] of [
        [24, 0, 1.48],
        [85, 3, 0.74],
        [421, 0, 0.53],
        [464, 1, 0.97],
      ])
        lantern(x, y, k);
    }
    if (has('篝火')) {
      at(393, 273, 1, () => {
        oval(0, -3, 61, 13, gold + '55');
        oval(0, -4, 33, 7, ink);
        l('M-26 -12L28 0M-25 0L24 -12', '#883f31', 7);
        p('M-19 -11Q-34 -29 -15 -40L-14 -28Q5 -53 -4 -65Q10 -60 12 -34L21 -43Q30 -24 16 -12Z', red);
        p('M-13 -10Q-20 -24 -7 -33L-6 -25L5 -46L18 -19L12 -10Z', gold);
        p('M-6 -10L1 -27L9 -11Z', white);
        for (let j = 0; j < 15; j++) oval(r() * 38 - 19, -39 - r() * 56, 1, 2, light, 0.48);
      });
    }
    if (o.plan.pose) {
      const run = o.plan.pose === '奔跑',
        sit = o.plan.pose === '坐姿',
        walk = run || o.plan.pose === '行走';
      for (let j = 0; j < (has('同伴') ? 2 : 1); j++)
        at(212 + j * 49, 258, 0.88 - j * 0.08, () => {
          const h = sit ? 23 : 0;
          oval(0, 0, 24, 3, ink + '66');
          l(
            sit
              ? 'M0 -26H20L22 0M-6 -26H12L13 0'
              : walk
                ? run
                  ? 'M0 -45L24 -32L16 -4M0 -45L-14 -18L-34 -29'
                  : 'M0 -45L17 0M0 -45L-19 0'
                : 'M-5 -45L-7 0M4 -45L9 0',
            ink,
            7,
          );
          at(0, h, 1, () => {
            oval(1, -85, 10, 12, ink);
            p('M-10 -72Q3 -77 11 -69L14 -43H-15Z', j ? white : red);
            l(
              walk ? 'M-6 -65L-21 -50M6 -65L17 -51L29 -63' : 'M-7 -64L-12 -40M6 -65L12 -44',
              j ? white : red,
              6,
            );
            rect(-10, -89, 23, 3, gold);
          });
        });
    }
    if (has('风'))
      for (let j = 0; j < 9; j++) {
        const x = r() * 510,
          y = 35 + r() * 145;
        l(`M${x} ${y}q26 -5 68 -2`, white + 'aa', 1.5);
      }
    if (has('花')) {
      if (!has('花')) return;
      stream('野花');
      for (let j = 0; j < 38; j++) {
        const x = j % 2 ? r() * 82 : 515 + r() * 88,
          y = 263 + r() * 72;
        l(`M${x + 4} 345L${x} ${y}`, green, 2);
        oval(x + 5, y + 14, 9, 3, green, -0.5);
        at(x, y, 0.42 + r() * 0.7, () => {
          for (let t = 0; t < 5; t++) {
            g.rotate((Math.PI * 2) / 5);
            oval(5, 0, 5, 3, j % 3 ? white : red);
          }
          oval(0, 0, 3, 3, gold);
        });
      }
    }
    function precip() {
      stream('降水');
      if (weather === '雪')
        for (let i = 0; i < 380; i++) oval(r() * 600, r() * 340, 1 + 2 * r(), 1 + 2 * r(), white + 'dd');
      if (has('雨')) {
        stream('雨');
        for (let i = 0; i < 480; i++) {
          let x = r() * 620,
            y = r() * 340;
          l(`M${x} ${y}l-4 11`, white + '55', 0.7);
        }
      }
    }
    if (indoor) precip();
    if (o.plan.room) rooms(ctx, o.plan.room);
    function worktop(c) {
      rect(0, 244, 600, 96, c);
      rect(0, 244, 600, 6, ink);
      stream('木纹');
      for (let i = 0; i < 70; i++) rect(r() * 600, 251 + r() * 86, 3 + r() * 84, 0.4 + r(), ink + '20');
      for (const y of [264, 291, 327]) rect(0, y, 600, 1, ink + '55');
      p('M140 250H210L140 340H29ZM221 250H360L333 340H155Z', white + '28');
    }
    if (front === '灶台') {
      rect(0, 178, 600, 69, haze);
      rect(0, 0, 173, 207, haze);
      rect(439, 0, 161, 205, haze);
      for (let x = 0; x < 600; x += 30)
        for (let y = 0; y < 246; y += 30) {
          if (x >= 150 && x < 450 && y < 180) continue;
          rect(x + 1, y + 1, 28, 28, night ? blue : white);
          if ((x + y) % 120 === 0) p(`M${x + 15} ${y + 7}l8 8 -8 8 -8 -8Z`, night ? far : haze);
        }
      rect(145, 0, 14, 185, deep);
      rect(440, 0, 14, 185, deep);
      rect(148, 0, 304, 12, deep);
      rect(143, 174, 315, 13, ink);
      rect(143, 174, 315, 4, gold);
      rect(233, 8, 7, 167, deep);
      rect(158, 52, 285, 5, deep);
      rect(159, 57, 281, 2, white + 'aa');
      // Stripe of scalloped linen over the open sash.
      for (let x = 149, i = 0; x < 447; x += 25, i++) {
        const c = i % 2 ? cherry : ivory;
        rect(x, 0, 25, 23, c);
        oval(x + 12.5, 23, 12.5, 7, c);
      }
      for (let y of [80, 149]) {
        rect(0, y, 135, 11, ink);
        rect(0, y, 135, 4, brass);
        p(`M0 ${y + 11}h135l-15 9H0Z`, deep + '66');
        for (let i = 0; i < 4; i++)
          at(17 + i * 31, y, 1, () => {
            const h = 28 + ((i * 17 + y) % 21);
            rect(-12, -h, 24, h, deep);
            rect(-10, 2 - h, 20, h - 4, [gold, green, red, light][(i + (y % 2)) % 4]);
            rect(-13, -h - 4, 26, 6, ink);
            rect(-8, -h + 4, 3, h - 9, white + '99');
            rect(-6, -h * 0.6, 13, 8, ivory);
          });
      }
      rect(463, 0, 137, 127, deep);
      rect(469, 3, 131, 117, green);
      rect(475, 11, 125, 101, blue);
      rect(482, 84, 6, 20, light);
      rect(465, 127, 135, 9, ink);
      rect(465, 136, 135, 9, ink + '44');
      // Fixed utensils along the wall leave the table exclusively for diary objects.
      l('M474 159H600', ink, 4);
      for (let x of [490, 519, 548, 577]) {
        l(`M${x - 4} 163q0 -11 5 -5v43`, deep, 4);
        oval(x + 1, 209, 8, 14, x % 2 ? rust : ink);
        oval(x - 1, 206, 3, 8, gold);
      }
      l('M309 230V176C309 149 351 147 351 177V187', ink, 9);
      l('M307 228V176Q307 158 325 157', white, 2);
      rect(296, 222, 24, 13, deep);
      rect(0, 230, 600, 14, deep);
      rect(0, 230, 600, 4, ivory);
      rect(250, 234, 179, 6, ink);
      worktop(night ? brass : '#f6be70');
    }
    if (front === '工作台') {
      rect(0, 194, 600, 55, deep);
      rect(0, 194, 600, 5, brass);
      for (let x of [0, 163, 402, 580]) {
        rect(x, 0, 16, 198, ink);
        rect(x, 0, 3, 198, light);
      }
      rect(0, 0, 600, 12, ink);
      rect(0, 31, 600, 5, ink);
      for (let i = 0; i < 4; i++) {
        rect(0, 10 + i * 7, 600, 4, deep);
        rect(0, 10 + i * 7, 600, 1, white + '77');
      }
      l('M189 0V104', ink, 1.5);
      oval(189, 106, 3, 6, red);
      // Perforated tool board with pinned geometric swatches.
      rect(0, 6, 147, 239, ink);
      rect(0, 12, 140, 225, night ? deep : blue);
      for (let x = 6; x < 140; x += 10) for (let y = 18; y < 232; y += 10) oval(x, y, 1.3, 1.3, ink);
      for (let [x, y, a, c] of [
        [39, 44, -0.12, white],
        [90, 80, 0.1, light],
        [55, 135, -0.05, gold],
      ])
        at(x, y, 1, () => {
          g.rotate(a);
          rect(-25, 0, 50, 53, ink + '66');
          rect(-27, -3, 50, 53, c);
          oval(0, 1, 3, 3, red);
          for (let j = 1; j <= 3; j++) rect(-20, 6 + 7 * j, j === 3 ? 19 : 32, 2, deep);
        });
      rect(471, 0, 129, 242, ink);
      rect(480, 8, 120, 230, deep);
      for (let y of [122, 191, 238]) {
        rect(472, y, 128, 7, ink);
        rect(472, y, 128, 2, gold);
      }
      for (let i = 0; i < 5; i++) {
        let x = 486 + i * 22;
        rect(x, 129, 19, 62, [blue, red, haze, green, brass][i]);
        rect(x + 4, 135, 11, 22, white);
        oval(x + 9, 180, 3, 3, ink);
      }
      rect(487, 203, 87, 34, blue);
      rect(497, 207, 66, 5, ink);
      rect(492, 226, 43, 4, light);
      rect(164, 214, 278, 2, far);
      for (let i = 0; i < 6; i++) {
        rect(328 + 14 * i, 213, 8, 4, ink);
        rect(328 + 14 * i, 213, 4, 2, gold);
      }
      worktop(night ? blue : '#dca35d');
    }
    if (front === '银幕') {
      rect(0, 0, 600, 20, ink);
      rect(0, 177, 600, 163, ink);
      rect(0, 0, 114, 191, ink);
      rect(486, 0, 114, 191, ink);
      p('M114 121L170 98L192 109L253 71L325 130L420 92L486 116V177H114Z', far);
      p('M114 140L154 123L232 149L392 122L486 137V177H114Z', blue);
      rect(114, 149, 372, 28, deep);
      stream('银幕');
      for (let i = 0; i < 90; i++) rect(114 + r() * 343, 150 + r() * 26, 3 + r() * 24, 1, white + '66');
      l('M111 17H489V180H111Z', brass, 2);
      for (let side of [0, 600])
        at(side, 0, 1, () => {
          if (side) g.scale(-1, 1);
          for (let i = 0; i < 8; i++) {
            let x = i * 13;
            p(`M${x} 0h16Q${x + 6} 125 ${x + 13} 235h-17Z`, i % 2 ? rust : '#7a2831');
          }
          rect(93, 0, 3, 205, gold);
          rect(18, 132, 25, 7, cherry);
          rect(24, 133, 13, 4, white);
        });
      for (let i = 0; i < 27; i++) {
        oval(118 + i * 14, 8, 2, 2, light);
        oval(118 + i * 14, 189, 1.6, 1.6, brass);
      }
      for (let j = 0; j < 3; j++) {
        let k = 0.65 + j * 0.23;
        for (let i = -6; i <= 6; i++)
          at(300 + 65 * k * i + (j % 2) * 24, 235 + j * 45, k, () => {
            p('M-30 0V-35Q-32 -56 0 -56T30 -35V0Z', j === 0 ? rust : '#74232a');
            p('M-25 0V-34Q-25 -49 0 -49T25 -34V0Z', j === 2 ? red : cherry);
            l('M-22 -33Q-24 -45 0 -45T22 -33', gold, 2);
            rect(-27, -15, 54, 15, rust);
            rect(-31, -22, 7, 22, ink);
            rect(24, -22, 7, 22, ink);
          });
      }
      rect(0, 295, 600, 45, ink);
      rect(0, 296, 600, 4, brass);
      rect(0, 300, 600, 10, deep);
    }
    if (front === '窗框') {
      rect(0, 242, 600, 98, gold);
      rect(0, 241, 600, 9, ink);
      rect(0, 0, 31, 255, deep);
      rect(568, 0, 32, 255, deep);
    }
    if (front === '月台') {
      p('M0 0H270L222 30H0ZM0 4H184L119 55H0Z', ink);
      rect(0, 27, 222, 6, red);
      rect(31, 30, 16, 217, ink);
      rect(34, 33, 4, 204, blue);
      l('M39 100L117 31', ink, 9);
      rect(172, 31, 4, 27, ink);
      oval(174, 79, 26, 26, ink);
      oval(174, 79, 22, 22, white);
      at(174, 79, 1, () => {
        for (let j = 0; j < 12; j++) {
          g.rotate(Math.PI / 6);
          rect(-1, -20, 2, 4, deep);
        }
        l('M-9 -7L0 0L13 -8', ink, 3);
        oval(0, 0, 2, 2, red);
      });
      p('M0 232L48 244L277 340H0Z', deep + '55');
    }
    if (has('相片')) {
      l('M0 36Q300 113 600 17', ink, 3);
      for (let [x, y, a] of [
        [289, 72, -0.15],
        [423, 63, 0.13],
      ])
        at(x, y, 1, () => {
          g.rotate(a);
          rect(-46, 0, 92, 112, white);
          rect(-38, 9, 76, 79, blue);
          oval(16, 34, 13, 13, light);
          p('M-38 60L-14 34L17 69L38 48V88H-38Z', green);
          rect(-4, -9, 8, 27, red);
        });
    }
    if (o.plan.density) crowd(ctx, o.plan.density);
    if (surface === '长椅') {
      for (let j = 0; j < 3; j++) rect(52, 224 + j * 16, 490, 12, red);
      rect(46, 296, 502, 17, gold);
      for (let x of [90, 510]) rect(x, 313, 12, 27, ink);
    }
    if (surface === '桌面') {
      const width = o.slots.some((x) => x.type === '地') ? 386 : 600;
      rect(0, 257, width, 83, gold);
      rect(0, 255, width, 6, ink);
      for (let y of [281, 310, 335]) rect(0, y, width, 2, deep + '55');
    }
    objects.笔记 = (x, y, k) =>
      at(x, y, k, () => {
        p('M-52 -4L-34 -54L48 -48L36 2Z', white);
        l('M5 -51L-8 0', deep, 2);
        for (let i = 0; i < 5; i++) rect(-31 - i * 2, -43 + 7 * i, 23, 2, blue);
        l('M16 -10L48 -63', red, 5);
      });
    for (let { x, y, k, id } of o.slots) {
      stream(id);
      oval(x, y, 46 * k, 4 * k, ink + '66');
      g.save();
      g.shadowColor = white;
      g.shadowBlur = 3;
      objects[id](x, y, k);
      g.restore();
    }
    if (!indoor) precip();
    details(ctx, o);
  }
  rect(0, 0, 600, 340, o.mood < 0 ? '#18468010' : o.mood > 0 ? '#ff982613' : '#ffffff00');
  g.restore();
  let stamp = postage(o);
  g.save();
  g.translate(542, 66);
  g.rotate(0.062);
  g.shadowColor = '#14232955';
  g.shadowBlur = 6;
  g.shadowOffsetY = 4;
  g.drawImage(stamp, -40, -50, 80, 100);
  g.restore();
  stream('套印');
  let im = g.getImageData(0, 0, 1200, 680),
    d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    let x = (i / 4) % 1200,
      y = Math.floor(i / 4800),
      v = (r() - 0.5) * (s ? 13 : 37);
    if (!s) {
      if (x < 1198) d[i] = d[i + 8];
      if ((x + y * 2) % 6 < 2 && y % 5 < 2) v -= 23;
      if (r() < 0.006) v += 60;
    }
    for (let j = 0; j < 3; j++) d[i + j] += v;
  }
  g.putImageData(im, 0, 0);
}
