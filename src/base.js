'use strict';
let adventureGrip = null;
const $ = (s) => document.getElementById(s),
  cv = $('view'),
  c = cv.getContext('2d'),
  ov = $('overlay');
const images = {};
let webReady=true;
const touchHints = !!window.matchMedia?.('(pointer:coarse)').matches;
const clamp = (x, a, b) => Math.max(a, Math.min(x, b)),
  rand = (a, b) => a + Math.random() * (b - a),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  abs = Math.abs,
  sign = Math.sign;

const books = [
  [
    '普拳',
    'J',
    [
      ['连环直拳', 0, '连续按拳快速出击，第二拳后可接腿挑空。'],
      ['八极 · 撑锤', 22, '起手重拳，进半步抢身，第二拳仍可接挑空。']
    ]
  ],
  [
    '普腿',
    'K',
    [
      ['长踢', 0, '前方直踢，两拳后接腿可挑空。'],
      ['回身踢', 14, '转身踢开身后和面前的敌人，防止夹击。']
    ]
  ],
  [
    '气加拳',
    '气 + J',
    [
      ['回环拳', 0, '回身横扫，可打中背后，攻击面更宽。'],
      ['炉火升龙拳', 0, '蓄劲挑飞一排，跟身跃起。打中后可接空中拳腿。'],
      ['破浪冲拳', 16, '向前冲撞，击退沿途的敌人。'],
      ['长江一线', 18, '消耗必杀气，打出贯穿掌风。'],
      ['八极 · 顶心肘', -1, '肘击破势。贴身时威力更强，适合对付首领。'],
      ['八极 · 贴山靠', 32, '沉肩撞入敌群，撞倒前方一整片。首学筋骨 +1。'],
      ['桥头拦江棍', -2, '竹棍平刺后下劈，击飞前方的敌人。'],
      ['一指禅 · 定江心', 30, '点中最先接触的一人，断蓄力、定住普通敌人。对首领也可破势。'],
      ['八极 · 开门炮', -2, '短肘开门，踏地进肩。第二段可把对手震到墙上。']
    ]
  ],
  [
    '气加腿',
    '气 + K',
    [
      ['扫堂腿', 0, '扫倒正前方普通敌人，出脚稍慢。'],
      ['回潮旋腿', 0, '以自身为中心扫倒周围敌人。'],
      ['旋风踢', 20, '双腿卷起旋风，大范围挑飞，随后可以追击。'],
      ['奔雷连环脚', 28, '两段突进。第一脚带人走，第二脚送走前方一排。'],
      ['燕子翻身剪', -2, '踢退身后强敌，回身再剪一脚。前半身法可避击。'],
      ['九渡归鹤', -2, '耗两格气。连踢三段，先带起身侧目标，再借白鹤之势扫飞。']
    ]
  ],
  [
    '空中气',
    '空中按气',
    [
      ['沉江锤', 0, '从空中砸落，震倒落点附近的敌人。'],
      ['流星赶月', 14, '向前俯冲砸地，扩大落点的横向范围。'],
      ['掠水飞踢', 14, '向斜下方突进，把敌人踢出人群。'],
      ['燕回旋', 16, '在空中回旋扫腿，能击中身后和浮空目标。'],
      ['莱德尔踢', -1, '空中斜向急坠。出脚越高，伤害越大。'],
      ['过江双飞腿', -2, '凌空连踢两次，第一脚追人，第二脚击退。'],
      ['惊雷坠', 24, '快速坠地，落雷震翻两侧。起跳越高，伤害越大。'],
      ['赤轮穿云腿', -2, '悬空卷回两侧目标，再以火轮横扫击退。']
    ]
  ],
  [
    '按住气',
    '按住气',
    [
      ['听劲防反', 0, '摆架约半秒，接下近身攻击并震退周围敌人。'],
      ['闪身', 0, '顺方向穿过人群，短暂无敌。迎近身攻击最后一瞬闪身可「借风」，再按拳或腿回击。'],
      ['擒首摔', 0, '开局就会。地面轻按 L 抓头，可拖行。J 连打三下，方向加 K 摔出，嵌墙后靠近按 J 补击。首领免疫。'],
      ['气功弹', 16, '按住蓄力，松手发出。耗 24 气，按得越久伤害越高。'],
      ['气功波', 0, '按住蓄力，松手发出。耗 55 气，宽阔贯穿波。'],
      ['三叠浪', -1, '按住蓄力，松手发出。耗 42 气，扇面三弹。'],
      ['知音破阵曲', -2, '琴弦三震，远距离逐次掀起敌人，耗 38 气。'],
      ['穿巷步', -2, '向前穿身闪避，短无敌，可在空中再踏一步。'],
      ['截脉手', -2, '贴身截住普通敌人 1.3 秒，可截断首领当前招式。冷却 1.45 秒。'],
      ['烈阳指', 18, '耗 30 气。高速指劲命中后炸开，波及同排敌人。'],
      ['六路剑气', -2, '耗 66 气。分两轮发出六道剑气，每轮三路，可穿透。'],
      ['回雁灯', -2, '耗 42 气。灯轮穿行一段后折返，接住可回少许气。'],
      ['照影回身', -2, '后撤半步，留下的倒影从原地打出上一记普通拳或腿的架势。短暂无敌，冷却 1.6 秒。']
    ]
  ]
];
const moveKeys = [
  ['jab', 'hammer'],
  ['kick', 'backheel'],
  ['round', 'forge', 'drive', 'wave', 'elbow', 'shoulder', 'staff', 'point', 'gate'],
  ['sweepkick', 'spin', 'twist', 'storm', 'swallow', 'craneKick'],
  ['slam', 'meteor', 'fly', 'wheel', 'rider', 'twin', 'thunder', 'wheelFire'],
  ['parry', 'dodge', 'grab', 'orb', 'beam', 'triple', 'chord', 'blink', 'still', 'sun', 'sixRay', 'returning', 'mirror']
];
const bookNames = [
  ['少年拳谱', '一步一锤'],
  ['码头长腿', '回风巷'],
  ['回马灯', '一炉过早', '潮头立', '一线过江', '近身八法', '铁肩担月', '半篙横江', '一寸留白', '两扇门'],
  ['扫秋叶', '回潮记', '卷云客', '雨打长街', '檐下燕', '一台好戏'],
  ['江底钟', '流星夜', '水上飞', '双燕归', '云外一脚', '趁热走', '云中鼓', '半空一盏灯'],
  ['听劲', '穿巷', '解围手', '掌心一点', '大江千尺', '三镇潮生', '高山流水', '一线香', '钟停一拍', '单骑落日', '无字第六卷', '灯回旧渡', '镜背三日']
];
const rangedKeys = ['orb', 'beam', 'triple', 'chord', 'sun', 'sixRay', 'returning'];
const qiCost = { orb: 24, beam: 55, triple: 42, chord: 38, sun: 30, sixRay: 66, returning: 42 };
const holdInstant = ['dodge', 'grab', 'blink', 'still', 'mirror'];
const QI_HOLD = 0.8,
  QI_DRAIN = 48;
