// No additional spendable currencies. "master" measures landed moves, never money paid.
// Keep this module DOM-free apart from level feedback and explicit menu actions.
function freshGrowth() {
  return {
    schema: 8,
    playhouse: { wok: 0, film: [0, 0, 0, 0], sessions: 0 },
    master: [0, 0, 0],
    inner: -1,
    topChain: 0,
    combos: 0,
    ranks: {},
    builds: [null, null, null],
    stamps: [],
    lifetime: { in: 0, out: 0, seal: 0, paid: 0, study: 0, hero: 0 },
    cashbook: [],
    carry: 0,
    challenge: 0,
    showLevel: 0,
    issue: -1,
    coverArt: 33,
    trainingWins: [0, 0, 0],
    bento: 0,
    toneDown: false,
    guidance: false,
    fxVolume: 1,
    dayChoice: 0,
    styleTrials: [0, 0, 0],
    savesV7: true,
    precise: 0,
    repeatMask: 0,
    traces: []
  };
}
const lensID = charms.length;
charms.push(
  ['定影镜', '连击判定延长 0.5 秒，来自照相馆的第一卷底片。'],
  ['莲灯芯', '受击时额外获得 5 气，生命低于一半时再加 5。'],
  ['引潮环', '普通近战命中额外获得 4 气。'],
  ['青石印', '每第五次亲手击败敌人，回 12 生命和 20 气。']
);
const ledgerStats = ['拳法', '腿法', '气劲'];
const talentNames = ['寸劲', '飞燕', '回澜'];
const talentDescriptions = [
  '普拳命中额外回 5 气。命中一次算一次，可叠加旧拳缠。',
  '普通空中拳脚威力 +20%。追空前两击略微多停留一瞬。',
  '远程命中后 3 秒内，下一次普通拳脚命中额外回 20 气。'
];
const masterArts = ['gate', 'swallow', 'returning'];
const perks = [0, 1, 4];
const grindSteps = [6, 18, 42];
const charmUps = [
  // index, first actual benefit, second actual benefit
  [2, '受击保护再延长 0.15 秒', '再延长 0.15 秒，合计 1.65 秒'],
  [3, '每名普通敌人的额外元宝增至 3', '每名普通敌人的额外元宝增至 4'],
  [4, '必杀返气增至 20', '必杀返气增至 25'],
  [5, '气每秒恢复增至 14', '气每秒恢复增至 16'],
  [6, '亲手击败敌人恢复 5 生命', '亲手击败敌人恢复 7 生命'],
  [7, '普通拳额外回 7 气', '普通拳额外回 9 气'],
  [lensID, '连击窗口增至 2.25 秒', '连击窗口增至 2.40 秒'],
  [lensID + 2, '普攻额外回 6 气', '普攻额外回 8 气']
];
const stockV7 = [
  [5, 28, 0],
  [6, 38, 0],
  [7, 0, 2],
  [lensID + 1, 26, 1],
  [lensID + 2, 36, 2],
  [lensID + 3, 54, 3]
];
const markRank = (i) => (has(i) ? db.ranks[i] || 0 : 0);
const blueRegen = () => (has(5) ? 12 + 2 * markRank(5) : 6);
const effectiveHeal = (i) => menuFood[i][2] + (menuFood[i][2] && flag('sauce') ? 5 : 0);
const qiBill = () => (has(4) ? 85 - 5 * markRank(4) : 100);
const linkTime = () => (has(lensID) ? 2.1 + 0.15 * markRank(lensID) : 1.6);
// Preserve early rewards, ease the jump to the cap when quest and mastery grants converge.
const expGoal = (level = db.level) => {
  const n = Math.max(0, level - 5);
  return 20 + 25 * level + n * (4 * n + 6);
};
const maxLevel = 12;
function xpText() {
  return db.level < maxLevel ? '经验 ' + db.xp + ' / ' + expGoal() : '满级 · 余力 ' + db.carry + ' / 160';
}
function rememberMoney(name, g = 0, e = 0, m = 0) {
  if (!(g || m || e)) return;
  const book = db.cashbook,
    f = db.lifetime;
  f.in += Math.max(g, 0);
  f.out += Math.max(-g, 0);
  f.seal += Math.max(m, 0);
  f.paid += Math.max(-m, 0);
  f.study += e;
  // Consecutive payments of the same kind coalesce except where a debit occurred.
  if (book[0]?.[0] === name && g >= 0 && m >= 0 && book[0][5] < 12) {
    book[0][1] += g;
    book[0][2] += e;
    book[0][3] += m;
    book[0][4] = db.coins;
    book[0][5]++;
  } else {
    book.unshift([name, g, e, m, db.coins, 1]);
    if (book.length > 26) book.length = 26;
  }
}
const SEAL_YUAN = 16;
function foldPurse(state = db) {
  if (!state || !state.medals) return state;
  state.coins += state.medals * SEAL_YUAN;
  state.medals = 0;
  return state;
}
function yuanPrice(g = 0, m = 0) {
  return g + m * SEAL_YUAN;
}
function settle(name, goldPaid = 0, study = 0, seals = 0, quiet = false) {
  const old = db.level;
  goldPaid += seals * SEAL_YUAN;
  seals = 0;
  db.coins += goldPaid;
  db.medals = 0;
  db.xp += study;
  while (db.level < maxLevel && db.xp >= expGoal()) {
    db.xp -= expGoal();
    db.level++;
    db.points += 3;
    if (player) player.hp = Math.min(maxHp(), player.hp + 22);
  }
  if (db.level === maxLevel) {
    db.carry += db.xp;
    db.xp = 0;
    if (db.carry >= 160) {
      let extra = 6 * Math.floor(db.carry / 160);
      db.carry %= 160;
      goldPaid += extra;
      db.coins += extra;
    }
  }
  const up = db.level - old;
  if (up && player) {
    chime();
    if (!quiet && db.guidance)
      flash(player.x, player.y - 155, '升至 ' + db.level + ' 级 · 属性 +' + 3 * up, '#8affe5', 17);
  }
  rememberMoney(name, goldPaid, study, seals);
  if (!quiet && mode === 'play' && !dojo && (goldPaid || study || seals)) incomePulse(goldPaid, study, seals, up);
  return [
    goldPaid && '+' + goldPaid + ' 元宝',
    study && '+' + study + ' 经验',
    up && '升至 ' + db.level + ' 级 · +' + up * 3 + ' 点'
  ]
    .filter(Boolean)
    .join('　');
}
function canAfford(g = 0, m = 0) {
  foldPurse();
  const need = yuanPrice(g, m);
  return Number.isInteger(g) && Number.isInteger(m) && g >= 0 && m >= 0 && db.coins >= need;
}
function charge(name, g = 0, m = 0) {
  if (!canAfford(g, m)) return false;
  const need = yuanPrice(g, m);
  db.coins -= need;
  db.medals = 0;
  rememberMoney(name, -need, 0, 0);
  return true;
}
function shortfall(g, m = 0) {
  foldPurse();
  const need = yuanPrice(g, m);
  return need > db.coins ? '还差 ' + (need - db.coins) + ' 元宝。' : '';
}
function priceLabel(g, m = 0) {
  const need = yuanPrice(g, m);
  return need ? need + ' 元宝' : '';
}
function heroDefeat(f) {
  const boss = f.boss;
  const g =
    (boss ? 30 : f.kind === 'paper' ? 4 : f.kind === 'shade' ? 5 : 6) + (boss || !has(3) ? 0 : 2 + markRank(3));
  const n = boss ? 60 : f.kind === 'paper' ? 13 : f.kind === 'shade' ? 16 : 19;
  db.lifetime.hero++;
  const extra = f.streetTier || 0;
  db.trainingWins[extra]++;
  const finalGold = g + extra,
    finalExp = n + extra * 3;
  const pay = dojo ? 0 : finalGold + (boss ? 2 * SEAL_YUAN : 0);
  settle(
    { paper: '击破纸影', stick: '击破棍客', shade: '击破夜行', cutter: '裁纸人', crane: '守楼人' }[f.kind] || '街斗',
    0,
    dojo ? 0 : finalExp,
    0
  );
  if (!dojo && pay) spawnYuanbao(f.x, f.y, pay, f.boss ? 4 : 2);
  lootFlight(f);
  if (db.guidance && pay) flash(f.x, f.y - 34, '元宝掉落', gold, 13);
  let health = has(6) ? 3 + 2 * markRank(6) : 0;
  if (has(lensID + 3) && db.lifetime.hero % 5 === 0) {
    health += 12;
    gain(20);
    flash(player.x, player.y - 90, '青石印 · 回春', jade, 13);
  }
  if (db.bento > 0) {
    db.bento--;
    health += 4;
    if (!db.bento) note('便当吃完啦，回周记可以续一份。', 2);
  }
  if (health) player.hp = Math.min(maxHp(), player.hp + health);
}
function onMasterHit(a, f) {
  if (dojo || f.spar || !a || a.practised) return;
  a.practised = true;
  const group = a.ranged ? 2 : a.leg ? 1 : 0;
  if (db.inner === 2 && a.ranged) player.tideUntil = clock + 3;
  if (a.normal) {
    if (db.inner === 0 && !a.leg) gain(5);
    if (has(lensID + 2)) gain(4 + 2 * markRank(lensID + 2));
    if (db.inner === 2 && player.tideUntil > clock) {
      player.tideUntil = 0;
      gain(20);
      flash(player.x, player.y - 102, '回澜', jade, 13);
    }
  }
  if (db.master[group] >= 42) return;
  const n = ++db.master[group],
    name = ledgerStats[group];
  if (n === 6) {
    const equip = db.inner < 0;
    if (equip) db.inner = group;
    note(name + '入门　·　' + (equip ? '已运起' : '可切换') + '「' + talentNames[group] + '」　B 查看修行', 3.1);
    chime();
  }
  if (n === 18) {
    const key = masterArts[group],
      entry = manuals.find((m) => m[1] === key);
    // The move enters the library, never replace a favourite move in mid-combo.
    if (entry) {
      const s = entry[0],
        i = moveKeys[s].indexOf(key);
      if (!known(s, i)) db.known.push(priceKey(s, i));
      note(name + '小成　·　悟得「' + entry[2] + '」　按 M 在' + books[s][0] + '中装备', 3.8);
    }
    settle(name + '小成', 0, 24, 1);
    chime();
  }
  if (n === 42) {
    note(name + '圆满　·　永久 ' + boost(perks[group]) + '　／　' + settle(name + '圆满', 25, 40, 2), 3.6);
    chime();
  }
  if (grindSteps.includes(n)) write();
}
function onChainHit(a, f) {
  if (dojo || f.spar || !a) return;
  const p = player;
  if (chain === 1) {
    p.links = [];
    p.chainPaid = 0;
  }
  if (!p.links) p.links = [];
  if (!p.links.includes(a.kind)) p.links.push(a.kind);
  db.topChain = Math.max(db.topChain, chain);
  const level = chain >= 12 && p.links.length >= 3 ? 2 : chain >= 6 && p.links.length >= 2 ? 1 : 0;
  if (level <= (p.chainPaid || 0)) return;
  p.chainPaid = level;
  db.combos++;
  const coins = level === 1 ? 4 : 8;
  settle(level === 1 ? '六连 · 换招' : '十二连 · 破阵', coins, level === 1 ? 6 : 12);
  gain(level === 1 ? 8 : 15);
  if (level === 1 && db.showLevel >= 2) {
    gain(8);
    tone(376, 0.42, 'sine', 0.16, 305);
    tone(721, 0.32, 'triangle', 0.08, 629);
  }
  flash(p.x, p.y - p.z - 135, level === 1 ? '换招　+4 元宝  +8 气' : '破阵　+8 元宝  +15 气', gold, 14);
  tone(level === 1 ? 659 : 880, 0.39, 'triangle', 0.16, 1318);
  write();
}
function firstStamp(key, name, g, e, m = 0) {
  if (db.stamps.includes(key)) return '';
  db.stamps.push(key);
  return settle(name, g, e, m, true);
}
// Exploration rewards are one-time, never paid for clicking repeatedly between two streets.
function visitPayout(dest) {
  if (!districts.includes(dest)) return;
  const total = districts.filter((d) => db.visits.includes(d)).length;
  for (const [goal, money, exp, currency] of [
    [3, 8, 18, 0],
    [6, 12, 28, 1],
    [9, 20, 50, 2]
  ]) {
    if (total >= goal) {
      const s = firstStamp('visit' + goal, '行遍 ' + goal + ' 街', money, exp, currency);
      if (s) {
        chime();
        note('走过 ' + goal + ' 条街　·　' + s, 3.1);
      }
    }
  }
}
function foodMarks() {
  const n = db.tasted.length;
  const s =
    n >= 6 ? firstStamp('taste6', '六味齐', 22, 44, 2) : n >= 3 ? firstStamp('taste3', '三味初尝', 6, 20) : '';
  return s ? '　／　' + s : '';
}
function traitDamage(a) {
  return a && db.inner === 1 && ['airJ', 'airK'].includes(a.kind) ? 1.2 : 1;
}
function moneyShortName(n, unit) {
  return (n > 0 ? '+' : '') + n + unit;
}
function bookRows() {
  const f = db.lifetime;
  const sums =
    '在手 ' +
    db.coins +
    ' 元宝 · ' +
    db.medals +
    ' 元宝　　累计收入 ' +
    f.in +
    ' 元宝，花费 ' +
    f.out +
    ' 元宝，接过 ' +
    f.seal +
    ' 枚、用去 ' +
    f.paid +
    ' 枚';
  return (
    '<div class="readout">' +
    sums +
    '</div><div class="account"><div><b>最近收支</b><span>元宝</span><span>经验</span><span>元宝</span><span>余额</span></div>' +
    db.cashbook
      .map(
        ([title, g, e, m, bal, n]) =>
          '<div><b>' +
          safeText(title) +
          (n > 1 ? ' × ' + n : '') +
          '</b>' +
          [g, e, m]
            .map(
              (v) =>
                '<span class="' + (v > 0 ? 'mint' : 'gold') + '">' + (v ? moneyShortName(v, '') : '·') + '</span>'
            )
            .join('') +
          '<span>' +
          bal +
          '</span></div>'
      )
      .join('') +
    '</div><p class="note">记最近 26 笔，连续同类入账合并。启动盘缠及旧版余额不计收入。满 12 级后，每 160 经验折 6 元宝。</p>'
  );
}
function safeText(v) {
  return String(v).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}
