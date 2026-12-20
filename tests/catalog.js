// Read-only projection of game tables. Load via sim.cjs in a fresh JS context.
reset('street');
still();
const skills = [];
for (const [s, [slotName, keys, rows]] of books.entries())
  for (const [j, [name, price, description]] of rows.entries()) {
    const key =
      s < 6
        ? moveKeys[s][j]
        : [
            ['jab', 'round', 'hammer'],
            ['kick', 'backheel', 'sweepkick']
          ][s - 6][j];
    const manual = manuals.find((m) => m[1] === key),
      tape = tapes.find((t) => t[3] === s && t[4] === j);
    const bonus = bonusBooks[priceKey(s, j)],
      opener = price === 0;
    const source = opener ? '初始' : price > 0 ? '漫画屋' : manual ? manual[5] : '录像 · ' + tape[0];
    assert(key && data[key], name);
    assert.notEqual(source, undefined);
    let [windup, duration, reach, depth, base] = data[key];
    skills.push({
      key,
      s,
      j,
      slotName,
      keys,
      name,
      title: bookNames[s][j],
      source,
      description,
      initial: opener,
      selected: db.slots[s] === j,
      price: Math.max(0, price),
      bonus: bonus === undefined ? null : attrs[bonus][0],
      qi: s <= 3 ? (key === 'craneKick' ? 200 : 100) : 0,
      sp: s === 5 ? costs[j] : 0,
      windup,
      duration,
      reach,
      depth,
      base,
      element: school(key)
    });
  }
const accessories = charms.map(([name, description], id) => {
  const price = stockV7.find((row) => row[0] === id);
  const source = price
    ? '司门口饰品摊'
    : db.owned.includes(id)
      ? '初始'
      : { 4: '画中夜擂', 8: '还铜铃', 9: '轻功过四种车', 10: '照相馆第一卷' }[id];
  assert(source);
  return {
    id,
    name,
    description,
    source,
    equipped: db.acc.includes(id),
    gold: price?.[1] || 0,
    seals: price?.[2] || 0,
    up1: charmUps.find((r) => r[0] === id)?.[1] || '',
    up2: charmUps.find((r) => r[0] === id)?.[2] || ''
  };
});
let cumulative = 0;
const levels = Array.from({ length: maxLevel }, (_, j) => {
  const current = j + 1,
    required = j < maxLevel - 1 ? expGoal(current) : 0,
    row = { current, cumulative, required, points: 3 * current };
  cumulative += required;
  return row;
});
const food = menuFood.map(([name, price, hp, qi], i) => ({
  id: i,
  name,
  price,
  hp,
  qi,
  first: attrs[foodPoint[i]][0],
  store: world[i < 3 ? 'noodle' : 'soup'].name
}));
const zones = Object.entries(world).map(([id, w]) => ({
  id,
  name: w.name,
  width: w.width,
  min: w.min,
  spawn: w.spawn,
  fight: !!w.fight,
  road: !!w.road,
  left: w.edges[0],
  right: w.edges[1],
  down: foreground[id]?.[1] || w.edges[0],
  downX: foreground[id]?.[0] ?? null,
  doors: w.doors.map(([fraction, label, to, npc]) => ({
    label,
    x: Math.round(w.width * fraction),
    y: w.min + 10,
    to,
    action: world[to] ? 'W' : 'E',
    npc: npc ?? null
  }))
}));
const rewardTable = notices.map(([name, task, fn, goal, g, e, m], id) => ({ id, name, task, goal, g, e, m }));
const districtsBudget = itineraries.map(([title, stats, description], i) => ({
  title,
  stats,
  description,
  rows: planBudget(i).rows,
  total: planBudget(i).total
}));
const travelRuns = jobs.map((a, i) => ({ ...a, firstPay, repeatPay: replayPay[i] }));
const catalog = {
  schema: 7,
  title: '拳过九渡 · 鄂城篇',
  notes: '数值从所附游戏源码读取。耗时为基础秒数，base 是启动段参数。近身、跳高、后续多段与心法实际生效值看 GDD。',
  initial: blank(),
  levels,
  attributes: attrs,
  skills,
  attacks: data,
  accessories,
  food,
  rewardTable,
  zones,
  vehicles,
  travelRuns,
  school: ledgerStats.map((path, i) => ({
    path,
    talent: talentNames[i],
    effect: talentDescriptions[i],
    mastery: masterArts[i],
    perk: attrs[perks[i]][0]
  })),
  stage: playBills,
  receipts: districtsBudget,
  records: tapes,
  fragments,
  prints,
  editions,
  stations,
  crew
};
assert.equal(new Set(skills.map((t) => t.key)).size, skills.length);
console.log(JSON.stringify({ catalog, script: { story, showLines, crew } }));
