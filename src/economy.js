// No additional spendable currencies. "master" measures landed moves, never money paid.
// Keep this module DOM-free apart from level feedback and explicit menu actions.
function freshGrowth() {
  return {
    schema: 7,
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
    coverArt: 5,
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
  ['引潮环', '普通近战命中额外获得 4 灵气。'],
  ['青石印', '每第五次亲手击败敌人，回 12 生命和 20 灵气。']
);
const ledgerStats = ['拳法', '腿法', '气劲'];
const talentNames = ['寸劲', '飞燕', '回澜'];
const talentDescriptions = [
  '普拳命中额外回 5 气。命中一次算一次，可叠加旧拳缠。',
  '普通空中拳脚威力 +20%。追空前两击略微多停留一瞬。',
  '远程命中后 3 秒内，下一次普通拳脚命中额外回 14 灵气和 6 气。'
];
const masterArts = ['gate', 'swallow', 'returning'];
const perks = [0, 1, 4];
const grindSteps = [6, 18, 42];
const charmUps = [
  // index, first actual benefit, second actual benefit
  [2, '受击保护再延长 0.15 秒', '再延长 0.15 秒，合计 1.65 秒'],
  [3, '每名普通敌人的额外金币增至 3', '每名普通敌人的额外金币增至 4'],
  [4, '必杀返气增至 20', '必杀返气增至 25'],
  [5, '灵气每秒恢复增至 14', '灵气每秒恢复增至 16'],
  [6, '亲手击败敌人恢复 5 生命', '亲手击败敌人恢复 7 生命'],
  [7, '普通拳额外回 7 气', '普通拳额外回 9 气'],
  [lensID, '连击窗口增至 2.25 秒', '连击窗口增至 2.40 秒'],
  [lensID + 2, '普攻额外回 6 灵气', '普攻额外回 8 灵气']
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
function settle(name, goldPaid = 0, study = 0, seals = 0, quiet = false) {
  const old = db.level;
  db.coins += goldPaid;
  db.medals += seals;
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
    goldPaid && '+' + goldPaid + ' 金',
    study && '+' + study + ' 经验',
    seals && '+' + seals + ' 鹤纹币',
    up && '升至 ' + db.level + ' 级 · +' + up * 3 + ' 点'
  ]
    .filter(Boolean)
    .join('　');
}
function canAfford(g = 0, m = 0) {
  return Number.isInteger(g) && Number.isInteger(m) && g >= 0 && m >= 0 && db.coins >= g && db.medals >= m;
}
function charge(name, g = 0, m = 0) {
  if (!canAfford(g, m)) return false;
  db.coins -= g;
  db.medals -= m;
  rememberMoney(name, -g, 0, -m);
  return true;
}
function shortfall(g, m = 0) {
  return (
    '还差 ' +
    [g > db.coins && g - db.coins + ' 金币', m > db.medals && m - db.medals + ' 鹤纹币'].filter(Boolean).join('、') +
    '。'
  );
}
function priceLabel(g, m = 0) {
  return [g ? g + ' 金' : '', m ? m + ' 鹤纹币' : ''].filter(Boolean).join(' + ');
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
  settle(
    { paper: '击破纸影', stick: '击破棍客', shade: '击破夜行', cutter: '裁纸人', crane: '守楼人' }[f.kind] || '街斗',
    finalGold,
    finalExp,
    boss ? 2 : 0
  );
  lootFlight(f);
  if (db.guidance) flash(f.x, f.y - 34, '+' + finalGold + ' 金', gold, 13);
  let health = has(6) ? 3 + 2 * markRank(6) : 0;
  if (has(lensID + 3) && db.lifetime.hero % 5 === 0) {
    health += 12;
    player.sp = Math.min(100, player.sp + 20);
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
    if (has(lensID + 2)) player.sp = Math.min(100, player.sp + 4 + 2 * markRank(lensID + 2));
    if (db.inner === 2 && player.tideUntil > clock) {
      player.tideUntil = 0;
      player.sp = Math.min(100, player.sp + 14);
      gain(6);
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
    player.sp = Math.min(100, player.sp + 8);
    tone(376, 0.42, 'sine', 0.16, 305);
    tone(721, 0.32, 'triangle', 0.08, 629);
  }
  flash(p.x, p.y - p.z - 135, level === 1 ? '换招　+4 金  +8 气' : '破阵　+8 金  +15 气', gold, 14);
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
    ' 金 · ' +
    db.medals +
    ' 鹤纹币　　累计收入 ' +
    f.in +
    ' 金，花费 ' +
    f.out +
    ' 金，接过 ' +
    f.seal +
    ' 枚、用去 ' +
    f.paid +
    ' 枚';
  return (
    '<div class="readout">' +
    sums +
    '</div><div class="account"><div><b>最近收支</b><span>金币</span><span>经验</span><span>鹤纹币</span><span>余额</span></div>' +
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
    '</div><p class="note">记最近 26 笔，连续同类入账合并。启动盘缠及旧版余额不计收入。满 12 级后，每 160 经验折 6 金。</p>'
  );
}
function safeText(v) {
  return String(v).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}
