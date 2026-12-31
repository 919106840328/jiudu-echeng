'use strict';
// node bench.test.cjs — native v0.8 laboratory with the 10b join in memory.
const path=require('path'),fs=require('fs'),vm=require('vm');
const base=path.resolve(__dirname,'../..');
const read=file=>fs.readFileSync(path.join(base,file),'utf8').replace(/\r\n/g,'\n');
const f=Object.fromEntries(require(path.join(base,'modules.cjs')).map(k=>[k,read('src/'+k+'.js')]));
function sub(k,from,to){if(f[k].split(from).length!==2)throw Error('Changed source: '+k+' / '+from.slice(0,80));f[k]=f[k].replace(from,()=>to)}
function before(k,from,x){sub(k,from,x+'\n  '+from)}
function after(k,from,x){sub(k,from,from+'\n  '+x)}
const old = path.join(__dirname,'../street-10b');
sub('sprites','\n  fighterPose(f, poseInfo);\n  if (f.glow','\n  flask.figure(f,poseInfo);\n  if (f.glow');
require(path.join(old,'join.cjs'))({f,sub,before,after});
require('./bench.cjs')({f,sub,before,after});
f['stall/scuffle']+='\n'+fs.readFileSync(path.join(__dirname,'bench.js'),'utf8');
f['stall/scuffle']+='\n'+fs.readFileSync(path.join(old,'crew10.js'),'utf8');
const laboratory=read('tests/sim.cjs')
  .replace(".map((f) => fs.readFileSync", ".map((f) => patch[f]??fs.readFileSync")
  .replace(/let tests = [^\n]+;/,'let tests = cases;');
const host=path.join(base,'tests/sim.cjs');
function run(cases){
 vm.runInThisContext('(function(require,__dirname,patch,cases){'+laboratory+'\n})')(
  require('node:module').createRequire(host),path.dirname(host),f,cases);
}

run(String.raw`
let modern=true,allow=true;
const forge={modern:()=>modern},yard={round:3,stage:'fight',submerged:()=>false,guarded:()=>false,claim:()=>allow,arena:()=>true,before(){},step(f,p,dt){crew10.step(f,p,dt)}};
(()=>{
function start(at=723){
  reset('street');still();boxes=[];chain=freeze=0;moves=[];
  db.inner=0;db.schools[0]=true;db.master[0]=24;
  Object.assign(player,{x:466,y:424,dir:1,qi:200});cam=camY=0;player.guard=0;
  const s=streetStall.state,b=s.props.find(o=>o.kind==='bench');b.x=at;
  const f=freshF('paper',345,61);Object.assign(f,{role10:'boxer',y:421,cd:.26,retry71:live+2.65,dir:-1,arrived10:live,streetTier:0});
  return {s,b,f};
}
function press(k){adventureGrip.direction(k,true);down[k]=true;key(k)}
function release(k){adventureGrip.direction(k,false);down[k]=false;if(k==='KeyL')tickQiHold(player,0)}
function tap(k){k=k.length===1?'Key'+k:k;press(k);release(k)}
function frames(n){sim(n/60)}

const event=(s,k)=>s.aiEvents.find(e=>e.kind===k);
for(const at of [723,730]){
  {
    const {s,b,f}=start(at);
    allow=false;
    for(let n=0;n<111;n++){
      frames(1);
      assert.equal(Number(s.props.includes(b))+Number(f.weapon71===b),1);
      if(f.tactic71?.race10&&f.tactic71.kind!=='seek')assert(scuffle71.pose(f));
    }
    assert.strictEqual(f.weapon71,b);
    assert(event(s,'take').time-event(s,'reach').time>=.94);
    frames(140);assert(!event(s,'wind'));
    allow=true;frames(55);assert(event(s,'swing'));
  }
  for(const move of ['chair','rush','take','displace']){
    const {s,b,f}=start(at);
    if(move==='chair'){frames(15);tap('L');tap('K')}
    if(move==='rush'){tap('D');press('KeyD');frames(39);tap('J');release('KeyD')}
    if(move==='take'){press('KeyD');frames(50);tap('L');release('KeyD')}
    if(move==='displace'){frames(55);f.x+=30}
    frames(100);
    assert(event(s,'reach')&&event(s,'interrupted')&&!event(s,'take'),move);
    assert(!f.weapon71);
    if(move==='take')assert.strictEqual(s.carry,b);
    else assert.equal(s.props.filter(o=>o===b).length,1);
    if(move==='chair'||move==='rush')assert(f.hp<61);
  }
}
for(const [on,round] of [[false,3],[true,2],[true,4]]){
  modern=on;yard.round=round;
  const {s,f}=start();frames(80);assert(!f.benchTried10&&!event(s,'seek'));
}
console.log('bench OK: pickup, swing token, actual L/K throw, running J, player steals, displacement, mode/round isolation');
})()
`);
