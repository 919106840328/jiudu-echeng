// Each key event goes through the normal keyboard handlers and fixed-step clock.
const assert=require('node:assert/strict');
module.exports=async function sprintTest(make){
  const h=make(71);
  await h.reset();
  const {start,press,release,tap,frames,player:p,s,lab,run}=h;
  const active=()=>run('streetRun.active()'),pose=()=>run('streetRun.pose()');
  const twice=(k,delay=5)=>{tap(k);frames(delay);press(k)};
  const origin=[p().x,p().y];
  const movement=()=>[p().x-origin[0],(p().y-origin[1])/.72];
  const length=([x,y])=>Math.hypot(x,y);
  const close=(a,b)=>assert(Math.abs(a-b)<.001,a+' vs '+b);
  for(const k of ['a','d','w','s']){
    start();frames(3);press(k);frames(5);
    h.send(k,'keydown',true);press(k);frames(5);assert(!active());
    const walk=length(movement());assert(walk>0);release(k);
    start();twice(k,17);assert(!active());release(k);
    start();twice(k);frames(10);assert(active());
    const fast=length(movement());
    assert(fast>walk*1.5&&fast<walk*1.71);
    frames(3);close((length(movement())-fast)/3,walk/10*1.7);
    const stop=movement();
    release(k);frames(4);assert(!active());assert.equal(pose(),-1);assert.deepEqual(movement(),stop);
  }
  start();tap('d');press('w');assert(!active());release('w');
  start();twice('a');press('d');assert(!active());release('a');release('d');
  start();twice('d');frames(10);const straight=length(movement());release('d');
  start();twice('d');press('w');frames(10);close(length(movement()),straight);
  assert(movement()[0]>0&&movement()[1]<0);release('d');assert(!active());
  const last=p().y;frames(3);assert(p().y<last);release('w');
  start();s.job=2;twice('a');const cycle=new Set();
  for(let i=0;i<26;i++){frames(1);cycle.add(pose())}
  assert.equal(cycle.size,6);assert.equal(s.job,2);release('a');
  for(const k of ['j','k','l','Space','m','e','blur','stun']){
    start();twice('d');frames(3);assert(active());
    if(k==='blur')h.events.blur[0]();
    else if(k==='stun')p().stun=.15;
    else tap(k);
    frames(4);assert(!active(),k);assert.equal(pose(),-1);
    if(k==='m'||k==='e'){
      assert.equal(s.layer,k==='m'?'desk':'talk');
      tap(k==='m'?'m':'k');
    }
    frames(20);assert(!active());release('d');
  }
  start();tap('a');tap('m');tap('m');press('a');assert(!active());release('a');
  start();twice('d');frames(86);assert.equal(s.place,'foodlane');assert(!active());release('d');
  start();twice('w');frames(40);assert.equal(s.place,'alley');assert(!active());release('w');
  start();tap('j');frames(21);twice('d',2);frames(3);assert(active());
  tap('l');frames(10);assert(lab.grip&&!active());release('d');
  twice('w');frames(34);assert(lab.grip&&!active());tap('k');frames(65);
  assert.equal(s.place,'street');assert.equal(s.throwDirection,'W');
  assert.equal(h.hud.run.pins,1);release('w');tap('j');frames(45);assert.equal(h.hud.run.breaks,1);
  console.log('OK · four sprints, walking, diagonal, parcel cycle, input resets, exits, run to grab, drag and wall finisher');
};
