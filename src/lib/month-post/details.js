export function skyDetails({ has, g, at, l }) {
  if (!has('彩虹')) return;
  g.save();
  g.globalAlpha = 0.82;
  ['#f45948', '#ff9639', '#ffe584', '#80c889', '#50b7c5', '#7797cf', '#ac89cc'].forEach((c, i) => {
    const r = 160 - i * 6;
    l(`M${252 - r} 181a${r} ${r} 0 0 1 ${r * 2} 0`, c, 6.3);
  });
  g.restore();
}
export function basin({ at, oval, p, rect, l, white, deep, blue, haze, red, light }) {
  return (x, y, k) =>
    at(x, y, k, () => {
      p('M-51 -35L-39 -4Q-5 6 39 -4L51 -35Z', blue);
      oval(0, -36, 53, 14, white);
      oval(0, -36, 48, 10, deep);
      p('M-35 -35Q-30 -64 -10 -64L17 -54L30 -15L17 -5L5 -36Z', red);
      l('M-22 -47Q-13 -60 -2 -54L10 -41', light, 4);
      for (const [x, y, r] of [
        [-29, -42, 7],
        [-17, -38, 6],
        [28, -43, 9],
        [17, -40, 6],
        [31, -59, 5],
        [19, -72, 3],
      ]) {
        oval(x, y, r, r, white);
        oval(x + 1, y + 1, r * 0.6, r * 0.6, haze);
      }
    });
}
export function details({ has, g, at, l, p, rect, oval, ink, white, gold, red, deep, light, blue }, o) {
  if (has('过年'))
    for (const x of [22, 564])
      at(x, 125, 0.92, () => {
        rect(-12, 0, 24, 113, red);
        for (let i = 0; i < 5; i++)
          at(0, 11 + i * 22, 1, () => {
            g.rotate(0.785);
            rect(-5, -5, 10, 10, gold);
            rect(-2, -2, 4, 4, red);
          });
        rect(-10, 113, 20, 3, gold);
      });
  if (has('出差'))
    at(57, 66, 0.75, () => {
      g.rotate(-0.14);
      rect(-43, -25, 86, 54, ink);
      rect(-43, -29, 86, 54, white);
      rect(-43, -29, 20, 54, red);
      for (let y of [-15, -4, 7]) rect(-15, y, 44, 3, deep);
      oval(-33, -12, 4, 4, white);
      l('M-33 -12Q-56 -44 -65 -12', gold, 3);
    });
  const symptoms = ['生病', '感冒', '咳嗽'].filter(has);
  symptoms.forEach((id, i) =>
    at(52 + 60 * i, 144, 0.82, () => {
      oval(0, 0, 32, 32, white);
      oval(0, 0, 28, 28, blue);
      if (id === '生病') {
        g.rotate(0.65);
        rect(-5, -19, 10, 31, white);
        oval(0, -19, 5, 5, white);
        oval(0, 12, 9, 9, white);
        rect(-2, -9, 4, 22, red);
        oval(0, 12, 6, 6, red);
      }
      if (id === '感冒') {
        p('M-17 -2L-11 17H15L19 -2Z', gold);
        p('M-11 -2L-16 -15L-7 -13L1 -21L11 -11L9 -2Z', white);
        rect(-17, -3, 36, 4, ink);
      }
      if (id === '咳嗽') {
        p('M-18 -12Q-5 -22 -1 -6L4 -2L-3 1L-2 10L-15 14Z', white);
        l('M5 4L20 1M5 9L17 15M7 -2L16 -10', gold, 3);
      }
    }),
  );
  const mood = o.plan.emotion;
  if (!mood) return;
  const tone = { 幸运: '#ffcd5c20', 难受: '#738ba537', 生气: '#f34b2733', 害怕: '#3424574c' }[mood];
  rect(0, 0, 600, 340, tone);
  at(433, 50, 1, () => {
    if (mood === '幸运') {
      for (const [x, y, r] of [
        [0, 0, 16],
        [25, 14, 8],
        [-18, 17, 7],
      ])
        at(x, y, r, () => p('M0 -1Q.1 -.1 1 0Q.1 .1 0 1Q-.1 .1 -1 0Q-.1 -.1 0 -1', light));
    }
    if (mood === '生气') {
      for (let i = 0; i < 4; i++) {
        g.rotate(1.571);
        l('M3 -19Q3 -5 18 -5', white, 7);
        l('M3 -19Q3 -5 18 -5', red, 4);
      }
    }
    if (mood === '难受') for (let i = 0; i < 3; i++) l(`M-26 ${i * 8}q8 -9 17 0t17 0t17 0`, deep, 3);
    if (mood === '害怕') for (let i = 0; i < 5; i++) l(`M${i * 9 - 20} -22l-5 12 5 5 -7 ${18 - i}`, ink, 3);
  });
}
export function placeSetting({ at, oval, p, l, white, red, deep, gold, ink }) {
  return (x, y, k) =>
    at(x, y, k, () => {
      oval(0, -9, 51, 10, deep);
      oval(0, -12, 49, 10, white);
      p('M-36 -34Q-32 -5 0 -8Q32 -5 36 -34Z', red);
      oval(0, -34, 36, 10, white);
      oval(0, -34, 31, 7, deep);
      l('M-30 -23Q0 -10 30 -23', gold, 3);
      l('M-20 -35L51 -60M-21 -35L44 -67', ink, 4);
    });
}
