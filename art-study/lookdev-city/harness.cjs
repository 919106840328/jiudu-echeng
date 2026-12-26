// No dependencies. Use the exact shipped scripts, event listeners, art paths and fixed-step loop.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const here=f=>path.resolve(__dirname,f);
const read=f=>fs.readFileSync(here(f),'utf8');
function harness(seed=41){
  let ms=9500,painted=0;
  const elements=new Map(),events={},bad=[],storage=new Map(),accesses=[];
  const ctx=new Proxy({
    drawImage(pic,...v){assert(pic?.width>0&&v.every(Number.isFinite),'invalid drawImage '+(pic?.src||'')+' '+v);painted++},
    measureText(t){return {width:String(t).length*15}},globalAlpha:1,
    createLinearGradient(){return this},createRadialGradient(){return this},
    createPattern(){return this}
  },{get:(o,k)=>o[k]??(()=>{})});
  const classes=()=>{const c=new Set();return {toggle(k,v){if(v)c.add(k);else c.delete(k)},remove:k=>c.delete(k),contains:k=>c.has(k)}};
  function node(){
    const children=[],parts=new Map();
    return {children,style:{setProperty(){}},width:1600,height:900,dataset:{},firstChild:{},classList:classes(),
      focus(){},blur(){},addEventListener(){},attributes:{},setAttribute(k,v){this.attributes[k]=v},replaceChildren(){children.length=0},
      getBoundingClientRect(){return {width:800,height:450,left:40,top:25}},matches(){return false},innerHTML:'',
      getContext(){return ctx},append(x){children.push(x)},querySelectorAll(){return []},
      querySelector(s){if(!parts.has(s))parts.set(s,node());return parts.get(s)}};
  }
  const get=id=>{if(!elements.has(id))elements.set(id,node());return elements.get(id)};
  const page=read('play.html');
  for(const [,file] of page.matchAll(/<link rel="stylesheet" href="([^"]+)"/g))assert(read(file).length>100,file);
  const document={body:node(),getElementById:get,createElement:node,querySelectorAll:()=>[],addEventListener(){}};
  const window={addEventListener(k,f,before){const q=events[k]??=[];before?q.unshift(f):q.push(f)}};
  class Image {
    set src(url){
      const file=here(url);assert(fs.existsSync(file),url);
      const header=Buffer.alloc(32),fd=fs.openSync(file,'r');
      fs.readSync(fd,header);fs.closeSync(fd);
      if(header.toString('ascii',1,4)==='PNG'){
        this.width=header.readUInt32BE(16);this.height=header.readUInt32BE(20);
      }else{
        const fmt=header.toString('ascii',12,16),n=header.readUInt32LE(21);
        this.width=fmt==='VP8L'?(n&16383)+1:fmt==='VP8X'?header.readUIntLE(24,3)+1:header.readUInt16LE(26)&16383;
        this.height=fmt==='VP8L'?((n>>>14)&16383)+1:fmt==='VP8X'?header.readUIntLE(27,3)+1:header.readUInt16LE(28)&16383;
      }
      assert(this.width>0&&this.height>0,url);
      this.naturalWidth=this.width;this.naturalHeight=this.height;this.complete=true;this.onload();
    }
  }
  const check=k=>{accesses.push(k);assert.equal(k,'jiudu.study.town.v1')};
  const localStorage={getItem(k){check(k);return storage.get(k)??null},setItem(k,v){check(k);storage.set(k,v)}};
  const env=vm.createContext({document,window,Image,assert,localStorage,console:{log:console.log,error:e=>bad.push(e)},
    requestAnimationFrame(){},setInterval(){},performance:{now:()=>ms}});
  const run=(s,name='scenario')=>vm.runInContext(s,env,{filename:name});
  run('Math.random=(()=>{let seed='+seed+';return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})()');
  for(const [,f] of page.matchAll(/<script src="([^"]+)"/g))run(read(f),f);
  const game=run('({s:city,play:townPlay,fight:streetFight,ledger,folio,lab,hud:battleH,wards,bookmark,world,menuFood,stock:stockV7,books,streetBook,tapes})');
  const update=run('now=>{nowA=now;townPlay.step(1/60)}');
  const code=k=>k.length===1?'Key'+k.toUpperCase():k;
  function send(k,kind,repeat=false){
    const ev={code:code(k),timeStamp:ms,target:get('view'),repeat,preventDefault(){},stopImmediatePropagation(){this.done=true}};
    for(const fn of events[kind]){fn(ev);if(ev.done)break}
  }
  const press=k=>send(k,'keydown'),release=k=>send(k,'keyup'),tap=k=>{press(k);release(k)};
  const frames=(n,paint=true)=>{for(let i=0;i<n;i++){ms+=1000/60;update(ms)}if(paint)game.play.paint()};
  const hold=(k,n)=>{press(k);frames(n);release(k)};
  const wait=(condition,n=300,why='timed out')=>{
    for(let i=0;i<n;i++){if(condition())return i;frames(1,false)}
    assert(condition(),why+' '+run('JSON.stringify([city.layer,city.place,Math.round(player.x),Math.round(player.y),player.a?.kind,city.near?.id,player.hp])'));
  };
  const start=()=>game.play.start();
  const travel=name=>{game.fight.enter(name);game.play.show('world');frames(2)};
  const reset=async()=>{
    await new Promise(resolve=>setImmediate(resolve));
    if(bad.length)throw bad[0];
    assert.equal(get('overlay').hidden,true);
    assert(painted>0);assert.equal(accesses.length,0);
    assert(!page.includes('onclick='));
    run('sound=false');
  };
  return {...game,run,reset,get,accesses,storage,send,press,release,tap,hold,wait,frames,start,travel,events,
    player:()=>run('player'),db:()=>run('db'),foes:()=>run('foes'),painted:()=>painted};
}
module.exports=harness;
