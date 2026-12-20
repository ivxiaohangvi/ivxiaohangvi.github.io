import readEvents from './events.js';
const lex = {
  海岸: /海边|海岸|海面|大海|看海|海浪|海滩|海水|海风|海景/,
  河岸: /河边|河岸|河面|河堤|河道|江边|河水|沿河|小河/,
  公园: /公园|散步/,
  山野: /爬山|登山|山顶/,
  列车: /火车|高铁|动车组/,
  雨: /下雨|雨天|大雨|小雨|暴雨|淋雨|雨伞/,
  月亮: /月亮|月光|满月/,
  晚霞: /傍晚|晚霞|日落|夕阳/,
  星空: /星星|星空|银河/,
  花: /玫瑰|月季|鲜花|开花|野花|花园|花朵|花海|樱花/,
  猫: /猫咪|小猫|流浪猫|猫猫|猫粮|(?<!熊)猫(?!眼|头鹰|腻|砂盆)/,
  狗: /小狗|流浪狗|狗粮|狗狗|(?<!热)狗(?!血|屁|屎)/,
  自行车: /自行车|骑车|骑行|骑单车/,
  相机: /相机|拍照|摄影/,
  相片: /相片|照片/,
  咖啡: /咖啡/,
  电脑: /电脑|笔记本电脑/,
  电影: /电影|影院/,
  耳机: /耳机/,
  游戏: /游戏/,
  公交: /公交/,
  手机: /手机/,
  面条: /面条|吃面|拉面/,
  生日: /生日/,
  书: /书店|读书|看书|书籍/,
  做饭: /做饭|下厨/,
};
Object.assign(lex, {
  锅: /煎锅|汤锅|砂锅|炒锅|平底锅|开锅/,
  台灯: /台灯|桌灯/,
  游戏手柄: /游戏手柄|手柄/,
  爆米花: /爆米花/,
  蛋糕: /蛋糕/,
  吉他: /吉他(?!包)/,
  纸箱: /纸箱|纸盒/,
  背包: /背包|双肩包/,
  行李箱: /行李箱|旅行箱|拉杆箱/,
  篮球: /篮球/,
  跑鞋: /跑鞋|运动鞋/,
  雨伞: /雨伞|撑伞|打伞/,
  路牌: /路牌|指示牌/,
  吉他包: /吉他包/,
  购物袋: /购物袋|环保袋/,
  烟花: /烟花(?!易冷)|焰火/,
  雪: /雪夜|下雪|初雪|大雪|雪花(?!啤酒)|积雪|雪地|雪人|滑雪/,
  站台: /站台|火车站|高铁站|地铁站/,
  夜市: /夜市|夜摊|小吃街/,
  影院: /电影院|影厅|去了影院/,
  列车: /地铁(?!站)|火车(?!站)|高铁(?!站)|动车组|列车/,
  书: /书店|读书|看书|书籍|读完.{0,5}书|翻开.{0,4}书/,
});
Object.assign(lex, {
  海岸: /海边|海岸|海面|大海|看海|海浪|海滩|海水|海风|海景|沙滩|海岛|海湾/,
  河岸: /河边|湖边|河畔|湖畔|水库|湖面|江面|河岸|河面|河堤|河道|江边|河水|沿河|小河|溪边/,
  公园: /公园|草坪|草地|野餐|绿地|花园/,
  山野: /爬山|登山|山顶|山上|山脚|群山|山间|山里|山谷|山坡|山路|山腰|山脊/,
  树林: /树林|森林|林间|松林|竹林|林子/,
  街道: /街边|街角|路边|巷子|街头|马路|街上|路口|街道/,
  城市: /市区|高楼|楼群|写字楼|天际线|楼顶/,
  房间: /室内|家里|在家|卧室|房间|客厅|宿舍|窗边|窗前|阳台|咖啡馆|咖啡店|图书馆/,
  书桌: /工位|办公桌|工作台|书桌|写字台|办公室/,
  厨房: /厨房|灶台|料理台/,
  桥: /桥上|桥头|大桥|石桥|桥下/,
  公路: /公路|高速路|自驾|国道/,
  桌子: /桌子|长桌|桌上|桌边|摊开|餐桌|折叠桌/,
  凳子: /长椅|椅子|坐下|坐在|凳子/,
  帐篷: /帐篷|扎营|露营|搭帐/,
  篝火: /篝火|营火|生火/,
  彩灯: /彩灯|串灯|灯串|灯带/,
  灯笼: /灯笼|花灯|灯会/,
  舞台: /舞台|演唱会|音乐节|露天演出|现场演出/,
  人群: /人群|观众|人山人海|挤满了人/,
  摊位: /市集|集市|摆摊|摊位|小摊|赶集|菜市场/,
  飞机: /飞机|航班|登机牌|机票/,
  晨光: /清晨|早晨|早上|日出|凌晨|晨光|黎明/,
  夜色: /夜晚|雨夜|雪夜|晚上|今夜|夜里|半夜|深夜|傍晚后|入夜|夜幕/,
  白昼: /白天|中午|正午|下午|午后/,
  雾: /大雾|起雾|浓雾|雾气|雾蒙蒙/,
  风: /刮风|大风|微风|风吹|海风|风很大/,
  雨: /下雨|雨天|大雨|小雨|暴雨|淋雨|雨中|细雨|雨夜|雨点|雨丝/,
  书: /书店|读书|看书|书籍|一本书|读完.{0,5}书|翻开.{0,4}书|捧着书/,
});
Object.assign(lex, {
  行走: /走路|步行|散步|徒步|走在|漫步|闲逛/,
  奔跑: /跑步|慢跑|晨跑|夜跑|跑了.{0,3}公里/,
  停留: /等车|等人|驻足|停下脚步|站在|站了好久/,
  同伴: /和.{1,6}一起|我们俩|两个人一起|结伴/,
  坐姿: /坐下|坐在|坐着/,
  书写: /写字|写日记|做笔记|画画|画了|写稿|素描|速写/,
  炊具: /做饭|炒菜|下厨|煮了|炖了|煎了|煮饭|做菜/,
});

