// Crossings are independent of NPC hot spots. Arrow keys only navigate menus.
for (const [name, scene0] of Object.entries(world)) {
  for (const [x, label, target] of scene0.doors) {
    if (!Object.hasOwn(world, target)) continue;
    reset(name);
    still();
    player.x = Math.round(x * scene.width);
    player.y = scene.min + 36;
    lock = 0;
    key('KeyE');
    assert.equal(zone, name, 'E must not transport');
    assert.equal(mode, 'play');
    down.KeyW = true;
    sim(0.53);
    assert.equal(zone, target, 'W from ' + name + ' to ' + target);
  }
  for (const [dir, k] of ['KeyA', 'KeyD'].entries()) {
    reset(name);
    still();
    lock = 0;
    player.x = dir ? scene.width - 43 : 43;
    down[k] = true;
    sim(0.32);
    assert.equal(zone, scene0.edges[dir] || name, name + ' side ' + k);
  }
  reset(name);
  still();
  lock = 0;
  player.y = 472;
  player.x = scene0.room != null ? 155 : (foreground[name]?.[0] ?? .5) * scene.width;
  down.KeyS = true;
  sim(0.51);
  assert.equal(zone, scene0.host ?? foreground[name]?.[1] ?? name, 'down exit ' + name);
  if (scene0.room == null) {
    reset(name);
    still();
    lock = 0;
    player.x = 129;
    player.y = 483;
    down.KeyS = true;
    sim(0.6);
    assert.equal(zone, name, 'ordinary dodge stays in zone');
  }
}
reset();
still();
for (const code of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
  const {x, y} = player;
  down[code] = true;
  sim(.33);
  down[code] = false;
  assert.deepEqual([player.x, player.y], [x, y]);
}
console.log('WASD crossings, interior exits and dead ends OK. No E or arrow travel.');
reset();
still();
let p = player;
p.y = 390;
arrive(0, 390, 1);
let cab = vehicle;
cab.t = 0;
cab.x = p.x - 267;
sim(0.61);
assert.equal(cab.brake, 'wait');
const stopX = cab.x;
sim(0.43);
assert.equal(cab.x, stopX);
assert.equal(p.hp, maxHp());
p.y = 341;
sim(1.27);
assert.equal(cab.brake, 'go');
assert.ok(cab.x > stopX);
assert.equal(p.hp, maxHp());
reset();
still();
p = player;
p.y = 344;
const f = freshF('stick', 40);
f.y = 390;
f.stun = 4;
arrive(0, 390, 1);
cab = vehicle;
cab.t = 0;
cab.x = f.x - 277;
sim(0.61);
assert.equal(cab.brake, 'wait');
sim(1.8);
assert.ok(f.hp < 1000);
reset();
still();
p = player;
p.y = 390;
arrive(1, 390, 1);
let express = vehicle;
express.t = 0;
express.x = p.x - 281;
sim(0.54);
assert.equal(express.brake, 'cruise');
assert.ok(p.hp < maxHp());
reset();
still();
p = player;
p.y = 340;
arrive(2, 390, 1);
sim(5);
assert.ok(!vehicle);
assert.equal(db.coins, 46);
assert.equal(p.hp, maxHp());
reset();
still();
p = player;
p.y = 390;
for (let j = 0; j < 2; j++) {
  arrive(3, 390, -1);
  vehicle.x = p.x + 99;
  vehicle.t = 0;
  p.dir = 1;
  strike('KeyJ');
  sim(0.45);
  assert.ok(vehicle.flustered);
  assert.equal(db.food[2], 2);
  gather();
  assert.equal(db.coins, 51);
  write();
  read();
}
assert.ok(flag('riderBag'));
door('riderTalk');
handle('bagPay');
assert.equal(db.coins, 46);
assert.ok(flag('bagPaid'));
handle('skip');
db.menus = ['noodle'];
db.times[0] = 5.66;
orderFood(0);
sim(9.58);
assert.ok(courier && parcel && parcel.z > 112);
const copy = normalizeSave(JSON.parse(exportState()));
assert.ok(copy.order);
const stock = db.food[0];
travel('qin');
sim(0.72);
assert.equal(db.food[0], stock + 1);
assert.equal(db.delivered, 1);
sim(3);
assert.equal(db.food[0], stock + 1);
travel('street');
still();
door('riderTalk');
handle('skip');
assert.ok(flag('riderFriend'));
assert.equal(db.extra[5], 1);
console.log(
  'Taxi waits for hero and enemy. Bus, police, rider, mid-flight transition, one payout and optional restitution OK.'
);
reset('alley');
still();
startDojo();
const before = JSON.stringify(db.slots);
inventory('load');
handle('slot:5');
handle('trial:' + moveKeys[5].indexOf('sixRay'));
handle('back');
holdShot(0.1);
assert.equal(shots.length, 0);
sim(0.15);
assert.equal(shots.length, 6);
assert.equal(db.known.includes(priceKey(5, moveKeys[5].indexOf('sixRay'))), false);
stopDojo();
assert.equal(equippedIndex(5), moveKeys[5].indexOf('beam'));
assert.equal(JSON.stringify(db.slots), before);
reset();
still();
let target = freshF();
player.qi = 100;
db.slots[2] = moveKeys[2].indexOf('forge');
strike('KeyJ', true);
sim(0.29);
assert.ok(player.z > 4 && target.z > 4);
strike('KeyJ');
sim(0.18);
assert.ok(chain >= 2);
reset();
still();
target = freshF('cutter', 54);
target.a = { wind: 0.88, dur: 2, t: 0, kind: 'jab' };
player.qi = 100;
db.slots[2] = moveKeys[2].indexOf('point');
db.known.push(priceKey(2, db.slots[2]));
strike('KeyJ', true);
sim(0.17);
assert.ok(!target.a && target.stun > 0);
reset();
still();
db.slots[5] = moveKeys[5].indexOf('sun');
db.known.push(priceKey(5, db.slots[5]));
let m = freshF('stick', 112),
  n = freshF('stick', 181);
