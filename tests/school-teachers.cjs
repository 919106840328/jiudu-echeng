// Runs independently or via the same VM as all other formal gameplay tests.
if (typeof require === 'function') {
  process.argv[2] = 'school-teachers.cjs';
  require('./sim.cjs');
} else {
  const owns = id => {
    const s = moveKeys.findIndex(row => row.includes(id));
    return known(s, moveKeys[s].indexOf(id));
  };
  const leaveStory = () => {
    if (mode === 'dialog') handle('skip');
    if (mode === 'menu') handle('back');
    assert.equal(mode, 'play');
  };
  const at = target => {
    const d = doors.find(d => d.target === target);
    assert(d, target);
    interact(d);
  };
  const joint = () => JSON.stringify([db.schools, db.master, db.slots, db.acc, db.extra, db.coins, db.inner, db.builds]);
  function receive(i) {
    const t = schoolTeachers[i];
    assert(!owns(t.id));
    const before = joint(), n = db.known.length;
    at(t.point);
    assert.equal(panel, 'mentor' + i);
    handle('back');assert(!owns(t.id));
    at(t.point);handle('mentor:' + i);
    assert.equal(mode, 'dialog');
    assert(owns(t.id));assert(owns(['uproot','cloudkick','echocharge'][i]));
    assert.equal(db.known.length, n + 2);
    leaveStory();
    at(t.point);assert.notEqual(panel, 'mentor' + i);
    assert(!schoolAcceptTeacher(i));leaveStory();
    assert.equal(joint(), before);assert.equal(db.known.length, n + 2);
    const saved = normalizeSave(JSON.parse(JSON.stringify(db)));
    assert.deepEqual(saved.known.slice().sort(), db.known.slice().sort());
  }
  reset('alley');still();
  assert.equal(moveKeys.flat().filter(id=>schoolSource(id)).length,48);
  for(const t of schoolTeachers){
    assert(!owns(t.id));assert(!t.ready());assert(schoolSource(t.id).includes(world[t.place].name));
  }
  at('post');handle('mentor:0');assert(!owns('gate'));leaveStory();
  at('print');leaveStory();assert(flag('print'));
  receive(0);
  travel('foodlane');still();
  at('lantern');leaveStory();assert(!owns('swallow'));
  at('stage');handle('respond:2');leaveStory();assert(db.scores.includes('stage'));
  at('lantern');leaveStory();assert(owns('wheelFire'));
  receive(1);
  travel('qin');still();
  at('xu');leaveStory();assert(flag('record'));assert(!schoolTeachers[2].ready());
  travel('wharf');still();at('boat');handle('respond:0');leaveStory();
  travel('qin');still();receive(2);
  assert.equal(db.master.join(), '0,0,0');
  console.log('OK · three optional teachers at zero mastery, existing quest rewards, cancel, save and re-entry');

  reset('video');still();at('tape');
  const coins=db.coins;
  handle('learn:2');assert.equal(db.lesson,2);assert.equal(db.coins,coins);
  handle('learn:0');assert.equal(db.coins,coins-10);
  handle('learn:2');assert.equal(db.coins,coins-10);assert.equal(db.lesson,2);
  handle('learn:1');assert.equal(db.coins,coins-20);
  handle('learn:0');assert.equal(db.coins,coins-20);
  handle('back');travel('street');still();
  const f=freshF(), noChange=joint();
  schoolLessonHit({normal:true}, f);schoolLessonCatch({});assert(!owns('elbow'));
  schoolLessonHit({beat:true}, {spar:true});schoolLessonHit({beat:true}, {schoolDummy:true});
  schoolLessonHit({beat:true,indirect:true}, f);schoolLessonHit({beat:true,demo:true},f);
  assert(!owns('elbow'));assert.equal(joint(),noChange);
  schoolClearLesson();schoolLessonCatch(f);assert(!owns('elbow'));
  const learn=(i)=>{inventory('vhs');handle('learn:'+i);handle('back')};
  const punch={kind:'jab',normal:true};
  db.practice[0]=3; // Old partial progress must allow a real completion.
  schoolLessonHit(punch,f);schoolLessonCatch(f);
  assert(owns('elbow'));assert.equal(db.lesson,-1);
  const earned=joint();learn(0);assert.equal(db.lesson,-1);
  schoolLessonHit({beat:true}, f);assert.equal(joint(),earned);
  learn(1);schoolLessonHit(punch,f);assert(!owns('rider'));
  schoolLessonHit({kind:'airK',leg:true,normal:true},f);assert(owns('rider'));
  learn(2);schoolLessonHit({ranged:true},f);
  live+=3.1;schoolLessonHit(punch,f);assert(!owns('triple'));
  schoolLessonHit({ranged:true},f);schoolLessonHit(punch,f);assert(owns('triple'));
  assert.equal(db.practice.join(),'1,1,1');assert.equal(db.coins,coins-20);
  console.log('OK · any first tape, continuation, one live action, sparring isolation, timing and old partial progress');

  reset('video');still();at('tape');handle('learn:1');handle('back');travel('street');still();freshF('stick',49,500);
  strike('Space');sim(.12);strike('KeyK');sim(.35);
  assert(owns('rider'));
  reset('video');still();at('tape');handle('learn:2');handle('back');travel('comic');still();at('book');
  handle('slot:5');handle('buy:3');handle('back');travel('street');still();
  const foe=freshF('stick',74,500);
  holdShot(.31);sim(.6);assert(foe.hp<500);
  foe.x=player.x+44;foe.z=foe.vz=foe.knock=0;foe.y=player.y;
  strike('KeyJ');sim(.32);assert(owns('triple'));
  console.log('OK · jump kick and charged qi into a punch with gameplay controls');
}
