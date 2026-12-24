reset('alley');
sim(2.2);
let crowd = foes.length,
  initialQi = player.qi;
startDojo();
assert.equal(foes.length, 1);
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
  console.log(n, player.a?.kind, foes[0].x - player.x, dojo.stage, dojo.damage, player.qi);
}
assert.equal(dojo.stage, 7);
assert.equal(db.coins, 46 + 16);
assert.equal(db.medals, 0);
assert.equal(foes[0].spar, true);
sim(2);
strike('KeyK', true);
assert.equal(player.a.kind, 'sweepkick');
sim(1);
assert.equal(player.qi, initialQi);
stopDojo();
assert.equal(foes.length, crowd);
assert.equal(dojo, null);
console.log('Training OK');