Object.assign(lex, {
  超市: /超市|便利店|商超|大卖场|生鲜店/,
  公司: /(?<!保险|航空|快递|公交|证券|物流|游戏|装修|租车)公司(?!名|制度|规定|简介|官网|股价|法|招聘)|写字楼|办公区/,
  地铁: /地铁(?!站|口|线路|票价|规划)|轻轨(?!站)|车厢里/,
  列车: /火车(?!站)|高铁(?!站)|动车组|列车/,
  拥挤: /拥挤|挤满|挤爆|挤不上|人挤人|人山人海|人很多|好多人|挤死了|挤得|水泄不通|挤成/,
  人群: /人群|观众|来来往往的人|排队的人/,
  餐厅: /餐厅|饭店|餐馆|饭馆|食堂|小吃店|火锅店|面馆|餐吧/,
  旅店: /旅店|酒店(?!管理)|宾馆|民宿|客栈|旅馆|招待所/,
  青旅: /青旅|青年旅舍|青年旅社|上下铺|宿舍床/,
  医院: /医院(?!路|站)|诊所|急诊室|门诊部|卫生院|病房/,
  浴室: /洗澡|洗了.{0,3}澡|沐浴|冲澡|淋浴|浴室|浴缸/,
  奶茶: /奶茶(?!店|色)|珍珠奶绿|波霸奶绿/,
  火锅: /火锅(?!店|底料|味|料)/,
  麻辣烫: /麻辣烫(?!店)/,
  米线: /米线(?!店)|米粉(?!店)|过桥米线/,
  米饭: /米饭|白饭|盖饭|炒饭|一碗饭/,
  饮料: /饮料|汽水|可乐|雪碧|果汁|苏打水/,
  牛奶: /牛奶|纯奶|鲜奶|酸奶/,
  麦片: /麦片|燕麦粥/,
  小水怪: /小水怪/,
  玩偶: /(?<!小水怪)玩偶|(?<!小水怪)公仔|毛绒玩具|布娃娃/,
  药品: /吃药|吃了.{0,3}药|服药|服下.{0,3}药|药片|药瓶|感冒药|买药|药盒|喝药/,
  纸巾: /纸巾|餐巾纸/,
  衣物: /衣物|衣服|衣裳|晾衣/,
  洗衣机: /洗衣机/,
  花洒: /花洒|洗澡|洗了.{0,3}澡|冲澡|淋浴|沐浴/,
  公文包: /公文包|公事包/,
  购物车: /购物车|手推车/,
  洗衣: /洗衣服|洗了.{0,5}衣服|洗衣物|洗衣裳|洗衣(?!机)|洗了床单/,
  过年: /过年了|过年啦|今天过年|^过年$|春节快乐|大年初|年夜饭|除夕夜|拜年了|贴春联/,
  彩虹: /彩虹(?!糖|屁|色|桥)|雨后虹/,
  出差: /出差|因公出行|公干/,
  生病: /生病|病了|病倒|身体不舒服|发烧|发热了/,
  感冒: /感冒(?!药|灵|冲剂|病毒|季)/,
  咳嗽: /咳嗽|咳个不停|一直咳|咳了/,
  幸运: /幸运|走运/,
  难受: /难受/,
  生气: /生气/,
  害怕: /害怕/,
});
const shared = { 自行车: '骑行', 早餐: '早餐', 午餐: '午餐', 晚餐: '晚餐', 用餐: '用餐' };
for (const [id, key] of Object.entries(shared)) lex[id] = readEvents.everyday[key];
const aliases = {
  地铁: /坐地铁|乘地铁|挤地铁|搭地铁|乘坐地铁|坐了地铁|轨道交通|坐了?轻轨/,
  书桌: /办公位|办公桌|工位上|办公台|写字桌|格子间/,
  超市: /小卖部|便利商店|生活超市|大超市/,
  餐厅: /下馆子|小饭馆|小馆子|餐饮店|大排档|饭庄|饭堂/,
  旅店: /住店|旅社(?!团)|宾馆|小旅馆|度假村/,
  青旅: /背包客栈|青年旅馆/,
  洗衣: /洗了?件衣服|搓衣服|洗了?一桶衣服|把衣服洗|衣服洗了/,
  花洒: /冲了个澡|洗了个热水澡|冲个凉|冲凉/,
  浴室: /冲了个澡|洗了个热水澡|冲个凉|冲凉/,
  奶茶: /珍珠奶茶|波霸奶茶|鲜奶茶|奶绿|奶盖茶/,
  饮料: /冰红茶|柠檬茶|气泡水|橙汁|椰汁/,
  牛奶: /鲜牛乳|纯牛乳|热牛乳/,
  医院: /去看医生|去看病|去了急诊|去了门诊/,
  药品: /服了药|吞了药|吃了片药|吃了颗药|吃了两粒药/,
  出差: /出公差|跑业务去了外地/,
  人群: /一群人|好多人|人潮|人流如织|人来人往/,
  拥挤: /挤得慌|挤成沙丁鱼|摩肩接踵|人贴人|挤不进去|挤得要命|人满为患/,
};
for (const [id, re] of Object.entries(aliases)) lex[id] = new RegExp(lex[id].source + '|' + re.source);
const feelings = ['幸运', '难受', '生气', '害怕'];
function extract(key, entries) {
  const frames = [],
    a = entries.filter((e) => !(e.locked || e.sealedId || e.private || e.sample || e.draft)),
    days = {};
  let written = false,
    timed = 0,
    late = 0,
    mood = 0;
  for (const [entry, e] of a.entries()) {
    let seq = 0;
    for (const paragraph of [e.title, ...(e.tags || []), ...(e.text || '').split(/[。！？\n]/)].filter(
      Boolean,
    )) {
      const emotion = readEvents?.affect?.(paragraph);
      const ids = [],
        parts = paragraph
          .replace(
            /凯蒂猫|熊猫|天猫|猫眼电影|熊猫眼|机器猫|Hello Kitty|单身狗|热狗|脑海|海报|上海|海鲜|银河系|星星点点|电脑包|电影节海报|雨停了|雪糕/gi,
            ' ',
          )
          .split(/[，,。；;！？!?\n]|但是|不过|却/);
      for (const [id, re] of Object.entries(lex)) {
        const hit = shared[id]
          ? readEvents.matches(paragraph, shared[id]) ||
            (id === '自行车' &&
              parts.some((t) =>
                /^(?:自行车|单车|脚踏车|共享单车)$|(?:一辆|停着|旁边有|推着|修理|买了)(?:共享)?(?:单车|自行车|脚踏车)/.test(
                  t,
                ),
              ))
          : feelings.includes(id)
            ? emotion === id
            : parts.some((t) => {
                const i = t.search(re);
                if (i < 0) return false;
                const before = t.slice(0, i),
                  after = t.slice(i + t.match(re)[0].length);
                if (
                  [
                    '生病',
                    '感冒',
                    '咳嗽',
                    '药品',
                    '出差',
                    '过年',
                    '洗衣',
                    '浴室',
                    '花洒',
                    '医院',
                    '公司',
                  ].includes(id)
                ) {
                  if (
                    /(?:朋友|同事|小王|室友|她|他|妈妈|爸爸|家人|孩子|别人|同学|老板|妹妹|哥哥)[^我]{0,6}$/.test(
                      before,
                    ) &&
                    !/(?:一起|陪|和|跟)/.test(before)
                  )
                    return false;
                  if (
                    /^(?:计划|攻略|怎么办|了吗|吗|的话|以后再|指南)/.test(after) ||
                    /(?:下周|下个月|明年|后天|要去|将要|担心|预防|可能|即将|据说|不必|避免).{0,6}$/.test(
                      before,
                    )
                  )
                    return false;
                }
                if (
                  /(?:并不|不|不去|不再|不想|不用|不必|不需要|拒绝|不能|不喝|不吃|不买|不坐|没去|没坐|没喝|没吃)$/.test(
                    before,
                  )
                )
                  return false;
                if (id === '拥挤' && /(不|不太|并不|不算|不是很|不再|一点也不)$/.test(before)) return false;
                return !/(?:没有|没|不想|忘了带|不再|取消|本想|想去|打算|准备|如果|明天|计划|希望|并未|没能|不会|差点|听说).{0,6}$/.test(
                  t.slice(0, i),
                );
              });
        if (hit) {
          ids.push(id);
          (days[id] ??= new Set()).add(e.day);
          if (id === '相片') written = true;
        }
      }
      if (ids.length) frames.push({ day: e.day, ids, entry, seq });
      seq++;
    }
    if (e.images?.length) (days.相片 ??= new Set()).add(e.day);
    if (e.time) {
      timed++;
      late += +(e.time >= '18' || e.time < '06');
    }
    mood += { veryHappy: 2, happy: 1, sad: -1, verySad: -2 }[e.mood] || 0;
  }
  return {
    key,
    frames,
    written,
    days: Object.fromEntries(Object.entries(days).map(([id, d]) => [id, d.size])),
    count: a.length,
    night: timed >= 3 && late / timed > 0.55,
    mood: Math.sign(mood),
  };
}
const fit = {
  猫: '地桌椅',
  狗: '地',
  自行车: '地',
  相机: '地桌椅',
  咖啡: '桌椅',
  电脑: '桌',
  书: '桌椅',
  手机: '桌',
  耳机: '桌',
  面条: '桌',
};
Object.assign(fit, {
  笔记: '桌',
  锅: '桌',
  台灯: '桌',
  游戏手柄: '桌',
  爆米花: '桌椅',
  蛋糕: '桌',
  吉他: '地桌',
  纸箱: '地桌',
  背包: '地椅',
  行李箱: '地',
  篮球: '地',
  跑鞋: '地',
  雨伞: '地',
  路牌: '地',
  吉他包: '地',
  购物袋: '地椅',
});
// Keep event rank separate from the scene score. Only the first two themes
// steer composition; a place still needs enough room for its own evidence.
const stories = {
  旅行: { title: '在路上', stamp: '旅行箱' },
  工作转折: { title: '转弯处', stamp: '路标' },
  城市漫游: { title: '沿街走走', stamp: '车票' },
  摄影: { title: '取景框里', stamp: '胶卷' },
  动物陪伴: { title: '身边的脚步', stamp: '爪印' },
  观影: { title: '散场以后', stamp: '电影' },
  骑行: { title: '车轮经过', stamp: '车轮' },
  烹饪: { title: '一餐一饭', stamp: '做饭' },
  登山: { title: '往高处走', stamp: '山峰' },
};
// Story defaults are independent of the month. Place evidence can override them.
for (const [id, title, stamp] of [
  ['日常工作', '忙里偷闲', '工牌'],
  ['学习创作', '落笔时', '铅笔'],
  ['运动', '再来一圈', '秒表'],
  ['社交', '又见面了', '对话'],
  ['搬家', '新地址', '钥匙'],
  ['健康', '慢慢来', '心跳'],
  ['逛吃', '寻味', '碗筷'],
  ['音乐', '单曲循环', '音符'],
  ['游戏', '下一关', '像素心'],
  ['通勤', '早晚之间', '车票'],
  ['阅读', '翻过一页', '书签'],
  ['庆祝', '许个愿', '礼物'],
  ['露营', '借宿星空', '营灯'],
  ['赏雪', '白色来信', '雪花'],
  ['现场演出', '安可', '话筒'],
  ['灯会', '万家灯火', '灯笼'],
])
  stories[id] = { title, stamp };
