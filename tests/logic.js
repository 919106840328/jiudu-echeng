for (let i = 0; i < 4; i++) {
  for (let avoid of [false, true]) {
    reset();
    still();
    let p = player;
    p.y = 390;
    let f = freshF('stick', -122);
    f.stun = 5;
    let start = p.hp;
    p.acc = [];
    db.acc = [];
    arrive(i, 390, -1);
    let r = vehicle;
    r.t = 0;
    r.x = p.x + r.w / 2 + 9 + 0.369 * r.v;
    if (avoid) strike('Space');
    sim(i === 0 ? 3.5 : 1.1);
    assert.ok(f.hp < 999, 'hurt hostile ' + i);
    assert.equal(p.hp === start, avoid, 'vehicle jump ' + i);
    assert.equal(db.jumped.includes(i), avoid);
  }
}
console.log('All vehicles jumped at base stats. All damaged P+foe in collision tests.');
for (let id = 0; id < 3; id++) {
  reset('noodle');
  startRun(id);
  for (const step of streetRoute(zone, jobs[id].zone)) {
    if (step.key === 'W') door(step.to);
    else {
      if (step.key === 'S') player.x = step.x * scene.width;
      const origin = zone, code = 'Key' + step.key;
      down[code] = true;
      for (let frame = 0; frame < 600 && zone === origin; frame++) sim(1 / 60);
      down[code] = false;
      releaseStreetKey(code);
      assert.equal(zone, step.to);
    }
  }
  door(jobs[id].target);
  console.log('delivery', id, zone, mode, panel, db.times[id], gradeRun(jobs[id], db.times[id]), race, player.hp);
  assert.ok(db.times[id]);
  assert.ok(known(4, moveKeys[4].indexOf('twin')));
}
reset();
still();
let f = freshF('stick', 48, 500);
for (let [n, d] of [
  ['KeyJ', 0.21],
  ['KeyJ', 0.21],
  ['KeyK', 0.18],
  ['Space', 0.075],
  ['KeyJ', 0.17],
  ['KeyJ', 0.17],
  ['KeyK', 0.2]
]) {
  strike(n);
  sim(d);
  console.log(n, player.a?.kind, player.z | 0, player.airCount, f.hp, f.z | 0, (f.x - player.x) | 0, chain);
}
reset();
still();
player.qi = 200;
let t = freshF('stick', 82);
grant('staff');
strike('KeyJ', true);
sim(0.8);
console.log('staff', t.hp, player.qi);
reset();
still();
player.qi = 200;
t = freshF('stick', 91);
grant('twin');
strike('Space');
sim(0.16);
strike('KeyL');
sim(0.75);
console.log('twin', t.hp, player.qi);
reset();
still();
assert.equal(heldArt(), 'beam');
assert(known(5,1) && known(5,2));
t = freshF('stick', 120);
grant('chord');
assert.equal(heldArt(), 'chord');
holdShot(0.3);
sim(0.95);
console.log('chord', t.hp, player.qi);
reset('street');
sim(2.3);
let firstID = foes[0].id;
door('noodle');
assert.equal(zone, 'noodle');
assert.equal(db.menus.length, 0);
door('food');
assert.equal(panel, 'food');
assert.equal(db.menus[0], 'noodle');
handle('back');
handle('phone');
handle('order:0');
assert.equal(db.coins, 36);
assert.equal(db.order.item, 0);
sim(2);
down.KeyS = true;
sim(1.1);
down.KeyS = false;
assert.equal(zone, 'street');
assert.ok(foes.find((f) => f.id === firstID));
travel('qin');
sim(10);
assert.equal(db.delivered, 1);
assert.equal(db.food[0], 2);
assert.equal(db.order, null);
console.log('order and area memory OK');
reset('noodle');
door('ledger');
handle('skip');
travel('alley');
door('print');
handle('skip');
travel('pier');
door('ticket');
handle('skip');
assert.equal(db.pages, 3);
travel('qin');
door('xu');
handle('skip');
travel('pier');
door('man');
assert.ok(db.reunited);
handle('skip');
console.log('non-combat path OK');
reset('red');
for (let [z, k, i] of [
  ['red', 'disc', 1],
  ['wharf', 'boat', 0],
  ['foodlane', 'stage', 2]
]) {
  travel(z);
  door(k);
  handle('respond:' + i);
  handle('back');
}
assert.equal(db.scores.length, 3);
travel('qin');
for (const kind of ['strings', 'full', 'tiles']) {
  handle('playMini:' + kind);
  if (kind !== 'tiles')
    for (const n of mini.notes) {
      sim(n.time - mini.elapsed);
      miniTap(n.lane);
    }
  else
    for (let i = 0; i < 18; i++) {
      miniTap(mini.tiles[mini.hits]);
      sim(0.3);
    }
  sim(1.6);
  assert.equal(panel, 'result');
  console.log(kind, db.fullBest, db.qinBest, db.inkBest, mode, panel);
  handle('back');
}
assert.ok(known(5, moveKeys[5].indexOf('chord')));
assert.equal(db.inkBest, 18);
console.log('Minigame scores OK');
