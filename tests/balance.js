// Scenario budgets, not measured player behaviour. This fixture uses production shops and awards.
// Assumptions at checkpoints 5/15/30 min. Each route has fixed *actions*; time is a label.
const modelRows = [];
function go(z) {
  // This full-collection budget assumes players pick up their loot before leaving.
  gather();
  travel(z);
  still();
}
function meet(z, d) {
  go(z);
  door(d);
  if (mode === 'dialog') handle('skip');
}
function eatAt(shop) {
  meet(shop, 'food');
  for (let i of shopItems[shop]) {
    if (!db.food[i]) handle('get:' + i);
    handle('eat:' + i);
  }
}
function cookOnce() {
  meet('noodle', 'food');
  handle('wok');
  handle('kitchen');
  for (let j = 0; j < 5; j++) {
    const m = mini,
      t = m.phase - m.elapsed + (m.targets[j] + (j === 2 ? 0.085 : 0)) * (1.48 - j * 0.106);
    sim(t);
    workshopPress('KeyJ');
  }
  sim(1);
  assert.equal(db.playhouse.wok, 9);
}
function photoOnce(i) {
  meet('red', 'studio');
  handle('develop:' + i);
  assert.equal(mode, 'mini');
  // One deliberately imperfect turn: reverse a pair twice before optimising the rest.
  for (let pos of [0, 1, 0, 1]) selectTile(mini, pos);
  for (let j = 0; j < 9; j++)
    if (mini.tiles[j] !== j) {
      selectTile(mini, j);
      selectTile(mini, mini.tiles.indexOf(j));
    }
  sim(1.6);
  assert.equal(db.playhouse.film[i], 10);
}
function buyBook(s, j) {
  meet('comic', 'book');
  handle('slot:' + s);
  handle('buy:' + j);
  handle('back');
}
function runTo(id, rank) {
  startRun(id);
  still();
  race.t = jobs[id][rank] - 0.1;
  finishRun();
  assert.equal(panel, 'runResult');
}
function claim() {
  handle('stamps');
  for (let i = 0; i < notices.length; i++) handle('stamp:' + i);
  handle('back');
}
function preMain() {
  meet('noodle', 'ledger');
  meet('alley', 'print');
  meet('pier', 'ticket');
  meet('qin', 'xu');
  meet('pier', 'man');
  assert.ok(db.reunited);
}
function postMain() {
  meet('red', 'studio');
  handle('askPhotographer');
  handle('skip');
  meet('video', 'reel');
  meet('tower', 'photo');
  meet('pier', 'man');
  handle('giveVoice');
  handle('skip');
  handle('voice:0');
  handle('skip');
  handle('skip');
  assert.ok(flag('daylight'));
}
function hitTarget(kind, n) {
  let a = { kind, normal: kind !== 'orb', leg: kind === 'kick', ranged: kind === 'orb' };
  onMasterHit(a, { spar: false });
  chain = n;
  onChainHit(a, { spar: false });
  chain = 0;
}
function streetClear(n, style = false) {
  go('street');
  for (let i = 0; i < n; i++) {
    // One group of ten typical takedowns contains one 6-hit chain and one 3-down finisher.
    const j = db.streetKills;
    if (style && j % 10 === 5) {
      for (let t = 1; t <= 6; t++) hitTarget(t === 3 || t === 6 ? 'kick' : 'jab', t);
    } else for (let t = 1; t <= 3; t++) hitTarget(['jab', 'kick', 'orb', 'jab', 'kick'][(j + t) % 5], t);
    if (style && j % 10 === 9) reward({ falls: new Set([1, 2, 3]) });
    let f = actor(540, 398, ['paper', 'paper', 'shade', 'stick'][j % 4]);
    kill(f);
    labels = [];
    bits = [];
    effects = [];
  }
}
function scoreQuests() {
  for (let [z, id, i] of [
    ['red', 'disc', 1],
    ['wharf', 'boat', 0],
    ['foodlane', 'stage', 2]
  ]) {
    meet(z, id);
    handle('respond:' + i);
  }
}
function playEasy() {
  for (let type of ['strings', 'tiles', 'full']) {
    go(type === 'tiles' ? 'tower' : 'qin');
    miniStart(type);
    if (type === 'tiles') {
      for (let i = 0; i < 15; i++) {
        miniTap(mini.tiles[mini.hits]);
        sim(0.41);
      }
      sim(12);
    } else
      for (let n of mini.notes) {
        sim(n.time - mini.elapsed);
        if (mini.hits < (type === 'full' ? 18 : 15)) miniTap(n.lane);
      }
    sim(2);
    assert.equal(panel, 'result');
  }
}
function runStory() {
  eatAt('soup');
  preMain();
  scoreQuests();
  postMain();
  go('market');
}
function invest() {
  meet('foodlane', 'stage');
  handle('house');
  for (let i = db.showLevel; i < 3; i++) {
    if (!canAfford(...playBills[i].slice(2))) break;
    handle('prepare:' + i);
    handle('donate:' + i);
    handle('skip');
    door('stage');
    handle('house');
  }
  handle('back');
}
function line(route, minute) {
  const f = db.lifetime;
  assert.equal(db.coins, 46 + f.in - f.out);
  assert.equal(db.medals, 0);
  const row = {
    route,
    minute,
    level: db.level,
    xp: f.study,
    kos: f.hero,
    earn: f.in,
    spend: f.out,
    coins: db.coins,
    medals: db.medals,
    stage: db.showLevel,
    skills: db.known.length,
    cashGap: Math.max(0, playBills.slice(db.showLevel).reduce((sum, t) => sum + t[2], 0) - db.coins)
  };
  modelRows.push(row);
}
for (const r of ['走访', '混合', '街斗']) {
  reset('street');
  still();
  const explore = r === '走访',
    mixed = r === '混合';
  eatAt('noodle');
  if (explore || mixed) {
    cookOnce();
    photoOnce(0);
    runTo(0, 'a');
  }
  if (!explore) streetClear(mixed ? 7 : 20, true);
  buyBook(5, moveKeys[5].indexOf('sun'));
  claim();
  line(r, 5);
  if (explore || mixed) {
    runStory();
    runTo(1, 'a');
    runTo(2, 'a');
    go('qin');
    orderFood(2);
    sim(11);
    meet('street', 'riderTalk');
  } else {
    preMain();
    scoreQuests();
  }
  if (!explore) streetClear(mixed ? 18 : 40, true);
  buyBook(3, moveKeys[3].indexOf('storm'));
  claim();
  invest();
  line(r, 15);
  if (explore || mixed) {
    playEasy();
    photoOnce(1);
    photoOnce(2);
    photoOnce(3);
  } else {
    postMain();
    eatAt('soup');
  }
  if (!explore) {
    streetClear(mixed ? 25 : 60, true);
    // Two optional bosses, no cash from intervening fights is assumed.
    heroDefeat(actor(820, 366, 'cutter'));
    heroDefeat(actor(913, 345, 'crane'));
    db.victory = db.feather = true;
    meet('market', 'store');
    handle('shop:5');
    handle('refine');
    handle('up:5');
  }
  claim();
  invest();
  line(r, 30);
  assert.equal(db.showLevel, 3);
  if (explore) assert.equal(db.lifetime.hero, 0);
  assert.ok(db.coins >= 0);
  assert.ok(db.medals >= 0);
}
console.log('BALANCE ' + JSON.stringify(modelRows));
