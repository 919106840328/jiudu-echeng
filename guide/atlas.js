'use strict';
const $ = (s) => document.querySelector(s),
  main = $('#book');
const { book, docs, budget, art, icons } = DATA;
const tabs = { home: '行脚册', skills: '武学', build: '加点', cash: '预算', routes: '问路', read: '读设计稿' };
const money = (g, m) => [g ? g + ' 金' : '', m ? m + ' 鹤纹币' : ''].filter(Boolean).join(' + ') || '已备齐';
const btn = (label, cmd, cls = '') => `<button class="${cls}" data-act="${cmd}">${label}</button>`;
const intro = (k, n, sub) =>
  `<div class="pageIntro"><div class="overline">鄂城行脚册　/　${k}</div><h1>${n}</h1><p class="lead">${sub}</p></div>`;
const icon = (which, n) =>
  `<canvas class="icon" data-icon="${which}:${n}" width="118" height="118" aria-hidden="true"></canvas>`;
const imgs = {};
for (let key of ['items', 'charms', 'boxing']) {
  let im = (imgs[key] = new Image());
  im.onload = paint;
  im.src = art[key];
}
function paint() {
  document.querySelectorAll('[data-icon]').forEach((el) => {
    let [name, i] = el.dataset.icon.split(':'),
      img = imgs[name];
    if (!img?.complete || !img.naturalWidth) return;
    let [x, y, x1, y1] = icons[name][+i],
      w = x1 - x,
      h = y1 - y,
      k = 114 / Math.max(w, h),
      c = el.getContext('2d');
    c.clearRect(0, 0, 118, 118);
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, x, y, w, h, (118 - w * k) / 2, (118 - h * k) / 2, w * k, h * k);
  });
}
function home() {
  const cards = [
    [
      'skills',
      '壹 · 查武学',
      '八个位置，四十个选项',
      '搜“八极”“一指禅”或“照影”。看起手、气量和秘籍的确切来处。',
      '去翻招式册'
    ],
    [
      'build',
      '贰 · 试加点',
      '第一碗面值几个点',
      '先选等级，点一次返还，再试着把点数投给轻功。再看看跳高、回气与拳伤怎么变。',
      '试配一名侠客'
    ],
    [
      'cash',
      '叁 · 算预算',
      '够买书，还是先开锣',
      '选一份打法，勾掉已有物品，查两种钱各差多少。也能看走访与街斗的样例。',
      '翻周姨的算盘'
    ],
    [
      'routes',
      '肆 · 问路',
      '从店门走到黄鹤楼',
      '从十三个地点选起点、终点，按场景连接找路。看什么招牌，朝哪边走。',
      '查不传送的走法'
    ],
    [
      'read/GVD',
      '伍 · 看策划',
      '制作计划和数值设计',
      '策划书、完整 GDD、数值回归与接手说明。可直接在浏览器内阅读。',
      '翻设计稿'
    ],
    [
      'read/Story',
      '陆 · 含剧透',
      '那句话后来怎样了',
      '两回鄂城，七种街坊回声。真假结局里，周姨那声“帮我拦一哈”都还在。',
      '读剧本草案'
    ]
  ];
  return `<section class="hero"><img src="${art.cover}" alt="鄂城山下，红发带的青年侠客沈砚"><div><div class="overline">鄂 城 篇　　街 坊 版　／　0.7</div><h1>拳过九渡</h1><p>半句话，一碗面，九张脸。<br>摊开这本册子，挑一条路进城。</p><div class="row"><a class="action" href="#skills">查一招武学</a><a class="action" href="#routes">先认路</a></div></div></section>
 <div class="spread topline"><h2>街坊借你一张桌子</h2><small>试算在本页完成，独立于游戏存档。</small></div><div class="grid">${cards.map(([v, k, t, d, a]) => `<a class="card actionCard" href="#${v}"><span class="overline">${k}</span><h2>${t}</h2><p>${d}</p><b>${a}　→</b></a>`).join('')}</div>`;
}
let filter = { s: -1, p: 'all', q: '' };
function options(data, value) {
  return data
    .map(([k, n]) => `<option value="${k}" ${String(k) === String(value) ? 'selected' : ''}>${n}</option>`)
    .join('');
}
function skills() {
  const set = book.skills.filter((m) => m.j === 0).map((m) => [m.s, m.slotName + ' · ' + m.keys]);
  return (
    intro(
      '武学',
      '翻页漫画屋',
      '八栏独立替换。数字为基础起手时长和第一段参数。多段、击退、跳高增幅和判定详见 GDD 第四节。'
    ) +
    `<div class="bar"><input id="search" aria-label="搜索武学" placeholder="输入招式、效果、书名或地点" type="search"><select id="slot" aria-label="选择招式栏位">${options([[-1, '所有位置'], ...set], filter.s)}</select><select aria-label="选择取得方式" id="from">${options(
      [
        ['all', '所有来源'],
        ['initial', '初始就会'],
        ['cost', '漫画屋购买'],
        ['tape', '录像练习'],
        ['secret', '领悟与街坊秘籍']
      ],
      filter.p
    )}</select>${btn('清除筛选', 'unfilter')}</div><div id="results"></div>`
  );
}
function search() {
  const arr = book.skills.filter((m) => {
    const cat = m.initial ? 'initial' : m.price ? 'cost' : m.source.startsWith('录像') ? 'tape' : 'secret';
    return (
      (filter.s === -1 || m.s === filter.s) &&
      (filter.p === 'all' || filter.p === cat) &&
      [m.name, m.keys, m.slotName, m.title, m.source, m.description]
        .join(' ')
        .toLowerCase()
        .includes(filter.q.trim().toLowerCase())
    );
  });
  const glyph = [5, 9, 12, 11, 6, 3, 1, 10];
  $('#results').innerHTML =
    `<div class="spread topline"><h2>共 ${arr.length} 招</h2><small>晒衣巷木人桩 → 试招 → M，可临时试用。</small></div>` +
    `<div class="grid">${arr
      .map(
        (
          m
        ) => `<article class="card"><div class="spread"><span class="pill">${m.keys}　${m.slotName}</span><b class="dash">${m.qi ? m.qi + ' 气' : m.sp ? m.sp + ' 灵气' : '无耗气'}</b></div>
 <div class="row" style="margin:16px 0 8px;flex-wrap:nowrap">${icon('boxing', glyph[m.s])}<div><h3>${m.name}</h3><small>《${m.title}》</small></div></div>
 <div class="dash">起手 ${Math.round(m.windup * 1000)} 毫秒　·　${m.base ? `首段 ${m.base}` : '身法'}</div>
 <p>${m.description}</p><div class="accent">${m.source}${m.price ? '　' + m.price + ' 金' : ''}${m.bonus ? '　' + m.bonus + ' +1' : ''}</div><div style="margin-top:1em">${btn('翻看动作', 'show:' + m.key)}</div></article>`
      )
      .join('')}</div>` +
    (!arr.length ? '<div class="card">没搜到这个招式。试着清掉筛选，或只搜两三个字。</div>' : '');
  paint();
}
const plan = { level: 4, points: [3, 2, 1, 1, 2, 3], tastes: [], shoe: true };
function left() {
  return 3 * plan.level - plan.points.reduce((a, b) => a + b, 0);
}
function build() {
  return (
    intro(
      '加点',
      '这碗面能练出什么',
      '用角色基础值、自由点和六种小吃首尝做试算。可以反复重分，模拟不含录像、漫画、任务永久点和心法的加成。'
    ) +
    `<div class="two"><div class="paper"><div class="growth-head"><div class="spread"><h2 id="lv"></h2>${btn('返还自由点', 'refund')}</div><input id="level" aria-label="角色等级" type="range" min=1 max=12 step=1 value=${plan.level}><div class="spread"><span id="points"></span><span class="dash" id="threshold"></span></div></div><div id="stats"></div></div>
 <div class="paper"><h2>试几样早餐</h2><p class="muted">勾选视为已经吃过一次，永久点不占用自由点。可再点一下取消。</p><div id="foodChecks" class="food"></div><hr><div id="liveRead"></div><p><a href="#read/GDD">查完整公式与实战例外　→</a></p></div></div>`
  );
}
function rebuild() {
  const p = plan.points.slice();
  for (const i of plan.tastes) p[book.attributes.findIndex((t) => t[0] === book.food[i].first)]++;
  const [punch, kick, body, bone, air, light] = p,
    lv = book.levels[plan.level - 1];
  const speed = 474 * (1 + light * 0.025) * (plan.shoe ? 1.204 : 1);
  const hints = [
    `拳伤 +${6 * punch}%`,
    `腿伤 +${6 * kick}%`,
    `生命 ${110 + 10 * body}`,
    `减伤 ${3 * bone}%`,
    `远招 +${6 * air}%`,
    `移动 +${5 * light}%`
  ];
  $('#lv').textContent = '沈砚　Lv.' + plan.level;
  $('#points').textContent = `还可投 ${left()} / ${3 * plan.level} 点`;
  $('#threshold').textContent = `进入此级累计 ${lv.cumulative} 经验`;
  $('#stats').innerHTML = book.attributes
    .map(
      ([n], i) =>
        `<div class="statrow"><b>${n} ${p[i]}</b><span class="dash">${hints[i]}${p[i] > plan.points[i] ? ' · 含首尝' : ''}</span><div class="stepper"><button data-act="down:${i}" aria-label="减少${n}" ${!plan.points[i] ? 'disabled' : ''}>−</button><b>${plan.points[i]}</b><button data-act="up:${i}" aria-label="增加${n}" ${left() < 1 || plan.points[i] >= 10 ? 'disabled' : ''}>＋</button></div></div>`
    )
    .join('');
  $('#foodChecks').innerHTML = book.food
    .map(
      (f) =>
        `<button class="${plan.tastes.includes(f.id) ? 'live' : ''}" aria-pressed="${plan.tastes.includes(f.id)}" data-act="taste:${f.id}">${icon('items', f.id)}${f.name} · ${f.first}</button>`
    )
    .join('');
  $('#liveRead').innerHTML = `<h3>参考动作</h3><div class="ledger"><table><tbody>
 <tr><td>升龙 / 长踢</td><td>${Math.round(41 * (1 + 0.06 * punch))} / ${Math.round(16 * (1 + 0.06 * kick))} 基础目标伤害</td></tr>
 <tr><td>拳 / 腿回气</td><td>${Math.round(12 * (1 + 0.05 * air))} / ${Math.round(16 * (1 + 0.05 * air))}，普通命中</td></tr>
 <tr><td>气功弹</td><td>${Math.round(18 * (1 + 0.06 * air))} 伤害，耗 24 灵气</td></tr>
 <tr><td>动作速率</td><td>普通和必杀 ×${(1 + light * 0.04).toFixed(2)}</td></tr>
 <tr><td>估算跳高</td><td>约 ${Math.round((speed * speed) / 2520)}，公交车头需 72</td></tr>
 </tbody></table></div><p><small>高度按连续抛物线估算，实战受固定步长、起跳时机及车头位置影响。</small></p>${btn(plan.shoe ? '卸下燕子佩' : '戴上燕子佩', 'shoe')}`;
  paint();
}
const purse = { g: book.initial.coins, m: book.initial.medals, pick: 0, have: new Set() };
function cash() {
  return (
    intro(
      '预算',
      '钱袋里还有多少',
      '录入眼下的余额。勾掉已经到手的招式与饰品，再看凑哪笔钱合算。精修按先后顺序，点高阶就会连同前面需要的步骤一起算。'
    ) +
    `<div class="bar">${book.receipts.map((r, i) => btn(r.title, 'wish:' + i, i === purse.pick ? 'selected' : '')).join('')}</div>
 <div class="two"><section class="paper" id="list"></section><section class="paper"><h2>手里的钱</h2><div class="money">${[
   ['gold', '金', purse.g],
   ['seals', '鹤纹币', purse.m]
 ]
   .map(
     ([id, n, x]) =>
       `<label>${n}<input id="${id}" type="number" min="0" max="999999" step="1" value="${x}" inputmode="numeric"></label>`
   )
   .join('')}</div><div id="owe" aria-live="polite"></div><hr><h3>两种钱的来路</h3>
 <p>小额买吃的、借录像，攒大钱买拳谱和饰品。鹤纹币留给精修或户部巷，在司门口每枚可换 16 金，花掉的金无法换回鹤纹币。</p><p>按 B 到「收支」查自己的流水，选「配装预算」可按存档自动扣除已经有的物品。</p><div class="row">${btn('按空手重算', 'clearList')}${btn('恢复开局余额', 'wallet')}</div></section></div>
 <div class="spread topline"><h2>这笔钱可以怎么挣</h2><small>三种固定行为脚本。开局 46 金另计，列出截至各节点的累计金额与余额。</small></div>
 <div class="ledger"><table><thead><tr>${['样例', '模拟分钟', '等级', '击倒', '收入', '支出', '余金', '余鹤纹币', '戏台'].map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${budget.map((r) => `<tr>${[r.route, r.minute, r.level, r.kos, r.earn, r.spend, r.coins, r.medals, ['未修', '挂灯', '开锣', '复演'][r.stage]].map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <p class="muted">这里的分钟是预算脚本的分段标签，不代表实测耗时。击倒、购买顺序和委托完成情况都会改变结果。<a href="#read/GDD">查看完整假设　→</a></p>`
  );
}
function itemIcon(i) {
  return i < 20 ? icon('items', i) : i < 34 ? icon('charms', i - 20) : icon('items', 8);
}
function stamp(i, check) {
  const rows = book.receipts[purse.pick].rows,
    r = rows[i],
    tier = (name) => (name.endsWith('+2') ? 2 : name.endsWith('+1') ? 1 : 0);
  rows.forEach((other, j) => {
    let same = other.name.replace(/ \+[12]$/, '') === r.name.replace(/ \+[12]$/, '');
    if (
      purse.pick === 3
        ? check
          ? j <= i
          : j >= i
        : same && (check ? tier(other.name) <= tier(r.name) : tier(other.name) >= tier(r.name))
    ) {
      if (check) purse.have.add(other.name);
      else purse.have.delete(other.name);
    }
  });
}
function bill() {
  const r = book.receipts[purse.pick];
  $('#list').innerHTML =
    `<div class="spread"><h2>${r.title}</h2><span class="dash">${r.stats}</span></div><p>${r.description}</p>` +
    r.rows
      .map(
        (x, i) =>
          `<label class="ticket ${purse.have.has(x.name) ? 'have' : ''}"><input type="checkbox" data-buy="${i}" ${purse.have.has(x.name) ? 'checked' : ''}>${itemIcon(x.icon)}<span>${x.name}<br><small>${x.where}</small></span><span class="end">${money(x.g, x.m)}</span></label>`
      )
      .join('');
  debt();
  paint();
}
function debt() {
  const r = book.receipts[purse.pick],
    todo = r.rows.filter((x) => !purse.have.has(x.name)),
    [g, m] = todo.reduce(([g, m], x) => [g + x.g, m + x.m], [0, 0]),
    dg = Math.max(g - purse.g, 0),
    dm = Math.max(m - purse.m, 0),
    next = todo.find((x) => x.g <= purse.g && x.m <= purse.m);
  $('#owe').innerHTML =
    `<p>整套需 ${money(...r.total)}，还有 ${todo.length} 项。${todo.length ? `需 ${money(g, m)}。` : ''}</p><h2 class="accent">${dg || dm ? '还差 ' + money(dg, dm) : todo.length ? '够了，可留 ' + (purse.g - g) + ' 金、' + (purse.m - m) + ' 币' : '这份清单已经完成'}</h2>` +
    `${todo.length ? `<p>${next ? '眼下可办' : '先攒到第一笔'}　<b>${(next || todo[0]).name}</b> · ${money((next || todo[0]).g, (next || todo[0]).m)}</p>${btn('查去处　→', 'goto:' + (next || todo[0]).zone)}` : ''}`;
}
const city = Object.fromEntries(book.zones.map((x) => [x.id, x])),
  route = { from: 'street', to: 'tower' };
function doors(z) {
  const steps = z.doors
    .filter((d) => d.action === 'W')
    .map((d) => ({ to: d.to, key: 'W', text: `走到${part(z, d.x)}的「${d.label}」，朝背景走进去。` }));
  return steps.concat([
    {
      to: z.down,
      key: 'S',
      text:
        z.downX != null
          ? `对齐${part(z, z.width * z.downX)}的路面字样，朝画面下方走。`
          : '往室内的下边缘走，回到来处。'
    },
    { to: z.left, key: 'A', text: '沿着街面或房间走到最左侧。' },
    { to: z.right, key: 'D', text: '沿着街面或房间走到最右侧。' }
  ]);
}
function part(z, x) {
  return ['最左边', '左侧', '中间', '右侧', '最右边'][Math.min(4, Math.floor((x / z.width) * 5))];
}
function path(a, b) {
  const queue = [[a, []]],
    seen = new Set([a]);
  while (queue.length) {
    const [at, trail] = queue.shift();
    if (at === b) return trail;
    for (const d of doors(city[at]))
      if (city[d.to] && !seen.has(d.to)) {
        seen.add(d.to);
        queue.push([d.to, trail.concat({ ...d, at })]);
      }
  }
  return null;
}
function routes() {
  const choices = book.zones.map((z) => [z.id, z.name]);
  return (
    intro(
      '问路',
      '往哪条巷子走',
      '按切换场景的次数找近路。同一地点有几种走法时优先告诉你背景门的位置。街上有敌人也能走，记得看车。'
    ) +
    `<div class="bar routePicker"><span>从</span><select id="origin" aria-label="出发地点">${options(choices, route.from)}</select>${btn('交换', 'swap')}<span>到</span><select id="target" aria-label="目的地">${options(choices, route.to)}</select></div><div id="path"></div>`
  );
}
function directions() {
  const walk = path(route.from, route.to),
    z = city[route.to];
  const notes = {
    tower: '楼前可以直接挑战画中夜擂。翻页漫画屋的《江城九人图》末页也能入画。',
    qin: '找老许听一回。访谱点藏在唱片摊、汉阳船号和户部巷戏台。',
    noodle: '先看周姨的菜单，跑一趟送面或试试拌面。',
    comic: '漫画屋上面还有一层，阿南看着录像机。',
    alley: '木人桩可以学连招，试用不扣钱，离开后穿回原来的装备。'
  };
  $('#path').innerHTML =
    `<div class="two"><section class="paper"><div class="spread"><h2>${walk.length ? '走 ' + walk.length + ' 段就到' : '已在目的地'}</h2><span class="dash">全程可以绕开街斗</span></div><div class="trip"><mark>${city[route.from].name}</mark>` +
    walk.map((d) => `<span>→</span><mark>${city[d.to].name}</mark>`).join('') +
    `</div><ol class="steps">${walk.map((d) => `<li><span><b class="accent">${city[d.at].name}　·　${d.key}</b><br>${d.text}</span></li>`).join('')}</ol><p>W 朝背景，S 往近处。对应的方向键也可用。E 留给对话和查看物件。</p>${notes[z.id] ? `<p class="dash">${notes[z.id]}</p>` : ''}</section>
 <section class="paper"><h2>${z.name}</h2><div class="row"><span class="pill">${z.fight ? '街上有巡游的面具客' : '可安心停留'}</span>${z.road ? '<span class="pill">当心来车</span>' : ''}</div><p class="muted">沿街从左往右看</p>
 ${z.doors
   .slice()
   .sort((a, b) => a.x - b.x)
   .map(
     (d) =>
       `<div class="door"><span><b class="accent">${d.action}</b>　${d.label}<br><small>${part(z, d.x)}</small></span>${d.action === 'W' ? btn('往这里走', 'next:' + d.to) : '<span class="dash">交谈 / 查看</span>'}</div>`
   )
   .join('')}
 <hr><div class="row">${doors(z)
   .slice(-3)
   .map((d) => btn(d.key + ' · ' + city[d.to].name, 'next:' + d.to))
   .join('')}</div></section></div>`;
}
function readPage(key) {
  const d = docs[key];
  return (
    intro(
      '藏书架',
      d.name,
      key === 'Story'
        ? '本稿包含两条完整结局，初次游玩可先读到第一回。'
        : '目录内可直接跳到章节。打印时会隐去导航，保留正文和表格。'
    ) +
    `<div class="bar">${Object.entries(docs)
      .map(
        ([id, doc]) => `<a class="action ${id === key ? 'selected' : 'second'}" href="#read/${id}">${doc.name}</a>`
      )
      .join(
        ''
      )}${btn('打印本篇', 'print')}</div><div class="letter"><aside class="toc" aria-label="本篇目录">${d.toc.map(([k, title]) => `<a data-act="jump:${k}" href="#read/${key}/${k}">${title}</a>`).join('')}</aside><article class="prose">${d.html}</article></div>`
  );
}
let last = '';
function render() {
  let [key, doc, index] = location.hash.slice(1).split('/');
  if (!Object.hasOwn(tabs, key)) key = 'home';
  if (!Object.hasOwn(docs, doc)) doc = 'GVD';
  const anchor = key === 'read' && docs[doc].toc.find((x) => x[0] === index);
  if (last !== key + doc || !anchor) {
    last = key + doc;
    document.title = '拳过九渡 · ' + (key === 'read' ? docs[doc].name : tabs[key]) + '　|　鄂城街坊版';
    $('#tabs').innerHTML = Object.entries(tabs)
      .map(([id, n]) => `<a href="#${id}" ${key === id ? 'class="active" aria-current="page"' : ''}>${n}</a>`)
      .join('');
    main.innerHTML = { home, skills, build, cash, routes, read: readPage }[key](doc);
    if (key === 'skills') {
      $('#search').value = filter.q;
      search();
    }
    if (key === 'build') rebuild();
    if (key === 'cash') bill();
    if (key === 'routes') directions();
    window.scrollTo(0, 0);
  }
  if (anchor) document.getElementById(anchor[0])?.scrollIntoView();
}
main.addEventListener('input', (e) => {
  let t = e.target,
    v = +t.value;
  if (t.id === 'search') {
    filter.q = t.value;
    search();
  }
  if (t.id === 'level') {
    plan.level = Math.min(12, Math.max(1, v));
    if (left() < 0) plan.points.fill(0);
    rebuild();
  }
  if (t.id === 'gold' || t.id === 'seals') {
    purse[t.id === 'gold' ? 'g' : 'm'] = Math.min(999999, Math.max(0, Math.floor(v) || 0));
    debt();
  }
});
main.addEventListener('change', (e) => {
  let t = e.target,
    v = t.value;
  if (t.id === 'slot') {
    filter.s = +v;
    search();
  }
  if (t.id === 'from') {
    filter.p = v;
    search();
  }
  if (t.id === 'origin' || t.id === 'target') {
    route[t.id === 'origin' ? 'from' : 'to'] = v;
    directions();
  }
  if (t.id === 'gold' || t.id === 'seals') t.value = purse[t.id === 'gold' ? 'g' : 'm'];
  if (t.dataset.buy != null) {
    const y = window.scrollY;
    stamp(+t.dataset.buy, t.checked);
    bill();
    document.querySelector(`[data-buy="${t.dataset.buy}"]`)?.focus({ preventScroll: true });
    window.scrollTo(0, y);
  }
});
main.addEventListener('click', (e) => {
  let b = e.target.closest('[data-act]');
  if (!b) return;
  const [k, a] = b.dataset.act.split(':'),
    i = +a;
  if (k === 'unfilter') {
    filter = { s: -1, p: 'all', q: '' };
    render();
  }
  if (k === 'refund' || k === 'up' || k === 'down' || k === 'shoe' || k === 'taste') {
    if (k === 'refund') plan.points.fill(0);
    if (k === 'shoe') plan.shoe = !plan.shoe;
    if (k === 'up' && left() > 0 && plan.points[i] < 10) plan.points[i]++;
    if (k === 'down' && plan.points[i] > 0) plan.points[i]--;
    if (k === 'taste')
      plan.tastes = plan.tastes.includes(i) ? plan.tastes.filter((j) => j !== i) : plan.tastes.concat(i);
    rebuild();
    main.querySelector(`[data-act="${b.dataset.act}"]`)?.focus({ preventScroll: true });
  }
  if (k === 'wish') {
    purse.pick = i;
    render();
  }
  if (k === 'clearList') {
    purse.have.clear();
    bill();
  }
  if (k === 'wallet') {
    purse.g = book.initial.coins;
    purse.m = book.initial.medals;
    render();
  }
  if (k === 'swap') {
    [route.from, route.to] = [route.to, route.from];
    render();
  }
  if (k === 'goto') {
    route.from = 'street';
    route.to = a;
    location.hash = 'routes';
  }
  if (k === 'next') {
    route.from = route.to;
    route.to = a;
    render();
  }
  if (k === 'jump' && b.hash === location.hash) document.getElementById(a)?.scrollIntoView();
  if (k === 'show') screenStrip(a);
  if (k === 'print') window.print();
});
window.addEventListener('hashchange', render);
render();
// Lazy-load the other sprite sheets only when someone flips through the first technique.
let currentStrip = null,
  raf,
  opening = 0;
const popup = document.createElement('dialog');
popup.id = 'replay';
popup.setAttribute('aria-labelledby', 'motionName');
document.body.append(popup);
popup.addEventListener('close', () => {
  cancelAnimationFrame(raf);
  currentStrip = null;
  opening++;
});
window.addEventListener('hashchange', () => {
  if (popup.open) popup.close();
});
popup.addEventListener('click', (e) => {
  const a = e.target.closest('button')?.dataset.act;
  if (a === 'shut') popup.close();
  if (!currentStrip) return;
  if (a === 'fast' || a === 'slow') currentStrip.setSlow(a === 'slow');
  if (a === 'freeze') currentStrip.freeze();
  if (a === 'prev' || a === 'next') currentStrip.step(a === 'prev' ? -1 : 1);
});
async function screenStrip(k) {
  const f = DATA.motion[k],
    m = book.skills.find((x) => x.key === k),
    stamp = ++opening;
  if (!f || !m) return;
  popup.innerHTML = `<div class="pad"><div class="spread"><div><div class="overline">${m.slotName}　·　${f.keys}　／　《${m.title}》</div><h2 id="motionName">${m.name}</h2></div>${btn('合上　×', 'shut')}</div>
  <canvas width="672" height="376" aria-label="实战动作分解"></canvas><div class="row">${btn('原速', 'fast')}${btn('慢放', 'slow')}${btn(f.hits ? '命中' : '借风', 'freeze')}${btn('前一格', 'prev')}${btn('后一格', 'next')}</div><p class="accent">${f.wind} 毫秒起手　·　${f.energy ? f.energy + (f.s === 5 ? ' 灵气' : ' 气') : '无耗气'}　·　${f.hits ? '本页共 ' + f.hits + ' 点' : '借风闪过来棍'}</p>
  <p>${m.description}　${m.source}${m.price ? ' · ' + m.price + ' 金' : ''}</p>
  <small>同一棍手，初始加点和装备，招式采用合适的示范距离。普拳连出两下，空招已起跳。实际伤害随命中段数、距离和养成变化。</small></div>`;
  popup.showModal();
  const queue = ['alley', ...Object.keys(icons)];
  await Promise.all(
    queue.map(async (id) => {
      if (!imgs[id]) {
        imgs[id] = new Image();
        imgs[id].src = art[id];
      }
      await imgs[id].decode();
    })
  );
  if (stamp !== opening || !popup.open) return;
  currentStrip = comicMotion(
    popup.querySelector('canvas'),
    k,
    f,
    imgs,
    icons,
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  let before = performance.now();
  function animate(now) {
    if (!currentStrip || !popup.open || stamp !== opening) return;
    currentStrip.tick(now - before);
    before = now;
    raf = requestAnimationFrame(animate);
  }
  raf = requestAnimationFrame(animate);
}
