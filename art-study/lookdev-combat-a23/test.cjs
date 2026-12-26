const vm = require('node:vm');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {studyEngine,studyArt,studyPath22} = require('./engine.js');
const read = f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const ctx2d = new Proxy({
  drawImage(img) { assert.ok(img,'画面缺素材'); },
  measureText(t){return {width:String(t).length*12}},
  createLinearGradient(){return this},createRadialGradient(){return this}
},{get(t,key){ return t[key] ?? (()=>{}); }});
const ui = {style:{}, dataset:{},classList:{add(){},remove(){},toggle(){}},getContext(){return ctx2d},appendChild(){},append(){},addEventListener(){},setAttribute(){}};
const document = {getElementById:()=>({...ui}),addEventListener(){},createElement:()=>({...ui}),body:ui,documentElement:ui};
const ctx=vm.createContext({document,window:{addEventListener(){}},ASSETS:{},motionData:{},finale:{},assert,studyArt,console});
const run = s=>vm.runInContext(s,ctx,{timeout:5000});
// Browser scripts share a scope, including the asset path helper.
new vm.Script(read('engine.js')+'\n'+studyEngine(read('../../index.html')));
for(const sheet of ['shenyan','bridge','receivers','hold23','hurt23','drag23','elbow23']) {
  const png=fs.readFileSync(path.join(__dirname,studyPath22(sheet)));
  assert.equal(png.toString('ascii',1,4),'PNG');
  assert.equal(png[25],6);
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],['bridge','elbow23'].includes(sheet)?[1536,1024]:[1448,1086]);
}
run(studyEngine(read('../../index.html')));
for(const s of ['trial.js','rivals.js','../../src/grapple/ink.js','../../src/grapple/motion.js','../../src/grapple/keyframes.js','../../src/grapple/figures.js','../../src/grapple/foley.js','../../src/grapple/audio.js','../../src/grapple/reactions.js','../../src/grapple/hold.js','replay.js','forms.js']) run(read(s));
if (fs.existsSync(path.join(__dirname,'paint.js'))) run(read('paint.js'));
else run('hud=()=>{}');
run(`
  for (const sheet of studyArt) images[sheet]={width:1600,height:1000,complete:true,naturalWidth:1600};
  let msA = 0;
  function framesA(n) { for(let i=0;i<n;i++){msA+=1000/60;stepA(1/60);draw()} }
  function tapA(k,ms=60){pressA(k,msA);releaseA(k,msA+ms)}
  function pairA(k,delay=330){pressA('KeyL',msA);tapA(k);releaseA('KeyL',msA+delay)}
  function startA(spot='street') { resetA(spot); lab.state='play'; draw(); }
  function soloA(spot) {startA(spot); foes.length=1;foes[0].cd=100;}
  startA(); framesA(280); assert(player.hp<player.max);
  soloA(); tapA('KeyL',199); framesA(6); assert(lab.grip);
  assert.deepEqual(pose(player).slice(0,2),['boxing',13]);
  pressA('KeyJ',msA);framesA(20);assert.equal(lab.grip.count,1);releaseA('KeyJ',msA);
  for(let i=0;i<3;i++){tapA('KeyJ');framesA(12)}
  assert.equal(lab.grip.count,3); assert.equal(foes[0].hp,80);
  const x = player.x;pressA('KeyD',msA);framesA(12);releaseA('KeyD',msA);assert(player.x>x);
  tapA('KeyK');framesA(30);assert(!lab.grip && foes[0].hp<80);
  for (const [spot,k,wall] of [['left','KeyA','左墙'],['right','KeyD','右墙'],['back','KeyW','后景']]) {
    soloA(spot);tapA('KeyL');framesA(8);pressA(k,msA);tapA('KeyK');releaseA(k,msA);framesA(33);
    assert.equal(foes[0].embed,wall);
    tapA('KeyJ');framesA(4);assert(foes[0].embed);framesA(13);assert(!foes[0].embed);assert.equal(lab.log[0].name,'破墙重击');
  }
  for(const [k,kind] of [['KeyJ','forge'],['KeyK','spin'],['Space','dodge']]) {
    soloA();pressA('KeyL',msA);framesA(22);tapA(k);releaseA('KeyL',msA);framesA(1);
    assert.equal(player.a.kind,kind);framesA(58);assert.equal(lab.log.length,1);assert(!lab.grip&&!shots.length);
  }
  soloA();tapA('KeyL',200);framesA(11);assert.equal(player.a.kind,'beam');framesA(36);assert(foes[0].hp<98);
  soloA();pressA('KeyL',msA);framesA(15);nowA=msA;assert.equal(pose(player)[1],13);
  clearA();releaseA('KeyL',msA);framesA(18);assert(!lab.grip && !shots.length && !player.a);
  soloA();tapA('KeyJ');framesA(13);tapA('KeyJ');framesA(13);tapA('KeyL');framesA(9);assert(lab.grip);
  hurtP(9,player.x-22);assert(!lab.grip);
  soloA();pairA('Space');framesA(21);assert(player.x<400);
  soloA();player.qi=0;pairA('KeyK');framesA(3);assert.equal(player.a.kind,'kick');
  soloA();tapA('Space');framesA(8);tapA('KeyL');framesA(3);assert.equal(player.a.kind,'slam');framesA(50);
  soloA();tapA('KeyL');framesA(158);assert(!lab.grip);
  soloA();foes[0].boss=true;tapA('KeyL');framesA(14);assert(!lab.grip);
  soloA();tapA('KeyL');framesA(7);tapA('Space');framesA(1);assert(!lab.grip && !player.z);
  soloA();pressA('KeyL',msA);framesA(15);hurtP(10,400);releaseA('KeyL',msA);framesA(45);
  assert(!shots.length && lab.log[0].name==='蓄力中断');
  soloA();tapA('KeyL');framesA(1);tapA('KeyK');framesA(9);assert(foes[0].flight);
  soloA();tapA('KeyL');pressA('KeyA',msA);framesA(12);
  assert(lab.grip && player.dir===-1 && player.x<493 && lab.grip.f.x<player.x);
  soloA();pressA('KeyA',msA);tapA('KeyL');framesA(12);assert(!lab.grip);
  soloA();tapA('KeyL',300);pressA('KeyA',msA);framesA(11);assert.equal(player.a.dir,1);
  soloA();tapA('KeyJ');framesA(12);tapA('KeyJ');framesA(13);tapA('KeyK');framesA(10);
  assert.equal(player.a.kind,'launch');tapA('Space');framesA(5);assert(player.z>0);
  soloA();tapA('KeyJ');framesA(12);tapA('KeyJ');framesA(13);tapA('KeyJ');framesA(11);
  assert(foes[0].knock>0);
  soloA();foes[0].a={kind:'kick',wind:0.65,t:0.56,dur:1};pairA('Space');framesA(15);
  assert(hasWind(player));tapA('KeyJ');framesA(4);assert(player.a.counter);
  soloA();pairA('Space');framesA(20);pairA('Space');framesA(2);
  assert.equal(lab.log[0].name,'闪避恢复中');
  soloA('back');tapA('KeyL');framesA(7);pressA('KeyW',msA);tapA('KeyK');releaseA('KeyW',msA);
  framesA(33);assert(foes[0].embed);
  const second=spawn('paper',player.x-53,player.y);second.cd=100;
  pressA('KeyA',msA);framesA(2);releaseA('KeyA',msA);tapA('KeyL');framesA(8);
  assert(foes[0].embed && lab.grip.f===second);tapA('Space');framesA(320);assert(!foes[0].embed);
  soloA();const bystander=spawn('paper',player.x+130,player.y);bystander.cd=100;
  tapA('KeyL');framesA(7);tapA('KeyK');framesA(32);assert.equal(bystander.hp,20);
  soloA();lab.threshold=240;tapA('KeyL',205);framesA(8);assert(lab.grip);
  soloA();lab.threshold=160;tapA('KeyL',175);framesA(4);assert.equal(player.a.kind,'beam');
  soloA();lab.threshold=200;foes[0].hp=5;tapA('KeyJ');framesA(80);assert.equal(lab.state,'won');
  startA();framesA(2400);assert.equal(lab.state,'lost');
  lab.roster='paper';soloA('back');tapA('KeyL');framesA(9);
  for (let i=0;i<3;i++){tapA('KeyJ');framesA(20);assert(lab.log[0].name.startsWith(blowsA2[i]));}
  assert.equal(foes[0].hp,15);
  pressA('KeyW',msA);tapA('KeyK');releaseA('KeyW',msA);framesA(30);
  assert(foes[0].dying && foes[0].embed && foes[0].hp===0);assert.equal(dead,1);
  framesA(120);assert.equal(lab.state,'won');assert.equal(dead,1);
  lab.roster='stick';
  function pinA2() {
    soloA('back'); tapA('KeyL');framesA(7);
    pressA('KeyW',msA); tapA('KeyK');releaseA('KeyW',msA);framesA(34);assert(foes[0].embed);
  }
  pinA2();tapA('KeyJ');framesA(4);hurtP(7,player.x-20);framesA(20);
  assert(foes[0].embed && foes[0].hp===83);
  for (const delay of [1,6,12,17,20,24]) {
    soloA('back');tapA('KeyL');framesA(10);pressA('KeyW',msA);tapA('KeyK');releaseA('KeyW',msA);
    framesA(delay);tapA('KeyJ');framesA(49-delay);
    assert.equal(lab.log[0].name,'破墙重击','buffer '+delay);
    assert.equal(foes[0].hp,38);
  }
  soloA('back');tapA('KeyL');framesA(10);pressA('KeyW',msA);tapA('KeyK');releaseA('KeyW',msA);
  framesA(4);hurtP(7,player.x-60);framesA(21);assert(!foes[0].embed && !foes[0].flight);
  soloA('back');tapA('KeyL');framesA(10);pressA('KeyW',msA);tapA('KeyK');releaseA('KeyW',msA);
  framesA(11);tapA('KeyJ');pressA('KeyA',msA);framesA(36);
  assert(foes[0].embed && lab.log[0].name==='直拳');
  pinA2();tapA('KeyL',510);framesA(21);assert(!foes[0].embed);
  assert.equal(lab.log[0].name,'气功破墙');assert(foes[0].returnLane>0);
  framesA(45);assert(foes[0].y>405);
  for(const [kind,school] of Object.entries(schoolsA2)) {
    lab.roster=kind;
    for(const id of school.actions) {
      soloA();const rival=foes[0];rival.x=player.x+Math.min(89,artsA2[id].reach+artsA2[id].step-7);
      beginA2(rival,player,id);framesA(Math.ceil(rival.a.dur*60)+6);
      assert(player.hp<player.max,id+' should connect');
      assert(!rival.a,id+' should recover');
      soloA();const miss=foes[0];beginA2(miss,player,id);player.y=scene.min;framesA(Math.ceil(miss.a.dur*60)+6);
      assert.equal(player.hp,player.max,id+' wrong lane');
      soloA();beginA2(foes[0],player,id);framesA(4);tapA('KeyJ');framesA(8);
      assert(!foes[0].a && player.hp===player.max,id+' must be interruptible');
      soloA();beginA2(foes[0],player,id);framesA(Math.floor((artsA2[id].wind-0.085)*60));
      pairA('Space');framesA(14);assert(hasWind(player),id+' perfect evade');
    }
    startA('back');framesA(415);assert(foes[0].turnA>=school.actions.length,kind+' cycle');
  }
  lab.roster='all'; startA('back');
  for(let i=0;i<680;i++) {framesA(1);assert(foes.filter(f=>f.a).length<=2);}
  resetA();assert(!lab.debris.length && !lab.scars.length && !lab.grip && !moves.length);
  // Verify the visible poses against live damage and the simulation clock,
  // including rewinding, camera pauses and the release boundary.
  const replayHP=new Map([[23,98],[24,92],[46,92],[47,86],[51,86],[69,86],
    [70,80],[115,80],[116,65],[151,65],[152,20],[198,20]]);
  const sticky=[];
  startReview21();
  for(let n=1-dragTicks23;n<=end21-dragTicks23;n++) {
    demoStep21();draw();
    const f=foes[0];
    if(replayHP.has(n)) assert.equal(f.hp,replayHP.get(n),'hp at frame '+n);
    if(n===47) {
      assert.equal(lab.grip.count,2);
      assert.equal(lab.pops.at(-1).count,2);
      assert(Math.abs(pair21(lab.grip).hero[4]+55)<1e-6);
      assert(freeze>0);
    }
    if(n>=47&&n<=50) sticky.push(JSON.stringify(pair21(lab.grip)));
    if(n===53) assert(pair21(lab.grip).foe[1]<-55);
    if(n===99) assert(f.flight&&!f.flight.free&&f.z>55);
    if(n===100) assert(f.flight.free);
    if(n===116) assert(f.embed==='后景'&&!f.crater.broken);
    if(n===151) assert(f.embed&&player.a.finish===f&&!player.a.did);
    if(n===152) assert(!f.embed&&f.crater.broken&&f.exit21&&player.a.did);
    if(n===179) assert(f.y>scene.min+32&&f.z>45);
    if(n===198) assert(!f.z && f.knock>0);
  }
  assert.equal(new Set(sticky).size,1);
  assert.equal(lab.state,'paused');
  seek21(188);const chips=JSON.stringify(lab.debris);
  seek21(83);assert.equal(foes[0].hp,86);
  seek21(188);assert.equal(JSON.stringify(lab.debris),chips);
  resetA();assert(!lab.review&&foes.length===4&&!lab.grip&&!lab.pops.length);
  for(const [key,expected] of [['KeyJ','face'],['KeyK','kick']]) {
    soloA();tapA(key);framesA(12);
    assert.equal(foes[0].reacting?.kind,expected);
  }
  for(const n of [6,14]){
    soloA('back');tapA('KeyL');framesA(8);pressA('KeyW',msA);tapA('KeyK');releaseA('KeyW',msA);
    framesA(n);hurtP(7,player.x-35);framesA(31);
    assert.equal(!!foes[0].embed,n===14);
  }
  for (const gap of [2,8,12,17]) {
    soloA('back');tapA('KeyL');framesA(8);
    for(let i=0;i<3;i++){tapA('KeyJ');framesA(gap);}
    pressA('KeyW',msA);tapA('KeyK');releaseA('KeyW',msA);framesA(7);
    tapA('KeyJ');framesA(99);
    assert.deepEqual(lab.log.slice(0,5).map(x=>x.name),
      ['破墙重击','摔向后景','压肘重击 3/3','提膝撞击 2/3','短拳击腹 1/3'],'gap '+gap);
    assert.equal(foes[0].hp,20);
  }
  soloA('back');tapA('KeyL');framesA(8);
  for(let i=0;i<3;i++){tapA('KeyJ');framesA(2);}
  tapA('KeyK');tapA('Space');framesA(33);
  assert(!lab.grip&&!moves.length&&!foes[0].flight);
  const drawKey22=key22, used=new Set();
  let visible=[];
  key22=(name,frame,...args)=>{
    const sheet={shenyan:shen22,bridge:bridge22,receivers:receive22.flat(),hold23,elbow23,hurt23,drag23}[name];
    const i=sheet.indexOf(frame);
    assert(i>=0 && args.every(Number.isFinite));
    const [l,t,r,b]=frame;
    const wide=name==='bridge'||name==='elbow23';
    assert(l>=0&&t>=0&&l<r&&t<b&&r<=(wide?1536:1448)&&b<=(wide?1024:1086));
    const ref=name+'-'+i;
    visible.push(ref);used.add(ref);
    drawKey22(name,frame,...args);
  };
  for(const kind of ['paper','stick','shade']) {
    startReview21(kind);
    const row=rowA2(foes[0])*4;
    for(let n=1-dragTicks23;n<=174;n++){
      visible=[];demoStep21();draw();
      if(lab.frame===26)assert(lab.grip.moving&&visible[0].startsWith('drag23-'));
      if(n===24)assert.deepEqual(visible,['hurt23-'+(row+1),'hold23-3']);
      if(n===70)assert.deepEqual(visible,['hurt23-'+row,'elbow23-3']);
      if(n===76)assert.deepEqual(visible,['hurt23-'+(row+3),'elbow23-5']);
      if(n===47)assert.deepEqual(visible,['receivers-'+(row+1),'shenyan-2']);
      if(n===95||n===98)assert.deepEqual(visible,['receivers-'+(row+2),n===95?'bridge-3':'bridge-4']);
      if(n===116)assert(visible.includes('receivers-'+(row+3)));
      if(n===152 && kind!=='paper') {
        assert(visible.includes('shenyan-10'));
        assert.equal(effects.filter(e=>e.type==='ring').length,1);
      }
    }
  }
  for(const [name,count] of [['hold23',12],['elbow23',6],['hurt23',12],['drag23',12]]) {
    for(let i=0;i<count;i++)assert(used.has(name+'-'+i),name+' missing key '+i);
  }
  assert.equal(used.size,70);
  console.log('OK · A2.3 '+used.size+' drawn keys, three opponents, paired actions, recoil, replay, release, three walls, fatal pin, break, beam, all 8 attacks, interrupts, wind, groups, reset and A controls');
`);

