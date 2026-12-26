// Builds data snapshots and spreadsheet-friendly CSV files using the live game constants.
const path = require('node:path'),
  fs = require('node:fs'),
  cp = require('node:child_process'),
  assert = require('node:assert/strict');
const root = path.join(__dirname, '..'),
  dest = path.join(root, 'data'),
  check = process.argv.includes('--check');
const run = (name) =>
  cp.execFileSync(process.execPath, [path.join(root, 'tests/sim.cjs'), name + '.js'], {
    encoding: 'utf8',
    maxBuffer: 8388608,
    windowsHide: true
  });
const { catalog: x, script } = JSON.parse(run('catalog')),
  budget = JSON.parse(run('balance').slice(8));
const line = (value) => JSON.stringify(value, null, 2) + '\n';
function file(name, body) {
  const f = path.join(dest, name);
  if (check) {
    assert(
      fs.existsSync(f) && fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') === body.replace(/\r\n/g, '\n'),
      'Data snapshot changed: ' + name + '. Run node tools/catalog.cjs'
    );
    return;
  }
  fs.writeFileSync(f, body);
}
function csv(name, rows, labels) {
  const cell = (a) => '"' + String(a ?? '').replaceAll('"', '""') + '"';
  const body = [Object.values(labels), ...rows.map((row) => Object.keys(labels).map((key) => row[key]))];
  file(name + '.csv', '\uFEFF' + body.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n');
}
file('motions.json', JSON.stringify(JSON.parse(run('flipframes'))) + '\n');
file('catalog.json', line(x));
file('dialogue.json', line(script));
file('budget.json', line(budget));
csv('moves', x.skills, {
  key: '内部标识',
  s: '槽位编号',
  j: '槽内序号',
  slotName: '槽位',
  keys: '操作',
  name: '招式',
  title: '漫画或武学标题',
  source: '取得方式',
  teacher: '授业人',
  price: '漫画书价（元宝）',
  bonus: '读书永久加点',
  qi: '发动所需气',
  sp: '消耗灵气',
  windup: '起手秒',
  duration: '基础时长秒',
  reach: '横向范围',
  depth: '纵向容差',
  base: '首段基础值',
  description: '作用'
});
csv('schools', x.school.flatMap(s => s.steps.map((step, rank) => ({
  talent: s.talent,
  path: s.path,
  ...step,
  perk: rank === s.steps.length - 1 ? s.perk : ''
}))), {
  talent: '心法',
  path: '方向',
  rank: '境界',
  points: '修为',
  name: '心诀',
  summary: '作用',
  keys: '起手与衔接',
  detail: '实战说明',
  perk: '大成永久 +1'
});
csv('charms', x.accessories, {
  id: '编号',
  name: '饰品',
  description: '基础效果',
  source: '来源',
  yuan: '售价（元宝）',
  up1: '精修一级',
  up2: '精修二级'
});
csv('food', x.food, {
  id: '编号',
  store: '店家',
  name: '品名',
  price: '元宝',
  hp: '生命',
  qi: '气',
  first: '首尝加点'
});
csv('levels', x.levels, {
  current: '级别',
  cumulative: '进入此级累计经验',
  required: '升下一级经验',
  points: '累计可投点数'
});
csv('commissions', x.rewardTable, { name: '委托', task: '要求', yuan: '元宝', e: '经验' });
csv(
  'doors',
  x.zones.flatMap((z) => z.doors.map((d) => ({ zone: z.name, ...d }))),
  { zone: '所在地点', label: '环境线索', action: '动作', x: '横向位置', y: '纵向位置', to: '目标标识' }
);
csv('budget', budget, {
  route: '路线',
  minute: '样例节点（非实测分钟）',
  level: '等级',
  xp: '累积经验',
  kos: '亲手击破',
  earn: '总收入',
  spend: '支出',
  coins: '元宝余额',
  stage: '戏台进度',
  skills: '新增武学',
  cashGap: '戏台元宝缺口'
});
console.log(
  'Catalog ' +
    (check ? 'verified' : 'generated') +
    ' · ' +
    x.skills.length +
    ' moves, ' +
    x.accessories.length +
    ' accessories, ' +
    x.zones.length +
    ' zones, ' +
    x.levels.length +
    ' levels, ' +
    budget.length +
    ' budgets.'
);
require('./rules.cjs');
