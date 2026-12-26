'use strict';
const neighborhood=(()=>{
  const s={
    mode:'street',place:'street',x:889,y:695,dir:1,walk:false,distance:0,now:0,fade:0,
    nodes:[],near:null,tipUntil:0,line:null,partner:null,history:[],paper:null,
    index:0,shown:0,elapsed:0,closeup:0,job:0,served:false,take:'',pet:false,fromFight:false
  };
  const walkKeys={KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
  const selection={KeyA:-1,KeyW:-1,ArrowLeft:-1,ArrowUp:-1,KeyD:1,KeyS:1,ArrowRight:1,ArrowDown:1};
  const keys=new Set(),consumed=new Set(),heard=new Map();
  const moves=new Set(['KeyE','KeyJ','KeyK','KeyM','Escape','Enter','Space','KeyL',...Object.keys(selection)]);
  const modes=['KeyJ','Enter','Space','KeyE'];
  const w=1600;
  let last=0,entries=[],choices=[];
  const tell=str=>$('announcement').textContent=str;
  const openSound=()=>{if(sound)wake()};
  const soundStep=()=>cue23('cloth',.21,1.31);
  // One distant air horn with a soft attack and a short reflection across the water.
  // It shares the game's effects bus so leaving the conversation cancels the tail.
  function ferryHorn(){
    if(!sound||!mix23.master||!ac)return;
    const t=ac.currentTime+.13;
    for(const [hz,amp,delay] of [[156,.26,0],[311,.09,.022],[473,.05,.031],[156,.045,.42]]){
      const voice=ac.createOscillator(),gain=ac.createGain(),at=t+delay;
      voice.type='triangle';
      voice.frequency.setValueAtTime(hz*.959,at);
      voice.frequency.exponentialRampToValueAtTime(hz,at+.16);
      voice.frequency.exponentialRampToValueAtTime(hz*.985,at+.97);
      gain.gain.setValueAtTime(.0001,at);
      gain.gain.linearRampToValueAtTime(amp,at+.17);
      gain.gain.linearRampToValueAtTime(.85*amp,at+.85);
      gain.gain.exponentialRampToValueAtTime(.0001,at+1.62);
      voice.connect(gain);gain.connect(bus);voice.start(at);voice.stop(at+1.64);
    }
  }
  function button(parent,caption,click){
    const b=document.createElement('button');b.textContent=caption;b.setAttribute('aria-label',caption);
    b.onclick=()=>{openSound();b.blur();click()};parent.append(b);return b;
  }
  function clearInput(){
    s.walk=false;keys.clear();last=0;clearH();
    document.activeElement?.blur();
  }
  function switchTo(mode){
    clearInput();s.mode=mode;
    $('neighborhood').hidden=mode==='battle';$('roam').hidden=mode!=='street';
    $('view').hidden=$('readout').hidden=mode!=='battle';$('talkBox').hidden=mode!=='talk';$('paper').hidden=mode!=='paper';
    $('sideline').hidden=mode!=='battle';
    if(mode==='battle')return;
    if(mode==='street'){
      $('soundArc').setAttribute('d',sound?'M16 8q5 4 0 8 M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6');
      $('soundStreet').setAttribute('aria-label',sound?'关闭音效':'开启音效');
      showTask();
      refresh(true);
    }
    streetArt.paint(s);
  }
  function showTask(){
    const task=s.job===4&&!s.served?'去周记领阿旗留的面':streetBook.tasks[s.job];
    $('errand').textContent=task;
    $('errand').hidden=!s.job;
  }
  function placeNodes(p){
    const xOf=key=>w*world[p].doors.find(f=>f[2]===key)[0];
    const door=(key,id,label)=>({id,x:xOf(key),y:550,label,up:true});
    const actor=(key,id,y,label)=>({id,x:xOf(key),y,label,person:true});
    const exit={id:'exit',x:(foreground[p]?.[0]||.5)*w,y:793,down:true,
      label:p==='street'?'去江汉关':'回过早街'};
    if(p==='street')return [
      door('noodle','noodle','进周记'),door('alley','fight','入巷试拳'),
      door('comic','book','查看书摊'),
      actor('riderTalk','qi',668,'和阿旗交谈'),
      {id:'cat',person:true,x:1352,y:714,label:'逗逗猫'},exit];
    if(p==='noodle')return [actor('food','zhou',695,'找周姨看菜单'),exit];
    return [actor('man','yu',641,'和余小满交谈'),exit];
  }
  function enter(place,x,y,dir=1){
    s.place=place;s.nodes=placeNodes(place);
    s.x=x;s.y=y;s.dir=dir;s.fade=.25;
    const exit=s.nodes.find(n=>n.down);
    $('streetView').setAttribute('aria-label',streetBook.places[place]+'，WASD 走动，靠近按 E 交互');
    $('upHint').textContent=place==='street'?'W 招牌进门':'';
    $('whereNext').textContent=(place==='noodle'?'S ':'街心 S ')+exit.label;
    switchTo('street');soundStep();
  }
  function readyTarget(){
    let found=null,dist=Infinity;
    for(const n of s.nodes){
      const dx=Math.abs(s.x-n.x),dy=Math.abs(s.y-n.y);
      const d=Math.hypot(dx,dy*1.2);
      const hit=n.down?(s.place==='noodle'||dx<139)&&s.y>=730:
        n.up?dx<148&&s.y<672:dy<119&&d<=(n.id==='cat'?150:238);
      if(hit&&d<dist){dist=d;found=n}
    }
    return found;
  }
  // Travel uses the same WASD input as walking, even beside an exit.
  const travelKey=n=>n?.down?'S':n?.id==='noodle'?'W':'';
  function resetTip(){
    s.tipUntil=0;$('streetTip').textContent='';
  }
  function refresh(force=false){
    const n=readyTarget();
    if(!force&&n===s.near)return;
    s.near=n;resetTip();
    const action=$('nearAction');
    action.hidden=!n;
    $('directions').hidden=!!travelKey(n);
    if(!n){
      $('nearLabel').textContent='';
      tell(streetBook.places[s.place]);
      return;
    }
    const label=streetBook.handoff(s,n.id)?.label||n.label;
    const key=travelKey(n)||'E';
    $('nearKey').textContent=key;
    $('nearLabel').textContent=label;
    tell(key+' '+label);
    if(!n.person)return;
    const k=n.id+s.job;
    if(s.now-(heard.get(k)??-100)<=8)return;
    heard.set(k,s.now);
    const text={qi:['哎，沈砚！','面在周记。','别让面坨了。','送到了？','辛苦啦！'][s.job],
      zhou:s.job===1?'小满的面好啦！':s.job===2?'趁热送去啊。':s.served?'下回再来！':'过早没？',
      yu:s.job===3?'帮我谢谢阿旗！':'嘘，听一哈。',cat:s.pet?'呼噜噜……':'喵。'}[n.id];
    $('streetTip').textContent='「'+text+'」';s.tipUntil=s.now+2.6;
  }
  function travel(n){
    if(n.id==='noodle')return enter('noodle',987,714);
    if(s.place==='noodle')return enter('street',390,679);
    if(s.place==='pier')return enter('street',794,700);
    return enter('pier',815,678);
  }
  function use(n){
    if(!n||s.mode!=='street'||travelKey(n))return;
    if(n.id==='fight')return battle();
    s.dir=n.x<s.x?-1:1;
    // A handoff never opens a panel or consumes the held movement keys.
    const reply=streetBook.deliver(s,n.id);
    if(reply){
      showTask();refresh(true);
      $('streetTip').textContent='「'+reply+'」';s.tipUntil=s.now+3.2;
      tell(streetBook.cast[n.id][0]+'　'+reply+'　'+$('errand').textContent);
      cue23('cloth',.24,1.18);cue23('catch',.18,1.21,.095);
      streetArt.paint(s);
      return;
    }
    talk(n.id);
  }
  function walk(dt){
    let dx=0,dy=0;
    for(const key of keys){dx+=walkKeys[key][0];dy+=walkKeys[key][1]}
    const len=Math.hypot(dx,dy);
    s.walk=false;
    if(!len)return;
    const step=dt*421/len,x=s.x,y=s.y;
    if(dx)s.dir=dx<0?-1:1;
    s.x=clamp(x+step*dx,65,1535);s.y=clamp(y+step*dy/1.38,550,796);
    const dist=Math.hypot(x-s.x,y-s.y);
    s.walk=dist>0;
    if(Math.floor((s.distance+dist)/86)!==Math.floor(s.distance/86))cue23('step',.23,.96+(s.distance%3)*.03);
    s.distance+=dist;
    refresh();
    if(dy>0&&s.y>=790){
      if(s.place==='noodle')return travel(s.nodes.find(n=>n.down));
      if(s.near?.down)return travel(s.near);
    }
    if(dy<0&&s.y<=554&&s.near?.up){
      if(s.near.id==='noodle')return travel(s.near);
      use(s.near);
    }
  }
  function talk(id){
    s.partner=id;s.history=[];s.closeup=0;
    show(streetBook.start(id,s));
  }
  function show(line,index=0,instant=false){
    s.index=index;s.line=line;s.elapsed=0;s.shown=instant||softMotion?line.text.length:0;
    s.timings=[];let due=0;
    for(const ch of line.text){s.timings.push(due);due+=/[。！，？…]/.test(ch)?.142:.032}
    switchTo('talk');
    $('answers').className=line.who==='shen'?'rightSide':'';
    $('answers').replaceChildren();choices=[];
    if(Array.isArray(line.next)){
      choices=line.next.map((option,i)=>{
        const b=button($('answers'),option.title,()=>answer(i));
        b.onpointermove=e=>{
          if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&s.index!==i){s.index=i;syncAnswers()}
        };
        b.onfocus=()=>{s.index=i;syncAnswers()};
        return b;
      });
    }
    $('backName').textContent=s.history.length?'返回':s.fromFight?'回街斗':'离开';
    tell(streetBook.cast[line.who][0]+'　'+line.text);
    syncAnswers();soundStep();
    if(line.sound==='ferry')ferryHorn();
  }
  function syncAnswers(){
    const done=s.shown>=s.line.text.length,choose=done&&choices.length>0;
    $('goName').textContent=done?'继续':'显示全文';
    $('goTalk').hidden=!!choose;$('promptChoice').hidden=!choose;
    $('answers').hidden=!choose;
    for(const [i,b] of choices.entries())b.setAttribute('aria-pressed',String(i===s.index));
  }
  function answer(i){
    if(s.mode!=='talk'||!choices.length||s.shown<s.line.text.length)return;
    const {next,action}=s.line.next[i];s.index=i;
    if(next==='exit')return leave();
    if(action){
      // An accepted choice stays accepted even when its acknowledgment is skipped.
      streetBook.change(s,action);s.history=[];
      if(action==='pet')heard.delete(s.partner+s.job);
    }else s.history.push({line:s.line,index:i});
    if(next==='food')return paper('food');
    show(next);if(action)cue23('catch',.17,1.22);
  }
  function advance(){
    if(s.mode!=='talk')return;
    if(s.shown<s.line.text.length){s.shown=s.line.text.length;syncAnswers();streetArt.paint(s);return}
    if(choices.length)return answer(s.index);
    if(!s.line.next)return previous();
    if(s.line.next==='exit')return leave();
    show(s.line.next);
  }
  function previous(){
    if(s.mode==='paper'&&s.paper==='guide')return closeGuide();
    const parent=s.history.pop();
    if(!parent)return leave();
    if(parent.food)return paper('food',parent.index);
    show(parent.line,parent.index,true);
  }
  function leave(){
    s.history=[];s.line=null;s.partner=null;s.paper=null;
    if(s.fromFight){
      s.fromFight=false;switchTo('battle');closeH();return;
    }
    switchTo('street');soundStep();
  }
  function options(type){
    if(type==='food')return shopItems.noodle.map(i=>{
      const [name,cost,hp,qi]=menuFood[i];
      return {name:name+'　'+cost+' 元宝',food:i,title:name+'　'+cost+' 元宝',detail:streetBook.foodNotes[i],
        extra:'恢复 '+(hp?'生命 '+hp:'气 '+qi)+'　·　只看食单，不扣元宝',verb:'问问周姨'};
    });
    const current=streetBook.tasks[s.job];
    const wayBack={street:'',noodle:'按 S 出店，',pier:'在路中央按 S 回过早街，'}[s.place];
    return [
      {name:'阿旗',title:'过早街 · 阿旗',pic:'street',person:'qi',detail:wayBack+'看漫画屋左边。戴黄头盔、背绿箱子的就是阿旗。',extra:current,verb:'合上画册'},
      {name:'周姨',title:'周记热干面 · 周姨',pic:'noodle',person:'zhou',detail:s.place==='noodle'?'周姨就在右边的柜台前。':wayBack+'走到左边热干面的红布招牌下，按 W 进店。',extra:s.job===1?'小满的面可以取了':'问价钱，或是听周姨说说街坊。',verb:'合上画册'},
      {name:'余小满',title:'江汉关 · 余小满',pic:'pier',person:'yu',detail:s.place==='pier'?'看栏杆边上，穿蓝褂子、戴耳机的就是小满。':wayBack+'在过早街石阶正前方按 S 去江汉关。她在栏杆边录船笛。',extra:s.job===2?'把面交给小满':s.take?'再听听小满录下来的声音':'试试两种不同的回答',verb:'合上画册'},
      {name:'街斗',title:'晒衣巷 · 试拳',pic:'alley',detail:'轻按 L 抓头，J 追打，K 摔出。交手中按 E 喊阿旗，敌人会停下。',extra:'M 暂停、选场或回到街上',verb:'入巷试拳',fight:true},
      {name:'减少动效　'+(softMotion?'开':'关'),title:'减少动效',pic:s.place,detail:'关闭镜头推近、飘叶和逐字显示。街斗同步减少震屏。',extra:'设置只在本次试映生效',verb:softMotion?'恢复动效':'减少动效',motion:true},
      {name:'全屏',title:'画面与操作',pic:s.place,detail:'WASD 走动，靠近按 E 交互。方向键选择，E 确认，K 返回。',extra:'刷新重来　·　试映不读写冒险存档',verb:document.fullscreenElement?'退出全屏':'打开全屏',full:true}
    ];
  }
  function paper(type,at=0){
    s.paper=type;s.index=at;entries=options(type);
    switchTo('paper');
    const food=type==='food';
    $('stamp').textContent=food?'早':'街';
    $('paperTitle').textContent=food?'周记食单':'街坊小记';
    $('paperSub').textContent=food?'过早街　·　周记热干面':'一碗带走　·　'+['还没接单','等取面','送面中','等回话','已送达'][s.job];
    $('paperList').replaceChildren();
    for(const [i,item] of entries.entries()){
      let previewOnly=false;
      const b=button($('paperList'),item.name,()=>{
        if(item.person)return highlight(i);
        if(food&&(previewOnly||i!==s.index)){previewOnly=false;return highlight(i)}
        s.index=i;useItem();
      });
      b.onpointerdown=e=>{previewOnly=e.pointerType==='touch'&&i!==s.index};
      b.onpointercancel=()=>{previewOnly=false};
      // Reopening a list under a stationary pointer must preserve keyboard selection.
      b.onpointermove=e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&s.index!==i)highlight(i)};
      b.onfocus=()=>highlight(i);item.button=b;
    }
    highlight(at);soundStep();
  }
  function highlight(i){
    s.index=i;
    const item=entries[i];
    for(const [j,row] of entries.entries())row.button.setAttribute('aria-pressed',String(j===i));
    $('itemTitle').textContent=item.title;$('itemInfo').textContent=item.detail;
    $('itemExtra').textContent=item.extra;$('doItem').textContent=item.verb;
    streetArt.vignette(item);tell(item.title+'　'+item.detail);
  }
  function useItem(){
    const item=entries[s.index];
    if(s.paper==='food'){
      s.history.push({food:true,index:s.index});s.paper=null;return show(streetBook.preview(item.food));
    }
    if(item.motion){softMotion=!softMotion;$('motion').checked=softMotion;return paper('guide',s.index)}
    if(item.full){fullH().then(()=>{if(s.mode==='paper'&&s.paper==='guide')paper('guide',s.index)});return}
    if(item.fight)return battle();
    closeGuide();
  }
  function closeGuide(){
    s.paper=null;switchTo('street');soundStep();
  }
  function battle(){
    s.line=null;s.history=[];s.paper=null;s.fromFight=false;
    switchTo('battle');startH(0);
  }
  function street(){
    startH(0);clockH.panel=true;syncEntranceH();
    streetArt.preparePlate();s.line=null;s.fromFight=false;
    switchTo('street');soundStep();
  }
  function sideline(){
    if(s.mode!=='battle'||clockH.panel||endedH()||battleH.intro)return;
    openH();$('sheet').hidden=true;s.fromFight=true;talk('qi');
  }
  function handle(k){
    if(s.mode==='street'){
      if(k==='KeyM'||k==='Escape')return paper('guide');
      if(k==='KeyE'||k==='Enter')return use(s.near);
      if(walkKeys[k])keys.add(k);
      return;
    }
    if(k==='KeyK'||k==='Escape'||(k==='KeyM'&&s.mode==='paper'))return previous();
    if(modes.includes(k))return s.mode==='paper'?useItem():advance();
    if(!selection[k])return;
    const isList=s.mode==='paper';
    if(!isList&&(!choices.length||s.shown<s.line.text.length))return;
    const n=isList?entries.length:choices.length;
    s.index=(s.index+selection[k]+n)%n;
    if(isList)highlight(s.index);else syncAnswers();
    cue23('step',.17,1.33);
  }
  function route(e,pressed){
    const k=e.code;
    if(!pressed)keys.delete(k);
    if(pressed&&(e.ctrlKey||e.metaKey||e.altKey||e.isComposing))return;
    if(!pressed&&consumed.delete(k)){
      e.stopImmediatePropagation();return;
    }
    if(s.mode==='battle'&&k!=='KeyE'){
      // The shared HUD also accepts arrows. Here they are menu navigation only.
      if(!clockH.panel&&k.startsWith('Arrow')){
        e.preventDefault();e.stopImmediatePropagation();return;
      }
      if(pressed&&e.repeat&&consumed.has(k))e.stopImmediatePropagation();
      return;
    }
    if(pressed&&e.target.matches?.('button')&&['Enter','Space'].includes(k))return;
    e.stopImmediatePropagation();
    if(moves.has(k))e.preventDefault();
    if(!pressed||e.repeat||!moves.has(k))return;
    consumed.add(k);openSound();
    if(s.mode==='battle'){if(clockH.panel)street();else sideline()}
    else handle(k);
  }
  function tick(dt){
    if(s.mode==='battle'||s.mode==='paper')return;
    s.now+=dt;s.fade=Math.max(0,s.fade-dt);
    if(s.mode==='street'){
      if(s.tipUntil&&s.now>=s.tipUntil)resetTip();
      walk(dt);
    }
    else{
      s.closeup+=dt;s.elapsed+=dt;
      if(s.shown<s.timings.length){
        while(s.shown<s.timings.length&&s.elapsed>s.timings[s.shown])s.shown++;
        if(s.shown===s.timings.length)syncAnswers();
      }
    }
    streetArt.paint(s);
  }
  function render(){
    if(document.hidden)return;
    if(s.mode==='battle'){
      $('sideline').hidden=clockH.panel||!!battleH.intro;return;
    }
    const now=performance.now();if(now-last<14)return;
    const elapsed=last?Math.min(.1,(now-last)/1000):0;last=now;
    tick(elapsed);
  }
  function frame(){render();requestAnimationFrame(frame)}
  function boot(){
    $('openNotes').onclick=()=>{openSound();paper('guide')};
    $('errand').onclick=()=>{openSound();paper('guide',[0,1,2,0,1][s.job])};
    $('soundStreet').onclick=()=>{syncSoundH(!sound);switchTo('street')};
    $('goTalk').onclick=advance;$('leaveTalk').onclick=$('shut').onclick=previous;
    $('doItem').onclick=useItem;
    $('backStreet').onclick=street;$('sideline').onclick=()=>{openSound();sideline()};
    window.addEventListener('keydown',e=>route(e,true),true);
    window.addEventListener('keyup',e=>route(e,false),true);
    const blur=()=>{consumed.clear();if(s.mode!=='battle')clearInput()};
    window.addEventListener('blur',blur);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
    clockH.panel=true;syncEntranceH();streetArt.preparePlate();
    enter('street',889,695);
    requestAnimationFrame(frame);
    setInterval(()=>{if(!document.hidden&&performance.now()-last>60)render()},48);
  }
  Promise.all(artReady).then(boot).catch(err=>{
    $('overlay').hidden=false;$('overlay').textContent='街坊试映载入失败　'+err.message;console.error(err);
  });
  return {state:s,tick};
})();
