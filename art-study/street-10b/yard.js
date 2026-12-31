// A visit owns its own fighters. The four shortcut keys never touch a save.
const yard=(()=>{
  const routes=['','street','alley','wharf','wharf'];
  const names=['','过早街','晒衣巷','汉阳桥下','铁杆教头'];
  const roster={
    boxer:['paper',61],pole:['stick',84],leg:['shade',64],heavy:['paper',121],runner:['shade',62],
    ink:['paper',72],master:['stick',252]
  };
  const schedules=[
    [],['boxer pole','leg boxer','pole runner','heavy boxer','boxer pole leg','runner leg boxer'],
    ['ink ink','ink pole','runner ink ink','ink leg pole','ink ink heavy','ink runner pole'],
    ['boxer leg','pole boxer runner','leg heavy pole','heavy boxer runner pole','master'],
    ['master']
  ];
  const lines=[
    [],
    ['莫挤，人家还在吃面。','就是他，上回把我摔桌上那个！','这回我站远点。','板凳借我一下！','再来。先把碗搁远点。'],
    ['墙上的墨，怎么往上流？','地上有墨，先让半步。','上回从左边出来的……','这回看脚底下。'],
    ['空地给你腾好了。','换我来！','这把带棍子，接不接？','再来两个，站开点。','刚才那手，再给我瞧瞧。'],
    ['再往前一步，试试。']
  ];
  let no=1,form=0,stage='wait',round=1,rest=0,slow=false,zoom=0,auto=true,win=0,best=0,
    queued=[],cool=0,latch=0,gate=0,busyUntil=0,guardEnd=0,attackId=-1,
    intro='',until=0,shift=0;
  const progress=[null,...[1,2,3,4].map(()=>({won:0,visits:0}))];
  const controls=()=>!journey93.active&&!schoolIsTrial()&&!wards08.training()&&!lake;
  const playable=()=>mode==='play'&&controls();
  const arena=()=>true;
  const linked=()=>stage==='between'&&auto;
  const active=f=>!!f&&f.hp>0&&!f.gone&&!f.dying;
  const submerged=f=>f?.role10==='ink'&&!!f.a&&ink10.submerged(f);
  const steady=()=>player.hp>0&&!player.a&&player.stun<=0&&!player.toss&&!adventureGrip.grip&&!flask.drinking&&
    !player.qiHold&&!heldQi&&!down.KeyL&&!grappleState.input&&player.z<1&&!player.cargo&&!streetStall.state?.carry;
  function say(line,span=1.9){intro=line;until=live+span}
  function tools(){
    if(!playable())return;
    $('tools').style.visibility='';
    $('tools').innerHTML=btn('试映册　M','yardBook','frost');
    $('sceneBtns').innerHTML='';$('hint').textContent='';
  }
  function team(){
    const rows=schedules[no];
    let row=rows[(round-1)%rows.length].split(' ');
    if(no===3&&round>5&&row[0]!=='master'){
      const set=[['leg','pole','boxer'],['heavy','runner'],['runner','pole','leg'],['boxer','heavy','leg','pole']];
      row=set[((round-1)%5+Math.floor(round/5))%4];
    }
    return row;
  }
  // While waiting, pose the real next opponents, outside the target list.
  function muster(){
    const side=player.x>scene.width*.56?-1:1;
    const row=team(),w=scene.width;
    const near=stage==='wait'||stage==='rest';
    const offset=near?[232,385,321,446]:[242,-270,354,-376];
    const heights=[0,-56,58,-14];
    queued=row.map((role,i)=>{
      const [kind,hp]=roster[role];
      const dx=offset[i]*side;
      let x=player.x+dx;
      if(x<57||x>w-57)x=player.x-Math.sign(dx)*(222+68*i);
      const y=clamp((near?(no===1?424:410):player.y)+heights[i],scene.min+18,485);
      x=clamp(x,45,w-45);
      const f=actor(x,y,kind);
      Object.assign(f,{role10:role,dir:sign(player.x-x)||-1,max:hp,hp,cd:.26+.13*i,streetTier:0,
        enter10:i,walk:i*.8,retry71:live+2.2,raidAfter:live+2.7});
      if(role==='master')Object.assign(f,{rank:'elite',cd:.62,turn3:0,recover3:0,opening:0,cover:0,reply:false,strings:0,lastFist:-10});
      return f;
    });
  }
  function prepare(n=1,walk=0,repeat=false,fromRound=1){
    if(!routes[n])return;
    if(!player)player=actor(340,389);
    const old=player,prevHP=old.hp,prevQi=old.qi;
    const again=repeat&&n===no;
    const oldRound=round;
    no=n;rest=zoom=gate=guardEnd= until=busyUntil=0;
    shift=0; attackId=-1; stage='wait'; intro='';queued=[];
    const v=progress[no];
    if(!walk){
      win=0;
      db=blank();
      Object.assign(db,{seen:true,hintSeen:true,inner:form,schools:[true,true,true],master:[24,24,24],
        alleyWins:3,coins:86,challenge:0,toneDown:softMotion,order:null,guidance:true});
      const big=moveKeys[3].indexOf('craneKick');db.known.push(priceKey(3,big));db.slots[3]=big;
      native94.link(db);
      round=again?oldRound:fromRound;
    }else{
      round=v.won+1;win=0;
    }
    v.visits++;
    world.wharf.name='汉阳桥下';
    scene=world[zone]||world.street;
    // Drop cross-street references, while walking carries the real health, drink and qi.
    travel(routes[n],0,!walk);
    if(!walk){flask.reset();player.hp=Math.round(maxHp()*.60);player.qi=200}
    else {player.hp=prevHP;player.qi=prevQi;}
    visits={};foes=[];doors=[];drops=[];phase='street';
    nextCar=nextSpawn=Infinity;
    camY=0;cam=0;lock=.18;tipUntil=0;fade=walk?.18:0;walkTo=null;
    player.x=no===1?466:no===2?327:427;
    player.y=walk>0?442:walk<0?scene.min+58:(no===1?426:412);player.dir=1;
    player.guard=.55;native94.sync();
    cool=.26;latch=walk;
    $('stage').dataset.yard=String(no);
    placeLabels();tools();muster();
    if(!walk)accum=0;
    if(webReady)draw();
  }
  function challenge(){
    if(!playable()||stage==='fight'||!player.hp||flask.drinking||adventureGrip.grip||foes.some(f=>f.dying))return false;
    if(!queued.length)muster();
    const row=queued;
    if(!row.length)return false;
    const v=progress[no],code=(round-1)%lines[no].length;
    intro='';rest=zoom=0;stage='fight';
    streetBattle.leave();nextSpawn=Infinity;tipUntil=0;
    nextCar=no===1?live+7.2:Infinity;
    const hero=player;
    for (const f of row){
      // Never materialise an attacker inside a player who came up from behind.
      if(f.arrival){f.x=clamp(f.x,39,scene.width-39);f.walking=false;f.arrival=null;}
      if(abs(f.x-hero.x)<92&&abs(f.y-hero.y)<76)f.x=clamp(hero.x+(hero.x>scene.width/2?-1:1)*(190+65*f.enter10),32,scene.width-32);
      f.dir=sign(hero.x-f.x)||-1;f.retry71=live+2.65;f.raidAfter=live+3;
      f.arrived10=live;foes.push(f);
      if(f.role10==='ink')street10Art.arrive(f);
    }
    queued=[];busyUntil=live+.18;
    if(!player.a&&!player.walking)player.dir=sign(row[0].x-player.x)||1;
    flask.visual.inCombat=true;
    const call=no===3&&row[0].role10==='master'?4:code;
    say(no===1&&v.visits>1&&round===1?'搭个手，点到为止！':lines[no][call],1.43);
    cue23(row[0].role10==='master'?'wood':'cloth',.36,.9);
    return true;
  }
  // The token covers a committed string, including its recovery, not just a hit frame.
  function claim(f){
    const p=player,g=adventureGrip.grip;
    if(!active(f)||stage!=='fight'||!p.hp||p.stun>0||p.knock>0||live<busyUntil||live<guardEnd||
       f.held||f.embed||f.flight||f.stun>0||f.z>1||f.knock>0||f.a||proj(f.x,f.y)<23||proj(f.x,f.y)>937)return false;
    if(g&&g.age<1.03)return false;
    if(foes.some(h=>h!==f&&active(h)&&(h.a||h.cargo?.action||h.tactic71?.kind==='wind')))return false;
    if(g&&f.role10!=='pole'&&g.age<1.36&&foes.some(h=>active(h)&&!h.held&&h.role10==='pole'&&h.stun<=0&&abs(h.x-p.x)<174))return false;
    attackId=f.id;busyUntil=live+.18;return true;
  }
  function guarded(f,a,dx){
    return !!(a&&f.role10&&f.role10!=='ink'&&f.role10!=='master'&&!f.held&&!f.embed&&!f.flight&&
      !f.dying&&f.stun<=0&&f.z<1&&crew10.guard?.(f,a,dx));
  }
  function step(f,p,dt){
    if(f.knock>0)return;
    (f.role10==='ink'?ink10:crew10).step(f,p,dt);
    f.x=clamp(f.x,27,scene.width-27);f.y=clamp(f.y,scene.min,502);
  }
  function before(dt){
    if(player.stun>0)guardEnd=Math.max(guardEnd,live+.16);
    if(attackId!==-1){
      const f=foes.find(g=>g.id===attackId);
      if(!f||(!f.a&&!f.cargo?.action&&f.tactic71?.kind!=='wind')){
        attackId=-1;busyUntil=Math.max(busyUntil,live+.085);
      }
    }
  }
  function figure(f,info){
    if(!f.role10||f.role10==='master'||f.held||f.exit21||f.reacting||f.flight||f.embed||f.weapon71||f.tactic71||f.cargo||f.knock>0||f.z>1||f.stun>0||f.dying)return false;
    if(f.scroll10&&!softMotion&&!f.a&&live<f.scroll10.start+.36){
      c.save();c.globalAlpha*=clamp((live-f.scroll10.start-.095)/.225,.08,1);
      const painted=ink10.draw(f,info);c.restore();return painted;
    }
    return (f.role10==='ink'?ink10:crew10).draw(f,info);
  }
  function ground(){if(playable())street10Art.paint(no,stage,round)}
  function onlookers(stack){
    if(!playable()||zoom>.06)return;
    if(stage!=='fight')for(const f of queued){
      if(f.role10==='ink')continue;
      stack.push([f.y-.5,()=>{
        const x=proj(f.x,f.y);
        shadow(x,sightY(f.y),depth(f.y)*30,7,.29);
        fighter(f);
      }]);
    }
  }
  function walkIn(dt){
    // Bring waiting challengers from a visible edge; they cannot hit until the round starts.
    if(rest>1.55||softMotion)return;
    if(!queued.length){
      muster();
      for(const f of queued){
        if(f.role10==='ink')continue;
        const signIn=f.x<player.x?-1:1;
        f.arrival={goal:f.x,time:rest};
        f.x=clamp(cam+(signIn===1?973:-13),32,scene.width-32);
        f.arrival.from=f.x;f.dir=-signIn;
      }
    }
    for(const f of queued){
      const a=f.arrival;
      if(!a)continue;
      const q=clamp(1-rest/Math.max(.1,a.time),0,1);
      const d=f.x;
      f.x=mix(a.from,a.goal,q*(1.36-.36*q));
      f.walking=abs(d-f.x)>.4;f.walk+=abs(d-f.x)*.079;
    }
  }
  function clearWave(){
    stage='between';rest=3.5;nextCar=Infinity;
    const v=progress[no];v.won=Math.max(v.won,round);win++;best=Math.max(best,win);attackId=-1;
    round++;queued=[];until=0;
    if(no===2)cue23('cloth',.22,.61);
    else cue23('wood',.2,1.46);
    // The match remains live across automatic changeovers: no passive refill exploits.
    if(!auto){stage='break';rest=0;}
  }
  function quitFight(){
    if(!steady()||stage==='rest')return;
    // Clear all references to the previous grip, boxes, threats and missiles together.
    const num=round;
    prepare(no,-2);round=num;
    player.x=118;player.y=425;cam=0;
    stage='rest';muster();latch=-2;cool=.5;
  }
  function between(){
    if(stage==='between'||stage==='break'){
      stage='break';rest=0;nextCar=Infinity;until=0;
    }
  }
  function exits(dt){
    if(latch){
      if(!down.KeyA&&!down.KeyW&&!down.KeyS)latch=0;
      gate=0;return false;
    }
    const through=down.KeyW&&no<3&&player.y<=scene.min+2?1:
                  down.KeyS&&no>1&&no<=3&&player.y>=500?-1:
                  down.KeyA&&player.x<=30&&stage==='fight'?-2:0;
    if(through&&steady()&&!down.KeyJ&&!down.KeyK&&lock<=0){
      if(shift!==through){gate=0;shift=through;}
      gate+=dt;
      if(gate>.39){if(shift===-2)quitFight();else prepare(no+shift,shift);return true}
    }else{gate=shift=0;}
    return false;
  }
  function after(dt){
    if(!playable()||!player.hp)return;
    cool=Math.max(0,cool-dt);
    if(exits(dt))return;
    if(stage==='fight'&&!foes.some(active)){
      clearWave();return;
    }
    if(stage==='between'){
      rest=Math.max(0,rest-dt);walkIn(dt);
      if(!rest&&!foes.length&&!flask.drinking&&!player.toss)challenge();
    }else if(stage==='break'&&!foes.length){stage='rest';cool=.6;muster();}
    else if((stage==='wait'||stage==='rest')&&cool<=0&&steady()&&player.walking){
      const close=queued.some(f=>Math.abs(player.x-f.x)<139&&Math.abs(player.y-f.y)<48);
      if(auto&&close&&down.KeyD)challenge();
    }
  }
  function close(){
    if(!player.hp)return prepare(no,0,true);
    resume();tools();accum=0;
  }
  function book(lost=false){
    panel='gourdBook';
    const cap=lost?'承让，再来一阵？':'三街问拳';
    const sub=['','街口搭手','画卷生墨','桥下连擂','高手切磋'];
    const courses=['','轻点 L 抄起木椅，K 投出去开打。面桌更沉，近身时先抓人。','地面卷墨时用 W / S 错开，等纸人落空再擒。','前手虚晃时留心侧翼。第 5 阵教头压轴，按 5 可直达四人围攻。','重复起手会被看破。先骗他出棍，闪身后用 K 破势，再按 L。'];
    const cards=names.map((v,i)=>i?btn('<canvas class="ydScene" width="328" height="88"></canvas><small>〇'+'一二三四'[i-1]+'　'+sub[i]+'</small><b>'+v+'</b>','yard'+i,'ydStage'+(i===no?' selected':'')):'').join('');
    const sect=['寸劲　L 抓人，J 追打，按方向＋K 摔出。','飞燕　连拳挑空，跳起后连按 J 追打。','回澜　长按 L 松手发波，近身用 J 追掌。'];
    show('menu','yardPage','<section class="ydSheet"><header><span>拳过九渡　／　鄂城篇</span><em>试映 · 拾　精修</em></header><h1>'+cap+'</h1>'+
      '<p>'+names[no]+'　·　'+(lost?'本次连胜 '+win+' 阵，本页最高 '+best+' 阵。':courses[no])+'</p>'+
      '<div class="ydStages">'+cards+'</div><div class="ydBody"><p><b>H　换心法</b>　'+sect[form]+'　L＋K 绝学</p>'+
      '<p><b>I　君子湖</b>　壶中两口。打中解酒，脱战自醒。F 慢放查看动作。</p>'+
      '<p><b>WASD</b>　双按急跑　<b>J / K</b>　拳腿　<b>L</b>　抓头　<b>L＋空格</b>　闪身</p>'+
      '<p><b>沿街走</b>　走到上沿再按住 W 前往下一街，S 原路返回。退至左沿按住 A 歇手。</p></div>'+
      '<footer>'+btn(lost?'重试此阵　R':'回到街上　E','yardClose','ydBack')+btn('心法　'+talentNames[form]+'  H','yardForm')+
      btn('自动接战 '+(auto?'开':'关')+'  T','yardAuto')+btn('声音　'+(sound?'开':'关'),'yardSound')+'</footer>'+
      '<div class="ydEnd">1 — 4 选场　·　5 四人围攻　·　R 重试　·　本次最高连胜　'+best+'　·　不写入冒险存档</div></section>');
    document.querySelectorAll('.ydScene').forEach((cv,j)=>street10Art.panel(cv,j+1));
  }
  function toggled(what){
    if(what==='yardForm'){
      if(player.hp>0&&!steady()&&stage==='fight')return;
      form=(form+1)%3;schoolEquip(form);native94.sync();until=0;
    }else if(what==='yardSlow')slow=!slow;
    else if(what==='yardAuto'){auto=!auto;if(!auto&&stage==='between'){stage='break';rest=0}}
    else if(what==='yardSound'){sound=!sound;volume23();if(!sound)quiet23();else wake()}
    if(sound)flaskSound('tie');
    if(panel==='gourdBook')book(!player.hp);
  }
  function action(v){
    if(!v.startsWith('yard'))return false;
    if(v==='yardClose')close();
    else if(/^yard[1-4]$/.test(v))prepare(+v.slice(-1));
    else if(v==='yardBook')book();
    else toggled(v);
    return true;
  }
  function readyKey(k){
    // Aim at a waiting opponent to start a fight with the prop. Holding L
    // and K together is still exclusively an art, never a launch command.
    if((k==='KeyK'||k==='KeyJ')&&auto&&(stage==='wait'||stage==='rest')&&
       (player.cargo||streetStall.state?.carry)&&!player.toss){
      const old=player.dir,d=grappleState.vector().x||old;
      const goal=queued.some(f=>f.role10!=='ink'&&(f.x-player.x)*d>0&&
        (f.x-player.x)*d<(k==='KeyK'?389:145)&&abs(f.y-player.y)<42);
      if(goal){challenge();player.dir=old}
    }
    if(k==='KeyI'){wake();flask.use();return true}
    if(k==='KeyE'||k==='Enter'){
      if(stage==='between'||stage==='break')between();
      else if(stage!=='fight'&&!flask.drinking)challenge();
      return true;
    }
    if(flask.drinking&&['KeyL','KeyK','KeyJ','Space','KeyH'].includes(k))return true;
    if(k==='KeyJ'&&player.a?.prop71==='throw')return false;
    if((k==='KeyJ'||k==='KeyK')&&stage!=='fight'&&!flask.drinking&&!player.cargo&&!streetStall.state?.carry){
      wake();if(!challenge()&&stage==='between')rest=0;return true;
    }
    return false;
  }
  function input(k){
    if(!webReady||!controls())return false;
    const menu=mode==='menu'&&panel==='gourdBook';
    if(!menu&&mode!=='play')return false;
    if(k==='Digit5'){wake();prepare(3,0,false,4);return true}
    if(/^Digit[1-4]$/.test(k)){wake();prepare(+k.slice(-1));return true}
    if(k==='KeyR'){wake();prepare(no,0,true);return true}
    if(menu){
      if(k==='KeyT')toggled('yardAuto');
      else if(k==='KeyH')toggled('yardForm');
      else if(k==='KeyF')toggled('yardSlow');
      else if(k==='Escape'||k==='KeyM'||k==='KeyE'||k==='Enter')close();
      else if(k==='Tab')return false;
      return true;
    }
    if(k==='KeyM'||k==='Escape'){book();return true}
    if(k==='KeyF'){toggled('yardSlow');say(slow?'动作慢放 · 开':'动作慢放 · 关',1.2);return true}
    if(k==='KeyH'){
      if(steady())toggled('yardForm');
      else say('收势后再换心法',1.25);
      return true;
    }
    if(readyKey(k))return true;
    return !['KeyJ','KeyK','KeyL','Space','KeyW','KeyA','KeyS','KeyD'].includes(k);
  }
  function touch(k){return readyKey(k)}
  function district(sub){
    return (talentNames[form]||sub)+'　·　'+(no===4?'拆招':'第 '+round+' 阵');
  }
  function hud(){
    if(!playable())return;
    const tools=$('tools');
    for(const b of tools.querySelectorAll('button'))b.style.translate=streetBattle.leader()?'0 8.4cqw':'';
    const s=flask.state();c.save();drinkVessel.hud(c,s);c.restore();
    const el=$('hint');let msg='';
    if(s.blocked>.08)msg=s.reason;
    else if(s.p>=0)msg=slow?['扶腰饮','提膝饮','仰天饮'][s.form]+'　·　慢放':'';
    else if(gate>0)msg=(shift===-2?'退至街边歇手':(shift>0?'向前　':'回到　')+names[no+shift])+'　'+('一'.repeat(1+Math.floor(gate/.12)));
    else if(gripCue())return;
    else if(no===2&&foes.some(submerged))msg='W / S 错开墨迹　·　现身后可抓';
    else if(live<until)msg=intro;
    else if(stage==='wait'||stage==='rest'){
      msg=touchHints?'点「拳」迎战　·　右上角换场及心法':(no===1&&streetStall.state&&furniture71.nearby()?'L　拿'+({table:'面桌',chair:'木椅',leg:'桌腿',bench:'长凳'})[furniture71.nearby().kind]+'　·　':'')+'J　'+(stage==='rest'?'再来':'迎战')+'　　I　饮酒　　H　换心法　　1 — 4　选场';
    }else if(stage==='between'||stage==='break'){
      const next=team()[0]==='master'?'铁杆教头':'下一阵';
      msg=stage==='between'?next+'　'+Math.max(1,Math.ceil(rest))+'　　J　即战　　E　歇手':'收势';
    }else if(clock<tipUntil&&tip.length<28)return;
    else if(foes.some(f=>f.role10==='master'&&f.opening>live))msg='破势！　贴近按 L 抓头';
    else if(no===4||foes.some(f=>f.role10==='master'))msg='诱他出棍　·　K 破势　·　L 擒拿';
    else if(!s.doses&&s.hit===0)msg='击中对手解酒　·　酒醒满壶';
    if(msg!==el.textContent)el.textContent=msg;
  }
  function lens(dt){
    const on=playable()&&slow&&arena()&&!softMotion&&(stage==='wait'||stage==='rest');
    if(mode==='play')zoom=on?Math.min(1,zoom+dt*3.3):Math.max(0,zoom-dt*4);
  }
  function camera(){
    if(!zoom||!arena()||!playable()||streetBattle.state.intro)return;
    const z=zoom*zoom*(3-2*zoom),k=1+z*1.15;
    const x=proj(player.x,player.y),y=sightY(player.y);
    const left=clamp(x*k-(x+(480-x)*z),0,960*(k-1));
    const top=clamp(y*k-(y+(427-y)*z),0,540*(k-1));
    c.translate(-left,-top);c.scale(k,k);
  }
  function loseIfTest(){
    if(!arena()||!activeTrial())return false;
    book(true);return true;
  }
  function activeTrial(){return !journey93.active&&!schoolIsTrial()&&!wards08.training()}

  return {prepare,lens,camera,arena,tools,input,touch,action,book,after,hud,loseIfTest,challenge,
    district,figure,onlookers,ground,guarded,submerged,step,before,linked,claim,
    get no(){return no},get slow(){return slow},get round(){return round},get stage(){return stage},
    get wins(){return win},get rest(){return rest},get auto(){return auto}};
})();
