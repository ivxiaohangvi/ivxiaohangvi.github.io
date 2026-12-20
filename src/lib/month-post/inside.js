export function inside({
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
  const rust = '#9b3825',
    cherry = '#e75d36',
    brass = '#dc9946',
    ivory = '#fff1cd';
  // The caller alone assigns slots. All drawings use a bottom-centre origin.
  const item =
    (fn) =>
    (x, y, k = 1) =>
      at(x, y, k, () => {
        g.lineCap = 'round';
        g.lineJoin = 'round';
        fn();
      });
  function steam() {
    for (const x of [-11, 4, 16]) l(`M${x} -50q-5 -5 0 -9t0 -10`, ivory, 2.4);
  }
  return {
    锅: item(() => {
      steam();
      l('M-23 -29H-39V-24L-29 -21M23 -29H39V-24L29 -21', ink, 5);
      p('M-31 -35H31V-12Q31 0 20 0H-20Q-31 0 -31 -12Z', rust);
      p('M-30 -33H15V-2H-21Q-30 -2 -30 -14Z', cherry);
      p('M-32 -36Q0 -57 32 -36Z', ivory);
      rect(-33, -37, 66, 5, ink);
      rect(-7, -49, 14, 6, ink);
      rect(-24, -29, 3, 18, ivory);
    }),
    台灯: item(() => {
      l('M-12 -5L-30 -38L7 -61', ink, 7);
      l('M-10 -5L-27 -38L8 -58', gold, 2);
      oval(-29, -38, 6, 6, red);
      oval(-12, -5, 24, 5, ink);
      rect(-28, -10, 32, 6, cherry);
      oval(23, -37, 8, 8, ivory);
      p('M0 -62Q10 -73 21 -63L39 -45L5 -31Z', cherry);
      l('M4 -31L39 -45', ink, 3);
      l('M13 -60L24 -50', white, 3);
    }),
    耳机: item(() => {
      l('M-31 -23V-37C-31 -78 31 -78 31 -37V-23', ink, 9);
      l('M-31 -27V-36C-31 -75 31 -75 31 -36V-27', gold, 3);
      for (let d of [-1, 1])
        at(24 * d, -17, 1, () => {
          g.rotate(0.25 * d);
          oval(6 * d, 0, 9, 14, red);
          oval(0, 0, 9, 18, ink);
          oval(-2 * d, 0, 6, 13, blue);
          rect(-4, -5, 6, 10, white);
        });
    }),
    书: item(() => {
      for (let [x, y, c] of [
        [-36, -14, deep],
        [-30, -29, red],
        [-38, -44, green],
      ]) {
        rect(x, y, 68, 14, ink);
        rect(x + 1, y, 65, 12, c);
        rect(x + 7, y + 2, 59, 8, ivory);
        rect(x + 9, y + 7, 53, 1, brass);
      }
      p('M7 -40H16V-18L11 -22L7 -18Z', red);
    }),
    电脑: item(() => {
      rect(-37, -64, 74, 49, ink);
      rect(-33, -59, 66, 40, blue);
      rect(-33, -59, 66, 5, haze);
      oval(-29, -57, 1.5, 1.5, red);
      rect(-30, -51, 12, 29, deep);
      for (let i = 0; i < 5; i++)
        rect(-14 + (i % 2) * 5, -50 + i * 6, [21, 32, 37, 12, 16][i], 2, [gold, white, haze, white, red][i]);
      p('M-37 -15H37L43 -3H-43Z', haze);
      rect(-43, -3, 86, 3, ink);
      rect(-31, -13, 62, 5, deep);
      rect(-9, -7, 18, 3, blue);
    }),
    咖啡: item(() => {
      steam();
      oval(0, -4, 36, 5, ink);
      oval(0, -6, 35, 4, ivory);
      l('M15 -36Q44 -43 34 -26Q31 -19 16 -19', ink, 7);
      l('M15 -36Q44 -43 34 -26Q31 -19 16 -19', white, 4);
      p('M-27 -41H23L19 -13Q-2 3 -23 -13Z', ivory);
      oval(-2, -41, 25, 6, white);
      oval(-2, -41, 21, 4, rust);
      l('M-24 -24Q-2 -19 20 -24', red, 6);
    }),
    游戏手柄: item(() => {
      p('M-39 -8L-33 -37Q-29 -55 -10 -48H10Q29 -55 33 -37L39 -8Q33 10 16 -12H-16Q-33 10 -39 -8Z', ink);
      p('M-35 -10L-30 -36Q-26 -49 -10 -44H10Q28 -49 30 -36L35 -10Q31 1 16 -16H-16Q-31 1 -35 -10Z', ivory);
      l('M-25 -32H-11M-18 -39V-25', ink, 5);
      oval(17, -29, 4, 4, red);
      oval(24, -36, 4, 4, blue);
      oval(0, -22, 4, 4, ink);
    }),
    面条: item(() => {
      p('M-38 -34H38Q34 -8 13 -5V0H-13V-5Q-34 -8 -38 -34Z', ivory);
      oval(0, -34, 38, 7, ink);
      oval(0, -34, 34, 5, brass);
      for (let i = 0; i < 3; i++) l(`M${-18 + i * 6} -33q4 -7 1 -12t1 -11`, light, 3);
      l('M-21 -57L31 -68M-21 -53L34 -60', rust, 3);
      oval(13, -36, 10, 5, white);
      oval(13, -37, 5, 3, gold);
      l('M-32 -22Q0 -14 32 -22', blue, 5);
    }),
    爆米花: item(() => {
      p('M-32 -46H32L24 0H-24Z', red);
      for (let i = -2; i <= 2; i++) p(`M${i * 13 - 3} -46h6L${i * 10 + 3} 0h-6Z`, ivory);
      for (let j = 0; j < 2; j++)
        for (let i = -3 + j; i <= 3 - j; i++) {
          let x = i * 9,
            y = -48 - j * 10 - (i % 2) * 3;
          oval(x, y, 8, 8, ivory);
          oval(x + 2, y + 2, 4, 4, gold);
        }
      rect(-34, -48, 68, 5, ivory);
      oval(0, -22, 14, 12, deep);
      p('M-5 -29L9 -22L-5 -15Z', gold);
    }),
    蛋糕: item(() => {
      oval(0, -4, 40, 5, ink);
      oval(0, -6, 40, 5, white);
      rect(-32, -35, 64, 29, rust);
      rect(-32, -26, 64, 6, ivory);
      oval(0, -35, 32, 7, light);
      for (let i = -3; i <= 3; i++) oval(9 * i, -34, 5, 7, ivory);
      for (let i of [-17, 0, 17]) {
        rect(i - 2, -55, 5, 18, red);
        p(`M${i} -57q-8 -3 0 -12q8 9 0 12Z`, gold);
      }
    }),
    吉他: item(() => {
      l('M-15 -21L28 -61', ink, 10);
      l('M-15 -21L28 -61', brass, 6);
      p('M-34 -5Q-49 -24 -25 -32Q-20 -55 0 -38Q15 -20 -5 -16Q-12 9 -34 -5Z', rust);
      p('M-32 -7Q-45 -23 -23 -30Q-17 -51 -1 -35Q10 -23 -8 -18Q-12 6 -32 -7Z', gold);
      oval(-12, -25, 8, 8, ink);
      l('M-28 -17L-20 -8', ink, 4);
      l('M-24 -13L28 -61', ivory, 1);
      l('M25 -58L34 -65', rust, 10);
    }),
    纸箱: item(() => {
      p('M-35 -44L15 -52L35 -40V-8L-14 0L-35 -10Z', rust);
      p('M-14 -33L35 -40V-8L-14 0Z', brass);
      p('M-35 -44L15 -52L35 -40L-14 -33Z', light);
      p('M-16 -47L-6 -49L14 -37V-25L5 -23V-36Z', ivory);
      rect(-8, -23, 12, 13, ivory);
      l('M18 -15V-23M14 -19L18 -23L22 -19M14 -13H22', ink, 1.8);
    }),
  };
}
