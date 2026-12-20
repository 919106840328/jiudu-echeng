'use strict';
const $ = (s) => document.getElementById(s),
  cv = $('view'),
  c = cv.getContext('2d'),
  ov = $('overlay');
const images = {},
  artReady = Object.entries(ASSETS).map(
    ([name, url]) =>
      new Promise((ok, no) => {
        let i = new Image();
        images[name] = i;
        i.onload = ok;
        i.onerror = () => no(new Error(name + '.png'));
        i.src = url;
      })
  );
const touchHints = !!window.matchMedia?.('(pointer:coarse)').matches;
const clamp = (x, a, b) => Math.max(a, Math.min(x, b)),
  rand = (a, b) => a + Math.random() * (b - a),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  abs = Math.abs,
  sign = Math.sign;

const books = [
  [
    '地拳',
    'L + J',
    [
      ['破浪冲拳', 0, '向前冲撞，击退沿途的敌人。'],
      ['长江一线', 18, '消耗必杀气，打出贯穿掌风。'],
      ['八极 · 顶心肘', -1, '肘击破势。贴身时威力更强，适合对付首领。'],
      ['八极 · 贴山靠', 32, '沉肩撞入敌群，撞倒前方一整片。首学筋骨 +1。']
    ]
  ],
  [
    '地腿',
    'L + K',
    [
      ['回潮旋腿', 0, '以自身为中心扫倒周围敌人。'],
      ['旋风踢', 20, '双腿卷起旋风，大范围挑飞，随后可以追击。']
    ]
  ],
  [
    '空拳',
    '跳后 L + J',
    [
      ['沉江锤', 0, '从空中砸落，震倒落点附近的敌人。'],
      ['流星赶月', 14, '向前俯冲砸地，扩大落点的横向范围。']
    ]
  ],
  [
    '空腿',
    '跳后 L + K',
    [
      ['掠水飞踢', 0, '向斜下方突进，把敌人踢出人群。'],
      ['燕回旋', 16, '在空中回旋扫腿，能击中身后和浮空目标。'],
      ['莱德尔踢', -1, '空中斜向急坠。出脚越高，伤害越大。']
    ]
  ],
  [
    '特殊',
    'U',
    [
      ['闪身', 0, '顺方向穿过人群，短暂无敌。迎近身攻击最后一瞬闪身可「借风」，再按拳或腿回击。'],
      ['听劲防反', 12, '摆架约半秒，接下近身攻击并震退周围敌人。'],
      ['擒首摔', 12, '抓住面前的普通敌人过肩摔，砸倒身后敌人。']
    ]
  ],
  [
    '远程',
    'I',
    [
      ['气功弹', 0, '消耗 24 灵气。单发快弹，命中首个敌人。'],
      ['气功波', 26, '消耗 55 灵气。宽阔贯穿波，可放倒整排敌人。'],
      ['三叠浪', -1, '消耗 42 灵气。扇面三弹，封锁上中下三路。']
    ]
  ],
  [
    '普拳',
    'J',
    [
      ['连环直拳', 0, '连续按拳快速出击，第二拳后可接腿挑空。'],
      ['回环拳', 16, '第二拳回身横扫，可打中背后，攻击面更宽。'],
      ['八极 · 撑锤', 22, '起手重拳，进半步抢身，第二拳仍可接挑空。']
    ]
  ],
  [
    '普腿',
    'K',
    [
      ['长踢', 0, '前方直踢，两拳后接腿可挑空。'],
      ['回身踢', 14, '转身踢开身后和面前的敌人，防止夹击。'],
      ['扫堂腿', 22, '扫倒正前方普通敌人，出脚稍慢。']
    ]
  ]
];
const moveKeys = [
  ['drive', 'wave', 'elbow', 'shoulder'],
  ['spin', 'twist'],
  ['slam', 'meteor'],
  ['fly', 'wheel', 'rider'],
  ['dodge', 'parry', 'grab'],
  ['orb', 'beam', 'triple']
];
const bookNames = [
  ['潮头立', '一线过江', '近身八法', '铁肩担月'],
  ['回潮记', '卷云客'],
  ['江底钟', '流星夜'],
  ['水上飞', '双燕归', '云外一脚'],
  ['穿巷', '听劲', '解围手'],
  ['掌心一点', '大江千尺', '三镇潮生'],
  ['少年拳谱', '回马灯', '一步一锤'],
  ['码头长腿', '回风巷', '扫秋叶']
];
const tapes = [
  ['八极拳 · 短劲', '普通拳近身命中 5 次', 5, 0, 2, 0, '老许把镜头对准师父的鞋。脚先落地，肘才到。'],
  [
    '天台飞脚',
    '普通空中攻击命中 3 次',
    3,
    3,
    2,
    5,
    '屋顶的少年跳了七次才踢准晾衣绳上的红布。第八次，他先看落脚的地方。'
  ],
  ['江上三声', '用 I 键远程命中 4 次', 4, 5, 2, 4, '老许说，先听江面上的回声。第二声是桥下的，第三声是对岸有人在应。']
];
const vType = [0, 1, 4],
  bonusBooks = { '0-3': 3, '6-1': 0, '7-1': 1 };
