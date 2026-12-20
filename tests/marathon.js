'use strict';
// Extra soak test. 30 minutes of fixed steps across the actual seven combat streets and three difficulties.
// This test is deterministic and entered separately so it need not slow down the fast suite.
reset('street');
let inputs = 0,
  drops = 0,
  retries = 0,
  serials = 0,
  entered = 0,
  peak = { foes: 0, bits: 0, shots: 0, effects: 0, bytes: 0 };
const battlefields = districts.filter((id) => world[id].fight);
assert.equal(battlefields.length, 7);
const proof = () => {
  for (const actor of [player, ...foes]) {
    for (const key of ['x', 'y', 'z', 'hp', 'vx', 'vz']) assert.ok(Number.isFinite(actor[key]), key + ' in ' + zone);
    assert(actor.z >= 0);
  }
  assert(player.hp >= 0 && player.hp <= maxHp());
  assert(player.qi >= 0 && player.qi <= 200);
  assert(player.sp >= 0 && player.sp <= 100);
  assert(db.coins === 46 + db.lifetime.in - db.lifetime.out, JSON.stringify([zone, db.coins, db.lifetime]));
  assert(db.medals === db.lifetime.seal - db.lifetime.paid);
  assert(db.cashbook.length <= 26 && db.traces.length <= 3);
  let json = JSON.stringify(db),
    snapshot = normalizeSave({ game: saveTag, revision: 7, state: JSON.parse(json) });
  assert(snapshot.coins === db.coins && snapshot.level === db.level && snapshot.medals === db.medals);
  assert(db.level >= 1 && db.level <= 12);
  assert(db.xp >= 0 && (db.level === 12 ? db.xp === 0 : db.xp < expGoal(db.level)));
  assert(snapshot.cashbook.length === db.cashbook.length);
  assert(snapshot.slots.every((v, i) => v === db.slots[i]));
  serials++;
  peak.bytes = Math.max(peak.bytes, encodeURIComponent(json).replace(/%[a-f0-9]{2}/gi, '*').length);
};
for (let i = 0; i < 60 * 60 * 30; i++) {
  if (i % 1800 === 0) {
    down = {};
    db.challenge = entered % 3;
    travel(battlefields[entered % battlefields.length], 0, true);
    entered++;
  }
  if (mode === 'dialog') {
    handle('skip');
    drops++;
  }
  if (mode === 'menu' && panel === 'lost') {
    handle('retry');
    retries++;
  }
  if (mode === 'play') {
    let p = player;
    const target = foes
      .filter((f) => !f.dying)
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    const dx = (target?.x ?? scene.width * 0.5) - p.x,
      dy = (target?.y ?? 425) - p.y;
    down = {
      KeyD: dx > 55 || (dx > 0 && p.dir < 0),
      KeyA: dx < -55 || (dx < 0 && p.dir > 0),
      KeyW: dy < -16 && p.y > scene.min + 14,
      KeyS: dy > 16 && p.y < 487
    };
    if (i % 11 === 0) {
      down.KeyL = p.qi >= 100 && Math.random() < 0.66;
      const move = pick(['KeyJ', 'KeyJ', 'KeyK', 'KeyJ', 'KeyK', 'KeyU', 'KeyI', 'Space']);
      key(move);
      inputs++;
    }
    if (i % 720 === 0 && db.points > 0) {
      let at = pick([0, 1, 2, 3, 4, 5]);
      key('KeyB');
      handle('add:' + at);
      handle('back');
    }
    if (i % 3300 === 50 && db.coins > 30) {
      // Switch to another street via an ordinary travel call; use a real point-of-sale handler for the transaction.
      travel('noodle');
      inventory('food');
      handle('get:0');
      handle('eat:0');
      handle('back');
      travel(battlefields[entered % 7]);
    }
  }
  sim(1 / 60);
  if (i % 120 === 0) proof();
  peak.foes = Math.max(peak.foes, foes.length);
  peak.bits = Math.max(peak.bits, bits.length);
  peak.effects = Math.max(peak.effects, effects.length);
  peak.shots = Math.max(peak.shots, shots.length);
}
proof();
assert(inputs > 6000);
assert(peak.bytes < 131072);
console.log(
  JSON.stringify({
    seconds: 1800,
    steps: 108000,
    entered,
    inputs,
    drops,
    retries,
    serials,
    peak,
    level: db.level,
    earned: db.lifetime.in,
    spent: db.lifetime.out,
    kos: db.lifetime.hero,
    coins: db.coins,
    medals: db.medals
  })
);
