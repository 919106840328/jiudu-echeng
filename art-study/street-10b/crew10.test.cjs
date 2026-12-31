// Offline drill using the official movement, hit, read and grab rules in memory.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const home=path.resolve(__dirname,'../..'),sim=path.join(home,'tests/sim.cjs'),dir=path.dirname(sim);
const req=require('node:module').createRequire(sim);
const {ctx,js,fixtures}=new Function('require','__dirname',fs.readFileSync(sim,'utf8').split('let tests = fs.readFileSync')[0]+';return {ctx,js,fixtures}')(req,dir);
const source=fs.readFileSync(path.join(__dirname,'crew10.js'),'utf8');
const command=s=>vm.runInContext(s,ctx,{filename:'crew-memory.js'});
command(js+'\n'+fixtures+'\n'+source+'\n'+String.raw`
let allow,claims,dt;
const yard={claim(f){if(!allow||adventureGrip.grip?.age<1.03||foes.some(g=>g.a))return false;claims.push(f.role10);return true;}};
function arena(rate=60){
  reset('alley');still();dt=1/rate;allow=true;claims=[];
  player.x=502;player.y=405;player.dir=1;player.hp=player.max=500;
}
function enter(role,x,dy=0){
  const f=freshF(({pole:'stick',leg:'shade',runner:'shade'})[role]||'paper',x);
  f.cd=0;f.role10=role;f.y+=dy;f.streetTier=0;return f;
}
function frame(){
  live+=dt;clock+=dt;advance(dt);physics(player,dt);
  if(adventureGrip.grip)dragGrip(player,adventureGrip.grip,player.x,player.y,dt);
  for(const f of foes)if(!f.held){
    physics(f,dt);crew10.step(f,player,dt);
    assert.ok(f.x>=26&&f.x<=scene.width-26&&f.y>=scene.min&&f.y<=502);
    crew10.draw(f,pose(f));
  }
  assert.ok(foes.filter(f=>f.a).length<=1);
}
function runFor(t){for(let n=Math.round(t/dt);n>0;n--)frame();}
function until(condition,t=3){
  for(let n=Math.ceil(t/dt);n>0&&!condition();n--)frame();
  assert.ok(condition(),'condition timed out at '+live.toFixed(3));
}
const examples=[['boxer',65,'lead',6],['pole',124,'point',10],['pole',75,'sweep',11],
  ['pole',47,'butt',7],['runner',163,'dart',11],['heavy',78,'ram',15],['leg',114,'heel',10]];
for(const hz of [30,60,120])for(const sign of [-1,1]){
  for(const [role,x,id,raw] of examples){
    arena(hz);const f=enter(role,x*sign);
    allow=false;runFor(.25);assert.equal(f.a,null);
    allow=true;until(()=>f.a);
    assert.equal(claims.length,1);assert.equal(f.a.id10,id);
    assert.equal(f.a.dir,-sign);assert.equal(player.hp,500);
    until(()=>crew10.imminent(player,f));
    assert.ok(f.a.wind-f.a.t<=9/60+1e-6);
    until(()=>f.a?.did);assert.equal(player.hp,500-raw,id);
    if(role==='boxer'){
      until(()=>f.a?.id10==='cross'&&f.a.did);
      assert.equal(player.hp,494,'normal hurt guard covers second punch');
      until(()=>f.a?.id10==='hook'&&f.a.did);
      assert.equal(f.a.hits,2);assert.equal(player.hp,484);
    }
    until(()=>!f.a);assert.equal(claims.length,1);assert.ok(f.cd>0);
  }
}
for(const [role,x,id] of examples){
  arena();const f=enter(role,x);
  until(()=>crew10.imminent(player,f));player.skill=0;attack('dodge');
  assert.equal(player.a.evasion?.id,f.id,id);assert.ok(f.a.read);
  const prev=f.x;frame();assert.equal(f.x,prev);assert.ok(f.a.aborted);
  until(()=>!f.a);assert.equal(player.hp,500);
  arena();const other=enter(role,-x);until(()=>other.a);
  player.y+=39;until(()=>!other.a);assert.equal(player.hp,500,'depth '+id);
  arena();const crossed=enter(role,x);until(()=>crossed.a);
  player.x=crossed.x+45;until(()=>!crossed.a);assert.equal(player.hp,500,'behind '+id);
}
arena();const low=enter('pole',73);until(()=>crew10.imminent(player,low));
player.z=48;player.vz=72;until(()=>low.a?.did);assert.equal(player.hp,500);
arena();const man=enter('heavy',69);until(()=>man.a?.t>=.16);
attack('kick');assert.ok(!crew10.guard(man,player.a,1));
attack('jab');assert.ok(!crew10.guard(man,player.a,-1));
assert.ok(crew10.guard(man,player.a,1));assert.ok(!crew10.guard(man,player.a,1));
hurtF(man,8,player.a,35);assert.equal(man.a,null);assert.ok(man.stun>0);
runFor(.57);assert.equal(player.hp,500);assert.equal(claims.length,1);
arena();const attacker=enter('boxer',58);until(()=>attacker.a?.id10==='cross');
player.y+=41;until(()=>!attacker.a);assert.equal(player.hp,494);
arena();const held=enter('boxer',43),help=enter('pole',129);
attack('grab');combatGrip(player,player.a,.11);
assert.equal(adventureGrip.grip.f,held);assert.equal(crew10.draw(held),false);
until(()=>help.a);assert.ok(adventureGrip.grip.age>=1.03);
assert.ok(help.a.rescue10&&help.a.id10==='help');assert.equal(claims.length,1);
until(()=>!adventureGrip.grip);assert.ok(!held.held);assert.equal(player.hp,492);
arena();const prisoner=enter('boxer',43),saver=enter('pole',129);
attack('grab');combatGrip(player,player.a,.11);until(()=>saver.a);
assert.equal(saver.a.id10,'help');player.y+=40;
until(()=>saver.a.did);assert.ok(prisoner.held&&adventureGrip.grip.f===prisoner);
assert.equal(player.hp,500);releaseGripA();
for(const hz of [30,60,120]){
  arena(hz);const lead=enter('boxer',58),side=enter('pole',134),back=enter('runner',227);
  until(()=>back.x<player.x);assert.ok(abs(back.y-player.y)>40);
  assert.ok(abs(side.y-player.y)>25);assert.equal(claims[0],'boxer');
  until(()=>claims.includes('runner')&&claims.includes('pole'),12);
  assert.ok(lead.crew10.turn>0);
}
arena();player.x=31;player.y=scene.min+1;cam=0;
const cornerRunner=enter('runner',84);enter('leg',159);runFor(3.5);
assert.ok(cornerRunner.x>=26&&claims.length>0);
arena();const stool=enter('boxer',47);stool.tactic71={kind:'carry'};
const sole=enter('heavy',89);until(()=>sole.a);assert.equal(stool.crew10,undefined);
assert.equal(crew10.draw(stool),false);
// The numerical comparison is a fixed exercise, not a guarantee about a
// player who runs into the crowd. Check that just one partner primes a step,
// everyone gets a turn, and the original front-and-back hold shape breaks up.
for(const hz of [30,60,120]){
  arena(hz);player.x=550;
  enter('heavy',242);enter('boxer',-270,-56);enter('runner',354,58);enter('pole',-376,-14);
  let close=0,primed=0,passed=new Set();
  for(let i=0;i<Math.round(1100*hz/60);i++){
    frame();
    const stepping=foes.filter(f=>f.crew10.post==='ready');
    assert.ok(stepping.length<=1,'only one partner stages a follow-up');
    for(const g of stepping){
      assert.equal(g.a,null);assert.ok(g.crew10.relay);primed++;
    }
    const attacker=foes.find(g=>g.a);
    if(attacker?.a.from10){
      assert.notEqual(attacker.a.from10,attacker.id);
      passed.add(attacker.id);
    }
    if(foes.some((f,n)=>foes.slice(n+1).some(g=>abs(g.x-f.x)<52&&abs(g.y-f.y)<33)))close++;
  }
  assert.ok(foes.every(f=>f.crew10.turn>0));assert.ok(primed>hz&&passed.size>=3);
  assert.ok(close<1.45*hz,'support should stay spread');
  console.log(hz+' Hz: adjacent '+close+' frames, attack order '+claims.join(' '));
}
arena();const fixed=enter('pole',101),wing=enter('heavy',-96,41);
until(()=>fixed.a?.did);until(()=>wing.crew10.post==='ready');
assert.equal(wing.crew10.relay.from,fixed.id);
assert.equal(fixed.a.mark.z,61);assert.ok(freeze>0);
attack('jab');hurtF(fixed,6,player.a,35);frame();
assert.ok(!wing.crew10.relay&&!wing.a,'cancel step after interrupt');
arena();const blinkTest=enter('boxer',65),support=enter('heavy',-110,56);
until(()=>crew10.imminent(player,blinkTest));player.skill=0;attack('dodge');frame();
assert.ok(blinkTest.a.aborted);assert.equal(blinkTest.a.mark,null);
assert.ok(!support.crew10.relay);runFor(.2);assert.equal(support.a,null);
arena();const protectedCase=enter('pole',94);player.guard=3;freeze=0;
until(()=>protectedCase.a?.did);assert.equal(protectedCase.a.mark,null);assert.equal(freeze,0);
// The front actor never takes the token, deals damage or grants a free
// read during the bluff. The other fighter must cross the shoulder on foot.
let drillCount=0;
for(const hz of [30,60,120])for(const side of [-1,1]){
 for(const [kind,dx,partner,bx] of [['heavy',140,'runner',149],['pole',216,'runner',149],
    ['boxer',141,'runner',147],['boxer',232,'leg',385],['boxer',232,'pole',385]]){
  arena(hz);player.dir=side;
  const front=enter(kind,side*dx),wing=enter(partner,side*bx,-56);
  let circling=0,overlap=0,crossing=false;
  for(let i=0;i<4*hz&&player.hp===500;i++){
    const old=wing.x;frame();
    assert.ok(abs(old-wing.x)<246*dt,'no warping');
    if(front.crew10.post!=='feint')continue;
    assert.ok(!front.a&&!imminentHit(player,front)&&!crew10.imminent(player,front));
    if(wing.crew10.post==='circle'){
      circling++;
      if(abs(wing.x-player.x)<36){
        assert.ok(abs(wing.y-player.y)>40);crossing=true;
      }
    }
    if(wing.a?.ambush10){
      overlap++;assert.ok((player.x-wing.x)*side>27);
      assert.equal(wing.a.dir,side);assert.equal(wing.a.from10,front.id);
    }
  }
  assert.ok(crossing&&circling>=hz*.23&&overlap>=hz*.31);
  assert.equal(claims.join(','),partner);assert.ok(wing.a?.connected);
  assert.equal(player.hp,partner==='runner'?489:490);
  drillCount++;
 }
}
for(const side of [-1,1]){
 arena();player.dir=side;const decoy=enter('heavy',side*140),rear=enter('runner',side*149,56);
 until(()=>decoy.crew10?.post==='feint');
 attack('jab');hurtF(rear,5,player.a,20);frame();assert.equal(decoy.crew10.ploy,null);
 runFor(.25);assert.equal(claims.length,0);assert.equal(player.hp,500);
 arena();player.dir=side;const nearWall=enter('heavy',side*140),peer=enter('runner',side*149,56);
 const shift=(side===1?44:scene.width-44)-player.x;
 for(const f of [player,nearWall,peer])f.x+=shift;
 cam=side===1?0:scene.width-960;
 runFor(.85);assert.ok(!nearWall.crew10.ploy&&!peer.crew10.ploy);
}
arena();const abort=enter('boxer',141),arc=enter('runner',147,56);allow=false;
until(()=>abort.crew10?.post==='feint');runFor(1.5);
assert.equal(arc.crew10.ploy,null);assert.equal(abort.crew10.ploy,null);assert.equal(player.hp,500);
assert.equal(claims.length,0);
console.log(drillCount+' cooperative attacks: physical arc, feint-only lead, real overlap, interruption, wall, token denial OK.');
arena();softMotion=true;const softHeavy=enter('heavy',78);freeze=0;
until(()=>softHeavy.a?.did);assert.ok(softHeavy.a.mark&&freeze<=.024);
assert.equal(player.hp,485);
console.log('crew10 OK: 42 directional / frame-rate strikes, 7 reads, locked depth and facing, guard, interruption, rescue, flank, corner, stool fallback.');
`);

