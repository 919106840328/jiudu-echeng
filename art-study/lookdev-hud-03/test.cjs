// Deterministic keyboard/clock regression for the independent arena.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
require('./pack.cjs');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
let ms=1000,paints=0;
const ctx=new Proxy({
  drawImage(pic,...coords){assert(pic?.width&&coords.every(Number.isFinite));paints++},
  measureText(t){return {width:String(t).length*12}},
  createLinearGradient(){return this},createRadialGradient(){return this},globalAlpha:1
},{get(o,k){return o[k]??(()=>{})}});
const nodes=new Map();
function make(){
  const children=[],parts=new Map();
  return {children,style:{setProperty(){}},dataset:{},width:1536,height:864,
    classList:{toggle(){},remove(){}},getContext(){return ctx},append(x){children.push(x)},
    setAttribute(){},addEventListener(){},matches(){return false},
    querySelector(s){if(!parts.has(s))parts.set(s,make());return parts.get(s)}};
}
function get(id){if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)}
const dom={body:make(),getElementById:get,createElement:make,querySelectorAll:()=>[],addEventListener(){}};
class Image {
  set src(f){assert(fs.existsSync(path.resolve(__dirname,f)));this.width=1672;this.height=941;this.naturalWidth=1672;this.complete=true;this.onload()}
}
const keys={},window={addEventListener:(k,fn)=>keys[k]=fn};
const context=vm.createContext({document:dom,window,Image,assert,console,
  requestAnimationFrame(){},setInterval(){},performance:{now:()=>ms}});
