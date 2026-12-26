// Exercise the actual adventure queue and 60 Hz simulation. Only equipment,
// enemies, ranks and stage positions are fixtures. No action or damage hooks.
if (typeof require === 'function') {
  process.argv[2] = 'school-combat.cjs';
  require('./sim.cjs');
} else (() => {
function frames(n){sim(n/60);draw()}
function press(k){adventureGrip.direction(k,true);down[k]=true;key(k)}
function release(k){down[k]=false;adventureGrip.direction(k,false);if(k==='KeyL'){heldQi=false;tickQiHold(player,0)}}
function tap(k,n=0){k=k.length===1?'Key'+k:k;press(k);if(n)frames(n);release(k)}
function combo(keys,n=12){for(const k of keys){tap(k);frames(n)}}
function pair(k){press('KeyL');tap(k);release('KeyL')}
function mount(id){
  for(let s=0;s<moveKeys.length;s++){
    const i=moveKeys[s].indexOf(id);if(i<0)continue;
    db.known.push(s+'-'+i);db.slots[s]=i;
    assert.equal(equippedIndex(s),i);return;
  }
  throw Error('Unknown move '+id);
}
function room(form,points=0,id='',dx=60){
  reset();still();boxes=[];moves=[];freeze=0;chain=chainTime=0;
  db.inner=form;
  if(form>=0){db.schools[form]=true;db.master[form]=points}
  if(id)mount(id);
  Object.assign(player,{x:500,y:scene.min+67,dir:1,qi:200});
  return freshF('stick',dx,500);
}
function rush(k){
  tap('D');press('KeyD');tap(k);release('KeyD');
}

function extra(dx,hp=500){
  const f=freshF('stick',dx,hp);
  f.stun=8;return f;
}

// A second physical press within 250 ms owns one sprint. Recovery, a late
// press or a released key must not turn an ordinary punch into a shoulder.
for (const n of [15,16]) {
  room(0);
  tap('D');frames(n);press('KeyD');tap('J');release('KeyD');frames(2);
  assert.equal(player.a?.rush,n===15?'shoulder':undefined);
}
room(-1);
const x=player.x;tap('D',10);
const walk=player.x-x;frames(18);
tap('D');tap('D',10);
const run=player.x-x-walk;
assert(run>1.5*walk && run<=1.71*walk);
tap('J');frames(2);assert.equal(player.a?.kind,'jab');

// Delivery and empty-handed running use separate six-frame rows.
room(-1);images.sprint={width:2172,height:724};
tap('D');press('KeyD');frames(10);
const sprint=pose(player);assert.equal(sprint[0],'sprint');assert(sprint[1]<6);
race={id:0,t:0};assert.equal(pose(player)[1],sprint[1]+6);draw();
race=null;release('KeyD');delete images.sprint;

for(const points of [0,5,6,23,24]){
  const young=points<6,master=points===24;
  let f=room(0,points);
  assert.equal(schoolRank(),master?2:young?0:1);
  rush('J');frames(11);
  assert.equal(player.a.rush,'shoulder');
  assert.equal(f.stun>.6,!young);
  tap('L');frames(15);assert.equal(grappleState.grip?.f,f);

  // A third-beat neutral throw is a heavy ground slam. The body and
  // shockwave share a contact set, including a bystander directly in front.
  f=room(0,points);
  const near=extra(220),body=extra(61),far=extra(312);
  tap('L');frames(10);combo('JJJ',21);
  assert.equal(grappleState.grip.count,3);
  tap('K');frames(58);
  assert.equal(f.hp,431);assert.equal(near.hp,master?482:500);
  assert.equal(body.hp,483);assert.equal(far.hp,500);

  f=room(0,points);player.x=scene.width-174;f.x=player.x+60;
  tap('L');frames(10);tap('D');tap('D',40);frames(31);
  assert.equal(!!f.embed,!young);
  if(!young)assert.equal(f.hp,473);

  f=room(0,points);player.x=scene.width-129;f.x=player.x+60;
  tap('L');frames(10);press('KeyD');tap('K');release('KeyD');frames(48);
  const beside=extra(-68);tap('J');frames(32);
  assert(f.crater.broken);assert.equal(beside.hp,master?474:500);

  // JJJ finishes the string. JJK opens a chase. Repeated key presses
  // cannot buy another hit past the fourth or fifth airborne contact.
  room(1,points);combo('JJJ',0);frames(29);
  assert.equal(chain,3);assert(player.a?.heavyA);
  room(1,points);combo('JJKJJJJJ');assert.equal(chain,young?7:8);
  f=room(1,points);combo('JJKJ');press('KeyA');tap('K');release('KeyA');frames(12);
  assert.equal(player.a?.turnKick,!young);assert.equal(player.x>f.x,!young);
  f=room(1,points);combo('JJKJ');press('KeyS');tap('K');release('KeyS');frames(10);
  assert(player.a.dropKick && player.a.connected && player.z>0);
  const before=f.hp;
  tap('J');for(let n=0;n<28&&player.z;n++)frames(1);
  frames(1);assert.equal(f.hp<before,master);
  assert.equal(!!player.a?.landStep,master);

  f=room(1,points,'rider');combo('JJKJ');
  press('KeyS');tap('L');release('KeyS');frames(5);
  assert.equal(!!f.flight?.airCatch,master);
  if(master)assert.equal(player.qi,200);

  // Measure actual refunds after subtracting background qi regeneration.
  f=room(2,points,'beam',120);player.qi=80;
  const start=live;tap('L',16);frames(60);
  assert(player.tideUntil>live);
  const rear=extra(-82);tap('J');frames(54);
  assert.equal(player.tideUntil,0);assert.equal(rear.hp,master?482:500);
  assert.equal(Math.round(player.qi-(live-start)*blueRegen()),young?73:85);
  for(const id of ['beam','triple'])for(const n of [29,30]){
    room(2,points,id,120);tap('L',n);frames(49);
    assert.equal(chain,!young&&n===30?2:1,id+' echo '+points+' at '+n);
  }
}

room(2,6,'beam');tap('L',11);frames(14);assert(grappleState.grip);
room(2,6,'beam');tap('L',12);frames(14);assert.equal(player.a?.kind,'beam');
let f=room(0,24);tap('L');frames(10);tap('L',12);frames(24);
assert(!grappleState.grip);assert.equal(f.hp,469);
room(1,0);rush('K');frames(13);tap('J');frames(10);
assert(player.a?.yan && player.z>0);

// Multi-target contact pays the ring once per normal strike.
for(const i of [-1,0,1,2]){
  room(i);player.qi=10;db.acc=[lensID+2];extra(58);
  const start=live;tap('J');frames(16);assert.equal(chain,2);
  assert.equal(Math.round(player.qi-(live-start)*blueRegen()),i===0?39:35);
}

// Grab routes can buffer an airborne continuation before the release frame.
room(1,0);tap('L');frames(10);tap('K');frames(6);tap('J');frames(39);
assert(player.a?.yan&&chain===2);
room(1,24);tap('Space');frames(12);press('KeyS');tap('K');release('KeyS');frames(32);
assert(!player.landFist,'a jump kick against a grounded foe cannot buy a landing cancel');

// Equipped techniques use the adventure slots and real input modifiers.
f=room(0,24,'elbow');pair('J');frames(11);
assert(player.a?.elbowOpen);tap('L');frames(14);assert.equal(grappleState.grip?.f,f);
f=room(0,24,'shoulder');player.x=scene.width-182;f.x=player.x+60;
pair('J');frames(17);assert(f.embed);tap('J');frames(58);
assert(!f.embed&&f.crater.broken);
room(1,24,'forge');pair('J');frames(16);combo('JJJJJJJ');
assert.equal(player.airCount,6);assert(player.airUsed);assert.equal(chain,7);
frames(65);assert.equal(player.forgeBonus,0);
f=room(1,24,'rider');tap('Space');frames(14);tap('L');frames(14);
assert(player.rebounded&&player.vz>0&&f.z>0);
tap('J');frames(14);assert(player.a?.yan);
for(const id of ['beam','triple']){
  f=room(2,24,id,120);tap('L',16);frames(60);
  const left=extra(f.x-182-player.x,400),right=extra(f.x+182-player.x,400);
  tap('J');frames(57);
  assert.equal(left.hp,id==='triple'?386:382);assert.equal(right.hp,id==='triple'?386:400);
  assert.equal(chain,id==='triple'?4:3);
}
// Pause the demonstration between the two D edges. The scripted charge
// should still reach the wall and the following J should break it.
const snapshot=schoolCapture();
try{
  schoolSetup({form:0,rank:1,auto:true});
  for(let n=0;n<130;n++){advance(n===31?2:1/60);schoolScript(schoolTrial)}
  assert(foes[0].crater?.broken);
}finally{schoolRestore(snapshot)}
console.log('Adventure school inputs, rank boundaries, six equipped interactions and contact accounting OK');
})();
