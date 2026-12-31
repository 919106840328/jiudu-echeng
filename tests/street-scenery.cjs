// Adventure bindings, visit lifecycle and collision times. Only actor positions,
// the unlocked equipment and the initial school are fixtures.
if(typeof require==='function'){
  process.argv[2]='street-scenery.cjs';
  require('./sim.cjs');
}else (()=>{
  for(const name of ['ironFace','ironTrainer','ironReact','hero','bridge','hold23','hurt23','receivers','dishes'])
    images[name]={width:1672,height:941};
  const frames=n=>{for(let i=0;i<n;i++){sim(1/60);if(mode==='play')draw()}};
  function press(k){
    const code=k==='Space'?k:'Key'+k;
    adventureGrip.direction(code,true);down[code]=true;key(code);
  }
  function release(k){
    const code=k==='Space'?k:'Key'+k;
    adventureGrip.direction(code,false);down[code]=false;
    if(code==='KeyL')tickQiHold(player,0);
  }
  function tap(k){press(k);release(k)}
  function face(dir,k){for(const d of dir)press(d);tap(k);for(const d of dir)release(d)}
  function walk(dir,n){for(const d of dir)press(d);frames(n);for(const d of dir)release(d)}
  function visit(where='wharf',school=0){
    reset(where);still();
    db.schools[school]=true;db.inner=school;
    assert.equal(schoolRank(),0);
    assert(streetScenery.active());
  }
  function stand(x,y,d=1){Object.assign(player,{x,y,dir:d})}
  function wood(i=0){
    const b=boxes[i];stand(b.x-57,b.y);tap('L');frames(13);
    assert(b.gripped);assert.equal(streetCargo.walkRate(b),0);
    frames(5);assert(streetCargo.walkRate(b)>0);
    assert.equal(player.cargo,b);assert(b.gripped);return b;
  }
  for(const school of [0,1,2]){
    visit('alley',school);stand(streetRack.x-59,369);
    const f=freshF('paper',58,110);
    tap('L');frames(13);assert.equal(grappleState.grip.f,f);
    walk('W',5);assert.equal(grappleState.grip.faceY,-1);
    face('W','K');frames(12);assert(f.flight.free&&f.flight.streetRack);
    frames(25);assert.equal(streetScenery.state.snag,f);
    assert(f.embed&&f.crater.streetRack&&targetA(true)===f);
    tap('J');frames(36);
    assert(streetScenery.state.cut&&!f.embed&&f.crater.broken);
    assert.equal(streetScenery.state.snag,null);assert.equal(db.streetKills,0);
    travel('street');travel('alley');assert(!streetScenery.state.cut);
    visit('alley',school);stand(432,368);
    const g=freshF('stick',54,250);tap('L');frames(13);walk('S',6);tap('K');frames(3);
    assert.equal(g.flight.attack.diveThrow,school===0);
    assert.equal(g.flight.attack.branch,school===1?2:0);
    visit('wharf',school);const b=wood();walk('S',8);assert.equal(b.faceY,1);
    tap('K');frames(11);assert.equal(player.cargo,b);
    frames(1);assert.equal(b.flight.dy,1);assert.equal(b.flight.q,0);
    frames(30);assert(b.broken&&b.hitBy==='hurl'&&b.y>player.y);
    assert.equal(db.streetKills,0);
  }
  visit('alley');stand(streetRack.x-59,369);
  const escaping=freshF('stick',58,135);tap('L');frames(11);face('W','K');frames(275);
  assert(!escaping.embed&&!streetScenery.state.cut&&!streetScenery.state.snag);
  startDojo();assert(!streetScenery.active());frames(30);stopDojo();assert(streetScenery.active());
  reset('alley');sim(2.1);
  const elite=streetBattle.leader();assert.equal(elite.rank,'elite');
  foes=[elite];nextSpawn=Infinity;stand(416,365);
  Object.assign(elite,{x:471,y:365,dir:-1,cd:5});
  tap('L');frames(16);assert(!grappleState.grip);
  tap('K');frames(18);assert(streetBattle.open(elite));
  tap('L');frames(12);assert.equal(grappleState.grip.f,elite);
  face('W','K');frames(38);assert.equal(elite.embed,'后景');
  tap('J');frames(36);assert(elite.crater.broken&&!elite.embed);
  foes=[];live=45;nextSpawn=0;summon();assert.equal(streetBattle.leader()?.rank,'elite');
  console.log('OK · rack, cut and release, school branches, actual teacher spawn, guard, wall and respawn');

  visit();assert.deepEqual(boxes.map(b=>b.type),['wood','food','junk']);
  assert.deepEqual(boxes.map(b=>[b.x,b.y]),scene.crates.map(([x,y])=>[x*scene.width,y]));
  const crate=boxes[0];stand(crate.x-57,crate.y);
  const target=freshF('paper',56,60);tap('L');frames(12);
  assert.equal(grappleState.grip.f,target);assert(!player.cargo);
  walk('A',1);assert(grappleState.grip.swing>0);
  face('A','K');frames(1);assert(target.flight.sweep);frames(11);assert(target.flight.free);
  for(const dir of ['A','D','W','S','AW','AS','DW','DS']){
    visit();const b=wood();
    const x=player.x,y=player.y;
    face(dir,'K');frames(12);assert(b.flight?.free);
    const dx=dir.includes('A')?-1:dir.includes('D')?1:0;
    const dy=dir.includes('W')?-1:dir.includes('S')?1:0;
    assert.equal(sign(b.flight.dx),dx);assert.equal(sign(b.flight.dy),dy);
    frames(25);assert.equal(sign(b.x-x),dx);assert.equal(sign(b.y-y),dy);
  }
  visit();stand(boxes[0].x-56,boxes[0].y);press('L');frames(24);release('L');frames(4);
  assert(!player.cargo&&streetCargo.loose(boxes[0]));
  visit();stand(boxes[0].x-106,boxes[0].y);
  const struck=freshF('stick',54,98);tap('J');frames(12);tap('J');frames(13);
  assert(!boxes[0].broken);tap('J');frames(19);
  assert.equal(boxes[0].hitBy,'knockBox');assert.equal(chain,3);assert(struck.vx<0);
  visit();const w=wood();
  const foe=freshF('paper',64,33);face('D','J');frames(35);
  assert(w.broken&&foe.dying);assert.equal(db.streetKills,1);
  const xpAfter=db.xp;assert(xpAfter>0);frames(75);assert.equal(db.streetKills,1);assert.equal(db.xp,xpAfter);
  visit();stand(550,353);
  const thrown=freshF('stick',59,98);tap('L');frames(12);face('D','K');frames(38);
  assert.equal(boxes[1].hitBy,'throwBox');assert.equal(chain,1);assert(thrown.vx<0);
  assert.equal(streetScenery.state.supplies.length,2);
  visit();stand(boxes[0].x,475);
  const rear=freshF('paper',52,80);tap('L');frames(12);face('W','K');frames(24);
  assert.equal(boxes[0].hitBy,'throwBox');assert(rear.laneVy>0);
  visit();const back=wood();walk('S',18);
  const victim=freshF('stick',0,98);victim.y-=36;
  face('W','J');frames(16);assert.equal(back.flight.dy,-1);
  frames(23);assert(victim.hp<98&&victim.y<player.y-36);assert.equal(chain,1);
  visit();const food=boxes[1];stand(food.x-55,food.y);
  player.hp-=35;const health=player.hp,inventory=JSON.stringify(db.food);
  tap('K');frames(43);assert(food.broken);
  assert(player.hp>health);assert.equal(JSON.stringify(db.food),inventory);
  visit();const junk=wood(2);tap('J');frames(55);
  assert.equal(streetScenery.state.spills.length,1);assert(player.knock>0);
  frames(175);assert.equal(streetScenery.state.spills.length,0);
  console.log('OK · common grab, counter-throw, direct kill once, body collisions, depth smash, meals and rollers');

  visit();const lid=boxes[1];db.acc=[1];stand(lid.x,lid.y);
  const oldQi=player.qi;player.z=36;player.vz=-130;frames(2);
  assert.equal(player.stand,lid);assert.equal(player.z,34);assert(player.qi>=oldQi+10);
  const guard=freshF('stick',-58,98);streetCargo.assign(guard);
  assert.equal(lid.owner,guard.id);frames(4);assert(!lid.carrier&&!lid.pushing);
  tap('Space');frames(2);assert(!player.stand&&player.vz>0);
  visit();const broken=wood();tap('J');frames(30);assert(broken.broken);
  db.acc=[1];stand(broken.x,broken.y);player.z=36;player.vz=-130;frames(3);
  assert(!player.stand);
  visit();const held=wood();tap('M');const at=live;
  sim(1);assert.equal(live,at);assert.equal(player.cargo,held);resume();
  startSchoolTrial({form:0,rank:0,lesson:false});assert(!streetScenery.active());
  frames(15);assert.equal(boxes.length,0);
  schoolRestore(schoolTrial.home);assert.equal(player.cargo,held);assert(streetScenery.dock());
  walk('W',5);tap('L');frames(18);assert(streetCargo.loose(held));
  assert.equal(held.y,player.y-22);tap('L');frames(13);assert.equal(player.cargo,held);
  player.guard=0;hurtP(12,player.x-35);assert(!player.cargo&&streetCargo.loose(held));
  visit();wood();stand(28,391,-1);lock=0;walk('A',12);
  assert.equal(zone,'pier');assert(!streetScenery.active()&&!player.cargo);
  travel('wharf');assert.equal(boxes.length,3);assert(boxes.every(streetCargo.loose));
  reset('street');still();stand(boxes[0].x+52,boxes[0].y,-1);
  tap('L');frames(16);assert(!player.cargo&&!boxes[0].type);
  console.log('OK · cloud clogs, school isolation, pause, release, injury and directional exit');

  reset('wharf');sim(2.1);
  assert.equal(foes.length,2);
  assert.equal(boxes.filter(b=>b.owner!=null).length,2);
  const raider=foes.find(f=>f.id===boxes[1].owner);
  assert(raider);foes=[raider];nextSpawn=Infinity;
  let pushed=false;
  for(let n=0;n<230&&!raider.cargo?.action;n++){
    frames(1);pushed||=boxes[1].pushing;
  }
  assert(pushed&&raider.cargo?.action?.kind==='hurl');
  const hp=player.hp;frames(90);assert(player.hp<hp);assert(boxes[1].broken);
  visit();stand(518,353);
  const f=freshF('stick',223,98);streetCargo.assign(f);
  for(let n=0;n<145&&!f.cargo?.action;n++)frames(1);
  assert(f.cargo?.action);
  const rivalBox=f.cargo;stand(f.x-54,f.y);tap('K');frames(18);
  assert(!f.cargo&&streetCargo.loose(rivalBox));
  assert.equal(db.streetKills,0);
  visit();stand(518,353);
  const interrupted=freshF('shade',223,98);streetCargo.assign(interrupted);
  for(let n=0;n<145&&!interrupted.cargo?.action;n++)frames(1);
  assert(interrupted.cargo?.action);
  travel('pier');travel('wharf');assert(foes.includes(interrupted)&&!interrupted.cargo);
  assert(boxes.every(streetCargo.loose));
  visit();wood();tap('K');frames(14);assert(boxes[0].flight);
  travel('pier');travel('wharf');assert(boxes.every(streetCargo.loose));
  assert.equal(streetScenery.state.supplies.length+streetScenery.state.spills.length,0);
  write();assert(!JSON.stringify(db).includes('boxCast'));
  visit();const shield=wood();player.guard=.25;hurtP(12,player.x-24);
  assert.equal(player.cargo,shield);
  player.guard=0;player.hp=1;hurtP(16,player.x-24);
  assert.equal(panel,'lost');handle('retry');
  assert.equal(zone,'wharf');assert(!player.cargo&&boxes.every(streetCargo.loose));
  assert.equal(streetScenery.state.spills.length,0);
  console.log('OK · natural raiders, push, throw, disarm, travel in flight and cleanup');
})();
