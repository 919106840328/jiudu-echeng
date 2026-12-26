// Site coordinates are fractions of the painted frontage. Street coordinates are game units.
const world = {
  street: {
    name: '过早街',
    mood: '汉口 · 晨光',
    width: 1170,
    min: 314,
    road: true,
    fight: true,
    edges: ['red', 'market'],
    spawn: 0.5,
    desc: '周记面铺、晒衣巷与翻页漫画屋',
    crates: [
      [0.102, 354],
      [0.742, 348]
    ],
    doors: [
      [0.234, '周记热干面', 'noodle'],
      [0.497, '晒衣巷', 'alley'],
      [0.877, '翻页漫画屋', 'comic'],
      [0.68, '阿旗', 'riderTalk', 11]
    ]
  },
  alley: {
    name: '晒衣巷',
    mood: '里份 · 日午',
    width: 1160,
    min: 329,
    fight: true,
    edges: ['red', 'pier'],
    spawn: 0.46,
    desc: '旧账印铺、橘猫与木人桩',
    crates: [
      [0.312, 380],
      [0.792, 409]
    ],
    doors: [
      [0.164, '查印铺', 'print'],
      [0.308, '穿门 · 黎黄陂路', 'red'],
      [0.466, '过早街', 'street'],
      [0.675, '墙头橘猫', 'cat'],
      [0.886, '木人桩', 'post']
    ]
  },
  pier: {
    name: '江汉关',
    mood: '江滩 · 暮色',
    width: 1290,
    min: 308,
    fight: true,
    road: true,
    edges: ['red', 'street'],
    spawn: 0.5,
    desc: '存票、陶二响、小满与轮渡',
    crates: [[0.076, 346]],
    doors: [
      [0.19, '查票根', 'ticket'],
      [0.388, '乘车 · 古琴台', 'qin'],
      [0.634, '小满', 'man', 2],
      [0.9, '驳船 · 汉阳', 'wharf'],
      [0.509, '陶二响', 'watch', 8]
    ]
  },
  qin: {
    name: '古琴台',
    mood: '月湖 · 听琴',
    width: 1110,
    min: 318,
    edges: ['pier', 'wharf'],
    spawn: 0.51,
    desc: '与老许重听录音，湖畔弹琴',
    doors: [
      [0.119, '江汉关', 'pier'],
      [0.422, '老许', 'xu', 3],
      [0.719, '抚琴 · 听江', 'strings']
    ]
  },
  market: {
    name: '司门口',
    mood: '武昌 · 夜市',
    width: 1250,
    min: 315,
    road: true,
    fight: true,
    edges: ['street', 'foodlane'],
    spawn: 0.534,
    desc: '藕汤、蛇山石阶与夜市饰品摊',
    crates: [[0.369, 349]],
    doors: [
      [0.158, '桂嫂藕汤', 'soup'],
      [0.354, '穿巷 · 户部巷', 'foodlane'],
      [0.545, '登楼 · 黄鹤楼', 'tower'],
      [0.86, '饰品摊', 'store', 6]
    ]
  },
  tower: {
    name: '黄鹤楼',
    mood: '蛇山 · 月夜',
    width: 1120,
    min: 323,
    edges: ['foodlane', 'market'],
    spawn: 0.44,
    desc: '踏墨寻鹤、合照与画中擂台',
    doors: [
      [0.105, '下山 · 司门口', 'market'],
      [0.366, '踏墨寻鹤', 'tiles'],
      [0.593, '工友合照', 'photo'],
      [0.825, '画中夜擂', 'seal']
    ]
  },
  red: {
    name: '黎黄陂路',
    mood: '汉口 · 红墙',
    width: 1230,
    min: 311,
    fight: true,
    road: true,
    edges: ['pier', 'street'],
    spawn: 0.52,
    desc: '照相馆、红砖门洞与唱片摊',
    crates: [[0.669, 352]],
    doors: [
      [0.197, '邱师傅的照相馆', 'studio', 10],
      [0.497, '穿门 · 晒衣巷', 'alley'],
      [0.86, '唱片摊 · 访谱', 'disc']
    ]
  },
  wharf: {
    name: '汉阳桥埠',
    mood: '长江 · 阵雨',
    width: 1190,
    min: 302,
    fight: true,
    edges: ['qin', 'foodlane'],
    spawn: 0.47,
    desc: '货仓学棍，登船寻谱',
    crates: [
      [0.284, 382],
      [0.671, 353],
      [0.94, 443]
    ],
    doors: [
      [0.141, '货仓 · 竹棍', 'staff'],
      [0.432, '听船号 · 访谱', 'boat'],
      [0.622, '渡口 · 江汉关', 'pier'],
      [0.91, '拾级 · 古琴台', 'qin']
    ]
  },
  foodlane: {
    name: '户部巷',
    mood: '武昌 · 华灯',
    width: 1210,
    min: 320,
    fight: true,
    edges: ['market', 'tower'],
    spawn: 0.472,
    desc: '蒸笼铺、曲小灯与戏台鼓谱',
    doors: [
      [0.145, '笼屉铺', 'steam'],
      [0.463, '司门口', 'market'],
      [0.706, '桥下 · 汉阳', 'wharf'],
      [0.889, '戏台 · 访谱', 'stage'],
      [0.29, '曲小灯', 'lantern', 9]
    ]
  },
  noodle: {
    name: '周记热干面',
    mood: '过早街 · 面铺',
    room: 0,
    width: 960,
    min: 371,
    spawn: 0.52,
    edges: ['street', 'street'],
    doors: [
      [0.157, '回到街上', 'street'],
      [0.418, '看赊账簿', 'ledger'],
      [0.751, '周姨 · 看菜单', 'food', 0]
    ]
  },
  comic: {
    name: '翻页漫画屋',
    mood: '过早街 · 书店',
    room: 1,
    width: 960,
    min: 369,
    spawn: 0.47,
    edges: ['street', 'street'],
    doors: [
      [0.088, '回到街上', 'street'],
      [0.343, '阿梨 · 学招', 'book', 1],
      [0.622, '归还铜铃', 'bell'],
      [0.876, '上楼 · 录像厅', 'video']
    ]
  },
  video: {
    name: '楼上录像厅',
    mood: '翻页 · 二楼',
    room: 2,
    width: 960,
    min: 360,
    spawn: 0.36,
    edges: ['comic', 'comic'],
    doors: [
      [0.112, '下楼 · 漫画屋', 'comic'],
      [0.524, '阿南 · 借带', 'tape', 4],
      [0.855, '倒带看片尾', 'reel']
    ]
  },
  soup: {
    name: '桂嫂藕汤',
    mood: '司门口 · 临江',
    room: 3,
    width: 960,
    min: 355,
    spawn: 0.51,
    edges: ['market', 'market'],
    doors: [
      [0.299, '桂嫂 · 看菜单', 'food', 5],
      [0.588, '听一段往事', 'soupStory'],
      [0.87, '回到夜市', 'market']
    ]
  }
};
const districts = ['street', 'alley', 'red', 'pier', 'wharf', 'qin', 'market', 'foodlane', 'tower'];
const shopItems = { noodle: [0, 1, 2], soup: [3, 4, 5] };
// The foreground mouth only takes up a short part of an outdoor crosswalk.
const foreground = {
  street: [0.495, 'pier'],
  alley: [0.466, 'street'],
  red: [0.498, 'pier'],
  pier: [0.506, 'street'],
  wharf: [0.624, 'pier'],
  qin: [0.495, 'pier'],
  market: [0.556, 'street'],
  foodlane: [0.456, 'market'],
  tower: [0.512, 'market']
};
function downExit() {
  if (isRoom()) return scene.edges[0];
  const a = foreground[zone];
  return a && abs(player.x - a[0] * scene.width) < 81 ? a[1] : null;
}
function directionMove(p, dx, dy, dt) {
  if (lock > 0 || walkTo || p.stun > 0 || p.a || p.z > 1 || p.stand) {
    p.held = 0;
    return false;
  }
  if (dx < -0.35 && p.x <= 29) {
    travel(scene.edges[0], -1);
    return true;
  }
  if (dx > 0.35 && p.x >= scene.width - 29) {
    travel(scene.edges[1], 1);
    return true;
  }
  const door = near(),
    to =
      dy < -0.64 && p.y <= scene.min + 1 && world[door?.target]
        ? door.target
        : dy > 0.64 && p.y >= 501
          ? downExit()
          : null;
  if (!to) {
    p.held = 0;
    return false;
  }
  p.held = p.portal === to ? p.held + dt : dt;
  p.portal = to;
  if (p.held < (dy > 0 ? 0.18 : 0.1)) return false;
  tone(390, 0.13, 'triangle', 0.06, 720);
  travel(to);
  return true;
}
const isRoom = () => scene.room != null;
const isStreet = () => !!scene.fight;
const DHOOD = 60;
function buildDoors() {
  doors = scene.doors.map(([r, name, target, npc], index) => ({
    x: Math.round(r * scene.width),
    y: scene.min + 10,
    name,
    target,
    npc,
    index
  }));
  boxes = (scene.crates || []).map(([x, y]) => ({ x: x * scene.width, y }));
}
function doorSpan(d) {
  return zone === 'street' && d.target === 'noodle'
    ? 137
    : zone === 'street' && d.target === 'comic'
      ? 95
      : zone === 'market' && d.target === 'tower'
        ? 96
        : DHOOD + 11;
}
function near() {
  const p = player;
  return doors
    .filter((d) => abs(d.x - p.x) < doorSpan(d) && abs(d.y - p.y) < 60)
    .sort((a, b) => abs(a.x - p.x) - abs(b.x - p.x))[0];
}
function placePlayer(dest, from, edge, reset) {
  const old = player;
  zone = dest;
  scene = world[dest];
  scene.used = false;
  buildDoors();
  let x = scene.spawn * scene.width,
    y = scene.min + (isRoom() ? 57 : dest === 'street' ? 89 : 62);
  let exit = doors.find((h) => h.target === from);
  if (exit && !reset) {
    x = exit.x;
    y = exit.y + 40;
  }
  if (edge) {
    x = edge > 0 ? 86 : scene.width - 86;
    y = clamp(old.y, scene.min + 24, 490);
  }
  player = actor(x, y);
  if (edge) player.dir = edge;
  if (reset) player.qi = 100;
  if (!reset && old) {
    player.hp = clamp(old.hp, 1, maxHp());
    player.qi = old.qi;
    player.ranged = Math.max(0, old.ranged);
    player.skill = Math.max(0, old.skill);
  }
  player.guard = reset ? 1.05 : 0.8;
  cam = clamp(x - 467, 0, scene.width - 960);
  camY = 0;
}
function travel(dest, edge = 0, reset = false) {
  if (!Object.hasOwn(world, dest)) return;
  adventureGrip?.reset();
  lake = null;
  if (dojo) stopDojo(true);
  if (reset) race = null;
  let from = zone;
  if (!reset && scene?.fight) {
    // Keep the local crowd including damaged bosses across short shop visits.
    visits[zone] = { foes: foes.filter((f) => !f.dying), next: nextSpawn - live, phase, time: live, when: clock };
  }
  if (!reset && player?.a) reward(player.a);
  for (const sh of shots) reward(sh.a);
  gatherDrops();
  if (reset) {
    visits = {};
    dead = 0;
  }
  placePlayer(dest, from, edge, reset);
  scene.arrivedAt = clock;
  scene.playAt = -20;
  statement = null;
  const v = visits[dest];
  live = v?.time || 0;
  phase = v?.phase || (scene.fight ? 'street' : 'quiet');
  foes = v?.foes || [];
  for (const f of foes) {
    f.a = null;
    f.cd = Math.max(f.cd, 0.58);
    f.stun = 0;
    f.knock = 0;
    f.z = 0;
    f.vz = 0;
    if (abs(f.x - player.x) < 135)
      f.x = clamp(player.x + (player.x > scene.width / 2 ? -195 : 195) + rand(-22, 22), 33, scene.width - 33);
  }
  shots = [];
  bits = [];
  effects = [];
  labels = [];
  vehicle = null;
  chain = chainTime = tKills = tSpawn = 0;
  freeze = shake = 0;
  pulse = sealText = null;
  pending = null;
  walkTo = null;
  courier = null;
  parcel = null;
  nextSpawn = live + (v ? clamp(v.next - (clock - v.when), 0.8, 5) : 1.85);
  nextCar = live + (db.streetCount ? 4.1 : 5.4);
  tipUntil = 0;
  nextNote = clock + 0.3;
  lock = 0.38;
  fade = 0.29;
  db.place = dest;
  if (!db.visits.includes(dest)) db.visits.push(dest);
  resume();
  if (!db.hintSeen && dest === 'street') {
    db.hintSeen = true;
    note(
      touchHints ? '点招牌进店，点人物交谈　·　菜单里看地图' : '看招牌靠近门口，向上走进店　·　E 交谈　·　G 看地图',
      4.1
    );
  } else if (db.guidance && isRoom())
    note(shopItems[zone] ? '靠近掌柜按 E 看菜单，可开通外卖' : '靠近人物或物件按 E　·　向下走出门', 2.5);
  else if (db.guidance && zone === 'qin') note('古琴台　·　湖边的琴桌可以试奏', 2.5);
  else if (db.guidance && zone === 'tower') note('在墨瓦旁练轻功，或挑战画中夜擂', 2.6);
  else if (db.guidance && zone === 'alley') note('巷子里没有车　·　纸影会从拱门回来', 2.4);
  visitPayout(dest);
  write();
}
function interact(d) {
  if (mode !== 'play' || !d) return;
  if (lake) {
    lake = null;
    setupTools();
  }
  walkTo = null;
  if (d.edge) {
    travel(d.target, d.edge);
    return;
  }
  if (race && d.target === jobs[race.id].target) {
    finishRun();
    return;
  }
  if (newVisitor(d.target)) return;
  if (['disc', 'boat', 'stage', 'staff', 'steam', 'studio'].includes(d.target)) return localEvent(d.target);
  if (world[d.target]) {
    tone(390, 0.13, 'triangle', 0.075, 720);
    travel(d.target);
    return;
  }
  if (d.target === 'food') {
    if (!db.menus.includes(zone)) {
      db.menus.push(zone);
      chime();
      write();
      inventory('food', touchHints ? '已存下菜单　·　菜单内选择手机外卖' : '已存下菜单　·　按 P 呼叫这家店的外卖');
      return;
    }
    inventory('food');
    return;
  }
  if (['book', 'tape', 'store'].includes(d.target)) {
    slot = 0;
    inventory(d.target);
    return;
  }
  visitPoint(d.target);
}
function walkDoor(i) {
  if (mode !== 'play' || !doors[i]) return;
  if (near() === doors[i] && !world[doors[i].target]) {
    interact(doors[i]);
    return;
  }
  walkTo = doors[i];
  tipUntil = 0;
}
function spawn(kind, x, y) {
  let f = actor(x ?? (Math.random() < 0.5 ? 31 : scene.width - 31), y ?? rand(scene.min + 21, 487), kind);
  f.streetTier = db.challenge;
  if (f.streetTier) f.hp = f.max = Math.round(f.hp * [1, 1.28, 1.6][f.streetTier]);
  foes.push(f);
  burst(f.x, f.y - 43, '#fff0c3', 8, 75);
  return f;
}
function summon() {
  if (dojo) return;
  if ((!scene.fight && phase !== 'test') || live < nextSpawn) return;
  let alive = foes.filter((f) => !f.dying).length;
  if (phase === 'test') {
    if (!alive) {
      if (tSpawn === 2) {
        spawn('crane', player.x > 540 ? 189 : 871, 388);
        phase = 'last';
        note('鹤影现身 · 红圈亮起时轻功跳开');
      } else {
        for (let i = 0; i < 3 + tSpawn; i++)
          spawn(i % 3 === 2 ? 'stick' : 'shade', i % 2 ? 172 - i * 25 : 696 + i * 46, 355 + i * 30);
        tSpawn++;
        note('画中夜擂 · 第 ' + tSpawn + ' 阵，随时可以离场');
      }
      nextSpawn = live + 1.5;
    }
    return;
  }
  const cap = phase === 'boss' ? 3 : Math.min(6, (zone === 'alley' ? 3 : 4) + Math.floor(live / 37));
  if (alive >= cap) {
    nextSpawn = live + 0.4;
    return;
  }
  let first = !alive && live < 4;
  let n = first ? (zone === 'street' ? 3 : 2) : Math.min(cap - alive, alive < 2 ? 2 : 1);
  for (let i = 0; i < n; i++) {
    let pool =
      zone === 'pier'
        ? ['stick', 'stick', 'paper', 'shade']
        : zone === 'market'
          ? ['shade', 'shade', 'paper', 'stick']
          : ['paper', 'stick', 'paper', 'shade'];
    let kind = first && zone === 'street' ? ['paper', 'paper', 'stick'][i] : pick(pool);
    let x = first
      ? player.x + (player.x > scene.width * 0.55 ? -1 : 1) * (239 + i * 91)
      : Math.random() < 0.5
        ? 30
        : scene.width - 30;
    if (abs(x - player.x) < 230) x = scene.width - x;
    spawn(kind, clamp(x, 29, scene.width - 29), first ? 365 + i * 38 : rand(scene.min + 10, 485));
  }
  nextSpawn = live + (phase === 'boss' ? 9 : Math.max(3.5, 6.7 - live / 46));
}
