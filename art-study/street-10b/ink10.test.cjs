// node ink10.test.cjs      Optional local canvas smoke test: node ink10.test.cjs --art
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.join(__dirname,'../../src',f+'.js'),'utf8');
const code=fs.readFileSync(path.join(__dirname,'ink10.js'),'utf8');
const combat=src('combat'), wind=src('wind'),hold=src('grapple/hold');
const noop=()=>{}, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const audio=vm.runInNewContext(src('grapple/foley')+';Object.keys(foley23)');
const ctx={scene:{width:960,min:310},cam:0,camY:0,softMotion:false,clamp,ambient:1,live:2,
  abs:Math.abs,sign:Math.sign,db:{guidance:true},labels:[{}],rand:()=>0,streetStall:{active:false},trafficLife:{blocked:()=>false},trafficPatrol:{contact:noop},
  adventureGrip:null,rowA2:()=>0,dust:noop,has:()=>false,tune:()=>0,race:null,lensID:1,gain:noop,
  tone:noop,noiseLayer:noop,kickCam:noop,burst:noop,flash:noop,guard:0,chainTime:0,shake:0,
  cue23:key=>assert(audio.includes(key),key),grappleState:{reach:73,onCatch:noop,report:noop},
  yard:{claim(f){assert(!f.a);ctx.asked++;return ctx.allow}}};
const sprites=src('sprites');
const api=vm.runInNewContext([
  sprites.slice(0,sprites.indexOf('function pose(f)')),hold,wind.slice(0,wind.indexOf('function readWind(')),
  combat.slice(combat.indexOf('function applyDamage('),combat.indexOf('function act(')),code,
  '({ ...ink10,combatGrip,imminentHit,applyDamage })'
].join('\n'),ctx);

