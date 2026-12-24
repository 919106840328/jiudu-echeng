reset('noodle');
still();
function testPay(i, t, pay, seals = 0) {
  let before = db.coins,
    m = db.medals;
  startRun(i);
  race.t = t;
  finishRun();
  assert.equal(db.coins - before, pay + seals * 16);
  assert.equal(db.medals, 0);
  db = normalizeSave(JSON.parse(exportState()));
  resume();
}
testPay(0, 22, 9);
testPay(0, 6, 8 + 15);
assert.equal(db.repeatMask, 1);
testPay(0, 6, 8);
testPay(0, 8, 5);
testPay(0, 17, 3);
testPay(1, 15, 16);
testPay(2, 26, 9, 2);
testPay(1, 11, 12 + 8);
assert.equal(countRoutes(), 2);
startRun(2);
tickRun(80);
assert.equal(countRoutes(), 2);
testPay(2, 8, 11 + 15 + 12, 1);
assert.equal(countRoutes(), 0);
testPay(2, 8, 11);
testPay(1, 6, 12);
testPay(0, 6, 8 + 12, 1);
assert.equal(db.repeatMask, 0);
assert.throws(() => normalizeSave({ ...blank(), repeatMask: 7 }));
console.log('Repeat orders: rank difference paid once, three different runs grant a fresh bonus and survive reload');
