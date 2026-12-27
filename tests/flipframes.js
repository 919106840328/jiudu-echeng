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
    const k = moveKeys[s][i];
    db.known.push(priceKey(s, i));
    db.slots[s] = i;
    db.traces = ['jab'];
    player.qi = 200;
    player.dir = 1;
    player.x = 438;
    player.y = 432;
    const air = s === 4,
      code = s === 0 ? 'KeyJ' : s === 1 ? 'KeyK' : s === 2 ? 'KeyJ' : s === 3 ? 'KeyK' : 'KeyL';
    const distance =
      qiCost[k] || k === 'wave'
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
        if (qiCost[k] || k === 'parry') {
          down.KeyL = true;
          heldQi = true;
          act('KeyL');
        } else act(code, s === 2 || s === 3);
        started = true;
      }
      if (qiCost[k] && t === fire + 6) {
        down.KeyL = false;
        heldQi = false;
        tickQiHold(player, 0);
        assert.equal(player.a?.kind, k, k + ' requires a matching input');
      } else if (k === 'parry' && t === fire + 18) {
        down.KeyL = false;
        heldQi = false;
      } else if (t === fire && !qiCost[k]) assert.equal(player.a?.kind, ({hundred:'jab',lowSlide:'kick'})[k]||k, k + ' requires a matching input');
      if (k === 'grab' && t === fire + 8) key('KeyJ');
      if (k === 'grab' && t === fire + 25) key('KeyK');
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
      keys: k === 'grab' ? '轻按 L → J → K' : s === 0 && k === 'jab' ? 'J → J' : keys,
      wind: Math.round(data[k][0] * 1000),
      base: data[k][4],
      energy: s >= 2 && s <= 4 ? (k === 'craneKick' ? 200 : 100) : qiCost[k] || 0
    };
  }
assert.equal(Object.keys(motionProof).length, 48);
console.log(JSON.stringify(motionProof));
