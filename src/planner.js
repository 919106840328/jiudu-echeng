// A shopping list, not an auto buyer. It reads the actual shop / forge prices every time.
const itineraries = [
  [
    '八极近身',
    '拳力、内息',
    ' J 连打两拳，再用 L + J 贴山靠。配旧拳缠与铜钱结，练满六招后运起寸劲。平常想练闪身，U 留给闪身。',
    [
      ['book', 6, 1],
      ['book', 0, 3],
      ['stock', 7],
      ['up', 7, 1],
      ['up', 3, 1],
      ['up', 7, 2],
      ['up', 3, 2]
    ]
  ],
  [
    '轻功追空',
    '腿力、轻功',
    'L + K 旋风踢挑空，跳起后接拳腿。再攒一格气可以惊雷坠收招。配平安扣、麒麟扣，换飞燕练空中三段。',
    [
      ['book', 7, 1],
      ['book', 1, 1],
      ['book', 2, 2],
      ['stock', 6],
      ['up', 6, 1],
      ['up', 2, 1],
      ['up', 6, 2],
      ['up', 2, 2]
    ]
  ],
  [
    '拳气交替',
    '内息、体魄',
    '用烈阳指起手，跟一拳回灵气。面对整排对手时换气功波。两招共用 I 槽，二选一上场。配汉水珠、引潮环与回澜。',
    [
      ['book', 5, 4],
      ['stock', 5],
      ['stock', lensID + 2],
      ['book', 5, 1],
      ['up', 5, 1],
      ['up', lensID + 2, 1],
      ['up', 5, 2],
      ['up', lensID + 2, 2]
    ]
  ],
  [
    '九人戏台',
    '走访、委托',
    '去户部巷最右边的戏台听锣鼓，答对后可参与复演。先领街坊委托再掏钱，记得留三枚鹤纹币。',
    [
      ['show', 0],
      ['show', 1],
      ['show', 2]
    ]
  ]
];
function lineItem([kind, i, j]) {
  if (kind === 'book') {
    const [name, g] = books[i][2][j];
    return { name, where: '翻页漫画屋 · ' + books[i][0], g, m: 0, done: known(i, j), zone: 'street', icon: 10 };
  }
  if (kind === 'show') {
    const [name, , g, m] = playBills[i];
    return { name, where: '户部巷 · 戏台', g, m, done: db.showLevel > i, zone: 'foodlane', icon: i === 2 ? 8 : 34 };
  }
  const rank = kind === 'up',
    price = rank ? forgeBill(j - 1) : stockV7.find((t) => t[0] === i).slice(1);
  return {
    name: charms[i][0] + (rank ? ' +' + j : ''),
    where: '司门口 · ' + (rank ? '精修' : '饰品摊'),
    g: price[0],
    m: price[1],
    done: rank ? (db.ranks[i] || 0) >= j : db.owned.includes(i),
    zone: 'market',
    icon: 20 + i
  };
}
function planBudget(index = db.dayChoice) {
  const [title, stats, desc, list] = itineraries[index],
    rows = list.map(lineItem),
    wanted = rows.filter((r) => !r.done);
  const total = (items) => items.reduce(([g, m], r) => [g + r.g, m + r.m], [0, 0]);
  return { title, stats, desc, rows, wanted, total: total(rows), rest: total(wanted) };
}
function shoppingTab() {
  const a = planBudget(),
    r = a.wanted[0];
  const hint = r
    ? '下一件　' +
      r.name +
      '　·　' +
      priceLabel(r.g, r.m) +
      '　' +
      (canAfford(r.g, r.m) ? '钱已够' : shortfall(r.g, r.m))
    : '已经备齐，可以试试另一种搭配。';
  return (
    '<div class="spread plans"><span class="note">' +
    a.title +
    '　／　' +
    hint +
    '</span>' +
    btn('配装预算', 'plans', 'small') +
    '</div>'
  );
}
function budgetPage() {
  const n = db.dayChoice,
    a = planBudget(n),
    next = a.wanted[0];
  panel = 'plans';
  const buttons =
    '<div class="tabs">' +
    itineraries.map(([name], j) => btn(name, 'choosePlan:' + j, j === n ? 'chosen' : '')).join('') +
    '</div>';
  const remaining = a.rest,
    ok = canAfford(...remaining);
  const tips =
    !remaining[0] && !remaining[1]
      ? '整张清单已备齐。'
      : '余下 ' +
        priceLabel(...remaining) +
        '　·　' +
        (ok
          ? '可全部备齐，余 ' + (db.coins - remaining[0]) + ' 金、' + (db.medals - remaining[1]) + ' 枚。'
          : shortfall(...remaining));
  const count = a.rows.length - a.wanted.length;
  const list = a.rows
    .map((r) =>
      card(
        r.name + '　<span class="smallCap">' + r.where + '</span>',
        priceLabel(r.g, r.m),
        r.done
          ? '<span class="mint">已备</span>'
          : r === next
            ? '<strong class="gold">' + (canAfford(r.g, r.m) ? '下一件' : shortfall(r.g, r.m)) + '</strong>'
            : '',
        r === next,
        r.icon
      )
    )
    .join('');
  const suggestion = ok
    ? '清单只帮忙记账，购买与装备由你决定。'
    : stampsDue()
      ? '还有 ' + stampsDue() + ' 份委托可领，先看看哪些街坊给你留了酬金。'
      : db.medals < remaining[1]
        ? '缺鹤纹币可练一招三倒，也可在照相馆挑战每卷八步、在周记挑战满分。'
        : '缺金币时，周记拌面、送面、照相馆拼图和实战换招都能攒钱。';
  modal(
    '周姨的算盘　·　配装预算',
    buttons +
      '<div class="readout"><div class="spread"><b>在手 ' +
      db.coins +
      ' 金、' +
      db.medals +
      ' 鹤纹币</b><span>原价 ' +
      priceLabel(...a.total) +
      '　·　已备 ' +
      count +
      ' / ' +
      a.rows.length +
      '</span></div><div class="gold">' +
      tips +
      '</div></div>' +
      '<p class="info"><b>' +
      a.stats +
      '</b>　' +
      a.desc +
      '</p>' +
      '<div class="spread"><span class="note">' +
      suggestion +
      '</span><div class="row">' +
      btn('看委托', 'stamps', 'small') +
      (next ? btn('行脚图', 'map', 'small') : '') +
      '</div></div><div class="grid">' +
      list +
      '</div>' +
      '<p class="note">按建议顺序开列，已有的物件自动抵去。切换清单只改收支簿里的提醒，不会花钱、换招或改动配装。</p>',
    'till',
    '回收支簿'
  );
}
function planningAction(v, i) {
  if (v === 'plans') {
    budgetPage();
    return true;
  }
  if (v === 'choosePlan' && panel === 'plans' && itineraries[i]) {
    db.dayChoice = i;
    write();
    budgetPage();
    return true;
  }
  return false;
}
