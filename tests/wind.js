// Desktop/phone use the same tick logic; the lesson does not equip or consume a real item.
reset('alley');
still();
player.qi = 78;
db.slots[5] = 2;
db.known.push('5-2');
startDojo();
key('KeyT');
assert.equal(dojo.lesson, 'wind');
assert.equal(equippedIndex(5), moveKeys[5].indexOf('dodge'));
function waitForFlash() {
  const f = foes[0];
  for (let i = 0; i < 260; i++) {
    if (imminentHit(player, f)) return f;
    sim(1 / 60);
  }
  throw Error('Practice cue absent');
}
function answer(k) {
  const f = waitForFlash();
  strike('KeyL');
  assert.ok(player.a.evasion);
  sim(0.2);
  assert.equal(player.dir, Math.sign(f.x - player.x));
  strike(k);
  sim(0.21);
  assert.ok(dojo.passed);
  assert.ok(f.stun > 0);
  assert.equal(db.precise, 0);
}
answer('KeyJ');
assert.equal(db.xp, 15);
sim(1);
answer('KeyK');
assert.equal(dojo.passed, 2);
assert.equal(db.xp, 15);
assert.ok(flag('windClass'));
assert.deepEqual(db.master, [0, 0, 0]);
switchLesson();
assert.equal(equippedIndex(5), 2);
stopDojo();
assert.equal(player.qi, 78);
console.log('Dojo perfect evasion, two follow-ups, one-time grant and restoration OK');
function dodgeChord() {
  down.KeyL = true;
  key('KeyL');
  key('Space');
  down.KeyL = false;
  tickQiHold(player, 0);
  sim(1 / 60);
  assert.equal(player.a?.kind, 'dodge');
}
function scenario(lag, kind = 'stick', dy = 0, x = 500, a = {}) {
  reset();
  still();
  player.x = x;
  player.y = 390;
  player.dir = 1;
  db.slots[5] = moveKeys[5].indexOf('dodge');
  db.known.push(priceKey(5, db.slots[5]));
  let f = freshF(kind, 55);
  f.y += dy;
  f.a = { wind: 0.65, dur: 1, t: 0.65 - lag, kind: 'kick', ...a };
  f.dir = -1;
  return f;
}
for (let [lag, kind, dy, x, a] of [
  [0.151, 'stick'],
  [0.17, 'paper'],
  [0.08, 'stick', 40],
  [0.1, 'cutter', 0, 500, { ring: true }],
  [0.09, 'crane', 0, 500, { long: true }]
]) {
  scenario(lag, kind, dy, x, a);
  dodgeChord();
  assert.equal(player.wind, null);
  assert(!player.a.evasion);
  assert.equal(db.precise, 0);
}
for (const input of ['KeyJ', 'KeyK']) {
  const f = scenario(0.13, 'stick');
  const original = player.hp;
  dodgeChord();
  assert.ok(player.wind);
  assert.equal(db.precise, 1);
  assert.ok(Math.abs(player.qi - 126) < 1);
  sim(0.15);
  strike(input);
  sim(0.145);
  assert.equal(player.hp, original);
  assert.ok(player.qi > 90);
  assert.equal(player.dir, -1);
  if (input === 'KeyK') {
    assert.equal(f.hp, 978);
    assert(f.z > 0);
    strike('Space');
    sim(0.1);
    assert.ok(player.z > 0);
  } else {
    assert.equal(f.hp, 974);
    assert.equal(player.combo, 1);
  }
  assert.equal(db.lifetime.in, 0);
  assert.equal(normalizeSave(JSON.parse(exportState())).precise, 1);
}
let atWall = scenario(0.09, 'paper', 0, 1090);
dodgeChord();
sim(0.17);
strike('KeyJ');
sim(0.19);
assert.equal(player.dir, 1);
assert.equal(atWall.hp, 974);
assert.ok(player.x < atWall.x);
scenario(0.1);
dodgeChord();
sim(0.8);
strike('KeyJ');
assert(!player.a.counter);
console.log('9 frames, real contact bounds, no ranged or shock exploitation, expiry and wall fallback OK');
