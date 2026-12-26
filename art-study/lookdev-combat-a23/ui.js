const controlsA = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','KeyL','KeyK','KeyJ','Space']);
const contactsA = new Map(), padsA = [...document.querySelectorAll('[data-k]')];
const hintsA = [...document.querySelectorAll('[data-m]')];
let lastLogA, lastTimeA=0, carryA=0;
function textA(id,s) {
  const box=$(id);
  if (box.textContent!==s) box.textContent=s;
}
function updateA() {
  $('reel').hidden=!lab.review;
  document.body.classList.toggle('watching',lab.review);
  $('demo').setAttribute('aria-pressed',String(lab.review));
  textA('demo',lab.review?'返回实战':'动作慢放');
  if(lab.review) {
    $('frame').value=lab.frame;
    textA('moment',title21());
    textA('count',lab.frame+' / '+end21);
    textA('pauseLabel',lab.state==='paused'?(lab.frame===end21?'重播':'播放'):'暂停');
    $('pause').disabled=false;
    for (const b of document.querySelectorAll('[data-review]')) {
      b.setAttribute('aria-pressed',String(b.dataset.review===lab.kind23));
    }
    const paper=lab.kind23==='paper';
    textA('lastBeat',paper?'倒地':'破墙');
    $('lastBeat').dataset.stop=paper?'232':'188';
    textA('match','慢放 · '+schoolsA2[lab.kind23].name);
    textA('helpTitle','同一帧看三种受击');
    textA('help',paper?'纸面挨完三下会在撞墙时被击败。切换棍手或青衣可看破墙补拳。':'点招名定位，按左右箭头逐帧看。切换下方对手，画面会停在同一帧。');
    return;
  }
  const ms=heldMsA(), last=lab.log[0], pending=ms>=0;
  const full=pending && ms>=lab.input.limit;
  textA('result',pending ? (full ? '蓄力中' : '准备抓头') : last?.name || '等你出招');
  $('result').classList.toggle('bad',!!last?.bad && !pending);
  textA('duration',pending ? 'L · '+ms+' ms' : last ? last.key+(last.ms!=null ? ' · '+last.ms+' ms' : '') : '');
  textA('pauseLabel',lab.state==='paused' ? '继续' : '暂停');
  $('pause').disabled=!['play','paused'].includes(lab.state);
  if (last!==lastLogA) {
    lastLogA=last;
    const items=lab.log.map(row=>{
      const item=document.createElement('span'), key=document.createElement('b');
      key.textContent=row.key+' ';
      item.append(key,row.name+(row.ms!=null ? ' '+row.ms+'ms' : ''));
      return item;
    });
    $('records').replaceChildren(...(items.length ? items : ['每次按 L 都会记录时长']));
  }
  for(const row of hintsA) {
    const k=row.dataset.m;
    const active=pending ? k===(full?'beam':'grab') : (lab.grip?'grab':player.a?.kind)===k;
    row.classList.toggle('active',active);
  }
  const h=foes.find(f=>f.embed && !f.dying);
  const help = lab.grip ? ['抓打 '+lab.grip.count+' / 3  ·  '+(blowsA2[lab.grip.count]||'准备摔出'),'按住 W 再按 K，往后景摔。靠近左右墙时，也能按住 A 或 D 再按 K。'] :
    h ? ['嵌入'+(h.crater.wood?'木门':h.embed==='后景'?'砖墙':h.embed),'走近按 J 震出墙体，也可对准目标长按 L 再松手，用气功波破墙。'] :
    hasWind(player) ? ['借风反击','现在按 J 打出穿心拳，或按 K 挑空。'] :
    lab.state==='ready' ? ['试试后景嵌墙','轻按 L 抓头，按住 W 再按 K 摔向后景。靠近按 J 破墙，或用气功波把人轰出来。'] :
    ['试试蓄力转招',touchHints || window.innerWidth<=680 ?
      '按住 L，滑到跳键闪避，或滑到 J / K 出必杀。也可以双指同时按。' :
      '按住 L，等掌心变青，再按空格闪避或按 J / K 出必杀。松开 L 就能接下一招。'];
  textA('match',lab.roster==='all'?'一对四':'单练 · '+schoolsA2[lab.roster].name);
  textA('enemyRead',lab.foeMove ? '对方出招　'+lab.foeMove : lab.roster==='all'?
    '留意招名和红圈，起手时可以打断':'对方招式　'+schoolsA2[lab.roster].actions.map(k=>artsA2[k].name).join(' · '));
  textA('helpTitle',help[0]);textA('help',help[1]);
  for (const b of padsA) b.classList.toggle('on',b.dataset.k==='KeyL' ? !!lab.input : !!down[b.dataset.k]);
}
function paintA() { draw();updateA(); }
function restartA(spot) {
  contactsA.clear();resetA(spot);carryA=0;lastTimeA=0;paintA();
}
function pauseA(blur=false) {
  if(lab.review) {
    if (lab.state==='play') lab.state='paused';
    else if (!blur) {
      if(lab.frame>=end21) startReview21();
      lab.state='play';
    }
    if(lab.state==='paused') quiet23();
    else if(sound) wake();
    carryA=lastTimeA=0;paintA();return;
  }
  if (lab.state==='play') {
    if (!blur) advanceA(performance.now());
    if (lab.state!=='play') { paintA(); return; }
    lab.state='paused';clearA();contactsA.clear();quiet23();
  } else if (lab.state==='paused' && !blur) lab.state='play';
  else return;
  lastTimeA=carryA=0;
  paintA();
}
// Move the simulation to each event boundary. On a slow frame, keyup must not
// erase the movement or the catch that should have preceded it.
function advanceA(t) {
  if(t<=lastTimeA) return;
  const elapsed=lastTimeA ? Math.min(0.45,(t-lastTimeA)/1000) : 0;
  lastTimeA=t;
  nowA=t;
  if(lab.state!=='play') return;
  carryA+=elapsed*(lab.review?0.5:lab.speed);
  while(carryA>=1/60) {
    if(lab.review)demoStep21();else stepA(1/60);
    carryA-=1/60;
  }
}
let lastPaintA=0;
function renderA() {
  const time=performance.now();
  if (lab.state==='paused' || (lab.state==='ready' && time-lastPaintA<60)) return;
  if (time-lastPaintA<12) return;
  ambient+=Math.min(0.1,(time-lastPaintA)/1000);
  lastPaintA=time;
  advanceA(time);
  if (lab.state==='play'||lab.state==='ready'||lab.state!==lastEndA) {
    paintA();lastEndA=lab.state;
  }
}
let lastEndA='';
function loopA() {
  renderA();
  requestAnimationFrame(loopA);
}
function connectA() {
  $('pause').innerHTML='<span id="pauseLabel">暂停</span><kbd>Esc</kbd>';
  $('pause').onclick=()=>pauseA();
  $('demo').onclick=()=>{
    if(lab.review) return restartA();
    if(sound)wake();
    contactsA.clear();carryA=lastTimeA=0;
    startReview21();paintA();
  };
  const seek=n=>{carryA=lastTimeA=0;seek21(n);paintA();};
  $('frame').oninput=e=>seek(Number(e.target.value));
  $('prev').onclick=()=>seek(lab.frame-1);
  $('next').onclick=()=>seek(lab.frame+1);
  for(const stop of document.querySelectorAll('[data-stop]')) stop.onclick=()=>seek(Number(stop.dataset.stop));
  for(const b of document.querySelectorAll('[data-review]')) b.onclick=()=>{
    lab.kind23=b.dataset.review;
    seek(lab.frame);
  };
  $('reset').onclick=()=>restartA();
  $('motion').checked=softMotion;
  $('motion').onchange=e=>softMotion=e.target.checked;
  $('infinite').checked=false;
  $('infinite').onchange=e=>{
    lab.infinite=e.target.checked;
    if(lab.infinite) player.qi=200;
    paintA();
  };
  function setSound23(enabled) {
    sound=enabled;
    if(sound) wake(); else quiet23();
    volume23();
    $('audio').setAttribute('aria-label',sound?'音效开':'音效关');
    $('audio').setAttribute('aria-pressed',String(sound));
    $('audio').querySelector('span').textContent=sound?'音效开':'音效关';
  }
  $('volume').value=80;
  $('volume').oninput=e=>{
    mix23.level=Number(e.target.value)/100;
    setSound23(mix23.level>0);
  };
  $('audio').onclick=()=>{
    if(!sound && !mix23.level){mix23.level=.8;$('volume').value=80;}
    setSound23(!sound);
    if(sound)cue23('catch',.18,1.24);
  };
  $('slow').checked=false;
  $('slow').onchange=e=>{lab.speed=e.target.checked?0.5:1;};
  for (const id of ['spots','limits','rivals']) {
    const choices=[...$(id).querySelectorAll('button')];
    for(const b of choices) b.onclick=()=>{
      for(const option of choices) option.setAttribute('aria-pressed',String(b===option));
      if(id==='rivals') {lab.roster=b.dataset.v;restartA();}
      else if(id==='spots') restartA(b.dataset.v);
      else lab.threshold=Number(b.dataset.v);
    };
  }
  cv.addEventListener('click',()=>{
    if(lab.review || lab.state==='paused') pauseA();
    else if(['won','lost'].includes(lab.state)) restartA();
  });
  document.addEventListener('click',e=>{
    if(e.detail && e.target.closest('button,label,input')) document.activeElement?.blur();
  });
  window.addEventListener('blur',()=>pauseA(true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseA(true);});
  window.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if(e.target===$('volume') && e.code.startsWith('Arrow')) return;
    if(e.code==='Escape'||e.code==='KeyR'){
      e.preventDefault();
      if(!e.repeat) e.code==='Escape' ? pauseA() : restartA();
      return;
    }
    if (lab.review || !controlsA.has(e.code)) return;
    if(e.code==='Space' && e.target.matches?.('input,button') && !lab.input) return;
    e.preventDefault();
    if(e.repeat) return;
    if(e.target.matches?.('input,button')) e.target.blur();
    advanceA(e.timeStamp);
    if(sound)wake();
    pressA(e.code,e.timeStamp);
  });
  window.addEventListener('keyup',e=>{
    if (lab.review || !controlsA.has(e.code)) return;
    if(e.target===$('volume') && e.code.startsWith('Arrow') && !down[e.code]) return;
    advanceA(e.timeStamp);
    releaseA(e.code,e.timeStamp);
  });
  for(const b of padsA) {
    b.oncontextmenu=e=>e.preventDefault();
    b.onpointerdown=e=>{
      e.preventDefault();
      advanceA(e.timeStamp);
      if(sound)wake();
      b.setPointerCapture(e.pointerId);
      contactsA.set(e.pointerId,b.dataset.k);
      pressA(b.dataset.k,e.timeStamp);
    };
    b.onpointermove=e=>{
      const k=contactsA.get(e.pointerId);
      if (!k) return;
      const to=document.elementFromPoint(e.clientX,e.clientY)?.dataset.k;
      advanceA(e.timeStamp);
      if (k==='KeyL' && lab.input && !lab.input.used && ['KeyJ','KeyK','Space'].includes(to)) {
        pressA(to,e.timeStamp);releaseA(to,e.timeStamp);
      } else if (['KeyW','KeyA','KeyS','KeyD'].includes(k) && ['KeyW','KeyA','KeyS','KeyD'].includes(to) && to!==k) {
        releaseA(k,e.timeStamp);pressA(to,e.timeStamp);contactsA.set(e.pointerId,to);
      }
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      const k=contactsA.get(e.pointerId);
      if(!k) return;
      contactsA.delete(e.pointerId);
      advanceA(e.timeStamp);
      if (k==='KeyL' && e.type!=='pointerup') lab.input=null;
      if (![...contactsA.values()].includes(k)) releaseA(k,e.timeStamp);
    };
  }
  if(touchHints) $('view').setAttribute('aria-label','按住 L 可滑向拳腿或跳');
  $('overlay').hidden=true;
  restartA('back');
  requestAnimationFrame(loopA);
  // Embedded browser previews can throttle animation callbacks while focused.
  setInterval(()=>{if(!document.hidden && lab.state==='play' && performance.now()-lastPaintA>55) renderA();},33);
}
Promise.all(artReady).then(connectA).catch(studyError);
