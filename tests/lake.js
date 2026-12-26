// Verify the secret starts in-world, using the same motion as combat, with no farming.
reset('street');
still();
const arm = moveKeys[5].indexOf('mirror');
assert(arm > 0);
assert(!known(5, arm));
assert.equal(lakeInvitation(), '');
for (const c of ['KeyJ', 'KeyJ', 'KeyK']) {
  strike(c);
  sim(0.35);
}
assert.deepEqual(lastThree(), ['jab', 'jab2', 'launch']);
assert.deepEqual(normalizeSave(JSON.parse(exportState())).traces, lastThree());
assert.throws(() => normalizeSave({ ...blank(), traces: ['bad'] }));
travel('qin');
door('strings');
handle('silver');
assert.equal(panel, 'gameGuide');
mark('bell');
assert.ok(lakeInvitation().includes('铜铃'));
mark('fullWin');
handle('silver');
assert.equal(panel, 'silver');
handle('beginMoon');
handle('skip');
assert(lake);
assert.equal(player.hp, 110);
const until = (fn) => {
  for (let i = 0; i < 300; i++) {
    if (fn()) return;
    sim(1 / 60);
    draw();
  }
  throw Error('moon did not advance');
};
until(() => lake.hit > 0);
assert.equal(lake.i, 0);
assert.equal(player.hp, 110);
until(() => lake.wait <= 0 && lake.locked && !lake.done);
strike('Space');
until(() => lake.i === 1);
assert.equal(lake.i, 1);
until(() => lake.wait <= 0 && lake.locked && !lake.done);
down.KeyS = true;
sim(0.35);
down.KeyS = false;
until(() => lake.i === 2);
assert.equal(lake.i, 2);
until(() => lake.wait <= 0 && lake.q > 0.8 && !lake.done);
db.slots[5] = moveKeys[5].indexOf('dodge');
db.known.push(priceKey(5, db.slots[5]));
strike('KeyL');
until(() => !lake);
assert.equal(mode, 'dialog');
handle('skip');
assert.equal(db.coins, 66 + 16);
assert.equal(db.medals, 0);
assert.equal(db.lifetime.study, 48);
assert(known(5, arm));
assert.equal(db.slots[5], arm);
assert(flag('mirrorWon'));
door('strings');
handle('silver');
handle('easyMoon');
assert.ok(lake.slow);
handle('leaveMoon');
assert.equal(lake, null);
door('strings');
handle('silver');
handle('beginMoon');
for (let j = 0; j < 3; j++) {
  until(() => lake.wait <= 0 && lake.locked && !lake.done);
  strike('Space');
  until(() => lake.i === j + 1);
}
until(() => !lake);
assert.equal(db.coins, 66 + 16);
assert.equal(db.medals, 0);
door('strings');
handle('silver');
handle('beginMoon');
travel('pier');
assert.equal(lake, null);
console.log(
  'Moon Lake: three real attack impressions, miss, jump, lane, dodge, slow, exit and one-time story grant OK'
);
still();
player.skill = 0;
player.dir = 1;
const x = player.x;
const target = freshF('paper', 63, 90),
  behind = freshF('shade', -81, 115);
holdShot(0.2);
sim(0.18);
assert.equal(target.hp, 90);
sim(0.08);
assert.equal(target.hp, 62);
assert.equal(behind.hp, 115);
assert.ok(x - player.x > 111);
assert.ok(player.qi >= 100);
assert.equal(db.master[1], 0, 'mirror contact is not a cleared round');
assert.equal(db.master[0], 0);
sim(0.7);
assert.equal(target.hp, 62);
console.log('Reflection stayed at the original position, hit exactly once, respected source kick and depth');