const run=code=>vm.runInContext(code,context,{timeout:8000});
run("Math.random=(()=>{let seed=584;return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})()");
for(const f of ['battle.js','rounds.js','ranks.js','moves.js','hud.js','entrance.js','poses.js','controls.js'])run(read(f));
function event(code){return {code,timeStamp:ms,preventDefault(){},target:get('view')}}
function press(k){keys.keydown(event(k))}
function release(k){keys.keyup(event(k))}
function tap(k){press(k);release(k)}
function frames(n){for(let i=0;i<n;i++){ms+=1000/60;run('renderH()')}}
function pair(k,j){press(k);tap(j);release(k)}
setImmediate(()=>{
  run("assert.equal(lab.state,'ready');assert.equal(player.hp,110);assert.equal(player.qi,200)");
  run("assert.equal(foes.length,3);assert(!targetH());assert(!clockH.summary.includes('余敌'))");
  const time=()=>run('clock');
  tap('KeyL');frames(8);run('assert.equal(lab.grip.f,foes[0]);assert(!targetH())');
  press('KeyD');frames(12);release('KeyD');
  for(let i=0;i<3;i++){tap('KeyJ');frames(9)}
  pair('KeyW','KeyK');frames(64);
  run("assert.equal(foes[0].embed,'后景');assert.equal(foes[0].hp,65);assert.equal(battleH.run.pins,1)");
  tap('KeyJ');frames(22);
  run('assert.equal(foes[0].hp,20);assert.equal(chain,5);assert.equal(battleH.run.breaks,1);assert.equal(battleH.run.damage,78);assert(lifeH(foes[0]).ghost>20)');
  tap('KeyM');const at=time();frames(28);assert.equal(time(),at);
  tap('KeyM');frames(20);assert(time()>at);
  run('assert.equal(lifeH(foes[0]).ghost,20)');
  tap('Digit2');tap('KeyL');frames(16);
  run("assert(!lab.grip);assert(battleH.hint.includes('架势未破'));assert.equal(targetH().hp,156)");
  // Start with a simple K, then a short L. The elite stays in reach.
  tap('KeyR');tap('KeyK');frames(24);
  run("assert(openHoldsH(targetH()));assert.equal(targetA(),targetH());assert.equal(targetH().hp,140)");
  tap('KeyL');frames(9);
  run("assert.equal(lab.grip?.f,targetH());assert.equal(battleH.run.catches,1);assert(!openHoldsH(targetH()))");
  pair('KeyW','KeyK');frames(62);tap('KeyJ');frames(35);
  run("assert.equal(battleH.run.pins,1);assert.equal(battleH.run.breaks,1);assert.equal(battleH.run.catches,1)");
  // An unopposed attack that connects must NOT open the guard.
  tap('KeyR');tap('Enter');frames(108);
  run("assert(player.hp<110);assert(!openHoldsH(targetH()))");
  // Move down after the elite has committed to his overhead.
  tap('KeyR');tap('Enter');frames(54);
  run("assert.equal(targetH().a.id,'anvil')");
  press('KeyS');frames(14);release('KeyS');frames(31);
  run("assert(openHoldsH(targetH()));assert.equal(player.hp,110)");
  tap('KeyM');const windowAt=time();frames(140);assert.equal(time(),windowAt);tap('KeyM');
  press('KeyW');frames(14);release('KeyW');tap('KeyL');frames(10);
  run("assert.equal(lab.grip?.f,targetH());assert.equal(battleH.run.catches,1)");
  tap('KeyR');tap('KeyK');frames(128);
  run("assert(!openHoldsH(targetH()));assert.notEqual(targetH(),targetA())");
  // Start a real cinematic, then pause and resume. The first J skips it only.
  tap('Digit3');frames(69);
  run("assert(battleH.intro.t>.8);assert.equal(clock,0);assert.equal(targetH().hp,305)");
  const playhead=run("battleH.intro.t");
  tap('KeyM');frames(100);assert.equal(run('battleH.intro.t'),playhead);tap('KeyM');
  tap('KeyJ');frames(3);run("assert(!battleH.intro);assert(readyH());assert(!player.a);assert(!moves.length)");
  tap('KeyR');frames(325);
  run("assert(!battleH.intro);assert(readyH());assert.equal(clock,0)");
  tap('KeyL');frames(9);
  run("assert(lab.grip&&lab.grip.f!==targetH());assert(targetH().boss);assert.equal(targetH().hp,305)");
  pair('KeyD','KeyK');frames(55);
  run("assert(targetH().hp<305);assert(targetH().boss)");
  tap('KeyR');tap('KeyJ');tap('Enter');frames(96);
  run("assert(targetH().a?.fan);assert(effects.some(e=>e.type==='feather'))");
  frames(2300);run("assert.equal(lab.state,'lost');assert(clockH.panel)");
  tap('KeyR');tap('KeyJ');
  run("assert.equal(livingH().length,3);assert.equal(battleH.run.peak,0);assert(!lab.grip&&!lab.input&&!lab.scars.length)");
  run("foes=[targetH()];foes[0].x=player.x+56");
  tap('KeyL');frames(12);run("assert(!lab.grip);assert(battleH.hint.includes('首领不可擒'))");
  tap('Digit3');tap('KeyJ');
  run("const chief=targetH();chief.hp=1;chief.x=player.x+40");
  tap('KeyK');frames(86);
  run("assert(!targetH());assert(!endedH());assert(livingH().length>0);assert(!clockH.summary.includes('首领 '))");
  tap('Digit1');press('KeyL');frames(22);tap('KeyM');release('KeyL');tap('KeyM');frames(18);
  run('assert(!lab.grip&&!shots.length&&!lab.input)');
  tap('KeyR');pair('KeyL','Space');frames(3);run("assert.equal(player.a.kind,'dodge')");
  tap('KeyR');press('KeyL');frames(21);release('KeyL');frames(19);run('assert(player.qi>=145&&player.qi<152)');
  // Isolate last-hit frames to exercise death, cleanup, and next stage.
  for(let i=0;i<3;i++){
    tap('Digit'+(i+1));if(i===2)tap('KeyJ');
    run("for(const f of foes){f.x=player.x+55;f.y=player.y;f.hp=1;f.cd=3;}");
    pair('KeyL','KeyK');frames(122);
    run("assert.equal(lab.state,'won');assert(!targetH());assert(!pending);assert(battleH.completed.has(battleH.round))");
    tap('Enter');run("assert.equal(battleH.round,"+(i+1)%3+");assert(readyH())");
  }
  assert(paints>500);
  // Every new move is checked in isolation on the same 60 Hz live clock.
  // No pose or rendered frame controls damage. Choose the active boundaries
  // on the simulation so hits, dodges and whiffs can be repeated exactly.
  run(`
    function setup3(id,dx=65){
      const big=['skim','dive','rain'].includes(id);
      runH(big?'crane':'staff');
      assert.equal(foes.length,1);assert(!battleH.intro);
      lab.state='play';
      const f=targetH();
      f.x=player.x+dx;f.y=player.y;
      begin3(f,player,id);
      return f;
    }
    function ticks3(n){for(let j=0;j<n;j++){stepH(1/60);draw()}}
    for(const id of Object.keys(strokes3)){
      const f=setup3(id),a=f.a;
      const nth=Math.ceil(a.wind*60-1e-6);
      ticks3(nth-1);assert.equal(player.hp,110,id+' early hit');
      ticks3(1);assert.equal(player.hp,110-a.move.hit,id+' contact');
      ticks3(50);assert.equal(player.hp,110-a.move.hit-(id==='wheel'?12:0),id+' repeat');
      assert(!f.a);assert(!openHoldsH(f));assert.equal(f.z,0);
      const other=setup3(id);
      player.y=other.y+74;
      ticks3(85);assert.equal(player.hp,110,id+' escaped lane');
      assert.equal(openHoldsH(other),!other.boss,id+' recovery');
    }
    // Swing once behind a target, lose the axe to an interrupt, then sidestep
    // the first sweep only. The return must remain a committed second hit.
    const away=setup3('anvil');player.x=away.x+56;ticks3(54);
    assert.equal(player.hp,110);assert(openHoldsH(away));
    const lost=setup3('ram');
    hurtF(lost,6,null,0);ticks3(42);assert.equal(player.hp,110);
    const pair=setup3('wheel');player.y+=54;ticks3(44);
    assert(pair.a.beat);assert(!openHoldsH(pair));assert.equal(player.hp,110);
    player.y-=54;ticks3(34);assert.equal(player.hp,98);assert(!openHoldsH(pair));
    const air=setup3('dive');ticks3(20);
    assert(air.z>0);const height=air.z;
    openH();ticks3(100);assert.equal(air.z,height);closeH();
    player.y+=63;ticks3(57);assert.equal(player.hp,110);assert.equal(air.z,0);
    // Below half the next decision is rain. Three zones must not stack
    // on a wall or follow a target after the initial commitment.
    runH('crane');const leader=targetH();
    lab.state='play';leader.hp=149;leader.cd=0;player.x=80;leader.x=342;ticks3(2);
    assert.equal(leader.a.id,'rain');assert.equal(leader.a.marks.length,2);
    const lane=leader.a.lane;
    player.y+=70;ticks3(30);assert.equal(leader.a.lane,lane);
    ticks3(37);assert.equal(player.hp,110);assert(leader.red3);
    const cancelled=setup3('rain');
    effects.push({type:'feather',t:0,life:1.5,x:player.x,y:player.y,d:1,slope:0,z:30});
    hurtF(cancelled,400,null,0);ticks3(67);
    assert.equal(player.hp,110);assert.equal(lab.state,'won');
    const crown=setup3('dive');ticks3(24);
    runH('reset');assert(battleH.solo&&!battleH.intro&&foes.length===1);
    assert(!targetH().a&&targetH().z===0&&!effects.length);
    softMotion=true;setup3('skim',170);ticks3(64);softMotion=false;
    assert.equal(player.hp,94);
    console.log('OK · six enemy techniques, contact, independent return, aim lock, whiff, phase, pause, cleanup, reduced motion');
  `);
  // A dodge between the two strikes can avoid the second even after the
  // first connects. A fresh solo session must not change the normal roster.
  run("setup3('wheel')");frames(56);
  run("assert.equal(player.hp,101);assert.equal(targetH().a.beat,1)");
  pair('KeyL','Space');frames(29);
  run("assert.equal(player.hp,101);assert(!openHoldsH(targetH()))");
  tap('Digit2');run("assert(!battleH.solo);assert.equal(foes.length,3)");
  // Full encounters, original rosters and damage. Choose controls every
  // 100 ms using only relative positions, the hero's state and the HUD.
  for(let i=0;i<3;i++){
    tap('Digit'+(i+1));if(i===2)tap('KeyJ');
    tap('Enter');
    for(let n=0;n<550&&!run('endedH()');n++){
      const state=run(`(()=>{
        const p=player;
        const dist=f=>abs(f.x-p.x)+2*abs(f.y-p.y);
        const f=livingH().sort((a,b)=>dist(a)-dist(b))[0];
        if(!f)return null;
        return [f.x-p.x,f.y-p.y,p.qi,p.dir,!!(p.a||p.stun>0),f.boss];
      })()`);
      if(!state){frames(6);continue}
      const [x,y,qi,dir,busy,boss]=state,moving=[];
      if(Math.abs(x)>62||dir*x<0)moving.push(x<0?'KeyA':'KeyD');
      if(Math.abs(y)>14)moving.push(y<0?'KeyW':'KeyS');
      for(const key of moving)press(key);
      if(!busy){
        if(Math.abs(x)<103&&Math.abs(y)<43&&qi>=100)pair('KeyL','KeyK');
        else if(Math.abs(x)<83&&Math.abs(y)<25)tap(boss?'KeyK':'KeyJ');
      }
      frames(6);for(const key of moving)release(key);
    }
    console.log(run("[arenaH().name,lab.state,Math.round(live)+'s','hero HP '+player.hp,'damage '+battleH.run.damage,'peak '+battleH.run.peak].join(' · ')"));
    run("assert.equal(lab.state,'won')");
  }
  console.log('OK · HUD ranks, wall break, K and miss windows, guard recovery, control lock, boss, adds, feather volley, dodge, charge, pause, defeat, victory, next round');
});
