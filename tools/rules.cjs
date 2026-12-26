// Refresh the generated tables in the GDD without overwriting the surrounding design notes.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const x = require('../data/catalog.json'),
  budget = require('../data/budget.json');
const table = (head, rows) =>
  [head, head.map(() => '---'), ...rows]
    .map((cells) => '| ' + cells.map((s) => String(s).replaceAll('|', '｜')).join(' | ') + ' |')
    .join('\n');
const price = (g, m = 0) => g || m ? g + m * x.yuanPerSeal + ' 元宝' : '';
const zName = (id) => id ? x.zones.find((z) => z.id === id).name : '—';
const tables = {
  world: table(
    ['场景', '宽 / 最远 y', '性质', '左行', '右行', '向下', '背景门（按从左到右）'],
    x.zones.map((z) => [
      z.name,
      z.width + ' / ' + z.min,
      z.room ? '内景' : z.road ? '街斗、车流' : z.fight ? '街斗' : '休憩',
      zName(z.left),
      zName(z.right),
      zName(z.down),
      z.doors
        .filter((d) => d.action === 'W')
        .map((d) => zName(d.to))
        .join('、') || '无'
    ])
  ),
  moves: Array.from({ length: 6 }, (_, s) => {
    const set = x.skills.filter((m) => m.s === s);
    const rows = set.map((m) => [
      m.name + (m.selected ? ' ★' : ''),
      m.price ? '《' + m.title + '》 ' + m.price + ' 元宝' : m.source,
      m.qi ? m.qi + ' 气' : m.sp ? m.sp + ' 气' : '无',
      Math.round(m.windup * 1000) + ' / ' + Math.round(m.duration * 1000),
      m.reach + ' / ' + m.depth,
      m.base,
      m.description
    ]);
    return (
      '**' +
      set[0].slotName +
      '　' +
      set[0].keys +
      '　｜　' +
      (s === 5 ? (set.length - 1) + ' 选一，另有常驻擒首摔' : set.length + ' 选一') + '**\n\n' +
      table(['★ 为默认', '来源', '启动', '起手 / 总长', '距离', '基础', '用途'], rows)
    );
  }).join('\n\n'),
  cars: table(
    ['车类', '车宽', '速度', '基础损伤', '净高', '纵深半宽', '预告', '处理'],
    x.vehicles.map((v, i) => [
      v.name,
      v.w,
      v.v,
      v.damage,
      v.clear,
      v.lane,
      v.warn + ' 秒',
      ['短停 1.14 秒，过早街可借车头反弹', '江汉关靠站开门，可绕行', '警圈亮起时松手、收招或避开', '替人拾金，首次击中有补给'][
        i
      ]
    ])
  ),
  runs: table(
    ['去处', '甲 / 乙 / 限时（秒）', '复跑甲 / 乙 / 丙（元宝）', '建议路线'],
    x.travelRuns.map((z) => [z.where, [z.s, z.a, z.limit].join(' / '), z.repeatPay.join(' / '), z.route])
  ),
  levels: table(
    ['等级', '累计经验', '再升一级', '总自由点'],
    x.levels.map((l) => [l.current, l.cumulative, l.required || '封顶', l.points])
  ),
  food: table(
    ['店铺', '食物', '元宝', '基础生命', '气', '首尝 +1'],
    x.food.map((f) => [f.store, f.name, f.price, f.hp, f.qi, f.first])
  ),
  tapes: table(
    ['录像', '完成条件', '习得', '属性 +1'],
    x.records.map(([n, t, , s, j, a]) => [
      n,
      t,
      x.skills.find((m) => m.s === s && m.j === j).name,
      x.attributes[a][0]
    ])
  ),
  paths: [
    table(
      ['心法', '境界', '修为', '心诀', '连招练习', '实战效果'],
      x.school.flatMap(s => s.steps.map((step, rank) => [
        s.talent, step.rank, step.points, step.name, step.keys,
        step.detail + (rank === s.steps.length - 1 ? '永久' + s.perk + ' +1。' : '')
      ]))
    ),
    '**三位师傅单独传招。任意心法均可请教，无等级和修为要求。**',
    table(
      ['授业人', '武学', '地点与前置'],
      x.teachers.map(t => [t.teacher, x.skills.find(m => m.key === t.id).name, t.route])
    )
  ].join('\n\n'),
  charms: table(
    ['名称', '取得', '基础效果', '一级', '二级'],
    x.accessories.map((a) => [a.name, price(a.yuan) || a.source, a.description, a.up1 || '—', a.up2 || '—'])
  ),
  notices: table(
    ['委托', '目标', '元宝', '经验'],
    x.rewardTable.map((a) => [a.name, a.task, a.yuan, a.e])
  ),
  stage: table(
    ['项目', '价格', '本次经验', '改变'],
    x.stage.map(([n, t, g, m], i) => [n, price(g, m), (i + 1) * 20, t])
  ),
  plans: table(
    ['预算名', '方向', '按清单购买与精修的顺序', '原价'],
    x.receipts.map((r) => [r.title, r.stats, r.rows.map((z) => z.name).join(' → '), price(r.yuan)])
  ),
  balance: table(
    ['路线', '节点', '击破', '等级', '总经验', '入账', '支出', '余元宝', '戏台'],
    budget.map((r) => [r.route, r.minute, r.kos, r.level, r.xp, r.earn, r.spend, r.coins, r.stage + '/3'])
  )
};
const file = path.join(__dirname, '../docs/GDD.md');
let original = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'),
  body = original;
for (const [key, value] of Object.entries(tables)) {
  const left = '<!-- ' + key + ':begin -->',
    right = '<!-- ' + key + ':end -->';
  const a = body.indexOf(left),
    b = body.indexOf(right);
  assert(a >= 0 && b > a, 'Missing GDD section ' + key);
  body = body.slice(0, a + left.length) + '\n' + value + '\n' + body.slice(b);
}
if (process.argv.includes('--check'))
  assert.equal(original === body, true, 'GDD out of sync. Run node tools/catalog.cjs');
else fs.writeFileSync(file, body);
console.log('GDD · ' + Object.keys(tables).length + ' live table blocks checked.');
