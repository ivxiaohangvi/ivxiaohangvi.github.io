// Architectural fragments. Leave glass unpainted: the backdrop has already been printed.
export function rooms(ctx, room) {
  const { g, rect, oval, p, l, at, ink, white, deep, light, blue, haze, gold, red, green, night, r, stream } =
    ctx;
  const spans = {
    货架: [172, 428],
    办公区: [136, 498],
    车厢: [76, 524],
    餐区: [114, 486],
    客房: [194, 434],
    上下铺: [210, 426],
    诊室: [145, 441],
    瓷砖墙: [180, 430],
  };
  if (!Object.hasOwn(spans, room)) return;
  const [a, b] = spans[room],
    wood = '#af5939',
    cream = night ? '#cba977' : white,
    wall = night ? blue : haze;
  g.save();
  stream('室内·' + room);
  g.lineJoin = 'round';
  // Floorboards, interrupted sunlight, recessed sill.
  rect(0, 247, 600, 93, night ? deep : wall);
  for (let x = -260; x < 900; x += 69) l(`M${x} 247L${x + (x - 300) * 0.75} 340`, ink + '38', 1.2);
  for (const y of [261, 282, 316]) rect(0, y, 600, 1, ink + '33');
  if (!night) p(`M${a} 247H${b}L${b - 84} 340H${a - 114}Z`, light + '55');
  rect(0, 0, a, 247, wall);
  rect(b, 0, 600 - b, 247, wall);
  rect(0, 0, 600, 23, ink);
  rect(0, 183, 600, 64, wall);
  rect(0, 235, 600, 12, deep);
  for (const x of [a - 6, b - 3]) {
    rect(x, 18, 9, 165, ink);
    rect(x, 18, 2, 165, cream);
  }
  rect(a - 12, 179, b - a + 24, 9, deep);
  rect(a - 12, 178, b - a + 24, 3, cream);
  rect(a, 21, b - a, 7, deep);
  rect(a, 27, b - a, 2, gold);
  // A pair of faint glints off-centre; preserve the centre of the view.
  p(`M${a + 8} 120l45 -91h17l-62 123Z M${a + 8} 164l66 -135h6l-72 146Z`, white + '25');
  function lamp(x, y, k) {
    at(x, y, k, () => {
      rect(-1, -130, 2, 112, ink);
      rect(-5, -22, 10, 10, gold);
      oval(0, 3, 12, 11, light);
      oval(0, 2, 7, 7, white);
      p('M-28 0L-14 -16H14L28 0Z', red);
      rect(-28, 0, 56, 4, ink);
      if (night) p('M-21 4L-38 60H38L21 4Z', light + '26');
    });
  }
  function cabinet(x, y, w, h) {
    rect(x, y, w, h, ink);
    rect(x + 4, y + 4, w - 8, h - 8, deep);
    for (let i = 0; i < 2; i++) {
      const d = x + 5 + i * (w / 2 - 4);
      rect(d, y + 5, w / 2 - 6, h - 10, green);
      rect(d + (i ? 6 : w / 2 - 15), y + h * 0.42, 3, 15, cream);
    }
  }
  function pillow(x, y, k) {
    at(x, y, k, () => {
      p('M0 0Q-1 -19 10 -20L45 -15Q53 -12 57 0Z', white);
      p('M0 0L7 -8L51 -6L57 0Z', haze);
    });
  }
  function rack(x, y, w, n) {
    at(x, y, 1, () => {
      rect(0, 0, w, n * 49 + 7, ink);
      rect(4, 4, w - 8, n * 49, deep);
      for (let i = 0; i < n; i++) {
        const y = 47 + 49 * i;
        for (let u = 8; u < w - 17; ) {
          const h = 21 + Math.floor(r() * 17),
            s = Math.min(w - u - 6, 9 + Math.floor(r() * 11)),
            c = [gold, green, cream, red, blue][Math.floor(r() * 5)];
          rect(u, y - h, s, h, c);
          rect(u, y - h, s, 2, light);
          rect(u, y - h + 6, s, 3, ink + '77');
          rect(u + 2, y - 10, s - 4, 5, white);
          u += s + 2;
        }
        rect(0, y, w, 7, wood);
        rect(0, y, w, 2, gold);
        for (let t = 14; t < w - 10; t += 37) rect(t, y, 10, 5, white);
      }
    });
  }
  switch (room) {
    case '货架':
      rack(0, 35, 160, 4);
      rack(441, 131, 159, 2);
      rack(441, 35, 48, 2);
      for (const x of [187, 401]) {
        rect(x, 193, 15, 36, ink);
        rect(x + 3, 196, 9, 27, gold);
      }
      lamp(232, 50, 0.72);
      lamp(367, 50, 0.72);
      break;
    case '办公区':
      rect(0, 0, 124, 236, deep);
      rack(0, 123, 122, 2);
      rect(12, 31, 98, 80, wood);
      for (let i = 0; i < 5; i++)
        at(32 + 29 * (i % 3), 50 + 32 * (i % 2), 1, () => {
          g.rotate((r() - 0.5) * 0.3);
          rect(-12, -9, 24, 30, i % 2 ? gold : white);
          oval(0, -7, 2, 2, red);
          for (let j = 0; j < 3; j++) rect(-8, j * 5, 14, 2, deep);
        });
      for (let y = 30; y <= 50; y += 6) rect(a, y, b - a, 3, cream);
      for (let x of [239, 407]) rect(x, 27, 5, 154, deep);
      for (let x of [50, 380])
        at(x, 0, 1, () => {
          rect(0, 179, 168, 10, wood);
          rect(0, 179, 168, 3, gold);
          rect(4, 189, 9, 58, ink);
          rect(153, 189, 9, 58, ink);
          rect(29, 113, 98, 55, ink);
          rect(33, 117, 90, 46, blue);
          rect(33, 117, 90, 6, light);
          rect(40, 129, 23, 29, deep);
          for (let j = 0; j < 4; j++) rect(70, 130 + 6 * j, 18 + r() * 27, 2, j % 2 ? haze : gold);
          rect(73, 167, 10, 10, ink);
          rect(63, 175, 30, 4, ink);
          rect(95, 212, 6, 28, ink);
          l('M72 245L98 237L124 245', ink, 4);
          rect(61, 208, 74, 8, ink);
          p('M69 209L60 165Q60 155 72 155H123Q136 155 135 166L127 209Z', green);
          rect(70, 161, 52, 4, haze);
        });
      break;
    case '车厢':
      rect(0, 0, 600, 14, blue);
      rect(53, 5, 417, 6, light);
      rect(0, 22, 600, 13, deep);
      for (const x of [206, 389]) {
        rect(x, 34, 13, 148, ink);
        rect(x + 4, 34, 3, 148, cream);
      }
      for (let x = 100; x < 488; x += 69) {
        rect(x, 29, 5, 26, deep);
        l(`M${x + 2} 52l-12 20h24Z`, gold, 4);
      }
      for (const x of [0, 375]) {
        rect(x, 157, 225, 84, ink);
        rect(x, 158, 225, 51, blue);
        rect(x, 158, 225, 9, green);
        rect(x, 208, 225, 14, red);
        rect(x, 208, 225, 4, gold);
        for (let j = 1; j < 4; j++) rect(x + 56 * j, 158, 3, 64, deep);
      }
      for (let x of [62, 226, 367, 531]) {
        rect(x, 31, 7, 216, deep);
        rect(x + 2, 31, 3, 216, cream);
      }
      rect(237, 188, 125, 57, deep);
      rect(243, 191, 113, 51, blue);
      rect(298, 191, 5, 51, ink);
      break;
    case '餐区':
      for (let x of [164, 302, 440]) lamp(x, 62, 0.93);
      for (const x of [0, 393])
        at(x, 0, 1, () => {
          rect(0, 157, 207, 76, wood);
          rect(0, 159, 207, 55, red);
          for (let i = 7; i < 207; i += 22) rect(i, 159, 3, 53, wood);
          rect(0, 207, 207, 8, gold);
          rect(0, 221, 207, 26, ink);
          rect(98, 195, 12, 47, deep);
          rect(76, 241, 56, 6, deep);
          oval(103, 196, 83, 12, ink);
          oval(103, 191, 83, 11, cream);
          for (const x of [72, 137]) {
            oval(x, 191, 24, 5, haze);
            oval(x, 190, 19, 4, white);
            rect(x - 31, 186, 2, 9, blue);
          }
          rect(99, 173, 9, 15, green);
          rect(101, 168, 5, 6, deep);
        });
      break;
    case '客房':
      for (const x of [a - 15, b - 18]) {
        p(`M${x} 21h52l-17 103 17 119h-56Z`, green);
        rect(x + 8, 22, 7, 210, deep);
        rect(x - 3, 118, 47, 7, gold);
      }
      rect(0, 101, 151, 132, wood);
      rect(7, 109, 134, 83, red);
      for (let x = 17; x < 140; x += 23) rect(x, 112, 3, 77, wood);
      rect(0, 193, 329, 52, ink);
      p('M0 183H272L339 211H0Z', white);
      rect(0, 211, 339, 19, cream);
      pillow(17, 183, 1.3);
      pillow(87, 183, 1.12);
      p('M162 184H273L339 211V232H221V211Z', blue);
      p('M186 184H200L259 211V232H245V211Z', gold);
      cabinet(458, 186, 142, 60);
      lamp(467, 133, 0.8);
      break;
    case '上下铺':
      for (const [x, w] of [
        [0, 192],
        [444, 156],
      ])
        at(x, 0, 1, () => {
          for (let y of [99, 221]) {
            rect(0, y - 23, w, 25, white);
            rect(0, y - 15, w, 18, blue);
            rect(0, y, w, 10, deep);
            rect(0, y, w, 2, light);
            pillow(7, y - 23, 0.94);
            rect(w - 69, y - 25, 62, 25, green);
            rect(w - 55, y - 25, 6, 25, gold);
          }
          rect(3, 21, 9, 225, ink);
          rect(w - 9, 21, 9, 225, ink);
          rect(6, 58, w - 11, 6, ink);
          for (let i = 69; i < w - 8; i += 34) rect(i, 60, 4, 37, ink);
        });
      for (let x of [140, 178]) rect(x, 62, 6, 185, wood);
      for (let y = 80; y < 247; y += 23) rect(140, y, 44, 5, gold);
      break;
    case '诊室':
      rect(0, 22, 132, 150, deep);
      rect(5, 27, 122, 139, cream);
      for (let y = 78; y < 170; y += 41) {
        for (let x = 10; x < 119; x += 19) {
          const h = 19 + Math.floor(12 * r());
          rect(x, y - h, 14, h, x % 3 ? blue : green);
          rect(x + 2, y - h - 4, 10, 4, ink);
          rect(x, y - 15, 14, 10, white);
        }
        rect(4, y, 124, 5, green);
      }
      cabinet(0, 177, 150, 70);
      cabinet(447, 149, 153, 98);
      rect(451, 35, 42, 43, white);
      rect(467, 43, 10, 26, green);
      rect(459, 51, 26, 10, green);
      rect(391, 35, 4, 200, deep);
      rect(339, 35, 101, 5, ink);
      for (let x = 351; x < 443; x += 13) {
        rect(x, 40, 2, 13, ink);
        rect(x - 6, 49, 13, 171, x % 2 ? green : haze);
        rect(x - 6, 64, 13, 6, white);
      }
      for (const x of [165, 348]) {
        rect(x, 214, 7, 28, deep);
        oval(x + 3, 241, 6, 6, ink);
      }
      rect(137, 196, 247, 21, deep);
      rect(137, 191, 247, 18, white);
      rect(216, 189, 168, 18, green);
      pillow(147, 191, 1.1);
      break;
    case '瓷砖墙':
      for (let y = 0; y < 240; y += 24)
        for (let x = 0; x < 600; x += 24) {
          if (x + 24 > a && x < b && y + 24 > 21 && y < 179) continue;
          rect(x + 1, y + 1, 22, 22, night ? blue : cream);
          rect(x + 2, y + 2, 20, 2, white + '88');
          if (((x + y) / 24) % 5 === 0) p(`M${x + 12} ${y + 3}l9 9 -9 9 -9 -9Z`, green);
        }
      rect(0, 229, 600, 17, deep);
      rect(0, 229, 600, 4, gold);
      rect(299, 25, 6, 157, ink);
      rect(a, 74, b - a, 6, deep);
      break;
  }
  g.restore();
}

