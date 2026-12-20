'use strict';
// A dry run at build time records 30 poses/s for each comic strip. A book never touches the real save.
// Fields per actor: sheet, cel, scale in thousandths, x, z, y offset, mirroring.
const motionProof = {};
for (const [s, [slotName, keys, rows]] of books.entries())
  for (const [i, [name]] of rows.entries()) {
    reset('alley');
    still();
    boxes = [];
    freeze = 0;
    down = {};
    moves = [];
    uid = 0;
    ambient = 0;
    const k =
      s < 6
        ? moveKeys[s][i]
        : [
            ['jab', 'round', 'hammer'],
            ['kick', 'backheel', 'sweepkick']
          ][s - 6][i];
    db.known.push(priceKey(s, i));
    db.slots[s] = i;
    db.traces = ['jab'];
    player.qi = 200;
    player.dir = 1;
    player.x = 438;
    player.y = 432;
    const air = s === 2 || s === 3,
      code = ['KeyJ', 'KeyK', 'KeyJ', 'KeyK', 'KeyU', 'KeyI', 'KeyJ', 'KeyK'][s];
    const distance =
      s === 5 || k === 'wave'
        ? 218
        : ({
            grab: 34,
            elbow: 40,
            shoulder: 72,
            drive: 76,
            meteor: 105,
            fly: 92,
            rider: 93,
            twin: 93,
            staff: 88,
            mirror: 62,
            craneKick: 82
          }[k] ?? 59);
    const f = freshF('stick', distance, 1000);
    if (['parry', 'dodge', 'blink'].includes(k)) f.a = { t: 0.406, wind: 0.65, dur: 0.97, kind: 'kick', ring: false };
    const frames = [],
      round = Math.round;
    function actorInfo(u) {
      const [a, n, r, o, d] = pose(u);
      return [a, n, round(r * 1000), round(u.x - 438), round(u.z), round(o), d * u.dir];
    }
    let fire = air ? 21 : 8,
      started = false;
    for (let t = 0; t < 100; t++) {
      if (air && t === 6) act('Space');
      if (t === fire) {
        act(code, s < 4);
        assert.equal(player.a?.kind, k === 'round' ? 'jab' : k, k + ' requires a matching input');
        started = true;
      }
      if (s === 6 && t === 24) {
        act('KeyJ');
        assert.equal(player.a.kind, k === 'round' ? 'round' : 'jab2');
      }
      sim(1 / 60);
      ambient += 1 / 60;
      if (t % 2) continue;
      let shot = shots
        .filter((a) => a.wait <= 0)
        .map((a) => [round(a.x - 438), round(a.z + (a.y - 432) * -0.55), a.d]);
      const impacts = effects
        .filter((e) => e.type === 'hit')
        .map((a) => [round(a.x - 438), round(a.z), round((8 * a.t) / a.life)]);
      const action = player.a;
      frames.push([
        actorInfo(player),
        actorInfo(f),
        shot,
        impacts,
        round(f.max - f.hp),
        action ? round(action.t * 1000) : -1,
        action?.kind === 'riposte' ? 1 : 0
      ]);
    }
    assert(started);
    assert(
      !['dodge', 'blink'].includes(k) ? f.hp < 1000 : player.hp === maxHp(),
      name + ' preview must demonstrate contact or evade'
    );
    motionProof[k] = {
      frames,
      hits: 1000 - f.hp,
      school: school(k),
      s,
      i,
      name,
      keys: s === 6 ? 'J → J' : keys,
      wind: Math.round(data[k][0] * 1000),
      base: data[k][4],
      energy: s < 4 ? (k === 'craneKick' ? 200 : 100) : s === 5 ? costs[i] : 0
    };
  }
assert.equal(Object.keys(motionProof).length, 40);
console.log(JSON.stringify(motionProof));
