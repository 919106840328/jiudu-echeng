'use strict';
const codesH=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyL','KeyJ','KeyK','Space']);
const contactsH=new Map(),commandsH=[...document.querySelectorAll('[data-k]')];
const clockH={last:0,carry:0,drawn:0,choice:0,lock:0,panel:false,summary:'',stamp:0};
function clearH(){
  contactsH.clear();clearA();quiet23();
  clockH.last=clockH.carry=0;
  for(const key of commandsH)key.classList.remove('held');
}
function startH(index,solo=false){
  clearH();
  clockH.choice=index;clockH.panel=false;clockH.lock=0;
  $('sheet').hidden=true;$('bar').hidden=false;
  $('pad').hidden=!$('touch').checked;
  setRoundH(index,solo);syncEntranceH();paintH(true);
}
function advanceH(now){
  const rt=clockH;
  if(rt.panel||now<=rt.last)return;
  nowA=now;
  const elapsed=rt.last?Math.min(.24,(now-rt.last)/1000):0;
  rt.last=now;ambient+=elapsed;
  if(battleH.intro){runEntranceH(elapsed);return;}
  if(lab.state!=='play')return;
  rt.carry+=elapsed;
  while(rt.carry>=1/60){
    stepH(1/60);
    rt.carry-=1/60;
    if(endedH()){
      paintH(true);
      openH(true);
      break;
    }
  }
}
function paintH(force=false){
  draw();
  const b=battleH,now=performance.now();
  if(!force&&now-clockH.stamp<66)return;
  clockH.stamp=now;
  const f=targetH();
  const details=[arenaH().name+(b.solo?' · 单练':''),b.intro?'首领登场 · J 跳过':lab.state,'生命 '+player.hp+'/'+player.max,'气 '+Math.floor(player.qi)+'/200',
    ...(f?[(f.boss?'首领 ':'精英 ')+rankNameH(f)+' '+f.hp+'/'+f.max,rankNoteH(f)]:[]),
    '连击 '+(chainTime>0?chain:0),'最高 '+b.run.peak,'嵌墙 '+b.run.pins,'破墙 '+b.run.breaks,
    b.intro?'':messageH()?.[0]||'','音效 '+(sound?Object.keys(mix23.buffers).length:'关')].join(' · ');
  if(clockH.summary!==details){$('readout').textContent=details;clockH.summary=details;}
  $('special').classList.toggle('dim',player.qi<100);
  $('beam').classList.toggle('dim',player.qi<55||player.ranged>0);
  $('sidestep').classList.toggle('dim',player.skill>0);
}
function renderH(){
  const now=performance.now();
  if(clockH.panel||document.hidden||now-clockH.drawn<(readyH()&&!battleH.intro?32:11))return;
  clockH.drawn=now;advanceH(now);
  if(!clockH.panel)paintH();
}
function animateH(){renderH();requestAnimationFrame(animateH)}
function menuStatusH(){
  const b=battleH,won=lab.state==='won',lost=lab.state==='lost';
  $('heading').textContent=won?(b.solo?'单练告捷':b.completed.size===3?'三场告捷':'旗开得胜'):lost?'再接再厉':'歇一歇';
  $('score').textContent=arenaH().name+'　·　击倒 '+(lab.total-livingH().length)+' / '+lab.total+
    '　最高 '+b.run.peak+' 连击　破墙 '+b.run.breaks+' 次';
  if(b.round===1)$('score').textContent+='　擒教头 '+b.run.catches+' 次';
  $('secondary').hidden=lost||b.solo&&won;
  $('primary').textContent=won?(b.solo?'再练一次':b.round===2?'再战首场':'下一场'):lost?'再来一场':readyH()||b.modeBeforePause==='ready'?'返回本场':'继续交手';
  $('sheet').querySelector('header button').hidden=won||lost;
  for(const [i,s] of stagesH.entries()){
    const btn=$('leaves').children[i];
    btn.classList.toggle('focus',clockH.choice===i);
    btn.querySelector('.pass').hidden=!b.completed.has(i);
    btn.querySelector('small').textContent=s.subtitle+(b.best[i]?'　最高 '+b.best[i]+' 连击':'');
  }
}
function openH(result=false){
  if(clockH.panel)return;
  clockH.choice=battleH.round;
  battleH.modeBeforePause=lab.state;
  if(!result)lab.state='paused';
  clockH.panel=true;
  clockH.lock=result?performance.now()+360:0;
  // Do not cut the final landing sample when the victory card appears.
  if(result){clearA();contactsH.clear()}else clearH();
  $('sheet').hidden=false;$('bar').hidden=true;$('pad').hidden=true;
  syncEntranceH();menuStatusH();
}
function closeH(){
  if(endedH())return;
  clockH.panel=false;
  lab.state=battleH.modeBeforePause;
  clockH.last=0;clockH.carry=0;
  $('sheet').hidden=true;$('bar').hidden=false;$('pad').hidden=!$('touch').checked;
  syncEntranceH();paintH(true);
}
function confirmH(){
  if(clockH.lock>performance.now())return;
  if(clockH.choice!==battleH.round)return startH(clockH.choice);
  if(endedH()&&battleH.solo)return startH(battleH.round,true);
  if(lab.state==='won')return startH((battleH.round+1)%3);
  if(lab.state==='lost')return startH(battleH.round);
  closeH();
}
function syncSoundH(next){
  sound=!!next;
  if(sound&&!mix23.level){mix23.level=.8;$('volume').value=80}
  if(sound)wake();else quiet23();
  volume23();
  $('audio').checked=sound;
  $('mute').setAttribute('aria-label',sound?'关闭音效':'开启音效');
  $('waves').setAttribute('d',sound?'M16 8q5 4 0 8 M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6');
  if(sound)cue23('catch',.18,1.22);
}
async function fullH(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{$('full').textContent='窗口不支持全屏'}
}
function runH(action){
  if(sound)wake();
  if(action==='reset')startH(battleH.round,battleH.solo);
  if(action==='staff'||action==='crane')startH(action==='staff'?1:2,true);
  if(action==='menu')clockH.panel?closeH():openH();
  if(action==='back')closeH();
  if(action==='primary')confirmH();
  if(action==='full')fullH();
}
function physicalH(code,pressed,now){
  if(clockH.panel)return;
  advanceH(now);
  if(clockH.panel)return;
  if(battleH.intro)return;
  if(pressed){if(sound)wake();pressA(code,now)}
  else releaseA(code,now);
  for(const k of commandsH)if(k.dataset.k===code)k.classList.toggle('held',pressed);
}
function keydownH(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const k=e.code;
  if(e.target.matches?.('input,button')&&['Space','Enter'].includes(k))return;
  if(e.target===$('volume')&&k.startsWith('Arrow'))return;
  if(battleH.intro&&!clockH.panel&&['Enter','KeyJ','Space'].includes(k)){
    e.preventDefault();if(!e.repeat){endEntranceH(true);paintH(true)}return;
  }
  const index=['Digit1','Digit2','Digit3'].indexOf(k);
  if(index>=0||['KeyM','Escape','KeyR','Enter'].includes(k)){
    e.preventDefault();if(e.repeat)return;
    if(index>=0){if(sound)wake();startH(index);return}
    if(k==='KeyR'){runH('reset');return}
    if(k==='Enter'){
      if(clockH.panel)confirmH();
      else if(readyH()){if(sound)wake();lab.state='play';clockH.last=0}
      return;
    }
    runH('menu');return;
  }
  if(!codesH.has(k))return;
  e.preventDefault();if(e.repeat)return;
  if(clockH.panel){
    const d=['ArrowLeft','KeyA'].includes(k)?-1:['ArrowRight','KeyD'].includes(k)?1:0;
    if(d){
      clockH.choice=(clockH.choice+3+d)%3;
      menuStatusH();
      if(clockH.choice!==battleH.round)$('primary').textContent='前往'+stagesH[clockH.choice].name;
    }
    if(k==='KeyJ')confirmH();
    if(k==='KeyK')closeH();
    return;
  }
  if(e.target.matches?.('input,button'))e.target.blur();
  physicalH(k,true,e.timeStamp);
}
function listenH(){
  for(const [i,s] of stagesH.entries()){
    const btn=document.createElement('button');
    btn.className='card';btn.setAttribute('aria-label','第'+(i+1)+'场 '+s.name+' '+s.subtitle);
    btn.innerHTML='<img alt=""><span class="plate"><i>第 '+'壹贰叁'[i]+' 场</i><b class="pass" hidden>胜</b><strong>'+s.name+'</strong><small></small></span>';
    btn.querySelector('img').src=images[i===2?'craneArt':s.key].src;
    btn.onclick=()=>{if(sound)wake();startH(i)};
    $('leaves').append(btn);
  }
  $('stage').style.setProperty('--image','url("'+images.alley.src+'")');
  $('skip').onclick=()=>{endEntranceH(true);paintH(true)};
  $('motion').checked=softMotion;
  $('touch').checked=touchHints;
  $('motion').onchange=e=>softMotion=e.target.checked;
  $('simple').onchange=e=>battleH.brief=e.target.checked;
  $('audio').onchange=e=>syncSoundH(e.target.checked);
  $('mute').onclick=()=>syncSoundH(!sound);
  $('volume').oninput=e=>{
    mix23.level=+e.target.value/100;syncSoundH(mix23.level>0);
  };
  document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'退出全屏':'全屏'});
  document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>runH(b.dataset.action));
  document.addEventListener('click',e=>{if(e.detail&&e.target.closest('button,input,label'))document.activeElement?.blur()});
  window.addEventListener('keydown',keydownH);
  window.addEventListener('keyup',e=>{
    if(codesH.has(e.code))physicalH(e.code,false,e.timeStamp);
  });
  const blur=()=>{if(lab.state==='play'||battleH.intro)openH()};
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  for(const btn of commandsH){
    btn.oncontextmenu=e=>e.preventDefault();
    btn.onpointerdown=e=>{
      if(clockH.panel)return;
      e.preventDefault();btn.setPointerCapture(e.pointerId);
      contactsH.set(e.pointerId,btn.dataset.k);physicalH(btn.dataset.k,true,e.timeStamp);
    };
    btn.onpointermove=e=>{
      const from=contactsH.get(e.pointerId),to=document.elementFromPoint(e.clientX,e.clientY)?.dataset.k;
      if(!from||!to||from===to||clockH.panel)return;
      if(from==='KeyL'&&lab.input&&!lab.input.used&&['KeyJ','KeyK','Space'].includes(to)){
        physicalH(to,true,e.timeStamp);physicalH(to,false,e.timeStamp);
      }else if(/^Key[WASD]$/.test(from)&&/^Key[WASD]$/.test(to)){
        physicalH(from,false,e.timeStamp);physicalH(to,true,e.timeStamp);contactsH.set(e.pointerId,to);
      }
    };
    btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>{
      const k=contactsH.get(e.pointerId);if(!k)return;
      contactsH.delete(e.pointerId);
      if(k==='KeyL'&&e.type!=='pointerup')lab.input=null;
      if(![...contactsH.values()].includes(k))physicalH(k,false,e.timeStamp);
    };
  }
  $('overlay').hidden=true;
  startH(0);
  requestAnimationFrame(animateH);
  // Embedded browser windows can throttle rAF. Stick to one 60 Hz simulation.
  setInterval(()=>{if(!document.hidden&&!clockH.panel&&(lab.state==='play'||battleH.intro)&&performance.now()-clockH.drawn>55)renderH()},33);
}
Promise.all(artReady).then(listenH).catch(err=>{
  $('overlay').hidden=false;$('overlay').textContent='试映载入失败　'+err.message;console.error(err);
});