const YUAN_MAP = [
  '........................',
  '........................',
  '...##..............##...',
  '..####............####..',
  '.######...####...######.',
  '.#######.######.#######.',
  '########################',
  '########################',
  '.######################.',
  '..####################..',
  '...##################...',
  '....################....',
  '.....##############.....',
  '......############......',
  '........................'
];
const YUAN_W = 31.5;
function paintYuanbao(ox, oy, scale) {
  const h = YUAN_MAP.length,
    w = YUAN_MAP[0].length,
    s = scale;
  c.fillStyle = '#2a1608';
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (YUAN_MAP[y][x] !== '#') continue;
      c.fillRect(ox + (x - 1) * s, oy + y * s, s, s);
      c.fillRect(ox + (x + 1) * s, oy + y * s, s, s);
      c.fillRect(ox + x * s, oy + (y - 1) * s, s, s);
      c.fillRect(ox + x * s, oy + (y + 1) * s, s, s);
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (YUAN_MAP[y][x] !== '#') continue;
      const top = y === 0 || YUAN_MAP[y - 1][x] !== '#';
      const dome = y >= 4 && y <= 7 && x >= 9 && x <= 14;
      c.fillStyle = top ? '#fff3b0' : dome ? '#ffe27a' : y > h * 0.62 ? '#b07810' : y > h * 0.48 ? '#e0a020' : '#f2c43a';
      c.fillRect(ox + x * s, oy + y * s, s, s);
    }
  }
}
function duangYuan(strength) {
  const s = Math.max(0.28, Math.min(1, strength));
  if (typeof wake === 'function') wake();
  tone(196, 0.11, 'square', 0.11 * s, 62);
  tone(740, 0.08, 'triangle', 0.07 * s, 180);
  tone(1180, 0.035, 'square', 0.035 * s, 420);
}
function spawnDrop(x, y, extra) {
  drops.push({
    x: x + rand(-16, 16),
    y: clamp(y + rand(-10, 10), 40, 500),
    z: 26,
    vx: rand(-120, 120),
    vy: rand(-50, 50),
    vz: rand(170, 250),
    rest: false,
    got: false,
    ...extra
  });
  const d = drops[drops.length - 1];
  if (d.kind === 'yuan') {
    d.z = Math.max(d.z, 36);
    d.vz = Math.max(d.vz, 430);
    d.squash = 0;
  }
}
function spawnYuanbao(x, y, value, n = 2) {
  const each = Math.max(1, Math.floor(value / n));
  let left = value;
  for (let i = 0; i < n; i++) {
    const yuan = i === n - 1 ? left : each;
    left -= yuan;
    if (yuan > 0) spawnDrop(x, y, { kind: 'yuan', yuan });
  }
}
function spawnFoodDrop(x, y, food, n) {
  if (n > 0) spawnDrop(x, y, { kind: 'food', food, n });
}
function collectDrop(d) {
  if (!d || d.got) return;
  d.got = true;
  if (d.kind === 'yuan' && d.yuan) settle('拾取元宝', d.yuan, 0, 0, true);
  if (d.kind === 'food') db.food[d.food] = (db.food[d.food] || 0) + (d.n || 1);
  tone(920, 0.07, 'triangle', 0.08);
}
function gatherDrops() {
  for (const d of drops) collectDrop(d);
  drops = [];
}
function tickDrops(dt) {
  if (!player || !drops.length) return;
  for (const d of drops) {
    if (d.got) continue;
    if (d.squash) d.squash--;
    if (!d.rest) {
      d.x = clamp(d.x + d.vx * dt, 24, (scene?.width || 960) - 24);
      d.y = clamp(d.y + d.vy * dt, 36, 500);
      d.z += d.vz * dt;
      d.vz -= 780 * dt;
      if (d.z <= 0) {
        d.z = 0;
        d.bounces = (d.bounces || 0) + 1;
        if (d.kind === 'yuan') {
          d.squash = 6;
          if (d.vz < -70 && d.bounces < 4) {
            d.vz *= -0.58;
            d.vx *= 0.78;
            d.vy *= 0.78;
            duangYuan(1 - 0.16 * Math.min(3, d.bounces));
          } else {
            d.vz = 0;
            d.vx = 0;
            d.vy = 0;
            d.rest = true;
            duangYuan(0.62);
          }
        } else if (d.vz < -50 && d.bounces < 4) {
          d.vz *= -0.38;
          d.vx *= 0.72;
          d.vy *= 0.72;
        } else {
          d.vz = 0;
          d.vx = 0;
          d.vy = 0;
          d.rest = true;
        }
      }
    } else if (lootPickup === 'magnet') {
      const dx = player.x - d.x,
        dy = player.y - d.y,
        dist = Math.hypot(dx, dy) || 1;
      if (dist < 120) {
        d.x += (dx / dist) * 220 * dt;
        d.y += (dy / dist) * 220 * dt;
      }
    }
    if ((d.rest || lootPickup === 'magnet') && player.z < 22 && Math.hypot(player.x - d.x, player.y - d.y) < 28)
      collectDrop(d);
  }
  drops = drops.filter((d) => !d.got);
}
function drawDrop(d) {
  const x = proj(d.x, d.y),
    y = sightY(d.y) - d.z;
  c.save();
  if (d.kind === 'food') {
    moneySprite(d.food, x, y, 16);
  } else {
    const lift = Math.max(0, d.z);
    c.save();
    c.globalAlpha = Math.max(0.18, 0.42 - lift * 0.002);
    c.fillStyle = '#1a120c';
    c.beginPath();
    c.ellipse(x, sightY(d.y) + 2, Math.max(6, YUAN_W * 0.34 - lift * 0.03), Math.max(2.5, YUAN_W * 0.1), 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
    const scale = YUAN_W / YUAN_MAP[0].length;
    const w = YUAN_MAP[0].length * scale;
    const h = YUAN_MAP.length * scale;
    const squash = d.squash || 0;
    c.translate(Math.round(x), Math.round(y));
    c.scale(squash > 0 ? 1.16 : 1, squash > 0 ? 0.72 : 1);
    paintYuanbao(-w / 2, -h / 2 + 2, scale);
  }
  c.restore();
}