const foodPoint = [2, 5, 4, 0, 1, 3];
const costs = [24, 55, 42];
const tune = (i) => db.stat[i] + db.extra[i];
function boost(i, n = 1) {
  db.extra[i] += n;
  if (i === 2) player.hp += n * 10;
  return attrs[i][0] + ' +' + n;
}
function train(i) {
  if (db.lesson !== i) return;
  let [name, task, n, t, j, a] = tapes[i];
  db.practice[i]++;
  if (db.practice[i] >= n) {
    db.lesson = -1;
    settle('录像 · ' + name, 0, 24);
    db.known.push(priceKey(t, j));
    db.slots[t] = j;
    let grow = boost(a);
    chime();
    note('练成 ' + books[t][2][j][0] + ' · ' + grow + ' · 已装备', 4);
    flash(player.x, player.y - 140, '练成！', jade, 20);
  }
  write();
}

const attrs = [
  ['拳力', '拳系伤害 +6%'],
  ['腿力', '腿系伤害 +6%'],
  ['体魄', '生命上限 +10'],
  ['筋骨', '受伤降低 3%'],
  ['内息', '回气 +5% · 远程威力 +6%'],
  ['轻功', '移速 +5% · 攻速 +4% · 起跳速度 +2.5%']
];
const charms = [
  ['燕子佩', '跳跃高度增加约 45%。'],
  ['踏云屐', '从上方落到街边木箱可站稳，再跳一次。'],
  ['平安扣', '受伤后无敌从 0.75 秒延长至 1.35 秒。'],
  ['铜钱结', '击败普通敌人额外获得 2 金币。'],
  ['鹤羽', '释放必杀返 15 气。黄鹤楼奖励。'],
  ['汉水珠', '灵气自然恢复速度加倍。'],
  ['麒麟扣', '每击败一个敌人回复 3 生命。'],
  ['旧拳缠', '每次命中普通拳额外获得 5 气。'],
  ['铜铃绳', '送餐免跑腿费，送达还快 3 秒。'],
  ['汉口车票', '被车撞到的伤害减半。']
];
const menuFood = [
  ['热干面', 8, 30, 0],
  ['面窝', 4, 15, 0],
  ['冰豆浆', 6, 0, 30],
  ['三鲜豆皮', 12, 24, 0],
  ['糯米鸡', 12, 25, 0],
  ['排骨藕汤', 14, 38, 0]
];
const storeKey = 'jiudu.echeng.07',
  priorEcheng = 'jiudu.echeng.06',
  previousKey = 'jiudu.jiangcheng.05',
  legacyKey = 'jiudu.hankou.03';
