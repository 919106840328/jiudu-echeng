'use strict';
const townPlay=(()=>{
  const s=city,{tip:hint}=streetFight;
  const combatKeys=new Set(['KeyW','KeyA','KeyS','KeyD','KeyJ','KeyK','KeyL','Space']);
  const menuKeys=new Set(['KeyE','Enter','Escape','KeyM','KeyR','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
  const physical=new Set();
  let previousFrame=0,drawnAt=0,carry=0,first=true;
  function label(id,text){
    const el=$(id);if(el.textContent!==text)el.textContent=text;
  }
  function html(id,t){
    const el=$(id);if(el._last===t)return;
    el._last=t;el.innerHTML=t;
  }
  const cap=(k,t)=>'<kbd>'+k+'</kbd> '+t;
  const taskName=()=>s.job===4&&!s.served?'到周记领阿旗留的面':streetBook.tasks[s.job];
  const taskTarget=()=>['street','noodle','pier','street','noodle'][s.job];
  function dropKeys(){
    streetFight.clearKeys();previousFrame=carry=0;
    document.activeElement?.blur();
  }
  function show(layer){
    dropKeys();s.layer=layer;
    const beneath=layer==='ask'?s.prompt.base:layer;
    $('roam').hidden=beneath!=='world'||!!battleH.intro;
    $('desk').hidden=beneath!=='desk';$('request').hidden=layer!=='ask';
    $('occasion').hidden=layer!=='cut';
    $('talkBox').hidden=$('streetView').hidden=beneath!=='talk';
    clockH.panel=layer!=='world';syncEntranceH();
    if(layer==='world'){refresh(true);streetScene.step(0);streetScene.show()}
    if(layer==='talk')paintSpeech();
  }
  function start(read=false){
    const saved=read?bookmark.restore():null;
    if(read&&!saved){folio.status('没有可读取的试映记录');return}
    if(!read){
      ledger.start();
      Object.assign(s,{job:0,served:false,take:'',pet:false,won:[]});
    }
    quiet23();
    Object.assign(s,{page:null,dialog:null,prompt:null,cut:null,training:null,place:saved?.where||'street',
      seen:{},gates:{},safe:{},visits:{},leftBehind:{},elapsed:0,levelRise:0,daylight:0,petAt:-1});
    clock=live=ambient=0;
    streetFight.enter(s.place,null,saved?.hp||maxHp(),saved?.qi??100);
    show('world');
  }
  function refresh(force=false){
    const practice=s.training,combat=s.fighting,active=!!combat||!!practice;
    $('roam').hidden=!!battleH.intro;
    if(battleH.intro)return;
    const n=wards.ready();
    if(n!==s.near||force){
      s.near=n;
      if(n?.hello&&!combat&&!practice&&!s.tipLife){
        const key=n.id+'-'+s.job;
        if(s.elapsed-(s.seen[key]??-30)>8){
          s.seen[key]=s.elapsed;hint('「'+wards.greet(n)+'」',2.3);
        }
      }
    }
    $('utilities').hidden=!!targetH()||!!practice;
    label('purse',db.coins+' 元宝');
    $('errand').hidden=active||!s.job||s.served;
    label('errand',taskName());
    $('streetTip').hidden=!s.tipLife||!!practice||!!lab.grip||!!messageH()||s.lastDoor!=null;
    label('streetTip',s.tip);
    const central=$('nearAction');
    if(practice){
      central.hidden=false;
      label('nearKey',practice.m.keys);label('nearLabel',practice.m.name);
      html('leftFoot','命中 '+practice.hits+' 次　·　伤害 '+practice.damage);
      html('directions',cap('R','归位')+'　'+cap('E','结束试招'));
      return;
    }
    const free=!player.z&&!lab.grip&&!player.toss&&!player.a&&player.stun<=0&&!lab.input;
    const now=s.lastDoor||n;
    const following=!!combat&&!!targetA(true)&&!s.lastDoor&&!['boat','staff'].includes(n?.id);
    central.hidden=!now||!free||following||!!s.throwDirection;
    if(now){
      label('nearKey',now.k||'E');
      label('nearLabel',s.lastDoor&&active?'按住换街　·　'+now.label:wards.hint(now));
    }
    const local=s.place;
    const shop=s.nodes.some(n=>n.k==='W'&&wards.roomBack[n.to]===local);
    const invite=!combat&&central.hidden&&streetRules.invite.includes(local)&&s.elapsed>=(s.safe[local]||0);
    const extra=invite?cap('J','搭手'):shop?cap('W',local==='comic'?'上楼':'进门'):cap('E','交谈');
    const help=combat?cap('J','拳')+'　'+cap('K','腿')+'　'+cap('L','抓头'):
      cap('WASD',streetRun.active()?'急跑中':'走动 · 双按跑')+'　'+extra;
    html('leftFoot',help);
    let goal;
    if(combat)goal=cap('M','暂停')+'　'+(central.hidden?'空格 跳':'');
    else if(scene.room!=null)goal=cap('S',local==='video'?'下楼':'出店');
    else{
      const roads=s.nodes.filter(n=>n.k&&n.where==='街心');
      if(roads.length){
        goal='街心 '+roads.map(n=>cap(n.k,n.label)).join('　');
      }else{
        const edge=s.nodes.find(n=>n.k);
        goal=edge?cap(edge.k,edge.label):'';
      }
    }
    html('directions',goal);
  }
  function paintSpeech(){
    const d=s.dialog;if(!d)return;
    streetArt.paint({...s,...d,now:ambient,mode:'talk',streetFrame:$('view')});
  }
  function ferry(){
    if(!sound||!mix23.master||!ac)return;
    for(const [hz,amp,delay] of [[156,.26,0],[311,.09,.022],[473,.05,.031],[156,.045,.42]]){
      const voice=ac.createOscillator(),level=ac.createGain(),t=ac.currentTime+delay;
      voice.type='triangle';voice.frequency.setValueAtTime(hz*.96,t);
      voice.frequency.exponentialRampToValueAtTime(hz,t+.16);
      voice.frequency.exponentialRampToValueAtTime(hz*.985,t+.98);
      level.gain.setValueAtTime(.0001,t);level.gain.linearRampToValueAtTime(amp,t+.17);
      level.gain.linearRampToValueAtTime(.85*amp,t+.85);
      level.gain.exponentialRampToValueAtTime(.0001,t+1.62);
      voice.connect(level);level.connect(bus);voice.start(t);voice.stop(t+1.64);
    }
  }
  function speak(line,pos=0,complete=false){
    const d=s.dialog;
    if(d.line?.who===line.who)d.closeup=Math.max(.31,d.closeup);else d.closeup=0;
    d.line=line;d.index=pos;d.total=0;d.elapsed=0;
    d.delays=Array.from(line.text,ch=>{const t=d.total;d.total+=/[。！？，…]/.test(ch)?.13:.029;return t});
    d.shown=complete||softMotion?line.text.length:0;
    const entering=s.layer!=='talk';
    show('talk');
    if(entering)streetScene.show();
    $('answers').className=d.portraitSide?'beside-'+d.portraitSide:line.who==='shen'?'rightSide':'';
    $('answers').replaceChildren();
    if(Array.isArray(line.next))line.next.forEach((item,i)=>{
      const b=document.createElement('button');b.textContent=item.title;
      b.onclick=()=>{b.blur();if(s.layer==='talk'&&d.line===line)answer(i)};
      $('answers').append(b);
    });
    label('backName',d.history.length?'返回':'离开');
    label('announcement',streetBook.cast[line.who][0]+'　'+line.text);
    speechChoice();cue23('cloth',.18,1.22);
    if(!complete&&line.sound==='ferry')ferry();
  }
  function speechChoice(){
    const d=s.dialog,done=d.shown>=d.line.text.length,choices=done&&Array.isArray(d.line.next);
    label('goName',done?'继续':'显示全文');
    $('answers').hidden=$('promptChoice').hidden=!choices;$('goTalk').hidden=!!choices;
    for(const [i,b] of Array.from($('answers').children).entries())b.setAttribute('aria-pressed',String(i===d.index));
  }
  function talk(n,line){
    if(!line)return;
    // Leave the third occupied by the pair clear, even on a change of speaker.
    const x=s.nodes.find(person=>person.id===n)?.x??player.x;
    const portraitSide=Math.max(x,player.x)>675?'left':Math.min(x,player.x)<290?'right':null;
    s.dialog={partner:n,history:[],closeup:0,portraitSide};
    speak(line);
  }
  function recall(){const d=s.dialog;speak(d.line,d.index,true)}
  function leave(){
    s.dialog=null;s.page=null;show('world');cue23('cloth',.17,1.13);
  }
  function previous(){
    const saved=s.dialog.history.pop();
    if(saved)speak(saved.line,saved.index,true);else leave();
  }
  function answer(i){
    const d=s.dialog;
    if(d.shown<d.line.text.length)return;
    const opt=d.line.next[i];if(!opt)return;d.index=i;
    if(opt.next==='exit')return leave();
    if(opt.action){
      streetBook.change(s,opt.action);
      if(opt.action==='pet')s.petAt=s.elapsed;
      d.history=[];cue23('catch',.18,1.21);
    }
    if(typeof opt.next==='string')return service(opt.next);
    if(!opt.action)d.history.push({line:d.line,index:i});
    speak(opt.next);
  }
  function dialogue(k){
    const d=s.dialog;
    if(k==='KeyK'||k==='Escape')return previous();
    if(k==='KeyE'||k==='KeyJ'||k==='Enter'||k==='Space'){
      if(d.shown<d.line.text.length){d.shown=d.line.text.length;speechChoice();paintSpeech();return}
      if(Array.isArray(d.line.next))return answer(d.index);
      if(!d.line.next)return previous();
      if(d.line.next==='exit')return leave();
      speak(d.line.next);return;
    }
    if(d.shown<d.line.text.length||!Array.isArray(d.line.next))return;
    const dir=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(k)?-1:['ArrowDown','ArrowRight','KeyS','KeyD'].includes(k)?1:0;
    if(dir){
      const len=d.line.next.length;
      d.index=(d.index+dir+len)%len;speechChoice();
      cue23('step',.19,1.3);label('announcement',d.line.next[d.index].title);
    }
  }
  function quietLine(text,name='shen',face=0){
    const line={who:name,face,text,next:'exit'};
    if(s.dialog)speak(line);else talk(null,line);
  }
  function learn(id){
    const m=ledger.byName(id);if(!m||ledger.learned(m))return;
    // Keep the current move in hand while someone is already swinging.
    const old=db.slots[m.s];
    grant(id);
    if(player.a||lab.grip||s.fighting)db.slots[m.s]=old;
  }
  function service(act){
    switch(act){
      case 'food':case 'books':case 'tapes':case 'forge':case 'charms':case 'cash':return folio.open(act);
      case 'shoulder':return folio.open('books',ledger.shelves.indexOf(ledger.byName('shoulder')));
      case 'ribs':return folio.open('food',2);
      case 'skills':return folio.open('skills');
      case 'dummy':
        if(!streetFight.startPractice(ledger.equipped(2)))return quietLine('先把这场打完，再来练。');
        return show('world');
      case 'duel':case 'boss':
        if(s.fighting)return quietLine('眼前这场还没打完。');
        leave();streetFight.open(act);show('world');return;
      case 'share':
        if(db.hung>=3)return quietLine('靠窗那三只碗，今天都有人留了。','zhou',2);
        if(!canAfford(5))return quietLine('等有了零钱再来吧，别急。','zhou',2);
        return folio.confirm('留一碗待用面','交 5 元宝给周姨，为后来的人留碗面。','请他过早',()=>{
          if(db.hung<3&&charge('周记 · 待用面',5)){
            db.hung++;
            if(db.hung===3)firstStamp('hung','三只碗',0,14,1);
            quietLine('我记账上了。下一个人来，就说有人请。','zhou',1);
          }
        });
      case 'footwork':
        learn('blink');
        return quietLine('肩膀一侧，从人缝里穿过去。\n你先空手试，别拿我那碗面练。','qi',2);
      case 'listen':
        learn('still');tone(352,.69,'sine',.13,328);tone(332,.82,'sine',.046,310,.59);
        return quietLine('第二响轻得多。\n原来真是从桥底下回来的。','watch');
      case 'rest':
        player.hp=maxHp();player.qi=200;ledger.sync();chime();
        return quietLine('坐稳了？等这一班船过去就出发吧。\n生命和气都歇回来了。','xu');
      case 'patch':
        mark('patched');learn('wheelFire');
        return quietLine('这才叫亮堂。你再来，我就开锣。','lamp',1);
      case 'playhouse':
        if(!s.won.includes('foodlane'))return quietLine('等门口练腿那几位歇了脚，我们就上台。','lamp');
        learn('craneKick');
        return quietLine('最后这一脚要等锣落下。你听。','lamp',1);
      case 'photo':
        if(!flag('film')){mark('film');own(lensID);chime()}
        return quietLine('你刚才没笑，后头卖橘子的倒笑了。','qiu',1);
      case 'print':
        if(flag('print'))return quietLine('满桌子小纸人，每个都摆着不同的拳架。');
        mark('print');
        if(ledger.present(7)){
          firstStamp('printCoin','印铺谢礼',12,0);
          return quietLine('我把多的那卷拳缠留给了学徒。\n师傅硬把一把零钱塞进我手里。');
        }
        own(7);
        return quietLine('印铺重开，柜台上那卷旧拳缠是留给我的。');
    }
  }

  function inspect(id){
    const lines={
      bell:'一本旧书里夹了张船票。\n背面写着「江汉关，听船笛」。',
      ticket:'老船票的齿口还在。\n沿着江边往右走，就到汉阳桥埠。',
      disc:'唱针落进空白的最后一圈，一声，一声。\n隔壁照相馆的快门也跟着响。',
      staff:'挑了根竹棍。磨得发亮的地方，正好合手。',
      boat:'船靠岸，跳板压下去，水面荡开三道纹。',
      steam:'笼里还剩一只糯米鸡。盖子上有周姨的字。\n「给下一个跑腿的。」',
      stage:'开台三响。锣鼓一停，底下的人才跟着叫好。',
      tiles:'石板上的鹤纹，跟右边那圈落羽正好对上。',
      photo:'合照里的人都仰着头。他们在看那只鹤。',
      reel:'放完拳谱，画面里还有半分钟。\n师父正在给邻居修一把折椅。',
      soupStory:'隔着江面，能看见一层一层的灯。\n最上头那层，是黄鹤楼。',
      strings:'风从琴弦上扫过。等湖面静下来，\n水里的人比我慢了半拍。'
    };
    if(!lines[id])return;
    if(id==='steam'){
      if(flag('steam'))return hint('蒸笼已经空了。');
      mark('steam');db.food[4]++;
    }
    if(id==='staff'){
      if(!s.won.includes('wharf'))return hint('先在桥下击倒三人，货仓师傅才肯教棍。',3);
      learn('staff');
    }
    if(id==='boat'){
      ferry();mark('ship');
      if(!ledger.learned(ledger.byName('mirror')))lines.boat='这声船笛，和古琴台的琴声合得上。\n往左回江汉关，上过早街再往左走。';
    }
    if(id==='strings'){
      const first=!ledger.learned(ledger.byName('chord'));
      if(first){
        learn('chord');
        lines.strings=flag('ship')?'一段弹完了。水里的倒影还没收手。\n再听一遍，试试跟上它。':'琴声里还缺一声低音。\n像是汉阳桥下的船笛。';
      }else if(flag('ship'))learn('mirror');
      else lines.strings='最底下那一声，得去汉阳桥埠的船边听。';
    }
    if(id==='photo'&&s.won.includes('tower')){
      learn('sixRay');lines.photo='我看错了。他们手上各比了一式。\n从左数到右，正好六路。';
    }
    quietLine(lines[id]);
  }
  function use(){
    const n=wards.ready();if(!n||n.k)return;
    if(player.stun>0||player.a||player.z||lab.grip||player.toss>0||lab.input)return;
    player.dir=sign(n.x-player.x)||player.dir;
    const prev=s.job,reply=streetBook.deliver(s,n.id);
    if(reply){
      if(prev===3){
        firstStamp('errand','顺路带碗面',12,24);
        learn('twin');
      }
      if(prev===4)db.food[0]++;
      hint('「'+reply+'」',3.1);refresh(true);
      cue23('cloth',.22,1.15);cue23('catch',.18,1.23,.084);
      return;
    }
    const line=wards.line(n.id);
    if(line)talk(n.id,line);else inspect(n.id);
  }
  function finishPractice(){
    streetFight.leavePractice();
    if(s.page){show('desk');folio.render()}
    else if(s.dialog)recall();
    else show('world');
  }
  function gameOver(){
    quiet23();
    folio.popup('胜负乃常事','手里的元宝与已经学会的武功都留着。',[
      ['再战一场',()=>{streetFight.restart();show('world')}],
      ['在街口歇脚',()=>{
        s.leftBehind[s.place]=drops;streetFight.enter(s.place,null,maxHp(),100);
        s.gates[s.place]=1;show('world');hint('歇好了。重新进街可再战。');
      }]
    ]);
  }
  function pause(){
    if(s.training)return finishPractice();
    if(battleH.intro)return;
    folio.home();
  }
  function keydown(e){
    const k=e.code;
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||!combatKeys.has(k)&&!menuKeys.has(k))return;
    if(e.target?.matches?.('button')&&['Space','Enter'].includes(k))return;
    e.preventDefault();
    if(e.repeat||physical.has(k)||first)return;
    physical.add(k);
    if(sound)wake();
    if(s.layer==='ask'){
      if(!player.hp&&['KeyK','Escape','KeyM'].includes(k))return;
      return folio.askKeys(k);
    }
    if(s.layer==='cut'){
      if(['KeyE','KeyK','Escape','Enter','Space'].includes(k))folio.finishCut();
      return;
    }
    if(s.layer==='desk')return folio.input(k);
    if(s.layer==='talk')return dialogue(k);
    if(battleH.intro){
      if(['KeyE','KeyJ','Space','Enter'].includes(k))endEntranceH(true);
      return;
    }
    if(k==='KeyM'||k==='Escape')return pause();
    if(k==='KeyE'){streetRun.reset();if(s.training)return finishPractice();return use()}
    if(k==='KeyR'&&s.training)return streetFight.clearPractice();
    if(!combatKeys.has(k))return;
    if(!s.training&&scene.room!=null&&!/^Key[WASD]$/.test(k))return;
    if(k==='KeyJ'&&!lab.input&&!player.z&&!player.a)streetFight.invite();
    if(k==='KeyK'&&lab.grip){
      // A wall throw can end on the lip of the next street. An already-held
      // direction continues to move the player, but never takes that exit.
      const vector=vectorA();
      s.throwDirection=vector.y<0?'W':vector.x<0?'A':vector.x>0?'D':null;
    }
    nowA=performance.now();
    streetRun.press(k,e.timeStamp);
    pressA(k,nowA);
  }
  function keyup(e){
    if(!physical.delete(e.code))return;
    if(e.code==='Key'+s.throwDirection)s.throwDirection=null;
    if(combatKeys.has(e.code)&&s.layer==='world'){
      streetRun.release(e.code);
      nowA=performance.now();releaseA(e.code,nowA);
    }
  }
  function step(dt){
    if(s.layer==='world'){
      streetFight.step(dt);
      if(lab.state==='lost'){gameOver();return}
      streetScene.step(dt);refresh();
    }else if(s.layer==='talk'){
      const d=s.dialog;d.elapsed+=dt;d.closeup+=dt;
      if(!softMotion)ambient+=dt;
      if(d.shown<d.delays.length){
        while(d.shown<d.delays.length&&d.delays[d.shown]<d.elapsed)d.shown++;
        if(d.shown===d.delays.length)speechChoice();
      }
    }else folio.tick(dt);
  }
  function paint(){
    if(s.layer==='world')streetScene.show();
    if(s.layer==='talk')paintSpeech();
  }
  function frame(){
    if(document.hidden||first)return;
    const now=performance.now();
    if(now-drawnAt<10)return;
    drawnAt=now;nowA=now;
    carry+=previousFrame?clamp((now-previousFrame)/1000,0,.15):0;
    previousFrame=now;
    while(carry>=1/60){carry-=1/60;step(1/60)}
    paint();
  }
  function blur(){
    physical.clear();dropKeys();quiet23();
    if(s.layer==='world'&&s.fighting&&!battleH.intro)pause();
  }
  function run(){frame();requestAnimationFrame(run)}
  function boot(){
    first=false;
    document.body.classList.toggle('lowMotion',softMotion);
    $('skip').onclick=()=>{if(battleH.intro)endEntranceH(true)};
    $('openNotes').onclick=pause;
    $('errand').onclick=()=>folio.open('guide',0,{target:taskTarget()});
    $('leaveTalk').onclick=previous;
    $('goTalk').onclick=()=>dialogue('KeyE');
    window.addEventListener('keydown',keydown);
    window.addEventListener('keyup',keyup);
    window.addEventListener('blur',blur);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
    $('overlay').hidden=true;
    start();requestAnimationFrame(run);
    setInterval(()=>{if(!document.hidden&&performance.now()-drawnAt>60)frame()},41);
  }
  Promise.all(artReady).then(boot).catch(e=>{
    console.error(e);$('overlay').hidden=false;
    $('overlay').textContent='画卷未能展开　'+e.message;
  });
  return {start,show,recall,step,paint,frame,refresh,use,finishPractice,taskTarget};
})();
