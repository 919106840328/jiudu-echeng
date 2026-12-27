// Real keyboard queue and combat clock, with deterministic starting positions.
if (typeof require === 'function') {
  process.argv[2] = 'school-arts.cjs';
  require('./sim.cjs');
} else (() => {
function frames(n){for(let j=0;j<n;j++){advance(1/60); tick(1/60);draw()}}
function press(k){adventureGrip.direction(k,true);down[k]=true;key(k)}
function release(k){adventureGrip.direction(k,false);down[k]=false;if(k==='KeyL')tickQiHold(player,0)}
function tap(k){press(k);release(k)}
function pair(k){press('KeyL');tap(k);release('KeyL')}
function room(i,part,dx,zoneId='street'){
  reset(zoneId);still();moves=[];chain=chainTime=freeze=0;schoolLearn(i);
  const a=schoolArts.entry(i,part);
  if(!known(a.slot,a.j))db.known.push(priceKey(a.slot,a.j));
  if(a.id!=='dodge')db.slots[a.slot]=a.j;
  Object.assign(player,{x:520,y:430,dir:1,qi:200});
  const targets=dx.map(n=>freshF('paper',n,400));
  for (const f of targets) {f.stun=8;f.cd=50;f.y=430}
  return targets;
}

const damage=group=>group.map(f=>400-f.hp);
const old=blank();
delete old.originalArts;
old.seen=true;old.inner=0;old.schools[0]=true;
old.known.push('2-8','3-5');old.slots[2]=8;old.slots[3]=5;
const imported=normalizeSave({game:'jiudu.echeng',revision:8,state:old});
assert.deepEqual(imported.slots,old.slots);
assert.deepEqual(imported.originalArts,Array(6).fill(false));
assert.throws(()=>normalizeSave({...old,originalArts:[true]}));
assert.throws(()=>normalizeSave({...old,originalArts:[0,0,0,0,0,0]}));

// No free books. The first-time choice and an existing save both offer
// all six demos. There is no hall-to-street transfer of kills or currency.
reset();still();schoolLearn(0);
const before=JSON.stringify(db),savedBefore=localStorage.getItem(storeKey),hero=player;
key('KeyH');schoolMenuKey('KeyV');
for(let i=0;i<3;i++)for(let n=0;n<2;n++){
  handle('schoolForm:'+i);handle('schoolArt:'+n);
  let stop=false,drop=false,counter=false;
  for(let j=0;j<139;j++){
    advance(1/60);
    schoolDemoFrame(1/60);
    const a=schoolHall.demo.player.a;
    stop||=!!a?.perched;drop||=!!a?.vertical;counter||=!!a?.tideCounter;
  }
  const g=schoolHall.demo.foes;
  assert(g[0].hp<g[0].max,'demo '+i+' / '+n);
  if(i===1&&!n){assert(stop&&drop);assert(g[1].hp<g[1].max)}
  if(i===2&&!n)assert(counter);
  if(i===0&&n===1)schoolMenuKey('KeyE');else schoolMenuKey('KeyR');
  assert.equal(schoolTrial.art,n);
  assert.equal(schoolTrial.form,i);
  if(n)pair('KeyK');
  frames(31);tap('KeyR');frames(3);assert.equal(player.qi,200);
  assert(!schoolArts.focused());
  write();key('KeyE');
  assert.equal(hero,player);
  assert.equal(JSON.stringify(db),before);
  assert.equal(localStorage.getItem(storeKey),savedBefore);
}
schoolMenuKey('KeyK');schoolMenuKey('KeyK');
assert.equal(mode,'play');

// Slot and original form coexist. K never casts for a player who only
// has one bar. Qi discounts apply once, after the two-bar gate.
room(0,1,[60]);player.qi=150;pair('KeyK');frames(1);
assert.equal(player.a.kind,'kick');assert(player.qi>=150);
room(1,1,[74,182]);db.acc=[4];pair('KeyK');frames(1);assert.equal(player.qi,15);
frames(31);assert.equal(player.a.phase,'bridge');
press('KeyS');frames(2);release('KeyS');assert.equal(player.a.phase,'fold');
room(0,1,[70]);key('KeyH');schoolMenuKey('KeyV');
schoolMenuKey('KeyE');assert(db.originalArts[1]);
assert.deepEqual(normalizeSave(JSON.parse(localStorage.getItem(storeKey))).originalArts,db.originalArts);
schoolMenuKey('KeyK');schoolMenuKey('KeyK');pair('KeyK');frames(1);
assert.equal(player.a.kind,'craneKick');assert(!player.a.schoolArt);
room(1,0,[74]);db.slots[2]=0;key('KeyH');schoolMenuKey('KeyV');schoolMenuKey('KeyW');
schoolMenuKey('KeyE');assert.equal(db.slots[2],1);assert(schoolArts.enabled(1,0));
schoolMenuKey('KeyK');schoolMenuKey('KeyK');
db.slots[2]=0;pair('KeyJ');frames(1);assert.equal(player.a.kind,'round');

let targets=room(0,0,[67,149,264]);pair('KeyJ');frames(1);assert.equal(player.qi,100);
frames(86);assert.deepEqual(damage(targets),[57,24,12]);assert.equal(chain,4);
targets=room(0,0,[67,149]);targets[1].y-=50;pair('KeyJ');frames(70);
assert.deepEqual(damage(targets),[57,0]);
targets=room(0,0,[67,149]);targets[0].boss=true;
const x=targets[0].x;pair('KeyJ');frames(48);
assert.equal(targets[0].x,x);assert.equal(targets[1].hp,400);

for(let i=0;i<3;i++){
  const group=room(i,1,[74,182,285]);pair('KeyK');frames(1);
  assert(player.a.ultimate);assert.equal(player.qi,0);
  frames(165);
  assert.deepEqual(damage(group),[[86,64,64],[47,59,0],[58,58,58]][i]);
  assert.equal(schoolStatus().current.skills[0],schoolArtBook[i].super);
  assert.equal(db.record,i===1?0:3);
  assert(!schoolArts.focused());
}
// Scorch damage can finish an opponent. It must not grant a new combo,
// duplicate a defeat, or turn the same three bodies into a second wave.
targets=room(0,1,[67,149,264]);targets.forEach(f=>f.hp=55);
pair('KeyK');frames(170);assert.equal(db.streetKills,3);assert.equal(db.record,3);
assert.equal(schoolStatus().last.earned,3);assert.equal(schoolStatus().current,null);
assert.deepEqual(db.master,[3,0,0]);assert.equal(chain,4);

const [attacker]=room(2,0,[54]);
Object.assign(attacker,{stun:0,dir:-1,a:{kind:'jab',wind:.48,t:.38,dur:.8}});
const until=player.tideUntil=live+3;
player.tideFoe=attacker;player.tideKind='beam';
pair('Space');frames(13);assert(player.wind.tideFoot);
tap('KeyJ');frames(5);assert(player.a.tideCounter);
assert.equal(player.tideUntil,until);assert.equal(attacker.hp,375);
frames(26);assert(attacker.x<550);tap('KeyJ');frames(3);assert(player.a.approach);

// Freeze an in-progress wave across an unrelated full-speed demonstration.
targets=room(2,1,[74,182,285]);pair('KeyK');frames(23);
const held=player.a,street=player,stamp=live;
key('KeyH');schoolMenuKey('KeyV');handle('schoolForm:0');
for(let j=0;j<113;j++)schoolDemoFrame(1/60);
assert.equal(live,stamp);assert.equal(player,street);assert.equal(player.a,held);
schoolMenuKey('KeyK');schoolMenuKey('KeyK');frames(96);
assert.deepEqual(damage(targets),[58,58,58]);
for(const i of [0,2]){
  room(i,1,[74,182]);pair('KeyK');frames(33);
  travel('alley',0,true);still();player.x=520;player.y=430;
  const f=freshF('paper',104,300);
  frames(120);assert.equal(f.hp,300);assert(!schoolArts.focused());
}
console.log('Three schools · six arts, gear, saved choices, isolated demonstrations, contacts and transitions OK');
})();
