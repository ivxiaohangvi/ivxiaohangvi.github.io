export function outside({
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
}) {
  const item =
    (paintItem) =>
    (x, y, k = 1) =>
      at(x, y, k, paintItem);
  return {
    背包: item(() => {
      l('M-9 -62V-72H9V-62M-23 -46Q-42 -45 -32 -10H22Q40 -17 30 -42L20 -49', ink, 5);
      p('M-28 -5V-44Q-28 -68 0 -68T28 -44V-5Q0 3 -28 -5Z', red);
      p('M-27 -46Q-24 -72 12 -65Q28 -61 28 -46L14 -35H-15Z', gold);
      rect(-20, -29, 40, 23, deep);
      rect(-17, -25, 34, 3, white);
      for (let x of [-16, 11]) {
        rect(x, -55, 5, 23, ink);
        rect(x - 1, -42, 7, 5, white);
      }
    }),
    行李箱: item(() => {
      l('M-11 -45V-74H11V-45', ink, 4);
      for (let x of [-19, 19]) oval(x, -4, 5, 5, ink);
      rect(-28, -55, 56, 49, red);
      rect(-28, -55, 9, 49, deep);
      rect(-19, -53, 46, 4, gold);
      for (let x of [-11, 0, 11]) rect(x, -44, 4, 32, ink + '66');
      at(14, -42, 0.9, () => {
        g.rotate(0.38);
        rect(-9, -6, 18, 12, white);
        rect(-6, -3, 8, 2, deep);
      });
    }),
    篮球: item(() => {
      oval(0, -32, 32, 32, ink);
      oval(0, -32, 29, 29, gold);
      p('M-29 -32Q-10 -7 26 -46A29 29 0 0 1 -29 -32Z', red);
      l('M-28 -41L28 -22M10 -60L-10 -4M-11 -59Q1 -37 -23 -14M25 -50Q1 -38 10 -5', ink, 3);
    }),
    跑鞋: item(() => {
      for (let i = 0; i < 2; i++)
        at(i ? 0 : 6, i ? 0 : -17, 0.92, () => {
          p('M-39 -8L-34 -40Q-26 -27 -15 -30L-10 -43L10 -23L36 -16L41 -5Q0 0 -39 -4Z', i ? white : blue);
          p('M-39 -10L10 -9L40 -15L41 -5Q3 2 -39 -3Z', ink);
          p('M-32 -31L-7 -16L15 -18L-10 -9L-34 -20Z', red);
          l('M-12 -30L-3 -35M-6 -25L3 -30M1 -21L9 -25', ink, 2);
        });
    }),
    雨伞: item(() => {
      l('M0 -76V-10Q0 5 -11 -4L-13 -12', ink, 4);
      p('M-43 -39Q-33 -71 0 -71Q33 -71 43 -39Q29 -46 14 -39Q0 -46 -14 -39Q-29 -46 -43 -39Z', red);
      p('M-14 -39Q-13 -64 0 -71Q13 -64 14 -39Q0 -46 -14 -39Z', gold);
    }),
    路牌: item(() => {
      rect(-4, -81, 8, 81, ink);
      p('M-35 -72H23L37 -60L23 -48H-35Z', red);
      p('M35 -42H-23L-37 -30L-23 -18H35Z', blue);
      l('M-24 -60H21M14 -67L21 -60L14 -53M24 -30H-21M-14 -37L-21 -30L-14 -23', white, 3);
    }),
    吉他包: item(() => {
      g.rotate(0.27);
      p(
        'M-7 -87H7V-52Q24 -49 16 -35Q13 -29 20 -22Q31 0 0 1Q-31 0 -20 -22Q-13 -29 -16 -35Q-24 -49 -7 -52Z',
        ink,
      );
      l('M0 -83V-50Q18 -44 11 -37Q7 -30 15 -20Q23 -6 1 -3', gold, 2);
      rect(-10, -22, 19, 12, blue);
      rect(-7, -20, 13, 2, white);
      oval(0, -40, 5, 5, red);
    }),
    购物袋: item(() => {
      l('M-18 -41Q-18 -85 0 -73Q18 -68 16 -41', ink, 4);
      p('M-29 -53H23L32 0H-36Z', gold);
      p('M-29 -53H-17L-19 -5L-36 0Z', red);
      rect(-19, -6, 50, 6, ink);
      oval(5, -28, 12, 12, red);
      l('M-1 -28H11M5 -34V-22', white, 3);
    }),
  };
}
