// Primary gameplay economy regression. Tests follow the real menu, hit, travel and reward paths.
function ledgerBalances(start = 46, seal = 0) {
  const f = db.lifetime;
  assert.equal(start + f.in - f.out, db.coins, 'yuanbao income/spend mismatch');
  assert.equal(db.medals, 0);
  assert.ok(db.cashbook.length <= 26);
  const before = exportState();
  db = normalizeSave(JSON.parse(before));
  assert.equal(exportState(), before);
}
function simmer(stars, slow = false) {
  handle(slow ? 'kitchen:slow' : 'kitchen');
  assert.equal(mini.kind, 'wok');
  for (let i = 0; i < stars.length; i++) {
    const m = mini,
      r = wokProgress(m);
    const want = stars[i] ? r.target + (stars[i] === 1 ? 0.088 : 0) : 0.063;
    sim(m.phase - m.elapsed + want * (1.48 - i * 0.106) * (slow ? 1.63 : 1));
    workshopPress(i % 2 ? 'touch' : 'KeyJ');
    const n = m.grades.length;
    workshopPress('Space');
    assert.equal(n, m.grades.length);
    assert.equal(m.grades[i], stars[i]);
  }
  sim(1);
  assert.equal(panel, 'workDone');
}
reset('noodle');
still();
door('food');
handle('wok');
simmer([0, 1, 1, 0, 0]);
assert.equal(db.coins, 46);
assert.equal(db.medals, 0);
assert.equal(effectiveHeal(0), 30);
simmer([2, 1, 2, 1, 2], true);
assert.equal(db.coins, 62);
assert.equal(db.food[0], 2);
assert.equal(effectiveHeal(1), 20);
simmer([2, 2, 2, 2, 2]);
assert.equal(db.coins, 69 + 16);
assert.equal(db.medals, 0);
simmer([2, 2, 2, 2, 2]);
assert.equal(db.coins, 76 + 16);
assert.equal(db.medals, 0);
handle('kitchen');
sim(1);
pauseMini();
const pauseStamp = mini.elapsed;
sim(23);
assert.equal(mini.elapsed, pauseStamp);
handle('continueMini');
sim(23);
assert.equal(panel, 'workDone');
assert.equal(db.coins, 76 + 16);
handle('counter');
handle('eat:0');
assert.equal(db.extra[2], 1);
assert.equal(maxHp(), 120);
handle('eat:0');
assert.equal(db.food[0], 1);
player.hp = 1;
handle('eat:0');
assert.equal(player.hp, 36);
assert.equal(db.extra[2], 1);
handle('eat:1');
handle('eat:2');
assert.equal(db.tasted.length, 3);
assert.ok(db.stamps.includes('taste3'));
handle('bento');
assert.equal(db.bento, 8);
handle('share');
handle('share');
handle('share');
travel('soup');
still();
door('food');
for (let i = 3; i < 6; i++) {
  handle('get:' + i);
  handle('eat:' + i);
}
assert.equal(db.tasted.length, 6);
assert.ok(db.stamps.includes('taste6'));
assert.deepEqual(db.extra, [1, 1, 1, 1, 1, 1]);
handle('stats');
handle('add:2');
handle('add:0');
let max = maxHp();
handle('refund');
assert.equal(maxHp(), max - 10);
assert.deepEqual(db.extra, [1, 1, 1, 1, 1, 1]);
ledgerBalances();
console.log('Cooking miss/success/perfect/replay/pause, hot food, six tastes, meals and free respec OK');
function solve(id) {
  handle('develop:' + id);
  assert.equal(mode, 'mini');
  for (let i = 0; i < 9; i++) {
    if (mini.tiles[i] === i) continue;
    const target = mini.tiles.indexOf(i);
    if (i % 2) {
      mini.cursor = i;
      workshopPress('KeyJ');
      mini.cursor = target;
      workshopPress('Space');
    } else for (const j of [i, target]) workshopPress('touch', 100 + (j % 3) * 148, 96 + Math.floor(j / 3) * 148);
  }
  assert.equal(mini.turns, 8);
  sim(1.55);
  assert.equal(panel, 'workDone');
}
reset('red');
still();
door('studio');
handle('develop:3');
assert.notEqual(mode, 'mini');
for (let k = 0; k < 4; k++) solve(k);
assert.equal(db.medals, 0);
assert.equal(db.coins, 104 + 64);
assert.equal(db.owned.filter((i) => i === lensID).length, 1);
for (let j = 0; j < 18; j++) solve(j % 4);
assert.equal(db.medals, 0);
assert.equal(db.coins, 104 + 64 + 7 * 18);
travel('market');
still();
door('store');
handle('shop:7');
assert.ok(db.owned.includes(7));
handle('shop:7');
assert.equal(db.medals, 0);
handle('shop:5');
handle('refine');
handle('up:5');
assert.equal(db.ranks[5], 1);
const old = db.coins;
handle('up:5');
assert.equal(db.ranks[5], 2);
assert.equal(db.coins, old - (72 + 32));
assert.equal(db.medals, 0);
handle('buyCharms');
handle('coinAsk');
handle('exchange');
assert.equal(db.medals, 0);
handle('charm');
handle('wear:0');
handle('wear:5');
assert.equal(blueRegen(), 16);
handle('outfits');
handle('memorize:0');
handle('charm');
handle('wear:5');
handle('wear:' + lensID);
assert.ok(abs(linkTime() - 2.1) < 0.01);
handle('outfits');
handle('outfit:0');
assert.equal(blueRegen(), 16);
ledgerBalances();
console.log(
  'All four plates, 22 optimal solves, cash, refinement, insufficient funds, exchange and loadout roundtrip OK'
);
reset();
still();
for (const z of districts) travel(z);
assert.equal(db.medals, 0);
assert.equal(db.coins, 86 + 48);
for (const z of districts) travel(z);
assert.equal(db.coins, 86 + 48);
travel('market');
still();
door('store');
handle('refine');
handle('up:3');
assert.equal(db.ranks[3], 1);
assert.equal(db.medals, 0);
assert.equal(db.coins, 52 + 48 - 16);
assert.ok(charge('买早餐', 36));
assert.ok(!charge('价外', 99));
assert.ok(!charge('反向', -50));
settle('第一笔委托', 102, 0, 3);
handle('up:3');
assert.equal(db.ranks[3], 2);
let g0 = db.coins;
handle('up:3');
assert.equal(db.coins, g0);
handle('charm');
handle('wear:2');
handle('wear:3');
travel('street');
still();
let target = freshF('paper', 43, 1);
strike('KeyJ');
sim(0.5);
assert.ok(drops.some((d) => d.kind === 'yuan'));
assert.equal(db.coins, g0);
for (let i = 0; i < 240 && drops.some((d) => d.kind === 'yuan' && !d.rest); i++) sim(1 / 60);
assert.equal(db.coins, g0);
while (drops.some((d) => d.kind === 'yuan')) {
  const loot = drops.find((d) => d.kind === 'yuan');
  player.x = loot.x;
  player.y = loot.y;
  sim(0.05);
}
assert.equal(db.coins - g0, 8);
const held = db.coins;
sim(0.2);
assert.equal(db.coins, held);
ledgerBalances();
reset('street');
still();
let leave0 = db.coins;
spawnYuanbao(player.x + 40, player.y, 6, 2);
travel('noodle');
assert.equal(db.coins - leave0, 0);
assert.equal(drops.length,0);
travel('street');
assert.equal(db.coins - leave0, 0);
assert.equal(drops.reduce((n,d)=>n+(d.yuan||0),0),6);
gather();
travel('noodle');
travel('street');
assert.equal(drops.length,0);
assert.equal(db.coins - leave0, 6);
write();
read();
assert.equal(db.coins - leave0, 6);
reset('alley');
still();
startDojo();
let before = db.coins;
for (let i = 0; i < 10; i++) {
  strike('KeyJ');
  sim(0.36);
}
assert.equal(db.coins, before);
assert.equal(drops.length, 0);
assert.equal(db.master[0], 0);
stopDojo();
reset();
still();
assert(schoolLearn(1));
for (let i = 0; i < 4; i++) freshF('stick', 31 + i * 10, 500);
strike('KeyK', true);
sim(1);
assert.equal(db.master[1], 0, 'a knockdown alone does not clear a round');
gather();
assert.equal(db.record, 4);
assert.equal(db.medals, 0);
assert.equal(db.coins, 66 + 16);
const x = foes[0],
  baseCoins = db.coins;
