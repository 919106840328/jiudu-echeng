// node tests/sim.cjs street-stall.cjs
// Use the adventure controls, real frame clock, driver and damage pipeline.
const stall = () => streetStall.state;
const kinds = events => events.map(e => e.kind);
function startStall(x=585,y=403,dir=1){
  reset();
  still();
  Object.assign(player,{x,y,dir});
  lock=0;
}
function tapGrab(){
  holdShot(.05);
  sim(.14);
}
function parkCab(d=1){
  arrive(0,player.y,-d);
  Object.assign(vehicle,{t:0,x:player.x+d*267});
  sim(.63);
  assert.equal(vehicle.brake,'wait');
  assert.equal(vehicle.speed,0);
  return vehicle;
}
// The adventure's opening wave can actually reach the seats.
reset();
assert.equal(streetStall.active,true);
assert.deepEqual(kinds(stall().props),['table','chair','bench']);
sim(3.2);
assert.ok(foes.some(f=>f.weapon71?.kind==='bench'));
assert.equal(foes.filter(f=>f.weapon71?.kind==='bench').length,1);
assert.ok(foes.some(f=>f.kind==='stick'));
draw();

// At the spawn point the W throw reaches the board. Queue J after release.
// The same held W must not take the player into the alley.
startStall();
{
  const f=freshF('stick',55,150);
  tapGrab();
  assert.equal(grappleState.grip.f,f);
  down.KeyW=true;
  key('KeyK');sim(.12);key('KeyJ');sim(.48);
  assert.equal(f.crater.stall71,true);
  assert.equal(f.crater.y,board71.y);
  draw();
  sim(1.2);
  assert.deepEqual(kinds(stall().events),['pin','break']);
  assert.equal(f.hp,90);
  assert.equal(zone,'street');
  assert.equal(streetLatch,'W');
  down.KeyW=false;sim(.1);
  down.KeyW=true;sim(.4);down.KeyW=false;
  assert.equal(zone,'alley');
  assert.equal(streetStall.active,false);
}
// A jab shakes the porcelain. A directional throw resolves once on the tabletop.
startStall(470,382,-1);
key('KeyJ');sim(.35);
assert.ok(stall().tapAt>0);
assert.equal(stall().table,false);
startStall(530,382,-1);
{
  const f=freshF('stick',-67,130);
  down.KeyL=true;key('KeyL');key('KeyK');sim(.06);down.KeyL=false;
  assert.equal(player.a.kind,'sweepkick');
  sim(.82);
  assert.deepEqual(kinds(stall().events),['table']);
  assert.equal(f.hp,116);
}
startStall(585,382,-1);
{
  const f=freshF('stick',-54,150);
  tapGrab();key('KeyK');sim(1.25);
  assert.deepEqual(kinds(stall().events),['table']);
  assert.equal(f.hp,150-grappleState.throwDamage());
  assert.equal(stall().props.filter(o=>o.kind==='leg').length,1);
  assert.ok(!stall().props.some(o=>o.kind==='table'));
  draw();
}
// Use L before the opponent is in reach. The same chair survives a swing,
// then leaves the hands and hits the opponent only once while airborne.
startStall(585,403,-1);
tapGrab();sim(.32);draw();
assert.equal(stall().carry.kind,'chair');
{
  const chair=stall().carry;
  openSchools();startSchoolTrial({form:0,rank:0});
  assert.equal(streetStall.active,false);
  sim(.4);draw();finishSchoolTrial(false);resume();
  assert.equal(stall().carry,chair);
  assert.equal(streetStall.active,true);
}
{
  const f=freshF('stick',-72,130);
  key('KeyJ');sim(.62);
  assert.equal(f.hp,112);
  key('KeyK');sim(.23);draw();sim(1);
  assert.equal(f.hp,86);
  assert.deepEqual(kinds(stall().events),['lift','swingHit','throw','thrownHit','snap']);
  assert.equal(stall().carry,null);
  assert.equal(stall().thrown.length,0);
}
startStall(451,382,-1);
tapGrab();sim(.32);draw();
assert.equal(stall().carry.kind,'table');
key('Space');sim(.12);
assert.equal(stall().carry?.kind,'table');
assert.equal(stall().props.filter(o=>o.kind==='table').length,0);
sim(.08);assert(!stall().carry);
assert.equal(stall().props.filter(o=>o.kind==='table').length,1);
sim(.16);
assert.equal(table71.x,player.x-38);
tapGrab();sim(.32);
travel('noodle');
assert.equal(streetStall.active,false);
assert.equal(stall().carry,null);
travel('street');
assert.equal(stall().props.filter(o=>o.kind==='table').length,1);