// In 10B use the actual generated page and its round shortcut, no host rewrite.
const html=fs.readFileSync(path.join(__dirname,'play.html'),'utf8').replace(/\r\n/g,'\n');
if(!html.includes(source.trim().replace(/\r\n/g,'\n')))throw Error('Rebuild 10B before testing the crew');
const game=html.slice(html.indexOf('"use strict";\nconst flaskMemory='),html.indexOf('const bootSheets='));
new vm.Script(game);

function fullGame(code,context){
  const host=context||new Function('require','__dirname',fs.readFileSync(sim,'utf8').split('let tests = fs.readFileSync')[0]+';return ctx;')(req,dir);
  const box=host.document.getElementById('stage');
  Object.getPrototypeOf(box).dataset={};
  Object.getPrototypeOf(box).setAttribute=()=>{};
  return vm.runInContext(game+'\n'+fixtures+'\n'+code,host,{filename:'crew-yard.js'});
}
fullGame(String.raw`
yard.prepare(3,0,false,4);
assert.equal(yard.no,3);assert.equal(yard.round,4);assert.equal(yard.stage,'wait');
key('KeyJ');assert.equal(yard.stage,'fight');assert.equal(foes.length,4);
const roles=foes.map(f=>f.role10).join('/');
assert.equal(roles,'heavy/boxer/runner/pole');
const startHealth=player.hp;let passes=0;
for(let i=0;i<304;i++){
  sim(1/60);
  assert.ok(foes.filter(g=>g.a||g.tactic71?.kind==='wind'||g.cargo?.action).length<=1);
  if(foes.some(g=>g.a?.from10))passes++;
}
assert.ok(player.hp<startHealth&&passes>0);
// Timing checks use actual game keys in the complete yard, including hit stop.
for(const [n,k] of [[96,'KeyK'],[101,'KeyJ'],[112,'KeyL'],[128,'KeyW'],[136,'KeyS'],[158,'dodge'],[0,'stay']]){
  yard.prepare(3,0,true);key('KeyJ');
  const main=foes.find(f=>f.role10==='heavy'),wing=foes.find(f=>f.role10==='runner');
  let began=0,sawRead=false,feint=false;
  for(let i=0;i<181;i++){
    if(i===n){
      if(k==='KeyW'||k==='KeyS')down[k]=true;
      else if(k==='dodge'){down.KeyL=true;key('KeyL');}
      else if(k!=='stay')key(k);
    }
    if(k==='dodge'&&i===n+1)key('Space');
    if(k==='dodge'&&i===n+2)down.KeyL=false;
    if(i===n+19)delete down[k];
    sim(1/60);
    if(main.crew10?.post==='feint'&&main.crew10.ploy)feint=true;
    if(wing.a?.ambush10&&!began)began=i;
    if(wing.a?.read)sawRead=true;
  }
  assert.ok(feint);assert.equal(player.hp,k==='stay'?startHealth-11:startHealth,k);
  if(k==='KeyJ'||k==='KeyK'||k==='KeyL'){
    assert.equal(began,0,k);
    assert.ok(main.hp<main.max||adventureGrip.grip?.f===main);
  }else assert.ok(began>0);
  if(k==='dodge')assert.ok(sawRead);
}
console.log('Actual bridge controls: interrupt J / K / L, W and S evade, L+Space reads, idle receives the rear strike.');
yard.prepare(3,0,true);assert.equal(yard.round,4);assert.equal(player.hp,startHealth);
yard.prepare(3);assert.equal(yard.round,1);key('KeyJ');assert.ok(foes.some(g=>g.role10==='leg'));
yard.prepare(1);key('KeyJ');sim(76/60);key('KeyL');sim(16/60);
assert.equal(adventureGrip.grip?.f.role10,'boxer');
sim(40/60);assert.ok(adventureGrip.grip&&!foes[1].a);
sim(121/60);assert.ok(!adventureGrip.grip&&player.hp<startHealth);
yard.prepare(2);key('KeyJ');assert.ok(foes.every(f=>f.role10==='ink'));
yard.prepare(4);key('KeyJ');assert.equal(foes[0].role10,'master');
console.log('Yard OK: bridge 4, relay, retry, bridge 1, grab and rescue, ink, master.');
`);
