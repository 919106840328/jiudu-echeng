'use strict';
// One continuous combat floor behind the shops. The HUD demonstration originally
// had hard-coded specials. Route its three L combinations to real equipped slots.
const clockH={panel:false,carry:0,last:0};
// These numbers affect the prototype only. Both gameplay and the exported
// handoff catalogue read this table.
const streetRules={
  groups:{street:['stick','paper','paper'],market:['paper','shade'],
    pier:['stick','paper'],red:['shade','paper','shade'],foodlane:['shade','shade','stick'],wharf:['stick','paper']},
  invite:['market','street'],automatic:['alley','pier','red','foodlane','wharf'],arrivalGrace:1.45,
  pierEdge:742,revisitSeconds:{pier:44,street:40,market:40,red:27,foodlane:27},
  bridge:{initial:2,limit:4,addEvery:15,firstWait:5.2,emptyWait:1.52,base:5.6,faster:.18,minimum:3.25,unlock:3,
    rotation:['shade','stick','paper','stick','shade']},
  sprint:{windowMs:250,start:1.3,max:1.7,ramp:.08,footfall:72},
  settledDrops:24
};
syncEntranceH=function(){
  $('skip').hidden=!battleH.intro||city.layer!=='world';
};
// The input layer only forwards fresh key-down edges. Keep the first tap
// immediate and require its key-up before accepting a second press.
const streetRun=(()=>{
  const opposite={KeyW:'KeyS',KeyS:'KeyW',KeyA:'KeyD',KeyD:'KeyA'};
  const rule=streetRules.sprint;
  let tap=null,held=null,elapsed=0,travel=0,frame=-1;
  function reset(){
    tap=held=null;elapsed=travel=0;frame=-1;
  }
  function free(){
    return city.layer==='world'&&lab.state==='play'&&!battleH.intro&&!city.throwDirection&&
      !lab.grip&&!lab.input&&!moves.length&&player.hp>0&&!player.a&&!player.qiHold&&
      !player.z&&!player.stand&&!(player.stun>0)&&!(player.toss>0);
  }
  function press(k,now){
    if(!opposite[k]||!free()||down[opposite[k]])return reset();
    if(held)return; // A perpendicular turn keeps the initiating key in charge.
    if(tap?.key===k&&tap.released&&now>=tap.at&&now-tap.at<=rule.windowMs){
      held=k;tap=null;
    }else tap={key:k,at:now,released:false};
  }
  function release(k){
    if(held===k)reset();
    else if(tap?.key===k)tap.released=true;
  }
  function active(){return !!held&&!!down[held]&&free()}
  function scale(dt){
    if(!active())return 1;
    elapsed=Math.min(rule.ramp,elapsed+dt);
    return rule.max-(rule.max-rule.start)*(1-elapsed/rule.ramp)**2;
  }
  function advance(x,y){
    if(!tap&&!held)return;
    if(!free()||(held&&!down[held]))return reset();
    if(!held)return;
    // Cancel the engine's perspective factor for a constant gait along W/S.
    const stride=rule.footfall,dist=Math.hypot(player.x-x,(player.y-y)/.72);
    if(!player.walking||dist<.01){frame=-1;return}
    const before=Math.floor(travel/stride);
    travel+=dist;
    const beat=Math.floor(travel/stride);
    frame=(Math.floor(travel*3/stride)+1)%6;
    if(beat!==before)footstep(beat,true);
  }
  function footstep(beat,running){
    const surface=scene.room!=null?1.1:['pier','wharf','market'].includes(city.place)?.88:1;
    cue23('step',(city.fighting?.13:.2)*(running?1.25:1),surface+(beat%2?-.035:.025));
  }
  return {press,release,active,reset,scale,advance,footstep,pose:()=>frame};
})();
const streetFight=(()=>{
  const oldAct=act,oldGrip=messageH,oldChain=onChainHit,oldCollect=collectDrop;
  function notify(text,time=2.65){
    if(!text||city.training)return;
    const prev=city.alerts[0];
    if(prev?.text===text){prev.left=time;return}
    city.alerts.unshift({text,left:time});
    city.alerts.length=Math.min(3,city.alerts.length);
    $('announcement').textContent=text;
  }
  function tipCity(text,sec=2.6){
    city.tip=text;city.tipLife=sec;
    $('announcement').textContent=text;
  }
  note=function(text,secs){
    if(/^(气满一格|气不足 100|蓄气|走过 |升至 )/.test(text))return;
    notify(text.replace('B 查看修行','M 查看修行'),secs);
  };
  const payout=settle;
  settle=function(name,g=0,e=0,m=0,quiet=false){
    if(city.training)return '';
    const old=db.level,info=payout(name,g,e,m,true);
    if(db.level>old)notify('升至 '+db.level+' 级　·　根基余点 +'+3*(db.level-old),3.6);
    if(!quiet&&info)notify(name+'　'+info);
    return info;
  };
  collectDrop=function(d){
    if(d.got||city.training)return;
    const before=db.coins;
    oldCollect(d);
    if(d.kind==='yuan'){
      city.picked=(city.elapsed-(city.pickTime||0)<1?city.picked||0:0)+db.coins-before;
      city.pickTime=city.elapsed;
      city.alerts=city.alerts.filter(r=>!r.coin);
      notify('拾取元宝　+'+city.picked,1.65);
      city.alerts[0].coin=true;
    }else if(d.kind==='food')notify(menuFood[d.food][0]+'　× '+(d.n||1)+'　已收进食囊');
  };
  // Long bridge sessions would otherwise leave hundreds of independent coin
  // sprites in view. Combine only settled neighbours of the same kind. Never
  // bank them, expire them, or merge a still-bouncing item.
  function stackLoot(){
    const loose=drops.filter(d=>d.rest&&!d.got&&!d.squash);
    while(loose.length>streetRules.settledDrops){
      let a,b,shortest=Infinity;
      for(let i=0;i<loose.length;i++){
        const x=loose[i];
        for(let j=i+1;j<loose.length;j++){
          const y=loose[j];
          if(x.kind!==y.kind||x.food!==y.food)continue;
          const gap=(x.x-y.x)**2+(x.y-y.y)**2;
          if(gap<shortest){shortest=gap;a=x;b=y}
        }
      }
      if(!a)break;
      if(a.kind==='yuan')a.yuan+=b.yuan;
      else a.n=(a.n||1)+(b.n||1);
      a.stack=(a.stack||1)+(b.stack||1);b.got=true;
      loose.splice(loose.indexOf(b),1);drops.splice(drops.indexOf(b),1);
    }
  }
  xp=f=>{if(!city.training)cityPayout.xp(f)};
  train=i=>{
    if(city.training||db.lesson!==i)return;
    cityPayout.train(i);
    if(db.lesson===i)notify(tapes[i][0]+'　·　'+db.practice[i]+' / '+tapes[i][2],1.7);
  };
  onMasterHit=(a,f)=>{if(!city.training)cityPayout.onMasterHit(a,f)};
  reward=a=>{if(!city.training)cityPayout.reward(a)};
  onChainHit=function(a,f){
    oldChain(a,f);
    if(city.training){city.training.hits++;return}
    cityPayout.onChainHit(a,f);
  };
  const priorDamage=applyDamage;
  applyDamage=function(f,...args){
    const before=f.hp;
    priorDamage(f,...args);
    if(city.training&&f.spar){
      city.training.damage+=Math.max(0,f.max-f.hp);
      f.hp=f.max;
    }
    if(f.rank==='elite'&&before>0&&f.hp<=0)city.fighting.down=true;
  };
  const heldMove=()=>ledger.equipped(5);
  function fail(key,text){recordA(key,text,null,true);return true}
  act=function(cmd){
    const {type:k,key,ms}=cmd,p=player;
    if(cmd.grip!==lab.grip)return true;
    if(k==='Space'&&p.z>0&&!p.stand&&!lab.grip&&heldMove().id==='blink'&&!p.airStep){
      if(p.skill>0)return fail(key,'穿巷步恢复中');
      if(p.a&&!normalOpenA(p.a))return false;
      p.vz=231;p.airStep=true;p.airUsed=false;p.skill=holdSkillCd.blink;
      attack('blink');recordA(key,'穿巷步　·　踏空');return true;
    }
    if(lab.grip||!['beam','slam','forge','spin'].includes(k))return oldAct(cmd);
    if(p.toss>(action21.toss.end-action21.toss.link)/60+.0001)return false;
    if(k==='forge'||k==='spin'){
      const punch=k==='forge';
      const m=ledger.equipped(punch?2:3);
      if(!baseA.act(punch?'KeyJ':'KeyK',true))return false;
      if(p.a?.kind!==m.id)return fail(key,'气不足　·　改用普通拳脚');
      recordA(key,m.name,ms);return true;
    }
    if(!normalOpenA(p.a))return false;
    if(k==='slam'){
      if(!p.z||p.airUsed||p.stand)return fail(key,'空中已出手');
      if(p.qi<100)return fail(key,'气不足 100');
      startQiKey();recordA(key,ledger.equipped(4).name);return true;
    }
    if(p.z&&!p.stand)return fail(key,'先落地再运气');
    const m=heldMove(),kind=m.id;
    if(qiCost[kind]){
      if(p.ranged>0)return fail(key,'气功恢复中');
      if(p.qi<qiCost[kind])return fail(key,'气不足 '+qiCost[kind]);
      p.dir=cmd.facing;
      p.qiHold={t:clamp((ms-200)/1000,0,1.2)+.12,charge:true,kind};
      fireCharge(p);
    }else if(kind==='dodge')return oldAct({...cmd,type:'dodge'});
    else{
      if(p.skill>0)return fail(key,'招式恢复中');
      startQiKey(kind);
      if(kind==='parry')p.qiHold=null;
    }
    p.combo=0;recordA(key,m.name,ms);return true;
  };
  messageH=function(){
    const ms=heldMsA(),move=heldMove(),cost=qiCost[move.id]||0;
    if(!lab.grip&&ms>=0&&ms<lab.threshold)return ['松手抓头　·　按住'+(cost?'蓄气':move.name),ms/lab.threshold];
    if(!lab.grip&&ms>=lab.threshold){
      const hint=cost&&player.qi<cost?'气不足 '+cost:cost&&player.ranged>0?'气功恢复中':'松手　·　'+move.name;
      return [hint,cost?(ms-lab.threshold)/1200:1];
    }
    const out=oldGrip();
    if(out&&move.id!=='beam')out[0]=out[0].replace('　·　长按 L 气功破墙','');
    return out;
  };
  function clearKeys(){
    streetRun.reset();clearA();
    clockH.last=clockH.carry=0;
    city.wait=city.doorTime=0;city.lastDoor=null;city.throwDirection=null;
    heldQi=false;walkTo=null;
    if(player?.qiHold)endQiHold(player);
  }
  function cleanScene(){
    clearKeys();
    foes=[];bits=[];effects=[];labels=[];shots=[];drops=[];doors=[];boxes=[];
    vehicle=courier=walkTo=pending=pulse=sealText=dojo=race=null;
    freeze=fade=shake=chain=chainTime=dead=cam=camY=0;
    // The underlying A2 clock remains monotonic while outside menus.
    Object.assign(lab,{roster:'paper',state:'play',infinite:false,review:false,grip:null,
      pops:[],log:[],scars:[],debris:[],nextTell:0,foeMove:'',lastThreat:null,total:0});
    Object.assign(battleH,{round:0,solo:false,lastHit:null,hitAt:-9,zoom:1,offset:0,pivot:360,leader:null,
      run:{peak:0,damage:0,hits:0,pins:0,breaks:0,catches:0},intro:null,hintUntil:0,captionUntil:0});
    city.fighting=null;city.foughtAt=-3;city.passers=[];city.near=null;city.tipLife=0;
    city.traffic=null;city.pace=0;city.step=0;city.gap=0;city.picked=0;
    mode='play';phase='road';zone='street';syncEntranceH();
  }
  function floor(key){
    const data=world[key];
    scene={...data,width:960,min:data.room!=null?372:Math.max(326,data.min),road:false};
    // The HUD's original background driver temporarily switches to this atlas
    // only while painting. Tower script, main quests and saves never run.
    stagesH[0]={...stagesH[0],key,name:data.name};
    boxes=(data.crates||[]).map(([f,y])=>({x:f*960,y}));
  }
  function enter(dest,exit=null,hp=player?.hp??maxHp(),qi=player?.qi??100){
    const src=city.place,first=!db.visits.includes(dest);
    if(player&&exit&&!city.training)city.leftBehind[src]=drops;
    cleanScene();floor(dest);streetScene.syncShop();
    city.place=db.place=dest;
    city.nodes=wards.nodes(dest);
    city.fade=softMotion?0:.25;
    city.visits[dest]=(city.visits[dest]||0)+1;
    if(first)db.visits.push(dest);
    const start=wards.arrival(dest,src,exit);
    if(!exit&&dest==='street')start.splice(0,3,533,417,1);
    player=actor(start[0],start[1]);Object.assign(player,{hp,qi,dir:start[2],guard:.65});
    drops=city.leftBehind[dest]||[];delete city.leftBehind[dest];
    if(first){
      const gold=db.coins,lvl=db.level;
      visitPayout(dest);
      if(db.coins>gold)notify('行过 '+db.visits.filter(p=>districts.includes(p)).length+' 街　·　+'+(db.coins-gold)+' 元宝'+(db.level>lvl?'　升级':''));
    }
    ledger.sync();lifeH(player);
    city.gates[dest]=0;
    const settled=city.won.includes(dest);
    if(dest==='alley'&&settled)tipCity('印铺开门了，教头的战帖贴在拱门右边。');
    if(dest==='wharf')tipCity('桥下人多，想走就从渡口按 S 离开。');
    if(dest==='comic'&&!flag('bought'))tipCity('阿梨在左边，靠近按 E 翻书。');
    if(dest==='tower')tipCity('向右走到石栏边，按 E 登擂。');
    if(dest==='street'&&!exit&&!city.job)tipCity('左边吃面，右边学拳。阶上是晒衣巷。',4);
    if(exit)cue23('cloth',.21,1.3);
    $('view').setAttribute('aria-label',world[dest].name+'，WASD 走动，E 交互，M 画册');
  }

function add(kind,x,y,delay,rank='regular'){
    const f=spawn(kind,clamp(x,35,925),clamp(y,scene.min+2,488));
    Object.assign(f,{rank,dir:sign(player.x-f.x)||-1,cd:delay});
    if(rank!=='regular'){
      battleH.leader=f;
      Object.assign(f,{turn3:0,recover3:0,red3:false,opening:0});
      if(rank==='elite')f.max=f.hp=156;
    }
    lifeH(f);lab.total++;return f;
  }
  function edgeFoe(type,i){
    const far=player.x>480?50:910,side=i%2?960-far:far;
    const x=abs(player.x-side)<186?far:side;
    const f=add(type,x,clamp(player.y+(i%2?48:-34),348,466),.9+.33*i);
    if(type==='shade'&&city.place==='foodlane')f.turnA=1;
    if(type==='stick'&&city.place==='wharf')f.turnA=1;
  }
  function open(kind){
    if(city.training||city.fighting||!player.hp||!scene||!districts.includes(city.place))return false;
    const styles=streetRules.groups;
    if(!['duel','alley','boss'].includes(kind)&&!styles[kind])return false;
    city.fighting={kind,from:live,next:live+streetRules.bridge.firstWait,wave:0,down:false,kills:db.lifetime.hero};
    city.foughtAt=city.elapsed;city.gates[city.place]=1;
    city.traffic=null;lab.total=0;lab.nextTell=live+.8;
    battleH.run={peak:0,damage:0,hits:0,pins:0,breaks:0,catches:0};
    if(kind==='boss'){
      city.fade=0;city.tipLife=0;
      Object.assign(player,{x:348,y:395,dir:1,guard:1.2});
      player.hp=player.max;player.qi=Math.max(100,player.qi);ledger.sync();
      add('crane',674,387,.85,'boss');add('paper',423,400,1.4);add('paper',92,445,3.8);
      battleH.intro=softMotion?null:{t:0};syncEntranceH();
    }else if(kind==='alley'||kind==='duel'){
      const pos=player.x>548?player.x-163:player.x+163;
      add('stick',pos,player.y,1,'elite');
      if(kind==='alley'){
        add('paper',player.x<365?865:87,421,3.35);
        add('shade',player.x>685?237:894,378,4.22);
      }
      tipCity('正踢破势，见「破」贴身轻按 L',3.5);
    }else{
      const group=styles[kind];
      if(kind==='street'||kind==='market'){
        const dir=player.x>864?-1:player.x<96?1:player.dir;
        player.dir=dir;
        add(group[0],player.x+dir*64,player.y,1.5);
        group.slice(1).forEach((k,i)=>edgeFoe(k,i+1));
      }else group.forEach(edgeFoe);
      tipCity(kind==='wharf'?'桥下轮番上阵　·　走到渡口可随时离开':'轻按 L 抓头　·　按 J 追打，K 摔出',2.55);
    }
    return true;
  }
  function afterFight(){
    const p=city.place,b=city.fighting,first=!city.won.includes(p);
    city.safe[p]=city.elapsed+(streetRules.revisitSeconds[p]||0);
    if(first)city.won.push(p);
    city.fighting=null;city.foughtAt=city.elapsed;
    battleH.leader=null;city.nodes=wards.nodes(p);
    if(b.kind==='alley'){
      streetScene.syncShop(true);
      const bonus=firstStamp('iron','街坊谢礼',16,28);
      tipCity('印铺开了。去左边的绿门看看。',4);
      notify('铁杆教头退让　'+bonus,4);
    }else if(b.kind==='boss'){
      if(first){own(4);notify('初胜　·　获得佩饰「鹤羽」',4.2)}
      tipCity('擂台散了。往左走几步，石板上有张合照。',3.8);
    }else{
      tipCity((b.kind==='duel'?'切磋告捷':'街上清静了')+'　·　最高 '+battleH.run.peak+' 连击',3.1);
    }
    if(drops.length)notify('走近落定的元宝即可拾取',2.8);
    chime();
  }
  function pacing(){
    if(city.training||!player.hp)return;
    const b=city.fighting,key=city.place;
    if(b){
      if(b.kind==='wharf'){
        const living=livingH().length,rule=streetRules.bridge;
        if(!living&&!foes.length)b.next=Math.min(b.next,live+rule.emptyWait);
        if(live>=b.next&&living<Math.min(rule.limit,rule.initial+Math.floor((live-b.from)/rule.addEvery))){
          const rotation=rule.rotation;
          edgeFoe(rotation[b.wave++%rotation.length],0);
          b.next=live+Math.max(rule.minimum,rule.base-b.wave*rule.faster);
        }
        if(db.lifetime.hero-b.kills>=rule.unlock&&!city.won.includes('wharf')){
          city.won.push('wharf');notify('桥头站稳了　·　可到左边货仓学棍',4);
        }
        return;
      }
      if(!foes.length&&!effects.some(e=>e.type==='feather'))afterFight();
      return;
    }
    if(city.gates[key]||city.elapsed<(city.safe[key]||0))return;
    if(key==='alley'&&city.won.includes('alley'))return;
    if(key==='pier'&&(player.x<streetRules.pierEdge||city.job===2))return;
    if(!streetRules.automatic.includes(key))return;
    if(city.pace>streetRules.arrivalGrace&&!city.lastDoor)open(key);
  }
  function invite(){
    const k=city.place;
    if(!city.fighting&&!city.training&&streetRules.invite.includes(k)){
      if(city.elapsed>=(city.safe[k]||0))open(k);
      else if(!player.a)tipCity('街坊在歇气　·　再过 '+Math.ceil(city.safe[k]-city.elapsed)+' 秒可搭手',1.4);
    }
  }
  function startPractice(m){
    if(city.training||!ledger.atRest()||player.a||lab.grip||player.toss>0||shots.length||player.stun>0)return false;
    city.training={m,hits:0,damage:0,db,player,drops,place:city.place,page:city.page,
      remaining:city.gates[city.place],pace:city.pace,alerts:city.alerts,tip:city.tip,life:city.tipLife};
    city.alerts=[];
    db=JSON.parse(JSON.stringify(db));
    if(m.id!=='grab')db.slots[m.s]=m.i;
    clearPractice();
    return true;
  }
  function clearPractice(){
    const demo=city.training;if(!demo)return;
    cleanScene();floor('alley');boxes=[];
    const gap=demo.m.motion.energy&&demo.m.s===5?231:65;
    player=actor(398,406);player.qi=200;
    demo.damage=demo.hits=0;
    lab.infinite=true;
    const f=add('paper',398+gap,406,1.45);
    f.max=f.hp=9999;f.spar=true;f.partner=['grab','parry','blink','dodge','mirror'].includes(demo.m.id);lifeH(player);
    demo.next=live+1.5;
  }
  function practiceTick(){
    const trip=city.training,f=foes[0];if(!trip||!f)return;
    // The wooden arm periodically jabs while trying a counter or an evade.
    if(!['parry','blink','dodge','mirror'].includes(trip.m.id)||f.stun>0||lab.grip||f.flight||f.embed)return;
    if(f.a){moveA2(f,player,1/60);return}
    if(live<trip.next)return;
    f.x=clamp(player.x+(player.x>745?-1:1)*65,35,923);f.y=player.y;
    beginA2(f,player,'straight');trip.next=live+2.8;
  }
  const previousHurt=hurtP;
  hurtP=function(...args){
    previousHurt(...args);
    if(city.training){player.hp=player.max;lab.state='play'}
  };
  function leavePractice(){
    const demo=city.training;if(!demo)return;
    city.training=null;db=demo.db;city.alerts=demo.alerts;
    cleanScene();floor(demo.place);player=demo.player;drops=demo.drops;
    city.gates[demo.place]=demo.remaining;city.pace=demo.pace;
    city.tip=demo.tip;city.tipLife=demo.life;city.page=demo.page;
  }
  function restart(){
    const where=city.place,kind=city.fighting?.kind;
    city.leftBehind[where]=drops;
    enter(where,null,maxHp(),100);
    if(kind)open(kind);
  }
  function step(dt){
    if(battleH.intro){runEntranceH(dt);return}
    const demo=city.training;
    if(!demo){
      city.elapsed+=dt;city.pace+=dt;
      city.tipLife=Math.max(0,city.tipLife-dt);
      city.alerts=city.alerts.filter(a=>(a.left-=dt)>0);
    }
    city.fade=Math.max(0,city.fade-dt);
    if(!softMotion)ambient+=dt;
    const oldX=player.x,oldY=player.y;
    if(lab.input&&!lab.input.used&&heldMsA()>=lab.threshold&&
      ['parry','dodge','blink','mirror','still'].includes(heldMove().id)&&normalOpenA(player.a)){
      const elapsed=heldMsA();
      lab.input.used=true;submitA('beam','L',elapsed);
    }
    if(!moves.length&&!player.a&&!lab.grip&&!lab.input&&!player.toss&&
        (down.KeyJ||down.KeyK)&&!player.z)submitA(down.KeyJ?'KeyJ':'KeyK',down.KeyJ?'J':'K');
    if(demo&&freeze<=0)practiceTick();
    stepH(dt);
    streetRun.advance(oldX,oldY);
    if(lab.state==='lost')return;
    for(const drop of drops)drop.y=Math.max(scene.min+5,drop.y);
    if(drops.length>streetRules.settledDrops&&!demo)stackLoot();
    if(player.max!==maxHp())ledger.sync();
    if(demo)return;
    if(player.walking){
      const before=city.step;
      city.step+=Math.hypot(player.x-oldX,player.y-oldY);
      if(!streetRun.active()&&!player.z&&!player.a&&!lab.grip&&Math.floor(city.step/52)!==Math.floor(before/52)){
        streetRun.footstep(Math.floor(city.step/52),false);
      }
    }
    if(player.a||player.stun>0||lab.grip||player.toss>0||player.z||lab.input||freeze>0){
      city.wait=.21;city.lastDoor=null;
    }else city.wait=Math.max(0,city.wait-dt);
    const dir=vectorA();
    const door=city.wait>0?null:wards.threshold(dir.x,dir.y);
    if(door&&city.lastDoor===door)city.doorTime+=dt;
    else {city.lastDoor=door;city.doorTime=0}
    if(door&&city.doorTime>=(city.fighting?.kind==='boss'?.43:city.fighting ? .31 : streetRun.active() ? .18 : .115)){
      enter(door.to,door);return;
    }
    pacing();
  }
  return {enter,open,step,invite,clearKeys,tip:tipCity,notify,startPractice,clearPractice,leavePractice,restart,pacing};
})();
