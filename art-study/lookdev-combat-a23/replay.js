// Follow the fall back to street level while keeping the thrower in frame.
// The particles and actors must see the same crop, even when seeking.
function reviewCamera21() {
  const fall=softMotion?1:easeA2((grappleState.frame-dragTicks23-162)/30);
  const s=mix(1.77,1.43,fall);
  c.translate(480,288);c.scale(s,s);
  c.translate(-474-35*easeA2((grappleState.frame-28)/34)-11*fall,-287-69*fall);
}
grappleState.reviewCamera=reviewCamera21;
// An input score for a live one-on-one demonstration. Replay and ordinary play
// run the same fixed-step simulation. No impact, pose or damage is forced.
const dragTicks23=36, end21=198+dragTicks23;
function startReview21(kind=lab.review?lab.kind23:lab.roster==='all'?'stick':lab.roster) {
  const {roster,spot}=lab;
  lab.roster=kind;
  resetA('back');
  Object.assign(lab,{roster,spot,review:true,kind23:kind,frame:0,state:'play'});
}
function demoStep21() {
  if(lab.state!=='play')return;
  const frame=++lab.frame,ms=frame*1000/60,n=frame-dragTicks23;
  const tap=k=>{pressA(k,ms);releaseA(k,ms+52);};
  if(frame===5)tap('KeyL');
  if(frame===15)pressA('KeyD',ms);
  if(n===15)releaseA('KeyD',ms);
  if([20,40,64].includes(n) || (n===143&&lab.kind23!=='paper'))tap('KeyJ');
  if(n===89){pressA('KeyW',ms);tap('KeyK');releaseA('KeyW',ms);}
  stepA(1/60);
  labels.length=0;
  if(frame>=end21||lab.state==='won') lab.state='paused';
}
function seek21(n) {
  const wasSound=sound;
  sound=false;
  try {
    startReview21();
    for(let i=0;i<clamp(n,0,end21);i++)demoStep21();
    lab.state='paused';
  } finally {sound=wasSound;}
}
function title21() {
  if(lab.frame<15)return '扣首';
  if(lab.frame<15+dragTicks23)return '拖行挣扎';
  const t=lab.frame-dragTicks23;
  if(lab.kind23==='paper' && t>=116)return '撞墙倒地';
  return t<20?'扣首':t<40?'短拳击腹':t<64?'提膝撞击':t<89?'压肘重击':
    t<97?'沉腰转身':t<100?'托举过肩':t<116?'过肩抛出':t<143?'嵌入后墙':t<152?'蹬地出拳':'破墙震落';
}