holdShot(0.3);
sim(0.46);
assert.equal(m.hp, 977);
assert.equal(n.hp, 985);
reset();
still();
for (const offset of [-36, 0, 36]) {
  let g = freshF('stick', 140);
  g.y = player.y + offset;
  g.stun = 2;
}
db.slots[5] = moveKeys[5].indexOf('sixRay');
db.known.push(priceKey(5, db.slots[5]));
holdShot(0.3);
assert.ok(player.qi < 140);
const tBlue = live;
sim(0.95);
for (const g of foes) assert.equal(g.hp, 966);
assert.ok(player.qi > 30);
console.log('Trial loadout isolation. Rising launcher, interrupt, exploding shot and six swords OK.');
reset('pier');
still();
door('watch');
handle('skip');
assert.equal(panel, 'watch');
handle('beat:2');
assert.equal(known(5, moveKeys[5].indexOf('still')), false);
handle('beat:3');
assert.ok(known(5, moveKeys[5].indexOf('still')));
handle('skip');
travel('alley');
still();
door('print');
handle('skip');
travel('foodlane');
still();
door('stage');
handle('respond:2');
handle('back');
door('lantern');
handle('skip');
assert.ok(known(4, moveKeys[4].indexOf('wheelFire')));
reset('comic');
still();
door('book');
handle('slot:5');
handle('buy:' + moveKeys[5].indexOf('sun'));
assert.equal(db.coins, 28);
assert.ok(known(5, moveKeys[5].indexOf('sun')));
handle('buy:' + moveKeys[5].indexOf('sun'));
assert.equal(db.coins, 28);
console.log('Watch and lantern story unlocks. Comic purchase is unique.');
for (const answer of [0, 1, 2]) {
  reset('noodle');
  still();
  function visit(z, t) {
    travel(z);
    still();
    door(t);
    if (t === 'studio') handle('askPhotographer');
    assert.equal(mode, 'dialog', 'dialog at ' + t);
    handle('skip');
  }
  visit('noodle', 'ledger');
  visit('alley', 'print');
  visit('pier', 'ticket');
  visit('qin', 'xu');
  visit('pier', 'man');
  assert.ok(db.reunited);
  if (answer !== 0) {
    door('man');
    handle('giveVoice');
    handle('skip');
    assert.equal(panel, 'voice');
    handle('voice:0');
    assert.equal(db.reply, null);
    handle('voice:' + answer);
    handle('skip');
    assert.ok(db.reply);
    assert.ok(!flag('daylight'));
    db = normalizeSave(JSON.parse(exportState()));
  }
  visit('red', 'studio');
  visit('video', 'reel');
  visit('tower', 'photo');
  assert.ok(flag('reverse'));
  travel('pier');
  still();
  door('man');
  if (answer === 0) {
    handle('giveVoice');
    handle('skip');
    handle('voice:0');
  } else {
    handle('mend');
    handle('skip');
  }
  assert.equal(dialog.name, 'inkWitness');
  handle('skip');
  assert.equal(dialog.name, 'daylight');
  handle('skip');
  assert.equal(db.reply, Object.keys(replyTitles)[answer]);
  assert.ok(known(5, moveKeys[5].indexOf('sixRay')));
  assert.equal(db.medals, 0);
  const prev = exportState();
  db = normalizeSave(JSON.parse(prev));
  assert.equal(exportState(), prev);
  door('man');
  handle('review:daylight');
  handle('skip');
  assert.equal(db.medals, 0);
  assert.ok(flag('daylight'));
  assert.equal(db.streetKills, 0);
}
console.log('All three recording paths, early departure, tape repair, credits and save reload OK.');
for (const bad of [
  { slots: [92, 0, 0, 0, 0, 0] },
  { order: { item: 9, remain: 100 } },
  { visits: ['invalid'] },
  { reply: 'error' },
  { stat: [1, 2, 3] },
  { flags: ['<tag>'] },
  { place: 'constructor' }
]) {
  assert.throws(() => normalizeSave({ ...blank(), ...bad }));
}
const old = blank();
old.slots = Array(8).fill(0);
old.schema = 7;
delete old.reply;
old.seen = true;
old.coins = 93;
assert.equal(normalizeSave(old).coins, 93);
assert.equal(normalizeSave(old).slots[0], 0);
assert.equal(normalizeSave(old).reply, null);
console.log('JSON checks and previous save format OK.');
