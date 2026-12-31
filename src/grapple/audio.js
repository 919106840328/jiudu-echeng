// The existing oscillator and noise cues share the foley volume.
// All cues are emitted by simulation events, never by drawing or a timer.
const mix23={
  level:.8, master:null, buffers:{}, voices:new Set(), last:new Map(), pitch:0
};
const wakeBase23=wake, swishBase23=attackSound, physicsBase23=physics;
function volume23() {
  const gain=mix23.master?.gain;
  if(gain) gain.setTargetAtTime(sound?mix23.level:0,ac.currentTime,.006);
}
function connectBed23() {
  bus.gain.value=.18;
  bus.connect(mix23.master);
}
wake=function(){
  wakeBase23();
  if(!ac || !bus || mix23.master)return;
  const master=ac.createGain(), limit=ac.createDynamicsCompressor();
  limit.threshold.value=-5;limit.knee.value=5;limit.ratio.value=8;
  limit.attack.value=.002;limit.release.value=.105;
  master.gain.value=sound?mix23.level:0;
  master.connect(limit);limit.connect(ac.destination);
  mix23.master=master;
  bus.disconnect();connectBed23();
  for(const [name,data] of Object.entries(foley23)){
    const bytes=atob(data),buffer=ac.createBuffer(1,bytes.length/2,24000);
    const channel=buffer.getChannelData(0);
    for(let i=0;i<channel.length;i++){
      const n=bytes.charCodeAt(2*i) | (bytes.charCodeAt(2*i+1)<<8);
      channel[i]=(n<<16>>16)/32768;
    }
    mix23.buffers[name]=buffer;
  }
};
function fade23(gain) {
  gain.gain.setTargetAtTime(0,ac.currentTime,.004);
}
function stopVoice23(v){
  mix23.voices.delete(v);
  fade23(v.gain);
  v.source.stop(ac.currentTime+.019);
}
function quiet23(){
  mix23.last.clear();
  if(!mix23.master)return;
  for(const voice of mix23.voices) stopVoice23(voice);
  // A new bed leaves already scheduled synth tails on the fading bus.
  fade23(bus);bus=ac.createGain();connectBed23();
}
function cue23(name,level,pitch=1,delay=0){
  if(!sound || !mix23.level || !mix23.master)return;
  const start=ac.currentTime+delay;
  if(start-(mix23.last.get(name)??-1)<.042)return;
  if(mix23.voices.size>=9){
    const faintest=[...mix23.voices].reduce((a,b)=>a.level<=b.level?a:b);
    if(faintest.level>level)return;
    stopVoice23(faintest);
  }
  mix23.last.set(name,start);
  const source=ac.createBufferSource(), gain=ac.createGain();
  source.buffer=mix23.buffers[name];
  // Small per-hit differences without consuming gameplay randomness.
  source.playbackRate.value=pitch*[1,.983,1.022,.991,1.012][mix23.pitch++%5];
  gain.gain.value=level;
  source.connect(gain);gain.connect(mix23.master);
  const voice={source,gain,level};
  mix23.voices.add(voice);
  source.onended=()=>{
    source.disconnect();gain.disconnect();mix23.voices.delete(voice);
  };
  source.start(start);
}
function clinchSound23(count){
  if(count===1) cue23('jab',.63);
  if(count===2) {
    cue23('knee',.51);
    cue23('cloth',.105,1.24,.023);
  }
  if(count===3) {
    cue23('elbow',.75,.95);
    cue23('slam',.215,1.22,.013);
  }
}
function wallSound23(smash,wood){
  if(smash){
    cue23('elbow',.62,.88);
    cue23(wood?'splinter':'break',.79,wood?1.12:.96,.019);
    cue23(wood?'wood':'chips',.21,1.22,.145);
  } else {
    cue23('slam',.63,.93);
    cue23(wood?'wood':'chips',wood?.46:.19,wood?.93:1.04,.025);
  }
}
function hitSound23(a){
  const special=a.qi || a.kind==='beam' || a.kind==='riposte';
  const heavy=special || a.heavyA || a.kind==='hammer' || a.kind==='launch';
  if(heavy){
    cue23(a.leg?'kick':'elbow',a.leg?.52:.65,special?.89:1.01);
    if(special)cue23('slam',.24,1.15,.016);
  }else if(a.leg)cue23('kick',.45);
  else cue23('jab',.53,a.kind==='jab2'?.88:1.08);
}
attackSound=function(a,second=false){
  if(a.normal&&['jab','jab2','hammer','kick','launch'].includes(a.kind)){cue23('swing',a.kind==='hammer'?.19:.105,a.kind==='jab'?1.47:a.leg?.92:1.08);return;}
  swishBase23(a,second);
  if(a.kind==='grab')return; // Grabs and wall finishers share an engine action.
  if(a.kind==='dodge')cue23('cloth',.24,.86);
  else if(a.kind==='beam')cue23('throw',.22,1.48);
  else cue23('swing',a.qi?.23:.14,a.leg?.92:1.25);
};
physics=function(f,dt){
  const falling=f!==player && (f.fallSound || f.lastBody);
  physicsBase23(f,dt);
  if(falling && !f.fallSound && !f.lastBody)cue23('slam',.285,1.18);
};