function test({side=1,rate=120,pair=false,px=455,py=405,fx,fy=375,allow=true}={}){
  const p=ctx.player={kind:'hero',x:px,y:py,dir:side,z:0,hp:100,guard:0,stun:0};
  const f={role10:'ink',kind:'paper',x:fx??(p.x+side*(pair?52:205)),y:pair?p.y:fy,
    dir:-side,walk:0,cd:0,hp:33,id:2,z:0,knock:0,stun:0,streetTier:1,glow:0,pair10:pair,a:null};
  ctx.asked=0;ctx.allow=allow;ctx.grappleState.grip=null;
  function tick(dt){
    f.cd-=dt;p.guard-=dt;p.stun-=dt;
    api.step(f,p,dt);
    assert(f.x>=26&&f.x<=934&&f.y>=310&&f.y<=502);
  }
  function until(t){
    assert(f.a);
    while(f.a&&f.a.t+1e-7<t)tick(Math.min(1/rate,t-f.a.t));
  }
  function grab(){
    // The yard filters wet targets before native targetA sees them.
    ctx.foes=api.submerged(f)?[]:[f];
    p.a={kind:'grab',wind:.065,t:0};
    api.combatGrip(p,p.a,.07);
    return ctx.grappleState.grip?.f===f;
  }
  tick(1/rate);
  return {f,p,tick,until,grab};
}
for(const rate of [30,60,120])for(const side of [1,-1]){
  const {f,p,tick,until}=test({side,rate});
  assert.equal(ctx.asked,1);assert.equal(f.a.ink10,'dive');
  until(.24);assert(!api.submerged(f));
  until(.27);assert(api.submerged(f));
  until(.69);assert(api.submerged(f));
  until(.80);assert(!api.submerged(f));
  assert.equal(f.x,p.x+side*57);assert.equal(f.dir,-side);
  until(1.11);assert(api.imminentHit(p,f));
  until(1.26);assert.equal(p.hp,89);
  until(2.14);assert(!f.a);
  for(let i=0;i<2*rate&&!f.a;i++)tick(1/rate);
  assert.equal(f.a?.ink10,'pair');assert.equal(ctx.asked,2);
  until(.45);assert.equal(p.hp,82);
  until(.73);assert(api.imminentHit(p,f));
  until(1);assert.equal(p.hp,82,'guard protects against second hit');
  until(1.53);assert(!f.a);
  for(let i=0;i<2*rate&&!f.a;i++)tick(1/rate);
  assert.equal(f.a?.ink10,'dive');assert.equal(ctx.asked,3);
}
for(const shift of [-1,1]){
  const {f,p,until,grab}=test();
  until(.42);p.y+=shift*45;p.dir=-1;
  until(1.36);assert.equal(f.x,512);assert.equal(f.dir,-1);assert.equal(f.y,405);
  assert.equal(p.hp,100);until(1.96);assert(f.a.did);
  p.y=405;p.dir=1;assert(grab());assert(f.held&&!f.a&&!api.submerged(f));
}
for(const point of [.16,.816,1.43]){
  const {f,p,until,grab}=test({fx:508,fy:405});
  until(point);assert(grab());assert(!f.a&&f.held);assert(!api.draw(f));assert(!api.submerged(f));
}
{
  const {f,p,until,grab}=test();
  until(.61);p.x=f.x-43;p.y=f.y;
  assert(api.submerged(f));assert(!grab());assert(!f.held);
  f.a=null;assert(!api.submerged(f));
}
for(const point of [.15,.83,1.17]){
  const {f,until}=test();until(point);
  api.applyDamage(f,3,null,22);assert(!f.a&&!api.submerged(f));assert.equal(f.hp,30);
}
for(const move of [{x:517},{z:59},{y:431},{x:433}]){
  const {p,until}=test();until(.73);Object.assign(p,move);until(1.32);assert.equal(p.hp,100);
}
for(const pair of [false,true]){
  const {f,p,until}=test({pair});
  until(f.a.wind-.1);assert(api.imminentHit(p,f));f.a.read=true;until(1.36);assert.equal(p.hp,100);
}
{
  const {p,until}=test({pair:true});p.y+=39;until(.59);p.y-=39;
  until(.9);assert.equal(p.hp,91,'step back into the second palm');
}
{
  const {f,tick}=test({allow:false});for(let i=0;i<120;i++)tick(1/60);
  assert(!f.a&&ctx.asked>0&&!api.submerged(f));
}
for(const side of [-1,1])for(const py of [310,502]){
  const px=side===1?927:33;
  const {f,tick}=test({side,py,px,fx:px-side*145,fy:410});
  for(let i=0;i<300&&!f.a;i++)tick(1/60);
  assert.equal(f.a?.ink10,'pair','blocked wall cannot force a rear dive');
}
console.log('PASS ink10 · timing, claims, lock, W/S, grab, wind, guard, interruption, walls');
async function art(){

  const {createCanvas,loadImage}=require('@napi-rs/canvas');
  const c=ctx.c=createCanvas(490,490).getContext('2d');ctx.images={};
  for(const name of ['masks','duel'])ctx.images[name]=await loadImage(path.join(__dirname,'../../pack',name+'.webp'));
  c.translate(245,280);c.lineWidth=7;
  let frames=0;
  for(const quiet of [true,false])for(const side of [1,-1])for(const pair of [true,false]){
    ctx.softMotion=quiet;
    const {f,tick}=test({side,pair});
    while(f.a){
      const before=JSON.stringify(f);
      c.clearRect(-245,-280,490,490);assert(api.draw(f));
      assert.equal(c.getTransform().e,245);assert.equal(c.getTransform().f,280);assert.equal(c.lineWidth,7);
      assert.equal(JSON.stringify(f),before);
      tick(1/60);frames++;
    }
  }
  console.log('PASS ink10 · native art, mirrored and reduced motion ·',frames,'frames');
}
if(process.argv.includes('--art'))art().catch(e=>{console.error(e);process.exitCode=1});