// Both traffic directions, all three learned forms and an untrained save.
// Neutral K has a school-specific meaning. Use the horizontal direction.
for(const school of [-1,0,1,2])for(const d of [1,-1]){
  startStall(585,d===1?390:474,d);
  if(school>=0){
    db.schools=[true,true,true];db.inner=school;db.master=[24,24,24];
  }
  const f=freshF('stick',d*55,180);
  tapGrab();
  const cab=parkCab(d);
  const direction=d===1?'KeyD':'KeyA';
  down[direction]=true;key('KeyK');
  if(d<0)sim(.16);
  key('KeyJ');
  for(let i=0;i<42;i++){
    sim(1/60);
    if(stall().contact)assert.ok((f.x-player.x)*d>=50.99);
  }
  down[direction]=false;
  assert.deepEqual(kinds(stall().events),['cab','catch']);
  assert.equal(cab.damage71,1);
  assert.equal(cab.hit.has(f.id),true);
  assert.equal(chain,2);
  assert.ok(f.hp<180);
  draw();
}
// Wait to see the rebound before tapping J. No extra damage on first contact.
startStall(585,390);
{
  const f=freshF('stick',55,180);
  tapGrab();parkCab();key('KeyK');sim(.58);
  assert.equal(f.hp,180-grappleState.throwDamage());
  assert.deepEqual(kinds(stall().events),['cab']);
  key('KeyJ');sim(.4);
  assert.deepEqual(kinds(stall().events),['cab','catch']);
}
// A passing cab cannot acquire a buffered punch, even if its bumper is nearby.
startStall(585,390);
{
  const f=freshF('stick',55,180);
  tapGrab();arrive(0,390,-1);
  Object.assign(vehicle,{t:0,x:810,brake:'go'});
  key('KeyK');sim(.04);
  assert.equal(cab71.buffer(f),false);
  sim(.8);
  assert.ok(!kinds(stall().events).includes('cab'));
}
// A paper fighter takes the actual bench, telegraphs a swing and can hurt us.
startStall(622,409);
{
  const f=freshF('paper',139,100);
  live=2.3;sim(1.2);draw();
  assert.equal(f.weapon71.kind,'bench');
  assert.equal(f.tactic71.kind,'wind');
  const hp=player.hp;
  sim(.68);
  assert.ok(player.hp<hp);
  assert.deepEqual(kinds(stall().aiEvents),['take','wind','swing']);
}
// A single thrown seat can stall the engine, but cannot set it alight.
startStall(668,417);
tapGrab();sim(.32);player.y=390;parkCab();
key('KeyK');sim(.8);draw();
assert.equal(vehicle.damage71,2);
sim(2.2);
assert.equal(vehicle.phase71,'empty');
sim(9);assert.equal(vehicle,null);
// Two independent bench swings disable the engine and ignite it only when
// the driver has cleared the car. A mobile enemy flees, a stunned one cannot.
for(const d of [1,-1]){
  startStall(668,417);
  tapGrab();sim(.32);
  player.dir=d;player.y=d>0?390:474;
  const cab=parkCab(d);
  key('KeyJ');sim(.65);draw();
  assert.equal(cab.damage71,2);
  assert.equal(cab.driver71,'running');
  const t=cab.t;
  pause();sim(.6);assert.equal(cab.t,t);resume();
  key('KeyJ');sim(.75);draw();
  assert.equal(cab.damage71,4);
  assert.notEqual(cab.phase71,'burn');
  const runner=freshF('paper',96*d,110);
  const stuck=freshF('stick',135*d,110);
  stuck.stun=8;
  sim(1.68);draw();
  assert.equal(cab.driver71,'safe');
  assert.equal(cab.phase71,'burn');
  assert.ok(!wreck71.risk(cab,runner));
  assert.ok(kinds(stall().aiEvents).includes('safe'));
  sim(1.8);draw();
  assert.equal(cab.phase71,'wreck');
  assert.deepEqual(kinds(stall().carEvents),['dent','stall','escape','empty','burn','wreck']);
  assert.equal(runner.hp,110);
  assert.equal(stuck.hp,76);
  assert.equal(player.hp,maxHp()-22);
  sim(.55);draw();
  assert.equal(stuck.hp,76);
  foes=[];sim(6);
  assert.equal(vehicle,null);
  assert.ok(Number.isFinite(nextCar));
}
console.log('过早街 · 正式刷怪、破板、桌椅、反弹追击、撤离与单次爆炸通过');
