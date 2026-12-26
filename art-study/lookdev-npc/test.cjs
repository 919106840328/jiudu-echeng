// Keyboard-level integration check with the same scripts, images and combat rules as play.html.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
require('./pack.cjs');
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8');
let ms=500,painted=0;
const ctx=new Proxy({
  drawImage(pic,...values){assert(pic?.width&&values.every(Number.isFinite));painted++},
  measureText(t){return {width:String(t).length*12}},globalAlpha:1,
  createLinearGradient(){return this},createRadialGradient(){return this}
},{get:(o,k)=>o[k]??(()=>{})});
const elements=new Map(),events={};
function node(){
  const children=[],parts=new Map();
  return {children,style:{setProperty(){}},width:1600,height:900,dataset:{},firstChild:{},classList:{toggle(){},remove(){}},
    focus(){},blur(){},addEventListener(){},attributes:{},setAttribute(k,v){this.attributes[k]=v},replaceChildren(){children.length=0},
    getBoundingClientRect(){return {width:800,height:450,left:40,top:25}},matches(){return false},
    getContext(){return ctx},append(x){children.push(x)},
    querySelector(s){if(!parts.has(s))parts.set(s,node());return parts.get(s)}};
}
const get=id=>{if(!elements.has(id))elements.set(id,node());return elements.get(id)};
const page=read('play.html');
const document={body:node(),getElementById:get,createElement:node,querySelectorAll:()=>[],addEventListener(){}};
const window={addEventListener(k,f,before){const q=events[k]??=[];before?q.unshift(f):q.push(f)}};
class Image {
  set src(url){assert(fs.existsSync(path.resolve(__dirname,url)),url);this.width=this.naturalWidth=1672;this.height=941;this.complete=true;this.onload()}
}
const env=vm.createContext({document,window,Image,console,assert,requestAnimationFrame(){},setInterval(){},performance:{now:()=>ms}});
const run=code=>vm.runInContext(code,env,{timeout:6000});
run('Math.random=(()=>{let seed=584;return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})()');
for(const [,f] of page.matchAll(/<script src="([^"]+)"/g))run(read(f));
function send(code,kind){
  const ev={code,timeStamp:ms,target:get('view'),preventDefault(){},stopImmediatePropagation(){this.done=true}};
  for(const fn of events[kind]){fn(ev);if(ev.done)break}
}
const press=k=>send(k,'keydown'),release=k=>send(k,'keyup'),tap=k=>{press(k);release(k)};
const frames=n=>{for(let i=0;i<n;i++){ms+=1000/60;run('renderH()');movie.tick(1/60)}};
let movie;
setImmediate(()=>{
  movie=run('neighborhood');
  const s=movie.state,mode=k=>assert.equal(s.mode,k),eq=assert.equal;
  const ok=()=>tap('KeyJ'),back=()=>tap('KeyK'),talk=()=>tap('KeyE');
  const complete=()=>{if(s.shown<s.line.text.length)ok()};
  const pick=i=>{complete();get('answers').children[i].onclick()};
  const position=()=>[s.place,s.x,s.y,s.dir,s.distance];
  const stationary=(action,n=16)=>{
    const at=position();action();frames(n);mode('street');assert.deepEqual(position(),at);
  };
  const point=(x,y)=>stationary(()=>{
    for(const type of ['onpointerdown','onpointermove','onpointerup','onclick']){
      get('streetView')[type]?.({clientX:x*.5+40,clientY:y*.5+25,pointerType:'mouse'});
    }
  });
  const hold=(k,n)=>{press(k);frames(n);release(k)};
  const choose=(i)=>{tap('KeyM');mode('paper');get('paperList').children[i].onclick()};
  const current=()=>get('nearAction').hidden?0:1;

  mode('street');eq(s.job,0);eq(s.near.id,'qi');eq(current(),1);
  assert(!page.includes('id="ways"'));eq(get('nearLabel').textContent,'和阿旗交谈');
  assert(get('streetTip').textContent.includes('沈砚'));frames(160);
  eq(get('streetTip').textContent,'');
  assert(!/data-k="Key[WASD]"/.test(page));assert(!page.includes('class="cross"'));
  const arrows=['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'];
  for(const key of arrows)stationary(()=>hold(key,13));
  assert(!get('streetView').onclick&&!get('streetView').onpointermove&&!get('whereNext').onclick);
  for(const [x,y] of [[310,285],[795,320],[1400,240],[1088,610]]){
    point(x,y);
  }
  point(510,650);point(795,790);
  for(const i of [0,1,2])stationary(()=>{
    choose(i);mode('paper');eq(s.index,i);talk();
  });
  run('assert(clockH.panel);assert(!lab.input&&!lab.grip&&!player.a)');
  press('KeyD');frames(3);talk();mode('talk');
  const at=s.x;
  assert(s.shown<s.line.text.length);ok();eq(s.shown,s.line.text.length);eq(s.index,0);
  frames(8);release('KeyD');eq(s.index,0);eq(at,s.x);
  tap('KeyL');tap('Digit2');run('assert.equal(battleH.round,0);assert(!lab.input&&!lab.grip)');
  tap('ArrowDown');ok();eq(s.line.who,'qi');complete();ok();eq(s.line.who,'shen');
  back();eq(s.index,1);pick(2);mode('street');eq(s.job,0);
  talk();talk();talk();eq(s.job,1);talk();talk();mode('street');eq(s.x,at);
  talk();assert(s.line.text.includes('锅'));back();
  hold('KeyA',74);eq(current(),0);hold('KeyW',35);
  eq(s.place,'noodle');eq(s.near.id,'zhou');mode('street');
  eq(get('nearLabel').textContent,'向周姨取面');
  point(1200,600);
  mode('street');eq(s.job,1);
  hold('KeyE',45);eq(s.job,2);mode('street');eq(s.line,null);
  assert(get('streetTip').textContent.includes('红绳'));
  talk();complete();eq(get('answers').children.length,3);ok();
  mode('paper');eq(s.paper,'food');eq(get('paperList').children.length,3);
  for(const i of [1,2,0]){
    tap('ArrowDown');eq(s.index,i);ok();mode('talk');back();
    get('paperList').children[0].onpointermove({pointerType:'mouse',movementX:0,movementY:0});
    eq(s.index,i);eq(get('paperList').children[i].attributes['aria-pressed'],'true');
  }
  tap('Escape');mode('talk');eq(s.index,0);
  back();eq(s.job,2);
  // Moving down at the counter exits even while the shopkeeper is close.
  hold('KeyD',30);hold('KeyS',30);eq(s.place,'street');
  hold('KeyD',57);hold('KeyS',32);eq(s.place,'pier');
  eq(s.near.id,'yu');eq(get('nearLabel').textContent,'给小满送面');
  point(1014,575);frames(20);eq(s.job,2);mode('street');
  talk();eq(s.job,3);mode('street');eq(s.line,null);assert(get('streetTip').textContent.includes('谢谢'));
  talk();eq(s.line.sound,'ferry');complete();ok();complete();assert(s.line.text.includes('\n'));pick(1);
  eq(s.take,'keep');eq(s.line.who,'shen');complete();ok();back();
  talk();assert(s.line.text.includes('没剪'));pick(0);complete();ok();pick(0);back();
  eq(s.take,'guard');talk();assert(s.line.text.includes('干净'));back();
  hold('KeyS',14);eq(get('nearKey').textContent,'S');stationary(talk);eq(s.place,'pier');
  hold('KeyS',18);eq(s.place,'street');
  hold('KeyA',57);hold('KeyW',11);eq(get('nearKey').textContent,'W');stationary(talk);
  hold('KeyW',24);eq(s.place,'noodle');
  hold('KeyS',32);eq(s.place,'street');
  hold('KeyD',79);mode('street');eq(s.job,3);
  eq(get('nearLabel').textContent,'给阿旗回话');
  talk();eq(s.job,4);mode('street');eq(s.line,null);
  talk();assert(s.line.text.includes('吃了没'));back();
  stationary(()=>{choose(1);get('doItem').onclick()});assert(!s.served);
  hold('KeyA',79);hold('KeyW',35);eq(s.place,'noodle');
  eq(get('nearLabel').textContent,'领阿旗留的面');
  talk();mode('street');assert(s.served);
  talk();eq(get('answers').children.length,3);back();
  console.log('OK · walk, shop, all food details, layer focus, delivery and both river responses');

  hold('KeyS',32);hold('KeyD',135);eq(s.near.id,'cat');
  talk();eq(s.partner,'cat');
  pick(0);back();assert(s.pet);
  hold('KeyW',20);mode('street');talk();eq(s.partner,'book');back();
  press('KeyA');frames(4);const x=s.x;tap('KeyM');frames(30);eq(x,s.x);
  tap('KeyM');frames(3);eq(s.x,x);release('KeyA');
  choose(4);run('assert(softMotion)');back();
  hold('KeyA',75);hold('KeyS',48);eq(s.place,'pier');
  talk();eq(s.shown,s.line.text.length);back();
  get('soundStreet').onclick();run('assert(!sound)');
  const spot=[s.place,s.x,s.y];
  choose(3);mode('battle');run("assert(readyH()&&!clockH.panel);assert.equal(foes.length,3)");
  for(const k of arrows)hold(k,5);
  run("assert(readyH());assert.equal(player.x,453);assert.equal(player.y,356)");
  tap('KeyL');frames(10);ok();frames(12);run('assert(lab.grip);assert.equal(chain,1)');
  press('KeyL');talk();release('KeyL');mode('talk');
  const snap=()=>run('JSON.stringify([clock,player.hp,player.qi,player.x,foes.map(f=>[f.hp,f.x,f.y]),chain])');
  const hp=snap();frames(180);tap('KeyL');tap('Digit3');eq(snap(),hp);
  back();mode('battle');eq(snap(),hp);run("assert(!lab.input&&lab.grip&&!clockH.panel&&lab.state==='play')");
  frames(4);tap('KeyM');get('backStreet').onclick();
  mode('street');assert.deepEqual([s.place,s.x,s.y],spot);eq(s.job,4);
  hold('KeyS',32);eq(s.place,'street');hold('KeyW',35);mode('battle');
  talk();back();run('assert(readyH()&&!lab.input&&!lab.grip&&!player.a)');
  hold('KeyA',8);run("assert(player.x<453);assert.equal(lab.state,'play')");
  tap('Digit3');talk();mode('battle');tap('KeyM');talk();
  mode('street');eq(current(),1);tap('KeyJ');tap('KeyL');frames(20);
  run('assert(clockH.panel&&!lab.input&&!lab.grip&&!player.a)');
  assert(painted>500);
  console.log('OK · WASD-only street and arena, inert clicks, journal directions, reduced motion, mid-grab pause and return');
});
