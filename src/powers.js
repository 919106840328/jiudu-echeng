// Move rows now live in the six qi-era slots. Extra arts still register their timing here.
// slot, id, name, title, price, description, world source, [windup,s,reach,depth,damage], blue cost
const powerRows = [
  [
    2,
    'forge',
    '炉火升龙拳',
    '一炉过早',
    0,
    '蓄劲挑飞一排，跟身跃起。打中后可接空中拳腿。',
    '',
    [0.116, 0.49, 110, 43, 41]
  ],
  [
    2,
    'point',
    '一指禅 · 定江心',
    '一寸留白',
    30,
    '点中最先接触的一人，断蓄力、定住普通敌人。对首领也可破势。',
    '',
    [0.075, 0.39, 129, 31, 49]
  ],
  [
    3,
    'storm',
    '奔雷连环脚',
    '雨打长街',
    28,
    '两段突进。第一脚带人走，第二脚送走前方一排。',
    '',
    [0.084, 0.51, 107, 43, 20]
  ],
  [
    4,
    'thunder',
    '惊雷坠',
    '云中鼓',
    24,
    '快速坠地，落雷震翻两侧。起跳越高，伤害越大。',
    '',
    [0.079, 0.54, 149, 67, 31]
  ],
  [
    4,
    'wheelFire',
    '赤轮穿云腿',
    '半空一盏灯',
    -2,
    '悬空卷回两侧目标，再以火轮横扫击退。',
    '户部巷 · 补灯',
    [0.058, 0.54, 127, 61, 19]
  ],
  [
    5,
    'still',
    '截脉手',
    '钟停一拍',
    -2,
    '贴身截住普通敌人 1.3 秒，可截断首领当前招式。冷却 1.45 秒。',
    '江汉关 · 问钟',
    [0.057, 0.32, 84, 30, 8]
  ],
  [
    5,
    'sun',
    '烈阳指',
    '单骑落日',
    18,
    '耗 30 气。高速指劲命中后炸开，波及同排敌人。',
    '',
    [0.084, 0.32, 0, 24, 23],
    30
  ],
  [
    5,
    'sixRay',
    '六路剑气',
    '无字第六卷',
    -2,
    '耗 66 气。分两轮发出六道剑气，每轮三路，可穿透。',
    '黄鹤楼 · 还名',
    [0.128, 0.57, 0, 20, 17],
    66
  ],
  [
    2,
    'gate',
    '八极 · 开门炮',
    '两扇门',
    -2,
    '短肘开门，踏地进肩。第二段可把对手震到墙上。',
    '晒衣巷 · 查过印铺后读木人桩上的留字',
    [0.071, 0.495, 88, 41, 22]
  ],
  [
    3,
    'swallow',
    '燕子翻身剪',
    '檐下燕',
    -2,
    '踢退身后强敌，回身再剪一脚。前半身法可避击。',
    '户部巷 · 补好走马灯后请教曲小灯',
    [0.07, 0.55, 112, 54, 19]
  ],
  [
    5,
    'returning',
    '回雁灯',
    '灯回旧渡',
    -2,
    '耗 42 气。灯轮穿行一段后折返，接住可回少许气。',
    '古琴台 · 拿到《流水》散谱后再问老许',
    [0.094, 0.412, 0, 34, 20],
    42
  ],
  [
    5,
    'mirror',
    '照影回身',
    '镜背三日',
    -2,
    '后撤半步，留下的倒影从原地打出上一记普通拳或腿的架势。短暂无敌，冷却 1.6 秒。',
    '古琴台 · 月湖回声',
    [0.206, 0.443, 124, 41, 28]
  ],
  [
    3,
    'craneKick',
    '九渡归鹤',
    '一台好戏',
    -2,
    '耗两格气。连踢三段，先带起身侧目标，再借白鹤之势扫飞。',
    '户部巷 · 戏台复演',
    [0.1, 0.77, 165, 69, 21]
  ]
];
for (const [s, key, n, title, price, desc, src, dmg, sp] of powerRows) {
  if (!moveKeys[s].includes(key)) {
    const index = books[s][2].length;
    if (price === -2) manuals.push([s, key, n, title, desc, src]);
    moveKeys[s].push(key);
    bookNames[s].push(title);
    books[s][2].push([n, price, desc]);
    if (s === 5) costs[index] = sp;
  }
  data[key] = dmg;
  if ((s === 1 || s === 3 || ['fly', 'wheel', 'rider', 'twin', 'wheelFire'].includes(key)) && !legSet.includes(key))
    legSet.push(key);
}
sweep.push('wheelFire', 'thunder', 'swallow', 'craneKick');
const equippedIndex = (s) => dojo?.trial?.[s] ?? db.slots[s];
const school = (k) =>
  ['gate', 'forge', 'drive', 'meteor', 'rider', 'wheelFire', 'sun', 'shoulder', 'fly'].includes(k)
    ? 'fire'
    : ['swallow', 'point', 'still', 'spin', 'storm', 'twist', 'thunder', 'slam', 'sixRay', 'twin', 'elbow'].includes(
          k
        )
      ? 'bolt'
      : [
            'mirror',
            'craneKick',
            'returning',
            'wave',
            'chord',
            'orb',
            'beam',
            'triple',
            'blink',
            'wheel',
            'riposte'
          ].includes(k)
        ? 'water'
        : 'iron';
