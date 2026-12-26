// The menu, scripted preview and the free lesson all touch the real engine.
if (typeof require === 'function') {
  process.argv[2] = 'school-hall.cjs';
  require('./sim.cjs');
} else {
  function tapHall(k,n=0) {
    const code = 'Key' + k;
    down[code] = true;
    key(code);
    if (n) sim(n/60);
    down[code] = false;
    if (k === 'L') tickQiHold(player,0);
  }
  title();
  handle('begin');
  assert.equal(panel,'school');
  const original = db, place = player, before = JSON.stringify(db), save = localStorage.getItem(storeKey);
  for (const teachers of [false,true]) {
    if (teachers) schoolMenuKey('KeyJ');
    for (let i=0; i<3; i++) for (let r=0; r<(teachers ? 1 : 3); r++) {
      handle(teachers ? 'schoolForm:'+i : 'schoolNode:'+(i*3+r));
      for (let n=0; n<(i===0 && r===0 ? 103 : 131); n++) schoolDemoFrame(1/60);
      assert.equal(original,db);
      assert.equal(place,player);
      assert.equal(JSON.stringify(db),before);
      assert.equal(mode,'menu');
      assert.equal(schoolHall.demo.foes[0].hp < 99999,true, [teachers,i,r].join('/'));
      schoolMenuKey('KeyR');
      assert(schoolPracticing());
      assert.equal(db.inner,i);
      assert.equal(schoolRank(),r);
      if (teachers) assert(schoolTeacherKnown(i));
      sim(.1);
      write();
      assert.equal(localStorage.getItem(storeKey),save);
      key('Escape');
      assert.equal(db,original);
      assert.equal(JSON.stringify(db),before);
      assert.equal(localStorage.getItem(storeKey),save);
    }
  }
  handle('schoolBack');
  handle('schoolForm:1');
  handle('schoolOK');
  assert.equal(mode,'dialog');
  assert.equal(dialog.name,'opening');
  assert.deepEqual(db.schools,[false,true,false]);
  assert.equal(db.inner,1);
  handle('skip');
  assert.equal(zone,'street');
  still();
  const target = freshF('paper',54,550);
  tapHall('L'); sim(.18);
  assert.equal(grappleState.grip.f,target);
  const fight = { player, foes, live, clock, grip:grappleState.grip };
  key('KeyM'); handle('path');
  for (let n=0; n<50; n++) schoolDemoFrame(1/60);
  handle('schoolTry');
  key('KeyR'); sim(.18);
  key('KeyE'); handle('schoolBack');
  assert.equal(panel,'folio');
  handle('back');
  assert.equal(grappleState.grip,fight.grip);
  assert.equal(player,fight.player); assert.equal(foes,fight.foes);
  assert.equal(live,fight.live); assert.equal(clock,fight.clock);
  tapHall('J');sim(.33);
  assert(target.hp<550);
  // Play each of the three free lessons, one on a separate run.
  for (let form=0; form<3; form++) {
    reset('video');
    schoolLearn((form+1)%3);
    inventory('tape');
    const old=JSON.stringify(db);
    handle('schoolLesson:'+form);
    assert(schoolPracticing());
    key('KeyE'); assert(schoolPracticing());
    key('Escape'); assert.equal(panel,'tape');
    assert.equal(JSON.stringify(db),old);
    handle('schoolLesson:'+form);
    if (form===0) {tapHall('L');sim(.21);tapHall('J');sim(.31);}
    if (form===1) for (const k of 'JJKJ') {tapHall(k);sim(.23);}
    if (form===2) {tapHall('L',21);sim(.85);tapHall('J');sim(.36);}
    assert(schoolTrial.passed,'lesson '+form);
    key('KeyE');
    assert.equal(panel,'tape');
    assert.equal(zone,'video');
    assert.equal(db.inner,form);
    assert.equal(schoolRank(),0);
    assert.equal(db.coins,46);
    assert.equal(db.lesson,-1);
    assert(!schoolTeacherKnown(form));
    assert.deepEqual(db.slots,JSON.parse(old).slots);
    assert.equal(JSON.parse(localStorage.getItem(storeKey)).inner,form);
    title(); handle('begin'); assert.equal(zone,'video'); assert.equal(mode,'play');
  }
  console.log('New game, continue, nine forms, three masters, three free lessons and suspended grip OK');
}