const blank = () => ({
  ...freshGrowth(),
  level: 1,
  xp: 0,
  coins: 46,
  points: 3,
  stat: [0, 0, 0, 0, 0, 0],
  known: [],
  slots: [5, 0, 0, 0, 0, 0, 0, 0],
  extra: [0, 0, 0, 0, 0, 0],
  tasted: [],
  lesson: -1,
  practice: [0, 0, 0],
  owned: [0, 1, 2, 3],
  hung: 0,
  medals: 0,
  flags: [],
  acc: [0, 2],
  food: [1, 1, 1, 0, 0, 0],
  pages: 0,
  victory: false,
  secret: false,
  feather: false,
  record: 0,
  seen: false,
  storyKill: 0,
  visits: [],
  menus: [],
  order: null,
  delivered: 0,
  jumped: [],
  times: [null, null, null],
  scores: [],
  fullBest: 0,
  qinBest: 0,
  inkBest: 0,
  place: 'street',
  streetCount: 0,
  hintSeen: false,
  streetKills: 0,
  reunited: false,
  reply: null
});
// A negative price of −2 is an in-world manual. No coin purchase is allowed.
const manuals = [
  [5, 'chord', '知音破阵曲', '高山流水', '琴弦三震，远距离逐次掀起敌人，耗 38 灵气。', '古琴台合奏'],
  [3, 'twin', '过江双飞腿', '趁热走', '凌空连踢两次，第一脚追人，第二脚击退。', '周记送面'],
  [4, 'blink', '穿巷步', '一线香', '向前穿身闪避，短无敌，可在空中再踏一步。', '送面佳绩'],
  [0, 'staff', '桥头拦江棍', '半篙横江', '竹棍平刺后下劈，击飞前方的敌人。', '汉阳桥埠']
];
for (let [s, key, n, book, detail] of manuals) {
  books[s][2].push([n, -2, detail]);
  moveKeys[s].push(key);
  bookNames[s].push(book);
}
costs.push(38);
function grant(key) {
  const [s, , n] = manuals.find((v) => v[1] === key),
    i = moveKeys[s].indexOf(key);
  if (known(s, i)) return '';
  db.known.push(priceKey(s, i));
  db.slots[s] = i;
  chime();
  write();
  return n + '　' + books[s][1];
}
let db = blank(),
  player,
  foes = [],
  bits = [],
  labels = [],
  shots = [],
  vehicle = null,
  mode = 'start',
  zone = 'street',
  phase = 'road',
  clock = 0,
  live = 0,
  nextSpawn = 0,
  nextCar = 0,
  shake = 0,
  freeze = 0,
  dead = 0,
  tKills = 0,
  tSpawn = 0,
  chain = 0,
  chainTime = 0,
  uid = 0,
  down = {},
  moves = [],
  ax = 0,
  ay = 0,
  tip = '',
  tipUntil = 0,
  heldQi = false,
  lastSpecial = '',
  panel = '',
  slot = 0,
  dialog,
  saved = true,
  pending = null,
  boxes = [],
  scene,
  doors = [],
  cam = 0,
  camY = 0,
  walkTo = null,
  lock = 0,
  visits = {},
  fade = 0,
  courier = null,
  mini = null,
  questBack = '',
  race = null,
  dojo = null,
  effects = [],
  frames = 0,
  ambient = 0;
const isTower = () => zone === 'tower',
  has = (i) => db.acc.includes(i),
  maxHp = () => 110 + 10 * tune(2),
  speed = () => 1 + 0.04 * tune(5),
  priceKey = (s, i) => s + '-' + i,
  known = (s, i) => !i || books[s]?.[2][i]?.[1] === 0 || db.known.includes(priceKey(s, i));
const mark = (k) => {
    if (!flag(k)) db.flags.push(k);
  },
  flag = (k) => db.flags.includes(k),
  own = (i) => {
    if (!db.owned.includes(i)) db.owned.push(i);
  };