function powerMove(p, a, dt) {
  const k = a.kind,
    t = a.t * a.rate,
    d = a.dir,
    step = dt * a.rate;
  if (a.normal && p.z === 0 && a.t >= a.wind && a.t < a.wind + 0.052 && k !== 'launch') {
    p.x += d * (a.leg ? 109 : 87) * step;
  }
  if (k === 'forge') {
    if (t >= 0.09 && t < 0.2) p.x += d * 244 * step;
    if (t >= 0.133 && !a.rise) {
      a.rise = true;
      p.vz = 389;
      p.z = Math.max(0.1, p.z);
      p.stand = null;
      p.airUsed = false;
      p.airCount = 0;
      dust(p.x, p.y, d, '#f1a85e');
    }
  }
  if (k === 'point' && t >= 0.061 && t < 0.14) p.x += d * 265 * step;
  if (k === 'thunder' && p.z > 0) p.vz = -758;
  if ((k === 'thunder' || k === 'slam' || k === 'meteor') && a.t >= a.wind && !a.grounded && p.z <= 0) {
    a.grounded = true;
    a.groundTime = a.t;
    dust(p.x, p.y, d, '#ffda8c');
    groundBurst(p, a);
  }
  if (k === 'storm') {
    const dist = a.caught && !a.again ? clamp(((a.caught.x - p.x) * d - 41) * 10, 0, 385) : t < 0.234 ? 462 : 323;
    if (t >= 0.071 && t < 0.382) p.x += d * dist * step;
    trail(p, '#73e9ff');
  }
  if (k === 'wheelFire' && t < 0.31) {
    p.vz = 0;
    p.z = Math.max(p.z, 34);
    p.x += d * 86 * step;
    trail(p, '#ff993e');
  }
  if ((k === 'storm' || k === 'wheelFire') && t >= (k === 'storm' ? 0.253 : 0.259) && !a.again) {
    a.again = true;
    a.hit.clear();
    a.base += 8;
    attackSound(a, true);
    effects.push({ type: 'crest', t: 0, life: 0.23, x: p.x, y: p.y, z: p.z + 54, d, elem: school(k) });
  }
  if ((a.qi || (a.normal && a.leg)) && !a.moved && a.t >= a.wind) {
    a.moved = true;
    if (!p.z) dust(p.x - d * 11, p.y, d, a.qi ? '#f8c178' : '#d3b08a', a.qi ? 8 : 4);
  }
  if (
    (k === 'forge' ||
      k === 'thunder' ||
      k === 'storm' ||
      k === 'wheelFire' ||
      k === 'point' ||
      k === 'twist' ||
      k === 'wheel') &&
    (!a.ghost || a.t - a.ghost > 0.045)
  ) {
    a.ghost = a.t;
    effects.push({ type: 'ghost', t: 0, life: 0.154, x: p.x, y: p.y, z: p.z, pose: pose(p), d });
  }
}
function launchShots(p, a, d) {
  const k = a.kind;
  if (k === 'returning') {
    shots.push({
      a,
      x: p.x + d * 29,
      y: p.y,
      z: p.z,
      d,
      t: 1.76,
      slope: 0,
      speed: 585,
      wait: 0,
      hit: a.hit,
      echo: 0
    });
    return;
  }
  if (k === 'sixRay') {
    for (let i = 0; i < 6; i++) {
      const rank = (i % 3) - 1;
      shots.push({
        a,
        x: p.x + d * 32,
        y: p.y + rank * 36,
        z: p.z,
        d,
        t: 1.33,
        slope: rank * 0.022,
        speed: 710,
        wait: Math.floor(i / 3) * 0.153 + abs(rank) * 0.031,
        hit: new Set(),
        echo: i
      });
    }
    return;
  }
  const paths = k === 'triple' ? [-0.21, 0, 0.21] : k === 'chord' ? [0, 0, 0] : [0];
  paths.forEach((slope, n) => {
    shots.push({
      a,
      x: p.x + d * 23,
      y: p.y,
      z: p.z,
      d,
      t: k === 'wave' ? 0.65 : 1.65,
      slope,
      speed: k === 'orb' ? 656 : k === 'sun' ? 960 : 550,
      wait: k === 'chord' ? n * 0.129 : 0,
      hit: k === 'chord' ? new Set() : a.hit,
      echo: n
    });
    if (k === 'chord') pluck([293.66, 440, 587.33][n], n * 0.129);
  });
}
function shotImpact(sh, f) {
  const a = sh.a,
    k = a.kind;
  if (k === 'sun') {
    effects.push({ type: 'eruption', elem: 'fire', x: f.x, y: f.y, z: f.z + 35, t: 0, life: 0.32, d: sh.d });
    for (const g of foes)
      if (!g.dying && !sh.hit.has(g.id) && abs(g.x - f.x) <= 93 && abs(g.y - f.y) < 47 && abs(g.z - f.z) < 83) {
        sh.hit.add(g.id);
        hurtF(g, Math.round(15 * (1 + 0.06 * tune(4))), a, 218, 127, true, sign(g.x - f.x) || sh.d);
      }
  }
  if (k === 'orb' || k === 'sun') {
    sh.t = 0;
    return true;
  }
  return false;
}
function tapMeridian(f, k) {
  const boss = f.boss;
  f.a = null;
  f.stun = boss ? 0.32 : k === 'point' ? 1.03 : 1.3;
  f.knock = 0;
  f.vx = 0;
  f.cd = Math.max(f.cd, f.stun + 0.16);
  if (boss) f.specialAfter = clock + 3;
  flash(f.x, f.y - f.z - (boss ? 186 : 125), boss ? '破势' : '截脉', jade, 16);
}
function dust(x, y, d, col, n = 9) {
  for (let i = 0; i < n; i++)
    bits.push({
      x: x + rand(-12, 9),
      y: y - 4,
      vx: -d * rand(30, 186),
      vy: rand(-103, -20),
      t: rand(0.1, 0.3),
      size: rand(2, 6),
      color: col
    });
}
function groundBurst(p, a) {
  effects.push({ type: 'eruption', t: 0, life: 0.36, x: p.x, y: p.y, z: 6, d: p.dir, elem: school(a.kind) });
  shake = Math.max(shake, 4);
  tone(93, 0.28, 'triangle', 0.24, 33);
  noiseLayer(0.14, 660, 0.095);
}
function trainedMotion(p, a, dt) {
  const k = a.kind;
  if (k !== 'gate' && k !== 'swallow') return;
  const t = a.t * a.rate,
    d = a.dir;
  if (k === 'gate') {
    if (t < 0.135) p.x += d * 157 * dt * a.rate;
    if (t > 0.22 && t < 0.326) p.x += d * 372 * dt * a.rate;
  } else {
    if (t < 0.186) p.guard = Math.max(0.065, p.guard);
    if (t > 0.105 && t < 0.303) {
      p.z = Math.max(7, p.z + dt * 121);
      p.vz = 0;
    }
  }
  if (t >= (k === 'gate' ? 0.234 : 0.252) && !a.again) {
    a.again = true;
    a.hit.clear();
    a.base += k === 'gate' ? 13 : 10;
    a.reach += 29;
    attackSound(a, true);
    dust(p.x, p.y, d, k === 'gate' ? '#ffd776' : '#78eafa', 9);
    effects.push({ type: 'crest', t: 0, life: 0.236, x: p.x, y: p.y, z: p.z + 51, d, elem: school(k) });
  }
  if (!a.ghost || t - a.ghost > 0.055) {
    a.ghost = t;
    effects.push({ type: 'ghost', t: 0, life: 0.125, x: p.x, y: p.y, z: p.z, pose: pose(p), d });
  }
}
function returnTurn(sh, p) {
  if (!sh.back && (sh.t < 1.155 || sh.x < 30 || sh.x > scene.width - 30)) {
    sh.back = true;
    sh.echo = 1;
    sh.d = -sh.d;
    sh.hit = new Set();
    sh.speed = 704;
    tone(567, 0.26, 'triangle', 0.11, 977);
    burst(sh.x, sh.y - 48, '#96ffdf', 8, 136);
  }
  if (!sh.back) return;
  sh.y += clamp(p.y - sh.y, -5, 5);
  sh.d = sign(p.x - sh.x) || sh.d;
  if (abs(sh.x - p.x) < 18 && abs(sh.y - p.y) < 31) {
    sh.t = 0;
    if (!dojo && sh.a.practised) {
      gain(9);
      flash(p.x, p.y - p.z - 89, '接灯　+9 气', jade, 14);
    }
    tone(679, 0.21, 'triangle', 0.12, 1310);
  }
}
