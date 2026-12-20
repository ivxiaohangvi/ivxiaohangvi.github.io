import { Path2D, createCanvas } from '@napi-rs/canvas';
// Paths are in a 32-unit miniature; one motif, one ink and unprinted paper.
const motifs = {
  登机牌:
    'M2 6H30V13A3 3 0 0 0 30 19V26H2V19A3 3 0 0 0 2 13ZM22 7V9M22 13V15M22 19V21M22 25V26M7 16H18M11 10L14 16L11 22M7 14V18',
  旅行箱:
    'M5 9H27Q29 9 29 11V24Q29 26 27 26H5Q3 26 3 24V11Q3 9 5 9ZM11 9V5H21V9M9 10V25M23 10V25M8 27V28M24 27V28',
  路标: 'M16 3V7M16 13V17M16 23V29M6 7H25L29 10L25 13H6ZM26 17H7L3 20L7 23H26ZM12 29H20',
  工牌: 'M13 8H5V28H27V8H19M13 3H19V11H13ZM13 17A2 2 0 1 1 13 16.9M8 23Q11 19 14 23M18 17H23M18 22H21',
  胶卷: 'M4 8Q4 5 11 5T18 8V25Q11 29 4 25ZM4 10H18M4 22H18M18 10H29V24H18M21 14H22M25 14H26M21 20H22M25 20H26',
  爪印: 'M8 23Q16 9 24 23C27 31 19 26 16 26S5 31 8 23ZM7 14A2 3 0 1 1 7 13.9M13 9A2 3 0 1 1 13 8.9M23 9A2 3 0 1 1 23 8.9M29 14A2 3 0 1 1 29 13.9',
  车轮: 'M29 16A13 13 0 1 1 29 15.9M19 16A3 3 0 1 1 19 15.9M3 16H13M19 16H29M16 3V13M16 19V29M7 7L14 14M18 18L25 25M7 25L14 18M18 14L25 7',
  山峰: 'M2 26L9 14L12 18L19 6L30 26ZM8 26L12 18M14 15L17 17L20 14L25 17M4 7H9',
  车票: 'M2 6H30V13Q24 16 30 19V26H2V19Q8 16 2 13ZM22 7V10M22 14V18M22 22V25M8 12H17M8 16H17M8 20H13',
  电影: 'M3 6H29V26H3Z M3 11H29M3 21H29 M9 6V11M16 6V11M23 6V11M9 21V26M16 21V26M23 21V26M14 14L19 16L14 18Z',
  电脑: 'M5 6H27V22H5ZM2 26H30M11 12L15 15L11 18M18 18H21',
  手机: 'M10 3H22Q24 3 24 6V26Q24 29 22 29H10Q8 29 8 26V6Q8 3 10 3ZM14 7H18M15 25H17',
  做饭: 'M5 14H27V23Q27 27 23 27H9Q5 27 5 23ZM2 17H5M27 17H30M5 11Q16 3 27 11M14 6H18',
  面条: 'M3 16H29Q16 38 3 16ZM12 26H20M12 16V8L29 3M17 16V10L29 7',
  耳机: 'M4 20V15A12 12 0 0 1 28 15V20M4 16H10V27H7Q4 27 4 23ZM28 16H22V27H25Q28 27 28 23Z',
  公园: 'M9 4L2 17H16ZM9 17V27M22 9L16 21H28ZM22 21V27M3 28H29',
  公交: 'M6 25V7Q6 4 16 4T26 7V25ZM6 16H26M8 26V28M24 26V28M10 21H12M20 21H22M6 9H26',
  咖啡: 'M4 12H23V18Q23 25 14 25T4 18ZM24 13Q33 16 23 20M3 28H26M10 8L12 4M16 8L18 4',
  游戏: 'M4 13Q5 7 12 10H20Q27 7 28 13L30 24Q29 29 22 21H10Q3 29 2 24ZM8 15H14M11 12V18M21 17H21.5M24 14H24.5',
  生日: 'M4 15H28V27H4ZM4 19Q7 25 10 19Q13 25 16 19Q19 25 22 19Q25 25 28 19M16 14V9M16 6V4',
  相片: 'M5 3H27V29H5ZM5 22H27M6 18L13 11L19 17L23 14L27 18M20 8H21',
  自行车:
    'M12 21A5 5 0 1 1 12 20.9M30 21A5 5 0 1 1 30 20.9M7 21L12 12L16 21H7L12 12H22L16 21M25 21L21 8H25M10 9H14',
  猫: 'M5 17V5L12 11H20L27 5V18Q27 27 16 27T5 17M11 17V18M21 17V18M15 21H17',
  狗: 'M9 12Q8 26 16 26T23 12M12 7Q16 5 20 7L28 14Q29 20 23 18M12 7L4 14Q3 20 9 18M13 15H13.5M19 15H19.5M15 20H17',
  相机: 'M3 10H10L12 6H20L22 10H29V26H3ZM21 18A5 5 0 1 1 21 17.9',
  书: 'M16 9Q11 5 3 6V24Q11 23 16 27Q21 23 29 24V6Q21 5 16 9V27',
  星空: 'M16 2L19 13L29 16L19 19L16 30L13 19L3 16L13 13Z',
  月亮: 'M19 4A12 12 0 1 0 28 21A12 12 0 0 1 19 4Z',
  晚霞: 'M6 20A10 10 0 0 1 26 20M3 20H29M8 25H24',
  花: 'M16 12C3 -5 -5 21 12 17C-3 31 23 35 17 20C28 34 36 9 20 15C34 2 10 -3 16 12Z',
  山野: 'M2 26L13 6L19 16L23 11L30 26ZM9 14L13 16L17 13',
  河岸: 'M4 6H28M19 6C-14 17 46 18 9 28',
  海岸: 'M3 15Q9 9 16 15T29 15M3 21Q9 15 16 21T29 21',
  列车: 'M3 21V10H20Q26 10 29 21ZM3 25H29M10 10V16H24',
  雨: 'M3 17Q16 -5 29 17H3M16 16V25Q12 31 10 25',
};
export function postage(o) {
  let c = createCanvas(320, 400);
  let g = c.getContext('2d');
  g.scale(4, 4);
  let paper = '#fff3d5',
    ink = ['#a53825', '#14575b', '#234569', '#9e5322'][+o.key.slice(5) % 4];
  g.fillStyle = paper;
  g.fillRect(0, 0, 80, 100);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i <= 100; i += 5)
    for (let [x, y] of [
      [0, i],
      [80, i],
      [i, 0],
      [i, 100],
    ]) {
      g.beginPath();
      g.arc(x, y, 1.55, 0, 7);
      g.fill();
    }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = ink;
  g.strokeRect(5, 5, 70, 90);
  g.fillStyle = ink;
  g.fillRect(7, 7, 66, 67);
  g.strokeStyle = g.fillStyle = paper;
  g.lineWidth = 2.25;
  g.lineCap = g.lineJoin = 'round';
  g.textAlign = 'center';
  if (o.stamp === '月份') {
    g.font = 'bold 40px Georgia,serif';
    g.fillText(o.key.slice(5), 40, 54);
  } else {
    g.save();
    g.translate(13, 13);
    g.scale(1.68, 1.68);
    g.stroke(new Path2D(motifs[o.stamp]));
    g.restore();
  }
  g.fillStyle = ink;
  g.font = 'bold 9px monospace';
  g.fillText('MOXO  ' + o.key.slice(2).replace('-', '.'), 40, 88);
  return c;
}
Object.assign(motifs, {
  铅笔: 'M4 28L6 20L23 3L29 9L12 26ZM6 20L12 26M19 7L25 13',
  秒表: 'M27 18A11 11 0 1 1 27 17.9M16 7V3M12 3H20M16 12V18L21 21M24 10L27 7',
  对话: 'M3 5H24V19H13L7 24V19H3ZM27 12H29V25H25V29L18 25H14',
  钥匙: 'M16 10A7 7 0 1 1 16 9.9M14 15L28 29M21 22L25 18M25 26L29 22',
  心跳: 'M2 17H9L13 6L18 26L22 14L25 17H30',
  碗筷: motifs.面条,
  音符: 'M12 24V8L27 4V21M12 13L27 9M12 24a5 4 0 1 1 0 -.1M27 21a5 4 0 1 1 0 -.1',
  像素心: 'M4 8H8V5H13V8H19V5H24V8H28V17H24V21H20V25H17V28H15V25H12V21H8V17H4Z',
  书签: 'M8 4H24V28L16 22L8 28ZM12 10H20',
  礼物: 'M5 14V28H27V14M3 10H29V15H3ZM16 10V28M16 10C0 11 10 -5 16 10C22 -5 32 11 16 10',
  营灯: 'M9 9Q16 -4 23 9M7 10H25L22 14L25 25H7L10 14ZM6 29H26M16 18V21',
  雪花: 'M16 2V30M4 9L28 23M4 23L28 9M12 5L16 9L20 5M12 27L16 23L20 27M4 14L10 12L9 6M23 26L22 20L28 18M4 18L10 20L9 26M23 6L22 12L28 14',
  话筒: 'M11 8A5 5 0 0 1 21 8V14A5 5 0 0 1 11 14ZM6 13Q6 23 16 23T26 13M16 23V29M11 29H21',
  灯笼: 'M10 5H22M10 25H22M16 25V30M27 15A11 10 0 1 1 27 14.9M16 5Q6 15 16 25Q26 15 16 5',
  背包: 'M6 28V12Q6 5 16 5T26 12V28ZM10 18H22V25H10ZM12 5V3H20V5',
  篮球: 'M29 16A13 13 0 1 1 29 15.9M3 16H29M16 3V29M7 7Q16 16 7 25M25 7Q16 16 25 25',
  台灯: 'M12 4H20L26 16H6ZM16 16V28M10 28H22',
  纸箱: 'M4 9L16 4L28 9V24L16 29L4 24ZM4 9L16 14L28 9M16 14V29M10 7L22 12',
  烟花: 'M16 3V9M16 21V29M3 16H10M22 16H29M7 7L12 12M20 20L25 25M7 25L12 20M20 12L25 7',
  风: 'M3 13H19Q27 13 24 7T16 8M3 19H23Q31 19 27 25T19 24',
  雾: 'M6 9H24M3 16H29M8 23H26',
  飞机: 'M3 15H12L9 4H13L20 15H28L30 17L20 19L13 29H9L12 19H3Z',
});
for (const [base, keys] of Object.entries({
  做饭: '厨房 锅',
  游戏: '游戏手柄',
  电影: '影院 爆米花',
  生日: '蛋糕',
  音符: '吉他 吉他包',
  旅行箱: '行李箱 购物袋',
  秒表: '跑鞋',
  雨: '雨伞',
  路标: '路牌 街道 公路',
  列车: '站台',
  咖啡: '夜市 摊位',
  雪花: '雪',
  公园: '树林',
  工牌: '城市 书桌 房间 桌子 凳子',
  河岸: '桥',
  山峰: '帐篷',
  营灯: '篝火 彩灯',
  话筒: '舞台 人群',
  晚霞: '白昼 晨光',
  月亮: '夜色',
}))
  for (const key of keys.split(' ')) motifs[key] = motifs[base];