// Track BufferSource starts in the real simulation. Ignore the engine's noise
// buffer and verify that replay seeks, freezes and misses don't fire contacts.
ctx.atob=atob;
run(`
{
  const fired=[];
  function param(){return {value:0,setValueAtTime(){},setTargetAtTime(){},exponentialRampToValueAtTime(){}}}
  function node(){return {gain:param(),frequency:param(),playbackRate:param(),
    threshold:param(),knee:param(),attack:param(),release:param(),ratio:param(),
    connect(){},disconnect(){},stop(){},start(t){
      const cue=Object.keys(mix23.buffers).find(k=>this.buffer===mix23.buffers[k]);
      if(cue)fired.push([lab.frame,cue]);
    }}}
  const createBuffer=(_n,length,rate)=>{
    assert.equal(rate,24000);
    const data=new Float32Array(length);
    return {getChannelData:()=>data};
  };
  ac={sampleRate:24000,currentTime:0,createGain:node,createOscillator:node,
    createBufferSource:node,createDynamicsCompressor:node,createBiquadFilter:node,createBuffer};
  bus=node();sound=true;wake();
  assert.equal(Object.keys(mix23.buffers).length,14);
  for(const sample of Object.values(mix23.buffers)){
    const data=sample.getChannelData(0);
    assert(data.length>=2300 && data.length<20000);
    assert(data.some(v=>Math.abs(v)>.8)&&data.every(v=>Math.abs(v)<.95));
  }
  startReview21('stick');
  for(let n=0;n<end21;n++){
    ac.currentTime+=1/30;
    for(const v of mix23.voices)v.source.onended();
    demoStep21();
  }
  console.log(fired.map(([frame,k])=>frame+' '+k).join(' / '));
  for (const [k,frames] of Object.entries({jab:[60],knee:[83],elbow:[106,188],throw:[136],
    slam:[106,152,228],break:[188],swing:[5,56,76,100,186]})){
    assert.deepEqual(fired.filter(f=>f[1]===k).map(f=>f[0]),frames);
  }
  assert(fired.some(([n,k])=>k==='step' && n>=15 && n<=51));
  fired.length=0;seek21(188);assert.equal(fired.length,0);
  assert(sound);assert.equal(mix23.voices.size,0);
  sound=false;startReview21('paper');for(let i=0;i<end21;i++)demoStep21();
  assert.equal(fired.length,0);sound=true;
  lab.roster='stick';soloA();foes[0].x+=210;
  tapA('KeyJ');framesA(18);
  assert(fired.some(f=>f[1]==='swing'));assert(!fired.some(f=>f[1]==='jab'));
  fired.length=0;soloA();tapA('KeyJ');framesA(16);
  assert.equal(fired.filter(f=>f[1]==='jab').length,1);
  fired.length=0;soloA();tapA('KeyK');framesA(23);
  assert.equal(fired.filter(f=>f[1]==='kick').length,1);
  fired.length=0;soloA();beginA2(foes[0],player,'cleave');framesA(55);
  assert(player.hp<player.max && fired.some(f=>f[1]==='wood'));
  fired.length=0;soloA();player.guard=1.5;beginA2(foes[0],player,'cleave');framesA(55);
  assert.equal(player.hp,player.max);assert(!fired.some(f=>f[1]==='wood'));
  fired.length=0;soloA('back');player.x-=155;foes[0].x-=155;
  tapA('KeyL');framesA(8);pressA('KeyW',msA);tapA('KeyK');releaseA('KeyW',msA);
  framesA(33);assert(foes[0].embed && foes[0].crater.wood);
  tapA('KeyJ');framesA(18);
  assert.equal(fired.filter(f=>f[1]==='splinter').length,1);
  assert(!fired.some(f=>f[1]==='break'));
  quiet23();
  for(const name of Object.keys(foley23))cue23(name,.2);
  assert.equal(mix23.voices.size,9);
  resetA();assert.equal(mix23.voices.size,0);
  console.log('OK · A2.3 foley, gain, contact frames, misses, mute, seek, voice limit and reset');
}
`);
