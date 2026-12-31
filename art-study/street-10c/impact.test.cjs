'use strict';
// Use the shipped 10B engine, including its grip and movement rules, in memory.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=path.resolve(__dirname,'../../tests/sim.cjs');
const fixture=fs.readFileSync(file,'utf8').split('let tests = fs.readFileSync')[0];
const {ctx,fixtures}=new Function('require','__dirname',fixture+';return {ctx,fixtures}')(require('node:module').createRequire(file),path.dirname(file));
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8').replace(/\r/g,'');
const page=read('../street-10b/play.html');
let game=page.slice(page.indexOf('const flaskMemory'),page.indexOf('const bootSheets='));
function sub(k,from,to){
  if(game.split(from).length!==2)throw Error('Hook not unique: '+k+' / '+from);
  game=game.replace(from,()=>to);
}
require('./impact.cjs')({sub,after:(k,s,t)=>sub(k,s,s+'\n'+t),before:(k,s,t)=>sub(k,s,t+'\n'+s)});
const widget=Object.getPrototypeOf(ctx.document.getElementById('stage'));
widget.dataset={};widget.setAttribute=()=>{};
vm.runInContext(game+'\n'+fixtures+'\n'+read('impact.js')+'\n'+String.raw`
let modern=true,foley=true;
const forge={modern:()=>modern,foley:()=>modern&&foley};
const logs=[];
cue23=(k,v,p)=>logs.push([k,v,p,live]);
function setup(role='boxer',style=0,dir=1,gap=57){
  yard.prepare(1);key('KeyJ');schoolEquip(style);
  player.x=450;player.y=424;player.dir=dir;
  const f=foes.find(g=>g.role10===role);
  foes=[f];
  Object.assign(f,{x:450+dir*gap,y:424,dir:-dir,cd:100,hp:500,max:500});
  nextCar=Infinity;logs.length=0;
  return f;
}
function waitFor(cond,n=35){
  for(let i=0;i<n&&!cond();i++)sim(1/60);
  assert.ok(cond(),'timed out: '+cond+' attack '+player.a?.kind);
}
for(const role of ['boxer','pole'])for(let s=0;s<3;s++)for(const d of [-1,1]){
  const f=setup(role,s,d,role==='boxer'?72:55);
  key('KeyJ');waitFor(()=>f.weight10c?.type==='face');fighter(f);
  assert.equal(player.a.style,s);
  sim(.10);
  key('KeyJ');waitFor(()=>f.weight10c?.type==='gut');fighter(f);
  assert.ok(Math.abs(f.vx)<=14);
  key('KeyL');waitFor(()=>f.held,18);
  assert.equal(adventureGrip.grip?.f,f);
  assert.ok(!f.weight10c);
  fighter(f);
}
console.log('J J L · both roles, 3 schools, both directions: 12/12');
for(const role of ['boxer','pole']){
 const f=setup(role,0,1,role==='boxer'?58:94);
 f.cd=0;player.guard=0;
 waitFor(()=>crew10.imminent(player,f),120);
 const hp=player.hp;
 down.KeyL=true;key('KeyL');key('Space');sim(.05);down.KeyL=false;
 assert.ok(f.a.read);assert.equal(f.weight10c?.type,'guard');fighter(f);sim(.24);
 assert.equal(player.hp,hp);assert.ok(!f.weight10c);
}
console.log('L + Space, precise read · 2 roles');
for(const role of ['boxer','pole'])for(const k of ['KeyJ','KeyK']){
  const f=setup(role,0,1,52);
  key(k);waitFor(()=>f.weight10c);fighter(f);
  const r=f.weight10c;
  assert.equal(r.type,k==='KeyJ'?'face':'leg');
  assert.ok(!logs.some(l=>l[0]==='step'));
  waitFor(()=>r.planted);fighter(f);
  assert.ok(r.t>=r.foot&&r.t-r.foot<=1/60);
  sim(.14);assert.ok(!f.weight10c);
  assert.equal(logs.filter(l=>l[0]==='step').length,1);
}
console.log('One delayed footfall · face and leg, both roles');
for(const on of [true,false]){
 modern=on;foley=true;
 const f=setup('boxer',0,1,230);
 key('KeyJ');sim(.39);
 assert.equal(f.hp,500);assert.ok(!f.weight10c);
 assert.equal(logs.filter(l=>l[0]==='swing'&&l[1]===.115).length,+on);
 assert.ok(!logs.some(l=>l[0]==='step'||l[0]==='jab'));
}
modern=true;
for(const on of [true,false]){
 foley=on;
 const f=setup('boxer',0,1,58);
 key('KeyJ');waitFor(()=>f.weight10c);
 sim(.11);key('KeyJ');waitFor(()=>f.weight10c?.type==='gut');
 fighter(f);sim(.18);
 assert.equal(logs.filter(l=>l[0]==='knee'&&l[1]===.18).length,+on);
 assert.equal(logs.filter(l=>l[0]==='step').length,2*+on);
 assert.equal(logs.filter(l=>l[0]==='jab').length,2);
}
foley=true;
console.log('Miss, old version and independent foley toggle');
let before;
for(const on of [false,true]){
 modern=on;
 const f=setup('boxer',0,1,58);key('KeyJ');sim(.17);key('KeyJ');sim(.17);
 const a=player.a;assert.equal(a.kind,'jab2');
 const metrics=[f.hp,a.wind,a.dur,a.rate,a.base,f.stun,f.cd];
 if(on)assert.deepEqual(metrics,before);else before=metrics;
 f.x=player.x+80;f.y=player.y;
 assert.equal(targetA()===f,on);
 f.y+=32;assert.ok(!targetA());
 f.y=player.y;f.safeCatch=live+.1;assert.ok(!targetA());f.safeCatch=0;
 f.x=player.x+82;assert.ok(!targetA());
 sim(.31);f.x=player.x+80;assert.ok(!targetA());
}
console.log('Identical HP, startup, duration, speed, power, stun and CD. Grip limits OK.');
{
 const f=setup('boxer',0,1,66);
 key('KeyJ');waitFor(()=>f.weight10c);sim(.09);
 key('KeyJ');waitFor(()=>f.weight10c?.type==='gut');key('KeyK');
 waitFor(()=>f.z>1);
 assert.ok(!impact10c.body(f)&&!impact10c.lean(f,player));
}
for(const s of [0,1,2]){
 const f=setup('boxer',s,1,60);
 const sequence=[];
 for(let i=0;i<3;i++){
   key('KeyJ');waitFor(()=>player.a?.fist10?.n===i);sequence.push(player.a.kind);
   waitFor(()=>player.a?.fist10?.sounded);sim(.106);
 }
 assert.deepEqual(sequence,['jab','jab2','hammer']);
}
console.log('JJK launcher releases recoil. JJJ ends with hammer in every school.');
`,ctx,{filename:'impact.test.vm',timeout:8000});
