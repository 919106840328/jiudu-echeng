reset();
still();
const b = exportState();
for (let i = 0; i < 4; i++) {
  const list = planBudget(i);
  console.log(i, list.title, list.total);
  for (const r of list.rows) {
    assert.ok(r.m >= 0 && r.g >= 0 && r.m + r.g > 0);
    assert(world[r.zone]);
  }
  assert.deepEqual(list.total, list.rest);
}
assert.equal(b, exportState());
handle('till');
handle('plans');
handle('choosePlan:1');
assert.equal(panel, 'plans');
assert.equal(db.dayChoice, 1);
const old = planBudget();
assert.equal(db.coins, 46);
handle('back');
travel('comic');
door('book');
handle('slot:1');
handle('buy:1');
let newPlan = planBudget();
assert.equal(old.rest[0] - newPlan.rest[0], 14);
assert.equal(newPlan.wanted[0].name, '旋风踢');
assert.equal(db.coins, 32);
assert.equal(normalizeSave(JSON.parse(exportState())).dayChoice, 1);
assert.throws(() => normalizeSave({ ...blank(), dayChoice: 5 }));
for (let i = 0; i < 3; i++) {
  reset('street');
  still();
  db.dayChoice = i;
  settle('预算测试', 1000, 0, 50);
  foldPurse();
  const initial = planBudget();
  for (let [kind, k, j] of itineraries[i][3]) {
    if (kind === 'book') {
      travel('comic');
      door('book');
      handle('slot:' + k);
      handle('buy:' + j);
    } else {
      travel('market');
      door('store');
      if (kind === 'stock') handle('shop:' + k);
      else {
        handle('refine');
        handle('up:' + k);
      }
    }
    handle('back');
  }
  assert.deepEqual(planBudget().rest, [0, 0]);
  assert.equal(db.coins, 46 + 1000 + 800 - initial.total[0] - initial.total[1] * 16);
  assert.equal(db.medals, 0);
}
console.log('Four live budgets, discounts for owned goods and exact shop deductions OK');
