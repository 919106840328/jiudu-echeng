// Run directly or as a suite with tests/sim.cjs. The second pass runs in
// the adventure VM with the regular damage, loot, transition and save code.
if (typeof module === 'object') {
  process.argv[2] = 'school-growth.cjs';
  require('./sim.cjs');
} else {
  const begin = (i = 0, place = 'street') => {
    reset(place);
    still();
    assert(schoolLearn(i));
  };
  const hit = (f, fields = {}, damage = 10000) => {
    chainTime = 0;
    const a = { kind: 'jab', dir: 1, style: db.inner, falls: new Set(), ...fields };
    applyDamage(f, damage, a, 0);
    return a;
  };
  const downOne = (fields, hp = 1) => hit(freshF('paper', 48, hp), fields);
  const three = (a, b, c) => { downOne(a); downOne(b); downOne(c); };

  reset();
  still();
  assert.equal(storeKey, 'jiudu.echeng.07');
  assert.equal(schoolRank(), -1);
  assert.equal(db.slots[5], 4);
  assert(known(5, 4) && known(5, 1));
  const initial = [...db.slots];
  assert(!schoolEquip(2) && !schoolLearn(3) && !schoolLearn(-1));
  assert(schoolLearn(0) && schoolLearn(1) && schoolEquip(0));
  assert(!schoolEquip() && !schoolEquip('1') && !schoolEquip(-1));
  assert.deepEqual(db.slots, initial);
  assert.equal(schoolRank(), 0);
  assert.equal(schoolRank(2), -1);
  hit(freshF(), {}, 0);
  assert.equal(schoolStatus().current, null);
  three({ beat: 1 }, { beat: 2 }, { wallBreak: true });
  assert.equal(schoolSettle(), null, 'a completed wave cannot pay twice');
  assert.equal(db.master[0], 3);
  assert.deepEqual(schoolStatus().last.skills, ['擒摔', '初战']);
  assert.equal(db.lifetime.study, 39, 'three ordinary kills and no extra cultivation XP');
  gather();
  assert.equal(db.coins, 46 + 12);
  three();
  assert.equal(schoolStatus().last.earned, 1);
  three({ rush: 'shoulder' }, { rush: 'shoulder' });
  assert.equal(schoolRank(), 1);
  assert.equal(db.master[0], 6);
  assert(!schoolTeacherKnown(0));
  three({ rush: 'shoulder' }, { beat: 3 }, { kind: 'elbow' });
  assert.equal(schoolStatus().last.earned, 3);
  assert.equal(schoolStatus().last.skills.length, 2);
  assert.deepEqual(db.schoolCleared, ['street']);

  // Delayed hits keep their owner's style. Overkill cannot outweigh the
  // actual damage dealt, and ties retain the first participant.
  downOne({ style: 1, fromAir: true }, 8);
  downOne({ style: 0, beat: 1 }, 1);
  downOne({ style: 0 }, 2);
  assert.equal(schoolStatus().last.owner, 1);
  assert.equal(db.master[1], 2);
  downOne({ style: 1 }, 2);
  downOne();
  downOne();
  assert.equal(schoolStatus().last.owner, 1);

  for (let i = 0; i < 3; i++) {
    begin(i);
    db.master[i] = 23;
    three();
    assert.equal(schoolRank(), 2);
    assert.equal(schoolStatus().last.earned, 1);
    assert.equal(db.extra[[0, 1, 4][i]], 1);
    assert(!schoolTeacherKnown(i));
    read();
    assert.equal(schoolStatus().last, null);
    assert.equal(db.master[i], 24);
    assert.deepEqual(db.schoolCleared, ['street']);
    three();
    assert.equal(schoolStatus().last.earned, 0);
    assert.equal(db.extra[[0, 1, 4][i]], 1);
  }
  assert(schoolLearn(1));
  downOne({ style: 2 }, 20);
  downOne({ fromAir: true });
  downOne();
  assert.deepEqual(db.master, [0, 2, 24]);
  downOne({ style: 2 }, 20);
  downOne({ indirect: true, fromAir: true });
  downOne();
  assert.deepEqual(db.master, [0, 2, 24], 'no free training for a passive bystander');

  begin(2);
  downOne({ ranged: true });
  downOne({ relay: true });
  assert.equal(schoolStatus().current.defeated, 2);
  assert.equal(schoolSettle(), null);
  kill(freshF('paper'), true);
  assert.equal(schoolStatus().current.defeated, 2, 'traffic does not train');
  read();
  assert.equal(schoolStatus().current, null);
  assert.deepEqual(db.schoolCleared, []);
  downOne();
  travel('alley');
  assert.equal(schoolStatus().current, null);
  downOne();
  startDojo();
  assert(!schoolLearn(1) && !schoolEquip(2));
  onMasterHit({ ranged: true }, foes[0], 30);
  stopDojo();
  assert.equal(schoolStatus().current.defeated, 1);
  write();
  const savedText = localStorage.getItem(storeKey);
  const home = schoolCapture();
  schoolSetup({ form: 0, rank: 2, teacher: false, auto: true });
  assert(!schoolLearn(2));
  hit(foes[0], { beat: 1 }, 1);
  assert.equal(schoolStatus().current, null);
  write();
  assert.equal(localStorage.getItem(storeKey), savedText);
  schoolRestore(home);
  assert.equal(schoolStatus().current.defeated, 1);
  lose();
  assert.equal(schoolStatus().current, null);
  assert.equal(db.master[2], 0);

  begin(0, 'alley');
  phase = 'boss';
  three();
  assert.equal(db.master[0], 0, 'boss helpers cannot complete a round');
  hit(freshF('cutter'));
  assert.equal(schoolStatus().last.goal, 1);
  assert.equal(db.master[0], 2);
  begin(1, 'tower');
  phase = 'test';
  for (const count of [3, 4, 1]) {
    nextSpawn = 0;
    summon();
    const group = foes.filter(f => !f.dying);
    assert.equal(group.length, count);
    for (const f of group) hit(f);
    assert.equal(schoolStatus().last.goal, count);
    assert.equal(schoolStatus().current, null);
  }
  assert.equal(db.master[1], 4);

  const legacy = blank();
  delete legacy.schools;
  delete legacy.schoolCleared;
  legacy.inner = 2;
  legacy.master = [6, 18, 42];
  legacy.known = ['2-8', '3-4', '5-11', '5-1', '5-4'];
  legacy.practice = [5, 2, 1];
  legacy.slots = [0, 0, 8, 4, 0, 11];
  legacy.extra = [3, 2, 0, 0, 1, 0];
  legacy.builds[0] = { s: legacy.slots, a: [0, 2], h: 0 };
  db = normalizeSave({ game: saveTag, revision: 8, state: legacy });
  assert.equal(db.inner, 2);
  assert.deepEqual(db.schools, [true, true, true]);
  assert.deepEqual(db.master, [0, 6, 24]);
  for (const k of ['known', 'practice', 'slots', 'extra', 'builds']) assert.deepEqual(db[k], legacy[k]);
  assert.deepEqual(normalizeSave(JSON.parse(exportState())), db, 'migration is idempotent');
  const partial = normalizeSave({ ...legacy, master: [17, 41, 5] });
  assert.deepEqual(partial.master, [5, 23, 0]);
  assert.deepEqual(partial.schools, [true, true, false]);
  assert.equal(partial.inner, 1);
  db = normalizeSave({ ...legacy, master: [1, 4, 2], slots: [0, 0, 0, 0, 0, 0], known: [] });
  assert.deepEqual(db.schools, [false, true, false]);
  assert.equal(db.slots[5], 0, 'retains the previous selection');
  assert(known(5, 4) && known(5, 1));
  for (const bad of [
    { schools: [false, 1, false] }, { schools: [true] }, { master: [1, 0, 0] },
    { master: [0, 25, 0] }, { schoolCleared: ['not-a-street'] }
  ]) assert.throws(() => normalizeSave({ ...db, ...bad }));
  console.log('Schools: street, boss, tower, carryover, trial isolation, save migration and one-time rewards OK');
}