Object.assign(motifs, {
  书写: motifs.铅笔,
  炊具: motifs.做饭,
  行走: 'M11 5Q15 9 12 18H6Q2 6 11 5M7 22H12V26H7ZM23 9Q28 10 25 21H19Q16 10 23 9M20 25H25V29H20Z',
  奔跑: motifs.秒表,
  停留: motifs.路标,
  同伴: motifs.对话,
  坐姿: motifs.书,
});
Object.assign(motifs, {
  差旅单: 'M5 3H27V29H5ZM11 3V29M15 10H22M15 16H23M15 22H20',
  房卡: 'M3 7H29V25H3ZM3 12H29M8 17H15V21H8Z',
  小票: 'M6 3H26V29L21 25L16 29L11 25L6 29ZM10 9H22M10 15H16M20 15H22M10 21H22',
  衣架: 'M12 7A4 4 0 1 1 16 11V14L2 24H30L16 14',
  福结: 'M16 3L26 13L16 23L6 13ZM11 8L21 18M21 8L11 18M13 21V28M19 21V28',
  彩虹: 'M2 23A14 14 0 0 1 30 23M7 23A9 9 0 0 1 25 23M12 23A4 4 0 0 1 20 23',
  奶茶: 'M6 9H26L23 29H9ZM4 9H28M18 9L21 2M12 23H13M17 25H18M20 20H21',
});
for (const [base, keys] of Object.entries({
  小票: '超市 购物车',
  工牌: '公司',
  列车: '地铁',
  对话: '拥挤',
  碗筷: '餐厅 火锅 麻辣烫 米线 米饭 麦片',
  奶茶: '饮料 牛奶',
  房卡: '旅店 青旅',
  心跳: '医院 药品 生病 感冒 咳嗽 难受 生气 害怕',
  衣架: '洗衣 衣物 洗衣机 浴室 花洒',
  礼物: '玩偶 小水怪',
  差旅单: '出差 公文包',
  福结: '过年',
  星空: '幸运',
  纸箱: '纸巾',
}))
  for (const name of keys.split(' ')) motifs[name] = motifs[base];

for (const id of ['用餐', '早餐', '午餐', '晚餐', '餐具']) motifs[id] = motifs.碗筷;