// A shallow arc of silhouettes keeps the middle third free for fixtures and focal objects.
export function crowd(ctx, density) {
  if (density !== 1 && density !== 2) return;
  const { g, at, rect, p, l, oval, stream, r, ink, deep, green, blue, gold, red, white } = ctx;
  g.save();
  stream('两侧人群');
  const colors = [blue, green, deep, red, ink];
  for (let row = 0; row < density; row++)
    for (let side of [-1, 1]) {
      const n = row ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const edge = 17 + i * (row ? 49 : 55) + r() * 9;
        at(side === -1 ? edge : 600 - edge, 241 + row * 28 + r() * 7, 0.72 + row * 0.22 + r() * 0.14, () => {
          g.scale(-side, 1);
          const c = colors[Math.floor(r() * colors.length)];
          oval(0, 0, 26, 5, ink + '66');
          l('M-7 -56L-11 0M8 -56L14 0', ink, 10);
          rect(-17, -4, 17, 5, ink);
          rect(10, -4, 17, 5, ink);
          rect(-4, -97, 10, 15, gold);
          oval(2, -105, 13, 16, white);
          p('M-11 -94Q-24 -124 0 -124Q16 -124 17 -110L5 -113L0 -95Z', ink);
          p('M-18 -80Q-7 -98 12 -89Q20 -87 19 -70L22 -43H-23Z', c);
          l('M-8 -85L9 -63L17 -64', white + '66', 3);
          if (r() < 0.46) {
            rect(-23, -77, 18, 27, ink);
            rect(-22, -73, 15, 16, gold);
          }
          if (r() < 0.38) {
            p('M-13 -115Q-9 -135 11 -121L21 -113Z', red);
            rect(-14, -116, 34, 4, gold);
          }
        });
      }
    }
  g.restore();
}
