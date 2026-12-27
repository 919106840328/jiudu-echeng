reset();
still();
const results = [];
for (let [s, keys] of moveKeys.entries()) {
  for (let [i, k] of keys.entries()) {
    reset();
    still();
    let t = freshF('stick', 52, 500);
    db.slots[s] = i;
    player.qi = 200;
    if (s === 4) {
      strike('Space');
      sim(0.125);
    }
    const prev = player.qi;
    if (k === 'parry') {
      /* started below while holding qi */
    } else if (s === 2) strike('KeyJ', true);
    else if (s === 3) strike('KeyK', true);
    else if (s === 4) strike('KeyL');
    else if (s === 5 && qiCost[k]) holdShot(0.3);
    else if (s === 5 && k !== 'grab') holdShot(0.2);
    else if (s === 5) strike('KeyL');
    else strike(s === 1 ? 'KeyK' : 'KeyJ');
    if (k === 'parry') {
      down.KeyL = true;
      heldQi = true;
      act('KeyL');
      sim(0.12);
      hurtP(10, t.x);
      down.KeyL = false;
      heldQi = false;
      tickQiHold(player, 0);
      assert.equal(player.a?.kind, 'riposte');
    } else if(k==='hundred')assert(player.a?.flurry);
    else if(k==='lowSlide')assert(player.a?.slide);
    else assert.equal(player.a?.kind,k);
    const started=player.a;
    if (s >= 2 && s <= 4) assert.equal(player.qi, k === 'craneKick' ? 0 : 100);
    if (qiCost[k]) assert.ok(player.qi < prev - 20);
    for (let j = 0; j < 66; j++) {
      sim(1 / 60);
      draw();
    }
    if (k === 'grab') {
      assert.equal(grappleState.grip?.f, t);
      strike('KeyK');
      sim(0.7);
      assert(!grappleState.grip && !t.flight);
    }
    if(k==='hundred')assert(started.hit.has(t.id)&&started.late.has(t.id),'one J lands twice');
    const dmg = 500 - t.hp;
    results.push(k + ' ' + dmg);
    if (!['dodge', 'blink', 'parry'].includes(k)) assert.ok(dmg > 0, 'did not hit ' + k);
  }
}
console.log('Move check', results.join(' / '));
for (let n = 3; n <= 6; n++) {
  reset();
  still();
  player.qi = 100;
  db.slots[3] = moveKeys[3].indexOf('spin');
  for (let i = 0; i < n; i++) freshF('stick', i % 2 ? 45 : -45, 88);
  strike('KeyK', true);
  sim(1);
  gather();
  let k = n >= 5 ? 2 : 1;
  assert.equal(db.medals, 0);
  assert.equal(db.record, n);
  assert.equal(db.coins, 46 + 10 * Math.min(3, n - 2) + 16);
  assert.equal(db.food[2], 1 + k);
  assert.equal(db.food[n === 3 ? 1 : 0], k + 1);
}
console.log('3 to 6 falls OK');
for (let w of Object.keys(world)) {
  reset(w);
  for (let d of [...doors]) {
    travel(w, 0, true);
    still();
    door(d.target);
    assert.equal(walkTo, null, 'walk to ' + d.target);
    if (world[d.target]) assert.equal(zone, d.target, 'zone ' + d.target);
    else assert.ok(mode !== 'play', w + ' ' + d.target + ' ' + panel + '/' + mode);
  }
}
console.log('13 zones OK');
for (let v of ['alley', 'red', 'wharf', 'pier', 'foodlane', 'street', 'market']) {
  reset(v);
  for (let k = 0; k < 5; k++) {
    for (let q of foes) {
      q.hp = 0;
      q.dying = 0.1;
    }
    nextSpawn = 0;
    sim(0.5);
    assert.ok(foes.length > 0);
  }
  nextSpawn = live + 4;
  let prev = foes.length;
  sim(0.15);
  assert.equal(prev, foes.length);
}
console.log('Respawns OK');
reset('tower');
handle('challenge');
handle('skip');
sim(1.5);
let count = 0;
for (let i = 0; i < 3; i++) {
  assert.equal(foes.length, [3, 4, 1][i]);
  for (let q of foes) {
    q.hp = 0;
    kill(q);
  }
  sim(2.3);
  count++;
}
assert.ok(db.feather && db.owned.includes(4));
handle('skip');
handle('challenge');
handle('skip');
sim(1.5);
assert.ok(foes.length);
player.x = foreground.tower[0] * scene.width;
down.KeyS = true;
sim(1.1);
down.KeyS = false;
assert.equal(zone, 'market');
console.log('Tower win and abandon OK');
reset('noodle');
door('food');
for (let i = 0; i < 3; i++) {
  handle('eat:' + i);
  assert.equal(db.extra[foodPoint[i]], 1);
}
for (let i = 0; i < 3; i++) {
  handle('share');
}
assert.equal(db.hung, 3);
assert.equal(db.medals, 0);
assert.ok(db.coins >= 16);
handle('back');
travel('soup');
assert.ok(!db.menus.includes('soup'));
door('food');
handle('back');
handle('phone');
handle('order:5');
assert.ok(db.order);
let coins = db.coins;
handle('phone');
handle('order:0');
assert.equal(coins, db.coins);
assert.equal(db.order.item, 5);
handle('back');
sim(8);
write();
read();
assert.ok(db.order);
sim(3);
assert.equal(db.food[5], 1);
assert.equal(db.order, null);
travel('qin');
door('xu');
handle('skip');
door('xu');
handle('feed');
handle('skip');
assert.ok(flag('feed'));
assert.equal(db.food[5], 0);
travel('alley');
door('cat');
handle('skip');
travel('comic');
door('bell');
assert.ok(db.owned.includes(8));
handle('skip');
inventory('charm');
handle('wear:0');
handle('wear:8');
assert.equal(fee(), 0);
assert.equal(deliveryTime(), 7);
handle('back');
door('video');
door('tape');
handle('learn:0');
assert.equal(db.lesson, 0);
handle('back');
travel('street');
still();
let t = freshF('stick', 47, 500);
// One real clinch into a short punch, without replacing the equipped art.
const previousPunch = db.slots[2];
down.KeyL = true;
heldQi = true;
key('KeyL');
sim(0.065);
down.KeyL = heldQi = false;
tickQiHold(player, 0);
sim(0.14);
assert.equal(grappleState.grip?.f, t);
strike('KeyJ');
sim(0.28);
assert.ok(known(2, 4));
assert.equal(db.slots[2], previousPunch);
assert.equal(db.lesson, -1);
assert.equal(db.extra[0], 1);
console.log('Growth, quests, phone and reload OK');
