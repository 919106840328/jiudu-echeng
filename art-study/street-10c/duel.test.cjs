'use strict';
// Offline, with an isolated v0.8 document, real 10B input loop and street host.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=path.resolve(__dirname,'../../tests/sim.cjs');
const {ctx,fixtures}=new Function('require','__dirname',fs.readFileSync(file,'utf8').split('let tests = fs.readFileSync')[0]+';return {ctx,fixtures}')(require('node:module').createRequire(file),path.dirname(file));
const load=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8').replace(/\r/g,'');
const shell=load('../street-10b/play.html');
let game=shell.slice(shell.indexOf('const flaskMemory'),shell.indexOf('const bootSheets='));
const f={crew10:load('../street-10b/crew10.js').trim(),yard:load('../street-10b/yard.js').trim()},old={...f};
function sub(k,from,to){
  if(f[k].split(from).length!==2)throw Error(k+' / '+from);
  f[k]=f[k].replace(from,()=>to);
}
require('./duel.cjs')({f,sub,after:(k,s,t)=>sub(k,s,s+'\n'+t),before:(k,s,t)=>sub(k,s,t+'\n'+s)});
for(const k of Object.keys(f)){
  if(!game.includes(old[k]))throw Error('missing '+k);
  game=game.replace(old[k],()=>f[k]);
}
const auto=game.slice(game.indexOf('if (!flask.drinking && !moves.length && player &&'),game.indexOf('tick(1 / 60);',game.indexOf('if (!flask.drinking && !moves.length && player &&')));
if(!auto.includes('forms10.chain'))throw Error('missing held key path');
const widget=Object.getPrototypeOf(ctx.document.getElementById('stage'));widget.dataset={};widget.setAttribute=()=>{};
vm.runInContext(game+'\n'+fixtures+'\n'+load('duel.js')+'\nfunction pump(){'+auto+'advance(1/60);tick(1/60);}\n'+String.raw`
let modern=true;
const forge={modern:()=>modern,foley:()=>modern};
function pair(testRound=2){
  down.KeyJ=down.KeyW=down.KeyS=down.KeyD=false;
  yard.prepare(1);key('KeyJ');player.x=466;player.y=424;
  const [b,p]=foes;b.x=604;b.y=424;p.x=testRound===2?730:212;p.y=testRound===2?366:370;
  p.dir=testRound===2?-1:1;nextCar=Infinity;
  Object.defineProperty(yard,'round',{configurable:true,value:testRound});
  return [b,p];
}
for(const n of [2,3]){
 const [b,p]=pair(n);down.KeyJ=true;
 let cast=0,hitAt=-1;
 for(let i=0;i<260&&yard.stage==='fight';i++){
   pump();
   if(p.a?.waist10)cast++;
   if(p.a?.waist10&&p.a.connected){hitAt=i;break;}
 }
 assert.ok(cast&&hitAt>0&&player.hp<66,'standing J stopped by pole in wave '+n);
 console.log('wave',n,'held J / pole connects',hitAt,'hp',player.hp);
}
for(const move of ['sidestep','rush','guard','read','still','throw']){
 const [b,p]=pair(); b.x=518;b.y=424;p.x=601;p.y=424;p.cd=0;b.cd=7;
 if(move==='throw'){
   key('KeyL');sim(.23);assert.equal(adventureGrip.grip?.f,b);
   down.KeyD=true;key('KeyK');sim(1.1);
   assert.ok(p.hp<p.max&&b.hp<b.max&&!p.a);assert.equal(player.hp,66);continue;
 }
 for(let i=0;i<100&&!p.a;i++)pump();
 assert.ok(p.a?.waist10);
 const initial=player.hp,y=p.y;
 if(move==='sidestep')down.KeyW=true;
 if(move==='rush')down.KeyD=true;
 if(move==='guard')player.guard=.9;
 for(let i=0;i<41;i++){
   if(i===30){down.KeyW=down.KeyD=false;if(move==='read'){down.KeyL=true;key('KeyL');key('Space');}}
   pump();crew10.draw(p,pose(p));
 }
 down.KeyL=false;
 assert.equal(initial-player.hp,move==='still'?10:0,move);
 if(move==='read')assert.ok(p.a?.read);
 if(move==='sidestep')assert.equal(p.y,y);
}
{
  const [b,p]=pair();b.x=526;b.cd=0;p.x=600;p.y=424;p.cd=.3;
  let overlap=false,last=0;
  for(let i=0;i<210;i++){
    pump();
    if(b.a?.did&&b.a.t-b.a.wind<=1/60)last=live;
    if(b.a&&p.a){overlap=true;assert.ok(b.a.did&&!b.a.next10&&!p.a.did);}
    if(p.a?.did){assert.ok(live-last>=.35);break;}
  }
  assert.ok(overlap&&p.a?.waist10&&p.a.did);
}
for(const n of [1,2]){
 modern=n===1;
 const [b,p]=pair(n);
 down.KeyJ=true;
 for(let j=0;j<190;j++){pump();assert.ok(!p.a?.waist10);}
}
console.log('duel OK: sidestep, rush, guard, precise step, standing contact, throw, old AI and first round');
`,ctx,{filename:'duel-host.js'});