const jumpSpeed = () => 474 * (1 + 0.025 * tune(5)) * (has(0) ? 1.204 : 1);
function write() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(db));
    saved = true;
  } catch (e) {
    saved = false;
  }
}
function read() {
  try {
    for (const key of [storeKey, priorEcheng, previousKey, legacyKey]) {
      const text = localStorage.getItem(key);
      if (!text) continue;
      try {
        db = normalizeSave(JSON.parse(text));
        if (key !== storeKey && db.seen) mark('legacy');
        return;
      } catch {}
    }
  } catch (e) {
    saved = false;
  }
}
function note(s, sec = 2.7) {
  if (touchHints)
    s = s
      .replace(/按住 L 再按拳或腿/g, '点气，再点拳或腿')
      .replace(/L \+ J/g, '气 + 拳')
      .replace(/L \+ K/g, '气 + 腿')
      .replace(/按 B 选食物/g, '点行囊选食物')
      .replace(/按 N 看江城志/g, '菜单里看鄂城志')
      .replace(/ B 查看修行/g, '点行囊看修行')
      .replace(/按 M 在/g, '在行囊的')
      .replace(/按 I /g, '点弹键')
      .replace(/按 U /g, '点特键')
      .replace(/跑腿费/g, '配送费');
  tip = s;
  tipUntil = clock + sec;
}
function flash(x, y, s, color = '#fff0bb', size = 18) {
  const digit = String(s).startsWith('−');
  if (digit) {
    x += player && player.x !== x ? sign(x - player.x) * 19 : 0;
    let count = 0;
    while (count++ < 4 && labels.some((l) => l.t > 0.17 && abs(l.x - x) < 38 && abs(l.y - y) < 19)) {
      y -= 21;
      x += 5;
    }
  }
  labels.push({ x, y, s, color, size, t: digit ? 0.59 : 0.85 });
}
function burst(x, y, color, n = 12, v = 195) {
  for (let i = 0; i < n; i++) {
    let a = rand(0, 6.28),
      s = rand(0.3, 1) * v;
    bits.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 45,
      color,
      t: rand(0.16, 0.44),
      size: rand(1.7, 5)
    });
  }
}
let ac,
  bus,
  sound = true,
  music = false,
  mel = 0,
  nextNote = 0;
function wake() {
  try {
    if (!ac) {
      ac = new AudioContext();
      bus = ac.createGain();
      bus.gain.value = 0.45;
      bus.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
  } catch {}
}
function tone(hz, len = 0.1, type = 'sine', amp = 0.1, end = hz, delay = 0) {
  if (!ac || !sound) return;
  let o = ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(hz, t);
  o.frequency.exponentialRampToValueAtTime(end, t + len);
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(amp, t + 0.005);
  v.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(v);
  v.connect(bus);
  o.start(t);
  o.stop(t + len + 0.01);
}
function chime() {
  [523, 659, 784].forEach((f, i) => tone(f, 0.38, 'sine', 0.13, f, 0.075 * i));
}
function score() {
  if (music && sound && ac && clock > nextNote && mode === 'play') {
    let ns = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46],
      i = [0, 2, 3, 4, 3, 2, 0, 1, 2, 3, 5, 4, 3, 0, 2, 1][mel % 16];
    tone(ns[i], 0.67, 'triangle', 0.065);
    if (mel % 4 === 0) tone(ns[i] / 2, 1.8, 'sine', 0.08);
    nextNote = clock + (mel % 4 === 3 ? 0.85 : 0.43);
    mel++;
  }
}
function actor(x, y, kind = 'hero') {
  let life = { hero: maxHp(), paper: 33, stick: 98, cutter: 220, crane: 305, shade: 61 }[kind];
  return {
    x,
    y,
    z: 0,
    vz: 0,
    dir: kind === 'hero' ? 1 : -1,
    hp: life,
    max: life,
    kind,
    boss: kind === 'cutter' || kind === 'crane',
    id: ++uid,
    a: null,
    knock: 0,
    stun: 0,
    guard: 0,
    glow: 0,
    skill: 0,
    cd: rand(0.6, 1.4),
    dying: 0,
    walk: 0,
    landed: 0,
    held: 0,
    walking: false,
    airUsed: false,
    qi: 0,
    sp: 100,
    ranged: 0,
    combo: 0,
    airCount: 0,
    airStep: false,
    last: -10,
    focus: 0,
    vx: 0,
    stand: null
  };
}