const focus = {
  烹饪: ['锅', '面条', '炊具', '做饭'],
  日常工作: ['书桌', '电脑', '咖啡'],
  学习创作: ['书', '电脑', '台灯'],
  摄影: ['相机'],
  阅读: ['书'],
  运动: ['跑鞋', '篮球'],
  搬家: ['纸箱'],
  游戏: ['游戏手柄'],
  音乐: ['吉他', '耳机'],
  庆祝: ['蛋糕'],
  观影: ['爆米花'],
  登山: ['背包'],
  旅行: ['海岸', '山野', '行李箱', '背包', '飞机'],
  工作转折: ['公司', '书桌', '站台', '地铁', '公文包'],
  动物陪伴: ['猫', '狗'],
  骑行: ['自行车'],
};
// Background, structures, near surfaces and freely placed objects are voted on separately.
// No event -> scene lookup. One sentence is the anchor; do not pool unrelated props.
const layers = {
  远景: {
    海面: ['海岸'],
    水面: ['河岸'],
    山峦: ['山野'],
    林带: ['树林', '公园'],
    楼群: ['城市', '街道', '夜市', '书桌', '站台'],
  },
  中景: {
    铁路: ['站台', '列车'],
    台架: ['舞台'],
    棚摊: ['摊位', '夜市'],
    营地: ['帐篷'],
    道路: ['公路', '公交', '自行车'],
    拱桥: ['桥'],
    街铺: ['街道'],
    步道: ['山野', '树林', '公园'],
    岸线: ['海岸', '河岸'],
  },
  前景: {
    银幕: ['影院'],
    灶台: ['厨房'],
    工作台: ['书桌'],
    窗框: ['房间'],
    桌面: ['桌子'],
    长椅: ['凳子'],
    月台: ['站台'],
  },
  光线: { 暮色: ['晚霞'], 晨光: ['晨光'], 日间: ['白昼'], 夜间: ['夜色', '星空', '月亮', '夜市'] },
  天气: { 雪: ['雪'], 雨: ['雨'] },
};
for (const name of ['奶茶', '火锅', '麻辣烫', '米线', '米饭', '饮料', '牛奶', '麦片', '药品', '纸巾'])
  fit[name] = '桌椅';
