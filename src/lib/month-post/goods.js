// Bottom-centred silhouettes. Independent of the background and of the story classifier.
export function goods({
  g,
  rect,
  oval,
  p,
  l,
  grad,
  at,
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
}) {
  const item =
    (draw) =>
    (x, y, k = 1) =>
      at(x, y, k, () => {
        g.lineJoin = g.lineCap = 'round';
        draw();
      });
  const milk = '#fff5d9',
    coral = '#ed5437',
    plum = '#8c3530',
    mint = '#7dc8ac',
    tea = '#cd8742';
  function steam(x, y) {
    at(x, y, 1, () => l('M0 0q-6 -6 0 -11t0 -10', milk, 2.5));
  }
  function bowl(body, broth) {
    rect(-15, -6, 30, 6, ink);
    rect(-13, -6, 26, 4, body);
    p('M-38 -34Q-34 -4 0 -3Q34 -4 38 -34Z', ink);
    p('M-35 -33Q-30 -6 0 -6Q30 -6 35 -33Z', body);
    oval(0, -34, 38, 10, ink);
    oval(0, -34, 35, 8, milk);
    oval(0, -33, 32, 6, broth);
  }
  function leaves(x, y) {
    at(x, y, 1, () => {
      oval(-5, -5, 5, 10, green, -0.7);
      oval(3, -8, 4, 11, mint, 0.33);
      oval(7, -4, 4, 8, green, 0.86);
      l('M0 0L-6 -8M0 0L7 -6', light, 1.5);
    });
  }
  function eyes(y) {
    for (const x of [-10, 10]) {
      oval(x, y, 3, 4, ink);
      oval(x + 1, y - 1, 1, 1, milk);
    }
    l(`M-4 ${y + 6}q4 4 8 0`, ink, 2);
  }
  return {
    奶茶: item(() => {
      l('M4 -47L17 -75', ink, 8);
      l('M4 -47L17 -75', coral, 5);
      p('M-24 -55H24L18 -4Q0 3 -18 -4Z', ink);
      p('M-21 -53H21L15 -6Q0 -1 -15 -6Z', milk);
      p('M-20 -43Q-6 -38 5 -44Q12 -47 20 -43L15 -6Q0 -1 -15 -6Z', tea);
      for (let i = 0; i < 7; i++)
        oval(i < 4 ? i * 8 - 12 : (i - 4) * 9 - 9, i < 4 ? -10 : -18, 3.6, 3.6, ink);
      rect(-26, -58, 52, 8, ink);
      rect(-25, -57, 50, 4, light);
      l('M-16 -45L-14 -26', milk, 3);
      oval(2, -32, 10, 9, coral);
      l('M-2 -32L1 -29L6 -36', white, 2);
    }),
    火锅: item(() => {
      steam(-16, -49);
      steam(12, -52);
      rect(-24, -12, 48, 12, ink);
      rect(-20, -10, 40, 7, plum);
      for (let x of [-12, 0, 12]) oval(x, -6, 3, 2, gold);
      l('M-32 -32H-42V-23H-30M32 -32H42V-23H30', ink, 5);
      p('M-35 -36H35L30 -15Q0 -5 -30 -15Z', ink);
      p('M-31 -35H31L27 -17Q0 -9 -27 -17Z', tea);
      oval(0, -37, 36, 14, ink);
      oval(0, -37, 33, 12, gold);
      oval(0, -37, 30, 10, coral);
      p('M0 -47C-24 -42 22 -31 0 -27A30 10 0 0 0 0 -47Z', milk);
      l('M0 -47C-24 -42 22 -31 0 -27', tea, 2.5);
      leaves(17, -38);
      for (let x of [-22, -13]) oval(x, -39, 4, 4, milk);
      oval(-10, -32, 5, 2, plum, -0.4);
      oval(13, -33, 5, 2, tea, 0.6);
    }),
    麻辣烫: item(() => {
      bowl(coral, plum);
      steam(-4, -54);
      leaves(-20, -35);
      for (let i = 0; i < 2; i++)
        at(2 + 9 * i, -33, 1, () => {
          g.rotate(0.39 + 0.19 * i);
          rect(-1, -43, 2, 42, ink);
          for (let y of [-24, -13, -4]) {
            oval(0, y, 6, 5, tea);
            oval(-1, y - 1, 5, 4, i ? gold : milk);
          }
        });
      l('M-20 -31q9 5 16 -3l-3 4', coral, 4);
      l('M-27 -22Q0 -9 27 -22', light, 3);
    }),
    米线: item(() => {
      bowl(blue, tea);
      leaves(-20, -35);
      for (let j = 0; j < 5; j++) l(`M${-14 + j * 6} -31q4 -6 8 -2`, milk, 2.6);
      for (let j = 0; j < 4; j++) l(`M${-3 + j * 4} -61q-4 7 0 14t0 15`, milk, 2.6);
      l('M-9 -60L40 -76M-9 -56L41 -68', ink, 3);
      l('M-26 -20Q0 -10 26 -20', white, 3);
      steam(-20, -51);
    }),
    米饭: item(() => {
      bowl(milk, milk);
      oval(0, -38, 31, 13, milk);
      oval(-4, -47, 20, 9, milk);
      for (let j = 0; j < 18; j++)
        oval(((j * 19) % 43) - 21, -34 - ((j * 7) % 15), 2.2, 1.1, j % 5 ? light : green, j * 0.92);
      for (let j = -2; j <= 2; j++) oval(j * 10, -16 - j * j * 1.4, 2.8, 5, blue, -j * 0.3);
      steam(9, -55);
    }),
    饮料: item(() => {
      p('M-17 -62H17L21 -55V-8L17 -1H-17L-21 -8V-55Z', ink);
      rect(-18, -56, 36, 49, coral);
      p('M-18 -25Q-10 -42 18 -47V-37Q-5 -34 -18 -15Z', milk);
      oval(5, -30, 11, 11, gold);
      oval(5, -30, 9, 9, milk);
      oval(5, -30, 7, 7, gold);
      for (let j = 0; j < 6; j++)
        at(5, -30, 1, () => {
          g.rotate((j * Math.PI) / 3);
          rect(0, 0, 7, 1, milk);
        });
      rect(-17, -62, 34, 5, haze);
      rect(-17, -7, 34, 4, haze);
      oval(0, -62, 17, 3, white);
      oval(-3, -62, 7, 2, ink);
      rect(-15, -51, 3, 13, light);
    }),
    牛奶: item(() => {
      p('M-24 -3V-54L-12 -70H19L26 -56V-5L13 0Z', ink);
      p('M-21 -52L11 -49V-3L-21 -6Z', milk);
      p('M11 -49L23 -54V-7L11 -3Z', blue);
      p('M-21 -54L-11 -68H17L11 -51Z', haze);
      rect(-12, -73, 31, 6, blue);
      p('M-21 -19Q-11 -10 -4 -17L11 -23V-3L-21 -6Z', blue);
      p('M-5 -44Q-22 -24 -6 -22Q9 -22 -5 -44Z', blue);
      l('M-10 -30Q-10 -27 -7 -27', milk, 2);
      rect(15, -41, 4, 20, white);
    }),
    麦片: item(() => {
      l('M11 -34L33 -66', ink, 7);
      l('M11 -34L33 -66', haze, 4);
      bowl(green, milk);
      for (let j = 0; j < 24; j++) {
        const x = ((j * 19) % 54) - 27,
          y = -36 + Math.sin(j * 4) * 4;
        oval(x, y, 4, 2, j % 6 ? gold : coral, j * 0.65);
        oval(x - 1, y, 1.7, 0.65, tea, j * 0.65);
      }
      for (let x of [-16, -3, 6]) oval(x, -37, 3.6, 3.6, deep);
      l('M0 -10V-22M-6 -21L0 -16L6 -21M-5 -16L0 -12L5 -16', light, 2);
    }),
    小水怪: item(() => {
      // 手织 Nessie：取 infinity.glb 的暖白织物、朝左的长颈和四个错开的落脚点。
      const wool = '#fffdf0',
        shade = '#d8d5bd',
        stitch = '#e6dfc8',
        bead = '#202525';
      const flipper = (x, y, angle, color) => {
        oval(x, y, 13, 6.7, ink, angle);
        oval(x, y - 0.5, 11.3, 5.1, color, angle);
      };
      flipper(-11, -11, -0.2, shade);
      flipper(34, -12, 0.48, shade);
      const body =
        'M-42 -54C-45 -61 -39 -66 -32 -66C-28 -73 -12 -72 -8 -63C-4 -55 -11 -44 -6 -38C-2 -34 8 -40 19 -34C27 -30 28 -23 34 -23Q40 -23 44 -27Q43 -16 31 -14C21 -7 -3 -6 -13 -14C-24 -22 -14 -45 -26 -48Q-39 -47 -42 -54Z';
      p(body, wool);
      l(body, ink, 2.2);
      p(
        'M-40 -55Q-34 -50 -24 -51C-10 -50 -23 -24 -9 -18Q5 -8 29 -15C15 -6 -6 -9 -13 -16C-22 -24 -13 -46 -25 -49Q-37 -48 -40 -55Z',
        shade,
      );
      flipper(-13, -7, -0.37, wool);
      flipper(24, -7, 0.39, wool);
      oval(-19, -60, 3.5, 3.9, bead);
      oval(-20, -61.4, 1.1, 1.1, wool);
      oval(-36, -60, 1.4, 1.1, ink);
      l('M-41 -54Q-36 -52 -31 -54', ink, 1.35);
      for (const [x, y, n] of [
        [-16, -49, 1],
        [-15, -42, 1],
        [-12, -33, 2],
        [-12, -27, 5],
        [-7, -21, 4],
        [2, -32, 2],
      ]) {
        for (let i = 0; i < n; i++) at(x + i * 7, y, 1, () => l('M0 0l2 2 2 -2', stitch, 1.5));
      }
    }),
    玩偶: item(() => {
      for (let d of [-1, 1]) {
        oval(19 * d, -63, 12, 12, tea);
        oval(19 * d, -63, 7, 7, plum);
        oval(23 * d, -26, 8, 16, tea, -d * 0.7);
      }
      oval(0, -23, 21, 21, tea);
      oval(0, -21, 13, 15, milk);
      oval(0, -49, 27, 21, tea);
      oval(0, -44, 13, 9, light);
      eyes(-51);
      oval(0, -47, 4, 2, ink);
      for (let d of [-1, 1]) {
        oval(18 * d, -10, 11, 10, tea);
        oval(18 * d, -9, 6, 6, plum);
      }
      p('M-12 -35L0 -30L12 -35V-23L0 -29L-12 -23Z', coral);
      oval(0, -29, 4, 4, plum);
    }),
    药品: item(() => {
      p('M-29 -3V-43L-24 -51V-56H4V-51L9 -43V-3Z', plum);
      rect(-27, -44, 34, 38, tea);
      rect(-29, -62, 38, 12, milk);
      for (let x = -26; x < 8; x += 5) rect(x, -60, 2, 8, haze);
      rect(-29, -38, 38, 26, milk);
      rect(-14, -34, 7, 18, coral);
      rect(-20, -29, 19, 7, coral);
      at(19, -21, 0.95, () => {
        g.rotate(0.29);
        rect(-14, -19, 28, 37, blue);
        rect(-14, -20, 27, 36, haze);
        for (let x of [-7, 5])
          for (let y of [-14, -3, 8]) {
            oval(x, y, 5, 5, deep);
            oval(x - 1, y - 1, 4, 4, milk);
          }
      });
    }),
    纸巾: item(() => {
      p('M-38 -31L-25 -44H39V-14L24 -1H-38Z', ink);
      rect(-35, -29, 58, 25, blue);
      p('M-34 -32L-24 -42H36L24 -32Z', haze);
      p('M25 -30L36 -40V-15L25 -5Z', deep);
      oval(0, -37, 20, 3, ink);
      p('M-12 -37Q-14 -51 -26 -59Q-9 -55 6 -72Q6 -61 23 -61Q13 -52 12 -37Z', milk);
      p('M-3 -37L5 -58L10 -37Z', haze);
      for (let x of [-24, -5, 14]) {
        oval(x, -17, 6, 6, white);
        oval(x, -17, 3, 3, gold);
      }
    }),
    衣物: item(() => {
      l('M-5 -69Q-6 -78 2 -77Q13 -75 1 -66V-59L-30 -43H30L1 -59', ink, 3);
      p('M-12 -58L-27 -52L-43 -33L-28 -22L-21 -30V-2H21V-30L28 -22L43 -33L27 -52L12 -58Q0 -42 -12 -58Z', ink);
      p(
        'M-12 -55L-26 -49L-39 -33L-29 -26L-18 -38V-5H18V-38L29 -26L39 -33L26 -49L12 -55Q0 -39 -12 -55Z',
        coral,
      );
      l('M-11 -54Q0 -38 11 -54', white, 3);
      rect(-18, -21, 36, 7, white);
      rect(4, -38, 10, 10, plum);
      rect(4, -38, 10, 2, light);
    }),
    洗衣机: item(() => {
      rect(-33, -76, 66, 76, ink);
      rect(-30, -73, 60, 69, milk);
      rect(-30, -56, 60, 2, blue);
      rect(-26, -69, 18, 8, haze);
      rect(9, -69, 17, 8, deep);
      rect(12, -67, 8, 3, mint);
      oval(0, -65, 6, 6, ink);
      oval(0, -65, 4, 4, haze);
      for (let [radius, color] of [
        [23, ink],
        [20, haze],
        [16, deep],
      ])
        oval(0, -29, radius, radius, color);
      p('M-16 -28Q-9 -35 0 -28T16 -28Q12 -12 0 -13Q-14 -14 -16 -28Z', blue);
      l('M-11 -34Q-9 -40 -2 -41', white, 2.5);
      oval(6, -26, 3, 3, white);
      oval(-3, -22, 2, 2, mint);
    }),
    花洒: item(() => {
      l('M-29 -3V-56Q-29 -72 -14 -72H-5Q9 -72 9 -58', ink, 8);
      l('M-30 -3V-56Q-30 -73 -14 -73H-5Q8 -73 8 -58', haze, 4);
      rect(-38, -12, 19, 11, deep);
      rect(-37, -12, 17, 4, white);
      p('M-13 -44Q9 -76 31 -44Z', blue);
      rect(-15, -46, 48, 6, ink);
      rect(-13, -45, 44, 2, milk);
      for (let i = -2; i <= 2; i++)
        for (let j = 0; j < 3; j++) {
          const x = 9 + i * (7 + j * 3),
            y = -34 + j * 12;
          l(`M${x} ${y}l${i * 1.4} 5`, blue, 4);
          l(`M${x} ${y}l${i * 1.4} 5`, white, 1.4);
        }
    }),
    公文包: item(() => {
      l('M-13 -49V-60H13V-49', ink, 6);
      rect(-39, -52, 78, 51, ink);
      rect(-36, -48, 72, 44, plum);
      p('M-36 -48H36V-30L0 -22L-36 -30Z', tea);
      l('M-36 -29L0 -21L36 -29', ink, 2);
      for (let x of [-26, 20]) {
        rect(x, -50, 6, 45, ink);
        rect(x - 2, -32, 10, 10, gold);
        rect(x, -29, 6, 3, plum);
      }
      rect(-7, -27, 14, 11, gold);
      oval(0, -22, 2, 2, ink);
    }),
    购物车: item(() => {
      for (let x of [-16, 27]) {
        oval(x, -7, 7, 7, ink);
        oval(x, -7, 3, 3, haze);
      }
      l('M-40 -65H-30L-16 -21H29L39 -53H-25M-14 -20L-20 -13H31', ink, 5);
      l('M-40 -65H-31', coral, 6);
      p('M-23 -51H36L28 -23H-15Z', haze);
      for (let x = -15; x < 35; x += 10) l(`M${x} -51L${6 + x * 0.76} -23`, deep, 2);
      l('M-20 -42H33M-18 -32H31', deep, 2);
      l('M-25 -53H39', coral, 5);
    }),
  };
}