for (const [index, k] of [
  [0, 'jab'],
  [1, 'kick'],
  [2, 'orb']
]) {
  assert(schoolLearn(index));
  for (let i = 0; i < 2; i++) {
    attack(k);
    let a = player.a;
    hurtF(x, 1, a, 0);
    hurtF(x, 1, a, 0);
    player.a = null;
    assert(a.practised);
    assert.equal(db.master[index], 0);
  }
}
assert.ok(db.topChain >= 12);
assert.equal(db.combos, 2);
assert.equal(db.coins, baseCoins + 12, 'only the six- and twelve-hit chain payouts');
for (let i = 0; i < 3; i++) {
  schoolReset();
  assert(schoolEquip(i));
  for (let j = 0; j < 18 && db.master[i] < 6; j++) {
    attack('jab');
    hurtF(freshF('paper', 51, 1), 10, player.a, 0);
    player.a = null;
  }
  assert.equal(schoolRank(i), 1);
  assert(!schoolTeacherKnown(i));
}
assert.deepEqual(db.extra, [0, 0, 0, 0, 0, 0]);
handle('stamps');
handle('stamp:3');
assert(db.stamps.includes('card3'));
let balance = db.coins;
handle('stamp:3');
assert.equal(balance, db.coins);
gather();
ledgerBalances();
console.log(
  'Real-round cultivation, chain styles, teacher separation, dojo isolation, commissions and area payouts OK'
);
reset();
still();
assert.equal(
  Array.from({ length: 11 }, (_, i) => expGoal(i + 1)).reduce((a, b) => a + b),
  2360
);
settle('跨级测试', 0, 2360);
assert.equal(db.level, 12);
assert.equal(db.points, 36);
assert.equal(db.carry, 0);
settle('满级', 0, 323);
assert.equal(db.carry, 3);
assert.equal(db.coins, 58);
handle('pause');
handle('difficulty');
handle('challengeTo:2');
assert.equal(db.challenge, 2);
resume();
let f = spawn('paper', player.x + 43, player.y);
assert.equal(f.hp, 53);
assert.equal(f.streetTier, 2);
handle('pause');
handle('difficulty');
handle('challengeTo:0');
resume();
f.hp = 1;
strike('KeyJ');
sim(0.34);
gather();
assert.equal(db.trainingWins[2], 1);
assert.equal(db.coins, 64);
ledgerBalances();
const checkSaved = JSON.parse(exportState());
for (const bad of [
  { master: [1] },
  { acc: [25] },
  { challenge: 4 },
  { ranks: { 22: 1 } },
  { builds: [{}, null, 6] },
  { cashbook: [['ok', 1, 2, 3, 'h', 3]] },
  { playhouse: { film: [8, 0, 0, 8], sessions: 2, wok: 11 } },
  { stamps: ['<script>'] }
])
  assert.throws(() => normalizeSave({ ...blank(), ...bad }));
assert.throws(() => normalizeSave({ ...checkSaved, revision: 88 }));
const prior = blank();
for (const id of Object.keys(freshGrowth())) delete prior[id];
const oldSave = normalizeSave({ game: saveTag, revision: 6, state: prior });
assert.ok(!oldSave.playhouse.film[0]);
assert.equal(oldSave.schema, 8);
console.log('Lv cap overflow, street tier fixed at spawn, save format migration and validation OK');