for (const name of ['小水怪', '玩偶', '衣物', '公文包']) fit[name] = '地桌椅';
for (const name of ['洗衣机', '花洒', '购物车', '水盆']) fit[name] = '地';
fit.餐具 = '桌椅';
Object.assign(stories, {
  日常用餐: { title: '开饭啦', stamp: '碗筷' },
  出差: { title: '远方的工作日', stamp: '差旅单' },
  住宿: { title: '暂住一晚', stamp: '房卡' },
  采购: { title: '装进篮子', stamp: '小票' },
  家务: { title: '日常清单', stamp: '衣架' },
  就医: { title: '慢慢好起来', stamp: '心跳' },
  过年: { title: '岁岁年年', stamp: '福结' },
});
Object.assign(focus, {
  日常用餐: ['早餐', '午餐', '晚餐', '用餐'],
  出差: ['出差', '公文包', '行李箱'],
  采购: ['超市', '购物车'],
  家务: ['洗衣', '浴室'],
  就医: ['医院', '药品'],
  健康: ['感冒', '生病', '咳嗽', '药品'],
  住宿: ['旅店', '青旅'],
  过年: ['过年', '烟花'],
  逛吃: ['餐厅', '火锅', '米线', '麻辣烫', '奶茶'],
});
layers.设施 = {
  车厢: ['地铁'],
  上下铺: ['青旅'],
  诊室: ['医院'],
  货架: ['超市'],
  餐区: ['餐厅'],
  办公区: ['公司'],
  客房: ['旅店'],
  瓷砖墙: ['浴室'],
};
layers.心情 = Object.fromEntries(feelings.map((x) => [x, [x]]));
const contextual = new Set(Object.values(layers).flatMap((x) => Object.values(x).flat()));
// Compare actual visible features, excluding titles, timestamps, seed and postage.
function signature(o) {
  const q = o.plan,
    features = {};
  const add = (kind, value, w) => {
    if (value) features[kind + ':' + value] = w;
  };
  add('室内', q.room, 12);
  add('前景', q.surface !== '地面' && q.surface, q.room ? 2 : 5);
  add('中景', q.mid !== '空地' && q.mid, q.room ? 1 : 4);
  add('地貌', q.far !== '天际' && q.far, q.room ? 1 : 4);
  add('人群', q.density, 2);
  add('姿态', q.pose, 2);
  add('天气', q.weather, 1.5);
  for (const item of o.slots) add('物件', item.id, 2);
  for (const k of [
    '烟花',
    '彩虹',
    '飞机',
    '过年',
    '猫',
    '狗',
    '相片',
    '篝火',
    '彩灯',
    '灯笼',
    '咳嗽',
    '感冒',
    '生病',
    '出差',
  ])
    if (o.used.includes(k)) add('细节', k, 2);
  if (!Object.keys(features).length && o.used.length) add('天空', q.light, 2);
  return features;
}
function overlap(a, b) {
  let sum = 0,
    common = 0;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k] || 0,
      y = b[k] || 0;
    sum += x + y;
    common += 2 * Math.min(x, y);
  }
  return sum ? common / sum : 0;
}
function chronological(data) {
  let prev;
  for (const f of [...data].sort((a, b) => a.key.localeCompare(b.key))) {
    delete f.previous;
    if (prev && Date.parse(f.key + '-01') - Date.parse(prev.key + '-01') <= 31 * 86400000) f.previous = prev;
    const o = compose(f);
    prev = f.count && o.used.length ? { key: f.key, features: signature(o), view: o.view || 0 } : null;
  }
  return data;
}
function compose(f, off = []) {
  const base = composeFrame(f, off),
    prior = f.previous;
  if (!prior || !base.used.length) return base;
  const similarity = (o) => overlap(signature(o), prior.features),
    initial = similarity(base);
  if (initial < 0.59) return base;
  // Keep the original event ranking. Discount repetitive shots, not recurring experiences.
  const score = (o, ratio) => o.relevance * (1 - 0.42 * ratio);
  let best = base,
    ratio = initial;
  for (let i = 1; i < base.options; i++) {
    const o = composeFrame(f, off, i);
    if (o.relevance < base.relevance * 0.6) break;
    if (!o.used.length || (base.onTopic && !o.onTopic)) continue;
    const r = similarity(o);
    if (r > initial - 0.18) continue;
    if (score(o, r) > score(best, ratio)) {
      best = o;
      ratio = r;
    }
  }
  const changed = best !== base;
  best.view = ratio >= 0.59 ? (prior.view + 1) % 3 : 0;
  best.variation = { initial, ratio, changed, discount: initial * 0.42 };
  return best;
}
function composeFrame(f, off = [], index = 0) {
  const days = Object.fromEntries(Object.entries(f.days).filter(([id]) => !off.includes(id)));
  const events = (f.events || []).filter((e) => stories[e.id] && !off.includes('@' + e.id));
  const lead = events[0],
    preferred = focus[lead?.id] || [];
  const rank = (id) => Math.sqrt(days[id] || 0) + (preferred.includes(id) ? 4 : 0);
  const candidates = (f.frames || [])
    .map(({ day, ids, entry, seq }) => {
      ids = ids.filter((id) => days[id] && id !== '手机');
      const value =
        (ids.some((id) => preferred.includes(id)) ? 6 : 0) +
        ids.reduce((v, id) => v + rank(id) + (contextual.has(id) ? 2 : 0), 0) +
        (ids.length && lead?.days.includes(day) ? 5 : 0);
      // A trip's destination should not disappear behind the vehicle used to reach it.
      const inTransit =
        lead?.id === '旅行' && ids.includes('地铁') && ids.some((k) => ['海岸', '山野', '河岸'].includes(k));
      if (inTransit) ids = ids.filter((id) => !['地铁', '公交'].includes(id));
      return { day, ids, value: value - (inTransit ? 6 : 0), entry, seq };
    })
    .sort((a, b) => b.value - a.value);
  const anchor = candidates[index],
    ids = new Set(anchor?.ids || Object.keys(days));
  if (!ids.size && days.相片) ids.add('相片');
  // Keep contextual objects within the winning passage.
  const nearby = new Set(ids);
  for (const x of candidates) {
    if (
      lead?.id === '旅行' &&
      ['海岸', '山野', '河岸'].some((id) => ids.has(id)) &&
      x.ids.some((k) => ['地铁', '公交'].includes(k))
    )
      continue;
    if (x === anchor || x.entry !== anchor?.entry || Math.abs(x.seq - anchor.seq) > 1) continue;
    if (
      Object.values(layers).some((axis) => {
        const bins = Object.values(axis);
        const ix = bins.findIndex((keys) => keys.some((k) => ids.has(k)));
        return ix >= 0 && bins.some((keys, i) => i !== ix && keys.some((k) => x.ids.includes(k)));
      })
    )
      continue;
    for (const id of x.ids) nearby.add(id);
  }
  const strength = (id) => (ids.has(id) ? 10 + rank(id) : nearby.has(id) ? rank(id) : 0);
  const scores = [],
    used = [],
    slots = [];
  const use = (id) => {
    if (days[id] && !used.includes(id)) used.push(id);
  };
  function pick(axis, base) {
    const list = Object.entries(layers[axis])
      .map(([name, keys]) => [
        name,
        Math.max(
          ...keys.map((id) =>
            strength(id)
              ? strength(id) +
                (axis === '远景' && ['海岸', '河岸', '山野', '树林', '城市'].includes(id) ? 5 : 0)
              : 0,
          ),
        ),
        keys,
      ])
      .filter((x) => x[1])
      .sort((a, b) => b[1] - a[1]);
    for (const [name, v] of list) scores.push([name, +v.toFixed(2)]);
    if (!list.length) return base;
    for (const id of list[0][2]) if (strength(id)) use(id);
    return list[0][0];
  }
  const far = pick('远景', '天际'),
    mid = pick('中景', '空地'),
    front = pick('前景', '地面');
  const light = pick(
      '光线',
      strength('早餐')
        ? '晨光'
        : strength('午餐')
          ? '日间'
          : strength('晚餐')
            ? '暮色'
            : f.night
              ? '夜间'
              : '日间',
    ),
    weather = pick('天气', '');
  const room = pick('设施', ''),
    emotion = pick('心情', '');
  const indoor = !!room || ['窗框', '灶台', '工作台', '银幕'].includes(front);
  for (const id of [
    '早餐',
    '午餐',
    '晚餐',
    '用餐',
    '彩虹',
    '拥挤',
    '过年',
    '出差',
    '生病',
    '感冒',
    '咳嗽',
    '洗衣',
    '雾',
    '风',
    '飞机',
    '烟花',
    '彩灯',
    '灯笼',
    '花',
    '篝火',
    '人群',
    '相片',
    '行走',
    '奔跑',
    '停留',
    '坐姿',
    '同伴',
    '书写',
    '炊具',
  ])
    if (strength(id)) use(id);
  const flight = events.some((e) => e.id === '旅行' && e.signals.includes('飞行'));

  const props = [...nearby, ...ids]
    .filter((id) => fit[id] && !off.includes(id) && id !== '手机')
    .filter((id, i, a) => a.indexOf(id) === i)
    .sort((a, b) => strength(b) - strength(a));
  if (
    used.some((id) => ['早餐', '午餐', '晚餐', '用餐'].includes(id)) &&
    !props.some((id) => ['火锅', '面条', '麻辣烫', '米线', '米饭', '麦片', '蛋糕'].includes(id)) &&
    !off.includes('餐具')
  )
    props.push('餐具');
  if (used.includes('洗衣') && !props.includes('洗衣机') && !off.includes('水盆')) props.unshift('水盆');
  if (used.includes('炊具') && !props.includes('锅') && !off.includes('锅')) props.unshift('锅');
  if (used.includes('书写')) props.unshift('笔记');
  let surface = front;
  if (room === '车厢' && front === '地面') surface = '扶手';
  if (
    ['地面', '月台'].includes(front) &&
    props.some((id) => fit[id].includes('桌') && !fit[id].includes('地'))
  )
    surface = '桌面';
  const table = ['桌面', '工作台', '灶台', '窗框'].includes(surface);
  const free = [115, 299, 478].map((x, i) => ({
    x,
    y: i === 1 ? 312 : 302,
    k: i === 1 ? 1.05 : 0.92,
    type: table ? '桌' : ['扶手', '长椅', '银幕'].includes(surface) ? '椅' : '地',
  }));
  if (
    (!indoor || surface === '桌面' || surface === '扶手') &&
    props.some((id) => fit[id] === '地' || fit[id] === '地椅')
  )
    free[2].type = '地';
  for (const id of props) {
    const ix = free.findIndex((q) => fit[id].includes(q.type));
    if (ix < 0) continue;
    slots.push({ ...free.splice(ix, 1)[0], id });
    if (!used.includes(id)) used.push(id);
  }
  const pose = ['奔跑', '坐姿', '行走', '停留', '同伴'].find((x) => used.includes(x));
  const scene = !f.count
    ? '留白'
    : [far, mid, room, surface].filter((x) => x && !['天际', '空地', '地面'].includes(x)).join(' · ') ||
      '天际';
  const rest = Object.keys(days)
    .filter((id) => !used.includes(id))
    .sort((a, b) => rank(b) - rank(a));
  const unique = (id) => id && !used.includes(id) && !off.includes(id);
  let stamp, reason;
  for (const event of events) {
    let symbol = stories[event.id].stamp;
    if (event.id === '旅行') symbol = flight ? '登机牌' : used.includes('行李箱') ? '车票' : '旅行箱';
    if (event.id === '工作转折' && event.signals.includes('离职')) symbol = '工牌';
    if (event.id === '城市漫游' && !days.公交 && !days.列车 && !days.地铁) symbol = '路标';
    if (event.id === '烹饪' && used.includes('锅')) symbol = '碗筷';
    if (!unique(symbol)) continue;
    stamp = symbol;
    reason = `从「${event.id}」提取${symbol}，与画面分开选取。`;
    break;
  }
  if (!stamp) {
    stamp = rest.find((id) => !['手机', '相片', '炊具', '书写'].includes(id)) || '月份';
    reason = stamp === '月份' ? '没有合适的独立线索，保留月份。' : `来自未入画的「${stamp}」。`;
  }
  const title =
    lead?.id === '旅行' && events.some((e) => e.id === '工作转折')
      ? '下一站'
      : stories[lead?.id]?.title || (!f.count ? '留白' : used.slice(0, 2).join('与') || '日常');
  return {
    ...f,
    relevance: anchor?.value || 0,
    options: candidates.length,
    onTopic: anchor?.ids.some((id) => preferred.includes(id)),
    days,
    events,
    scores,
    scene,
    used,
    slots,
    stamp,
    reason,
    title,
    rest: rest.filter((id) => id !== stamp),
    plan: {
      room,
      emotion,
      density: used.includes('拥挤') ? 2 : used.includes('人群') ? 1 : 0,
      pose,
      far,
      mid,
      front,
      surface,
      light,
      weather,
      indoor,
      day: anchor?.day,
    },
  };
}
export { extract, compose, lex, stories, layers, chronological, signature, overlap };
