// Both future paths are a separate preview, with real side story flags but no writes.
reset('video');
still();
assert.equal(finale.cities.length, 3);
assert.equal(finale.echoes.length, 7);
function rollUntil(predicate) {
  let max = 100;
  while (!predicate() && max-- > 0) handle('nextFilm');
  assert.ok(max > 0, 'screening became stuck');
}
for (let all of [false, true]) {
  if (all) {
    db.showLevel = 3;
    db.playhouse.film[0] = 8;
    db.hung = 3;
    for (let key of ['bell', 'mend', 'riderFriend', 'fullWin']) mark(key);
  }
  for (let demo of [true, false]) {
    const frozen = exportState(),
      hp = player.hp;
    handle('studioReel');
    handle('roll:' + (demo ? 'demo' : 'local'));
    assert.equal(mode, 'filmstrip');
    theatreKey('KeyJ');
    theatreKey('KeyA');
    assert.equal(projection.line, 0);
    rollUntil(() => projection.id === 'fork' && projection.line === finale.scenes.fork.pieces.length);
    const start = projection.history.length;
    handle('fork:invalid');
    assert.equal(start, projection.history.length);
    for (let end of ['badEnd', 'morning']) {
      if (end === 'morning') {
        handle('rewind');
        rollUntil(() => projection.line === finale.scenes.fork.pieces.length);
      }
      theatreKey(end === 'morning' ? 'Digit2' : 'Digit1');
      rollUntil(() => projection.ending === end);
      assert.equal(projection.endingLines.length, all || demo ? 7 : 0);
      rollUntil(() => projection.line === cinemaData(projection.id).pieces.length);
    }
    handle('stopFilm');
    assert.equal(mode, 'play');
    assert.equal(hp, player.hp);
    assert.equal(exportState(), frozen);
    assert.ok(!projection);
  }
}
console.log('Two endings x local/all x four flag sets, rewind, no progress changes OK');
for (let key of Object.keys(finale.scenes)) {
  const z = finale.scenes[key];
  assert.ok(z.pieces.length > 0);
  if (z.next) assert.ok(finale.scenes[z.next]);
  if (z.choices) for (const [k] of z.choices) assert.ok(finale.scenes[k]);
}
