// One optional style, two charms, eight input slots. No combination needs a new key.
function artPath() {
  return (
    '<div class="spread"><span class="note">同一次出手命中多人只记一次，木人桩不计。只可运起一种心法。</span>' +
    btn('记下配装', 'outfits', 'small') +
    '</div>' +
    '<div class="grid one">' +
    ledgerStats
      .map((n, i) => {
        const value = db.master[i],
          open = value >= 6,
          next = grindSteps.find((t) => value < t) || 42;
        const art = manuals.find((a) => a[1] === masterArts[i]);
        const action = open
          ? db.inner === i
            ? btn('收功', 'breathe:-1', 'chosen')
            : btn('运起', 'breathe:' + i)
          : '<span class="note">还差 ' + (6 - value) + ' 次</span>';
        const follow =
          value < 6
            ? '6 次得心法'
            : value < 18
              ? '18 次习得 ' + art[2] + '，奖 1 鹤纹币'
              : value < 42
                ? '42 次永久 ' + attrs[perks[i]][0] + ' +1'
                : '修至圆满';
        return card(
          n +
            '　·　' +
            talentNames[i] +
            '　<span class="smallCap">' +
            value +
            ' / ' +
            next +
            '　' +
            (db.inner === i ? '正在运功' : '') +
            '</span>',
          '<div class="progress"><i style="width:' +
            Math.round((100 * value) / next) +
            '%"></i></div>' +
            talentDescriptions[i] +
            '<br><span class="gold">' +
            follow +
            '</span>',
          action,
          db.inner === i
        );
      })
      .join('') +
    '</div>' +
    '<div class="spread bar"><div class="note">实战最长 ' +
    db.topChain +
    ' 连　·　借风 ' +
    db.precise +
    ' 次　·　六连换两招，十二连换三招，另奖金币和气。</div></div>'
  );
}
function growthAtAGlance() {
  const all = db.visits.filter((x) => districts.includes(x)).length;
  let todo = db.master
    .map((v, i) => [grindSteps.find((n) => v < n), v, i])
    .filter((t) => t[0])
    .sort((a, b) => a[0] - a[1] - (b[0] - b[1]))[0];
  let hint = todo
    ? '再命中 ' +
      (todo[0] - todo[1]) +
      ' 招' +
      ledgerStats[todo[2]] +
      '，' +
      (todo[0] === 6 ? '开启「' + talentNames[todo[2]] + '」' : todo[0] === 18 ? '可得新招' : '永久加点')
    : '三路修行圆满';
  return (
    '<div class="statline"><span>游历 ' +
    all +
    ' / 9　 ·　首尝 ' +
    db.tasted.length +
    ' / 6　 ·　' +
    hint +
    '</span>' +
    btn('看修行', 'path', 'small') +
    '</div>'
  );
}
function statValue(i) {
  const n = tune(i),
    a = Math.round(n * 0.06 * 100);
  return [
    '拳伤 +' + a + '%',
    '腿伤 +' + a + '%',
    '生命 ' + maxHp(),
    '减伤 ' + 3 * n + '%',
    '灵伤 +' + a + '%',
    '移速 +' + 5 * n + '%'
  ][i];
}
function charmInfo(i) {
  const entry = charmUps.find((a) => a[0] === i),
    rank = db.ranks[i] || 0;
  return [charms[i][0] + (rank ? '　+' + rank : ''), rank ? entry[rank] : charms[i][1]];
}
function salePage() {
  return (
    '<div class="spread">' +
    btn('找师傅精修', 'refine', 'primary') +
    btn('收支簿', 'till') +
    '</div>' +
    '<div class="grid">' +
    stockV7
      .map(([i, g, m]) =>
        card(
          ...charmInfo(i),
          db.owned.includes(i) ? btn('去佩戴', 'charm') : btn(priceLabel(g, m), 'shop:' + i, 'primary'),
          has(i),
          20 + i
        )
      )
      .join('') +
    '</div>' +
    '<div class="grid one">' +
    card(
      '鹤纹币换零',
      '用 1 枚换 16 金币，换出后不能反向兑换。精修也要用鹤纹币。',
      btn('换 16 金', 'coinAsk', '', !db.medals ? 'disabled' : '')
    ) +
    '</div>' +
    '<p class="note">饰品可同时戴两件。鹤羽来自黄鹤楼，定影镜来自照相馆，铜铃绳交给漫画屋的阿梨领取。</p>'
  );
}
const forgeBill = (rank) => (rank ? [72, 2] : [34, 1]);
function forgePage() {
  return (
    '<div class="spread"><span class="note">只对已取得的饰品加工。等级不随卸下而改变。</span>' +
    btn('回饰品摊', 'buyCharms') +
    '</div><div class="grid one">' +
    charmUps
      .filter((t) => db.owned.includes(t[0]))
      .map((entry) => {
        const i = entry[0],
          rank = db.ranks[i] || 0,
          price = forgeBill(rank);
        return card(
          charmInfo(i)[0] + '　<span class="mint small">' + (has(i) ? '佩戴中' : '') + '</span>',
          charmInfo(i)[1] + (rank === 2 ? '' : '<br><span class="gold">下一级　' + entry[rank + 1] + '</span>'),
          rank === 2
            ? '<span class="mint">已满级</span>'
            : btn('精修 · ' + priceLabel(...price), 'up:' + i, 'primary'),
          has(i),
          20 + i
        );
      })
      .join('') +
    '</div>'
  );
}
const notices = [
  [
    '过早要趁热',
    '在周记拌出一碗合格热干面，亲自送一趟面。',
    () => +(db.playhouse.wok >= 6) + Number(db.times.some(Boolean)),
    2,
    12,
    25,
    1
  ],
  [
    '不是摆拍',
    '拼好江边的第一张样片，再去黄鹤楼看合照。',
    () => Number(!!db.playhouse.film[0]) + Number(flag('seenAlbum')),
    2,
    14,
    28,
    1
  ],
  [
    '走街串巷',
    '去过两家饭馆拿到菜单，接住一份外卖。',
    () => db.menus.length + Number(db.delivered > 0),
    3,
    12,
    24,
    0
  ],
  ['拳不离手', '三路各命中至少 6 招。', () => db.master.filter((n) => n >= 6).length, 3, 20, 32, 2],
  ['有来有往', '实战打出一组 6 连，找齐三折琴谱。', () => Number(db.topChain >= 6) + db.scores.length, 4, 22, 45, 1],
  ['街坊擂主', '首次击退裁纸客，并踏平画中夜擂。', () => Number(db.victory) + Number(db.feather), 2, 35, 60, 3],
  ['听见江声', '把九个人的工钱凭据交给小满。', () => Number(db.reunited), 1, 16, 25, 1],
  [
    '老街靠得住',
    '在加练或风雷难度下亲手击退 12 个敌人。',
    () => db.trainingWins[1] + db.trainingWins[2],
    12,
    32,
    46,
    2
  ],
  [
    '一卷四景',
    '复原照相馆的四卷底片。邱师傅会从展览收入中分一份给你。',
    () => db.playhouse.film.filter(Boolean).length,
    4,
    24,
    20,
    0
  ]
];
const stampsDue = () => notices.filter((a, i) => !db.stamps.includes('card' + i) && a[2]() >= a[3]).length;
function noticesPage() {
  return (
    '<p class="note">街坊们把酬金交给了周姨，做完后随时来领。无需接单，每份领一次。</p><div class="grid one">' +
    notices
      .map(([title, desc, count, goal, g, e, m], i) => {
        let got = db.stamps.includes('card' + i),
          v = Math.min(goal, count());
        return card(
          title + '　<span class="smallCap">' + v + ' / ' + goal + '</span>',
          desc + '<br><span class="gold">' + priceLabel(g, m) + ' · ' + e + ' 经验</span>',
          got
            ? '<span class="note">已领取</span>'
            : v >= goal
              ? btn('收下', 'stamp:' + i, 'primary')
              : '<span class="note">进行中</span>',
          !got && v >= goal
        );
      })
      .join('') +
    '</div>'
  );
}
function wardrobePage() {
  const present = books.map((b, i) => b[2][db.slots[i]][0]).join(' · ');
  return (
    '<p class="info">记住八招、两件饰品和心法。加载只换搭配，修炼点不动。</p><div class="note">当前　' +
    present +
    '</div><div class="grid one">' +
    db.builds
      .map((entry, i) => {
        const desc = entry
          ? entry.s.map((n, j) => books[j][2][n][0]).join(' / ') +
            '<br>' +
            (entry.h < 0 ? '静息' : talentNames[entry.h]) +
            '　·　' +
            (entry.a.map((v) => charms[v][0]).join('、') || '无饰品')
          : '尚未记录。';
        return card(
          ['甲卷', '乙卷', '丙卷'][i],
          desc,
          '<div class="row">' +
            (entry ? btn('穿戴', 'outfit:' + i, 'primary') : '') +
            btn(entry ? '更新' : '记下', 'memorize:' + i, 'small') +
            '</div>'
        );
      })
      .join('') +
    '</div>'
  );
}
function challengePage() {
  const options = [
    ['游街', '初来鄂城。保持原有体力和攻击。'],
    ['加练', '新对手生命 +28%，伤害 +10%，每名多 1 金、3 经验。'],
    ['风雷', '新对手生命 +60%，伤害 +22%，每名多 2 金、6 经验。']
  ];
  panel = 'challenge';
  modal(
    '约拳 · 街头难度',
    '<p class="note">只影响之后出现的对手。街坊、车辆、小游戏不变。没有锁门，随时能换回游街。</p><div class="grid one">' +
      options
        .map(([n, d], i) =>
          card(
            n + '　<span class="smallCap">击退 ' + db.trainingWins[i] + ' 人</span>',
            d,
            i === db.challenge ? '<span class="mint">当前难度</span>' : btn('换成' + n, 'challengeTo:' + i),
            i === db.challenge
          )
        )
        .join('') +
      '</div>',
    'pause',
    '返回'
  );
}
function growthAction(v, i, s) {
  if (['till', 'path', 'outfits', 'stamps'].includes(v)) {
    inventory(v);
    return true;
  }
  if (v === 'difficulty') {
    challengePage();
    return true;
  }
  if (v === 'challengeTo' && panel === 'challenge' && [0, 1, 2].includes(i)) {
    db.challenge = i;
    write();
    challengePage();
    return true;
  }
  if (v === 'breathe' && (i === -1 || db.master[i] >= 6)) {
    db.inner = i;
    write();
    inventory('path', i < 0 ? '已收功。' : '已运起 ' + talentNames[i]);
    return true;
  }
  if (v === 'brief') {
    db.guidance = !db.guidance;
    write();
    pause();
    return true;
  }
  if (v === 'stamp' && panel === 'stamps' && notices[i]) {
    const [n, , count, goal, g, e, m] = notices[i];
    let msg = count() >= goal ? firstStamp('card' + i, n, g, e, m) : '';
    if (msg) {
      chime();
      write();
      inventory('stamps', msg);
    }
    return true;
  }
  if ((v === 'memorize' || v === 'outfit') && panel === 'outfits' && i >= 0 && i <= 2) {
    if (dojo) {
      inventory('outfits', '先结束木人桩试招，再改配装。');
      return true;
    }
    let outfit = db.builds[i];
    if (v === 'memorize') {
      db.builds[i] = { s: db.slots.slice(), a: db.acc.slice(), h: db.inner };
    } else if (outfit) {
      db.slots = outfit.s.slice();
      db.acc = outfit.a.slice();
      db.inner = outfit.h;
    }
    chime();
    write();
    inventory('outfits', v === 'memorize' ? '已记下当前配装。' : '已替换武学、饰品和心法。');
    return true;
  }
  if (v === 'bento' && zone === 'noodle' && panel === 'food' && !db.bento) {
    const ok = charge('周记 · 煨汤便当', 18);
    if (ok) {
      db.bento = db.showLevel ? 10 : 8;
      chime();
      write();
    }
    inventory('food', ok ? '带好便当，接下来击退 ' + db.bento + ' 人各回 4 生命。' : shortfall(18));
    return true;
  }
  if (zone !== 'market') return false;
  if (v === 'buyCharms') {
    inventory('store');
    return true;
  }
  if (v === 'refine') {
    inventory('refine');
    return true;
  }
  if (v === 'coinAsk' && db.medals) {
    panel = 'exchange';
    modal(
      '兑一枚鹤纹币',
      '<p class="info">兑换后将剩下 ' +
        (db.medals - 1) +
        ' 枚鹤纹币、' +
        (db.coins + 16) +
        ' 金币。鹤纹币还可买特殊饰品和精修，金币不能换回鹤纹币。</p>' +
        btn('留着', 'buyCharms') +
        ' ' +
        btn('换 16 金', 'exchange', 'primary'),
      'buyCharms'
    );
    return true;
  }
  if (v === 'exchange' && panel === 'exchange' && charge('鹤纹换零', 0, 1)) {
    settle('鹤纹换零', 16);
    write();
    inventory('store', '换得 16 金，现有 ' + db.coins + ' 金。');
    return true;
  }
  if (v === 'up' && panel === 'refine') {
    const old = db.ranks[i] || 0,
      entry = charmUps.find((a) => a[0] === i);
    if (!entry || old >= 2 || !db.owned.includes(i)) return true;
    const price = forgeBill(old);
    if (charge('精修 · ' + charms[i][0], ...price)) {
      db.ranks[i] = old + 1;
      write();
      chime();
      inventory('refine', charmInfo(i).join('　'));
    } else inventory('refine', shortfall(...price));
    return true;
  }
  if (v === 'shop' && panel === 'store') {
    const row = stockV7.find((t) => t[0] === i);
    if (!row || db.owned.includes(i)) return true;
    const [, g, m] = row;
    if (charge(charms[i][0], g, m)) {
      own(i);
      chime();
      write();
      inventory('store', charms[i][0] + ' 已放入行囊，去饰品栏佩戴。');
    } else inventory('store', shortfall(g, m));
    return true;
  }
  return false;
}