const tapes = [
  ['八极拳 · 短劲', '轻按 L 抓住后按 J，或普通拳命中后接擒', 1, 2, 4, 0, '老许把镜头对准师父的鞋。脚先落地，肘才到。'],
  [
    '天台飞脚',
    '跳起后用 J 或 K 命中一次',
    1,
    4,
    4,
    5,
    '屋顶的少年跳了七次才踢准晾衣绳上的红布。第八次，他先看落脚的地方。'
  ],
  ['江上三声', '气功命中后三秒内，近身按 J 命中', 1, 5, 5, 4, '老许说，先听江面上的回声。第二声是桥下的，第三声是对岸有人在应。']
];
const vType = [0, 1, 4],
  bonusBooks = { '2-5': 3, '1-1': 1 };
const foodPoint = [2, 5, 4, 0, 1, 3];
const costs = moveKeys[5].map((k) => qiCost[k] || 0);
const tune = (i) => db.stat[i] + db.extra[i];
function boost(i, n = 1) {
  db.extra[i] += n;
  if (i === 2) player.hp += n * 10;
  return attrs[i][0] + ' +' + n;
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
  ['铜钱结', '击败普通敌人额外获得 2 元宝。'],
  ['鹤羽', '释放必杀返 15 气。黄鹤楼奖励。'],
  ['汉水珠', '气的自然恢复速度加倍。'],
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
  alleyWins: 0,
  alleyStudy: [0,0,0],
  slots: [0, 0, 0, 0, 0, 4],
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
  [5, 'chord', '知音破阵曲', '高山流水', '琴弦三震，远距离逐次掀起敌人，耗 38 气。', '古琴台合奏'],
  [4, 'twin', '过江双飞腿', '趁热走', '凌空连踢两次，第一脚追人，第二脚击退。', '周记送面'],
  [5, 'blink', '穿巷步', '一线香', '向前穿身闪避，短无敌，可在空中再踏一步。', '送面佳绩'],
  [2, 'staff', '桥头拦江棍', '半篙横江', '竹棍平刺后下劈，击飞前方的敌人。', '汉阳桥埠'],
  [5, 'still', '截脉手', '钟停一拍', '贴身截住普通敌人 1.3 秒，可截断首领当前招式。冷却 1.45 秒。', '江汉关 · 问钟'],
  [5, 'sixRay', '六路剑气', '无字第六卷', '耗 66 气。分两轮发出六道剑气，每轮三路，可穿透。', '黄鹤楼 · 还名'],
  [2, 'gate', '八极 · 开门炮', '两扇门', '短肘开门，踏地进肩。第二段可把对手震到墙上。', '晒衣巷 · 查印铺后读木人桩留字'],
  [3, 'swallow', '燕子翻身剪', '檐下燕', '踢退身后强敌，回身再剪一脚。前半身法可避击。', '户部巷 · 补好走马灯后请教曲小灯'],
  [5, 'returning', '回雁灯', '灯回旧渡', '耗 42 气。灯轮穿行一段后折返，接住可回少许气。', '古琴台 · 对出桥埠船号后请教老许'],
  [5, 'mirror', '照影回身', '镜背三日', '后撤半步，留下的倒影从原地打出上一记普通拳或腿的架势。短暂无敌，冷却 1.6 秒。', '古琴台 · 月湖回声'],
  [4, 'wheelFire', '赤轮穿云腿', '半空一盏灯', '悬空卷回两侧目标，再以火轮横扫击退。', '户部巷 · 补灯'],
  [3, 'craneKick', '九渡归鹤', '一台好戏', '耗两格气。连踢三段，先带起身侧目标，再借白鹤之势扫飞。', '户部巷 · 戏台复演']
];
function grant(key) {
  if (typeof schoolPracticing === 'function' && schoolPracticing()) return '';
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
  drops = [],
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
  ambient = 0,
  lootPickup = 'touch',
  rewardBanner = 'old';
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
  if (!webReady || wards08.training()) return;
  if (journey93.active) return;
  if (typeof schoolPracticing === 'function' && schoolPracticing()) return;
  persistCharacter(db);
}
function persistCharacter(profile) {
  if(wards08.training())return;
  try {
    native94.link(profile);
    localStorage.setItem(storeKey, JSON.stringify(profile));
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
        const inputSave = JSON.parse(text);
        db = normalizeSave(inputSave);
        if (key === storeKey && !Object.hasOwn(inputSave, 'schools')) {
          try {
            const backupKey = storeKey + '.backup.pre08';
            if (localStorage.getItem(backupKey) === null) localStorage.setItem(backupKey, text);
          } catch { console.warn('浏览器未能备份旧存档，请手动导出。'); }
        }
        native94.link(db);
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
      .replace(/按住 L 再按拳或腿/g, '按住气，再点拳或腿')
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
    sp: 0,
    qiHold: null,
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
