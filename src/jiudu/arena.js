// The adventure engine owns physics and input. Only this study owns the bout.
const alley09=(()=>{
 const schools=[alleySquad,alleyElite,alleyBoss];
 const byActor=f=>f.boss?alleyBoss:f.rank==='elite'?alleyElite:alleySquad;
 const active=f=>f && !f.gone&&!f.dying&&f.hp>0&&!f.held&&!f.flight&&!f.embed;
 const nr=['一','二','三'], rounds=['合围','横棍','鹤影'];
 const stages=[
  [['paper',618,394,80,.52],['stick',746,402,102,1.32],['shade',686,466,77,1.52]],
  [['elite',697,390,242,.85],['paper',872,432,66,2.1],['shade',341,352,74,1.76]],
  [['crane',779,397,446,.77]]
 ];
 const makeStats=()=>({time:0,taken:0,peak:0,breaks:0,punish:0,reads:0,casts:0,catches:0,snap:0});
 const A={page:'home',ready:false,round:0,form:0,choice:0,slow:false,tutorial:true,rounds,nr,stages,
  intro:0,stats:makeStats(),prior:[],fxMarks:[],call:null,half:false,attempt:0,menuAge:0};
 const label=()=> '第'+nr[A.round]+'阵 · '+rounds[A.round];
 const participating=()=>A.round===0?[alleySquad]:A.round===1?[alleyElite,alleySquad]:[alleyBoss];
 function clean(){
   alleyStudy.reset();A.drill=null;A.flourish=null;
   if(player){clearKeys();adventureGrip.reset();streetScenery.leave()}
   streetBattle.leave();
   schoolSetup({form:A.form,rank:2,teacher:false,auto:false});
   schoolTrial=null;zone='alley';phase='street';scene={...world.alley,road:false,edges:[],doors:[],arrivedAt:0};
   db.known=moveKeys.flatMap((list,i)=>list.map((_,j)=>priceKey(i,j)));
   db.slots=[0,0,[8,1,3][A.form],5,4,4];db.stat[2]=5;db.guidance=false;
   player=actor([485,517,468][A.round],394);player.qi=200;
   if(typeof journey93!=='undefined'&&journey93.active)journey93.applyLoadout();
   cam=clamp(player.x-393,0,scene.width-960);camY=0;
   foes=stages[A.round].map(([type,x,y,hp,cd],i)=>{
     const elite=type==='elite',f=actor(x,y,elite?'stick':type);
     Object.assign(f,{hp,max:hp,dir:sign(player.x-x)||-1,streetTier:0,cd,home:x,turn3:0,recover3:0,slot09:i});
     if(elite)Object.assign(f,{rank:'elite',opening:0,cover:0,reply:false,strings:0,lastFist:-10});
     return f;
   });
   dead=0;streetScenery.enter();A.fxMarks=[];A.call=null;A.faint=false;A.lastHit=null;
   A.stats=makeStats();A.intro=0;A.post=0;
   for(const module of schools)module.reset?.();
   clearKeys();ov.hidden=true;mode='play';flow94.reset();
 }
 function home(){
   A.page='home';A.menuAge=0;A.attempt=0;A.round=Math.max(0,A.choice-1);A.prior=[];clean();
   A.cast=[Object.assign(actor(0,0,'stick'),{rank:'elite',opening:0,cover:0}),actor(0,0,'crane')];
 }
 function begin(round=Math.max(A.choice-1,0),flags={}){
   const hp=player?.hp||0,energy=player?.qi||0;
   if(flags.next)A.prior.push({...A.stats});
   else if(!flags.retry)A.prior=[];
   A.attempt=flags.retry?A.attempt+1:1;
   A.round=round;clean();A.page='fight';
   if(flags.drill!=null){alleyStudy.prepare(flags.drill);return}
   if(flags.next){
     player.hp=clamp(hp+44,Math.ceil(maxHp()*.67),maxHp());
     player.qi=clamp(energy+64,100,200);
   }
   if(round===2&&A.choice===3&&A.half){
     // A short approach lets the player practise the J -> K read immediately.
     foes[0].hp=Math.floor(foes[0].max/2);
     Object.assign(player,{x:604,y:437});cam=scene.width-960;
   }
   if(round===2&&!flags.retry&&!softMotion&&!(A.choice===3&&A.half))streetBattle.enter(foes[0]);
   else{A.intro=flags.retry?.28:1.04;cue23('cloth',.39,.76);tone(136,.22,'triangle',.24,62)}
 }
 function retry(){
   if(A.drill)begin(A.round,{drill:A.drill.i,retry:true});
   else begin(A.round,{retry:true});
 }
 function switchSchool(i){
   if(i===A.form){if(A.page==='won'||A.page==='lost')retry();return}
   A.form=i;if(A.page==='home')home();else retry();
   cue23('cloth',.38,1.14);
 }
 function beforeEnemies(dt){
   for(const mod of participating())mod.tick?.(dt);
 }
 function pose93(f){
   if(f===player)return alleyBorrow.draw(f);
   const mod=byActor(f);
   if(!mod.pose)return false;
   c.save();const drawn=mod.pose(f);c.restore();
   return drawn;
 }
 const hostThink=streetBattle.think, hostNote=streetBattle.rankNote, hostHurt=hurtF, hostWind=imminentHit, hostPlayer=hurtP;
 hurtP=function(raw,from,car,tier){
   const hp=player.hp;
   const source=foes.find(f=>f.a&&!f.dying&&abs(f.x-from)<1);
   const a=source?.a;
   if(!car&&streetsC.low(player,source))return;
   hostPlayer(raw,from,car,tier);
   if(native94.enemy()&&a&&hp>player.hp){
      alleyStudy.hurt(a);
      const k=a.crane09||(a.shin09?'low':a.hook09&&a.beat?'sweep':a.id)||source.kind;
      const name=a.crane09?a.move.name:({low:'伏棍反刺',sweep:'回马横扫',paper:'直拳',shade:'飞踢',stick:'短棍',ram:'直刺',wheel:'盘龙双扫',anvil:'沉山砸'})[k];
      A.lastHit={k,name,damage:hp-player.hp,stamp:clock};
   }
 };
 streetBattle.think=function(f,p,dt){
   if(!native94.enemy())return hostThink(f,p,dt);
   if(!active(f))return false;
   if(journey93.dojo&&school94.bag(f,dt))return true;
   if(alleyStudy.dummy(f,dt))return true;
   if(byActor(f).think?.(f,p,dt))return true;
   return hostThink(f,p,dt);
 };
 streetBattle.rankNote=function(f){
   if(A.drill?.part==='copy')return '留手 · 试招';
   if(!native94.enemy()||!active(f))return hostNote(f);
   return byActor(f).note?.(f)||hostNote(f);
 };
 imminentHit=function(p,f){
   if(!native94.enemy())return hostWind(p,f);
   if(!active(f))return false;
   if(f.a?.feet09)return alleyFeet.wouldHit(f,p);
   return byActor(f).imminent?.(p,f)??hostWind(p,f);
 };
 function fx(front){
   flow94.fx(front);
   for(const f of foes){
    if(!active(f))continue;
    if(!front)alleyFeet.ground(f);
    const fn=byActor(f)[front?'front':'ground'];
    if(fn){c.save();fn(f);c.restore()}
   }
   if(front)alleyView.hits();
 }
 function remaining(f){
   if(!active(f))return 0;
   if(f.boss)return Math.max(0,alleyBoss.open?.(f)||0);
   return streetBattle.open(f)?f.opening-live:0;
 }
 function breakAt(f,reason){
   if(!active(f)||(!native94.street()&&A.page!=='fight')||(A.call?.f===f&&live-A.call.start<.14))return;
   A.call={f,reason:reason||'破势',start:live,paid:false,span:Math.max(.35,remaining(f))};
   A.stats.breaks++;
   A.fxMarks.push({x:f.x,y:f.y,z:f.z+66,d:player.dir,at:live,boss:f.boss});
   freeze=Math.max(freeze,softMotion?.035:.078);
   if(!softMotion)kickCam(player.dir,3.8,.115);
   cue23('wood',.36,f.boss?1.32:.78);
   tone(f.boss?868:570,.14,'sine',.21,f.boss?1290:294);
   tone(125,.18,'triangle',.24,40);
 }
 function punish(f,grab){
   const call=A.call;
   if(!call||call.paid||call.f!==f||live-call.start>Math.max(3,call.span+.2))return;
   call.paid=true;call.at=live;call.grab=grab;A.stats.punish++;
   call.refund=Math.min(18,Math.max(0,200-Math.floor(player.qi)));gain(18);tone(960,.13,'sine',.13,1480);cue23('cloth',.25,1.22);
 }
 hurtF=function(f,dmg,a,force,up,kd,d=player.dir){
   if(!native94.enemy()||!active(f)||!a){
     const hp=f.hp;const out=hostHurt(f,dmg,a,force,up,kd,d);
     if(a?.borrow!=null&&f.hp<hp&&native94.live())alleyStudy.impact(a);
     return out;
   }
   const mod=byActor(f),hp=f.hp,opening=remaining(f),prior=A.call;
   if(mod.before?.(f,a,dmg,d)===true)return;
   // Only genuine melee contacts during a committed tell can interrupt it.
   // Preserve the host's consequence for a missed read, a guard or a late hit.
   const swing=f.a;
   let cross='';
   if(swing?.form3&&!swing.read&&!swing.hit&&!swing.sounded&&!opening&&dmg>0&&
      f.z<10&&swing.wind>swing.t&&!a.ultimate&&!a.indirect&&!(live<f.patrolSafe)){
     const staff=!f.boss&&(swing.id==='ram'||swing.id==='wheel'||swing.id==='anvil');
     const dash=f.boss&&swing.crane09==='skim';
     if(A.form===0&&(a.rush==='shoulder'||a.schoolArt&&a.kind==='gate'&&!a.again)&&
       (staff&&swing.id!=='wheel'||dash)&&swing.wind-swing.t<.51)cross='寸劲撞开';
     if(A.form===1&&player.z>=21&&(a.fromAir||a.yan||a.rush==='flying'||a.kind==='airK'||a.kind==='airJ')&&
       (staff&&swing.id!=='anvil'||dash))cross='飞燕截势';
     if(A.form===2&&a.approach&&(staff||dash)&&swing.t>.1)cross='回澜破浪';
   }
   if(cross&&mod.cross?.(f,cross)){
     force=24;up=0;kd=false;
     A.flourish={name:cross,at:live};
   }
   hostHurt(f,dmg,a,force,up,kd,d);
   const loss=hp-f.hp;
   if(loss>0){
     if(opening>0&&A.call===prior)punish(f,false);
     mod.after?.(f,a,loss,d);
     mod.react?.(f,a,d,loss);
     alleyStudy.impact(a);
     if(a.tideCounter&&!a.echo93){
       a.echo93=true;
       // The return wake can hit one more opponent, even behind the pivot.
       const second=foes.filter(g=>g!==f&&active(g)&&g.z<18&&g.knock<=0&&
         abs(g.y-f.y)<=34&&((g.x-f.x)*d>=-12&&(g.x-f.x)*d<=147||
         (g.x-player.x)*d<0&&abs(g.x-player.x)<93))
         .sort((g,h)=>abs(g.x-f.x)-abs(h.x-f.x))[0];
       if(second){
         const echo={...a,tideCounter:false,indirect:true,hit:new Set([second.id]),falls:new Set()};
         const push=sign(second.x-player.x)||d;
         hurtF(second,12,echo,245,120,true,push);
         effects.push({type:'ring',x:second.x,y:second.y,z:47,t:0,life:.27,color:'#82f6de'});
         cue23('cloth',.23,.82);A.flourish={name:'回澜叠掌',at:live,echo:
           {from:player.x,to:second.x,row:second.y,dir:push}};
       }
     }
   }
 };
 const oldCatch=grappleState.onCatch;
 grappleState.onCatch=function(){
   const f=grappleState.grip?.f;
   if(f&&native94.enemy()){A.stats.catches++;if(remaining(f)>0||f.rank==='elite')punish(f,true)}
   return oldCatch.apply(this,arguments);
 };
 const oldSnap=streetScenery.snap;
 streetScenery.snap=function(f){
   const cut=streetScenery.state?.cut;
   oldSnap(f);
   if(native94.enemy()&&!cut&&streetScenery.state?.cut)A.stats.snap++;
 };
 // Only the suspended bout uses a disposable actor and ledger.
 const mastery=onMasterHit,chainHit=onChainHit,earn=reward,defeat=lose;
 onMasterHit=function(a,...rest){if(!journey93.active)return mastery(a,...rest);if(a)a.practised=true};
 onChainHit=function(...args){if(!journey93.active)return chainHit(...args)};
 reward=function(...args){if(!journey93.active)return earn(...args)};
 lose=function(...args){if(!journey93.active)return defeat(...args);A.faint=true};
 function finish(win){
   A.page=win?'won':'lost';A.menuAge=0;A.post=0;A.faint=false;
   clearKeys();if(win){
     cue23('wood',.31,.69);tone(404,.27,'triangle',.12,310);
     tone(824,.54,'sine',.12,692,.09);
   }else{cue23('slam',.35,.67);tone(128,.42,'triangle',.23,31)}
 }
 function totals(){
   const t=makeStats();
   for(const s of [...A.prior,A.stats])for(const k of Object.keys(t))t[k]=k==='peak'?Math.max(t[k],s[k]):t[k]+s[k];
   return t;
 }
 function pause(){
   if(A.page!=='fight'&&A.page!=='paused')return;
   if(A.page==='fight')for(const [k,v] of Object.entries(down))if(v)adventureGrip.direction(k,false);
   A.page=A.page==='paused'?'fight':'paused';clearKeys();A.menuAge=0;
 }
 const moving=new Set(['KeyW','KeyS','KeyA','KeyD','KeyJ','KeyK','KeyL','Space']);
 function input(k,on){
   if(!moving.has(k)||A.page!=='fight')return;
   if(flow94.key(k,on)===true&&on)return;
   if(!on){
     releaseStreetKey(k);adventureGrip.direction(k,false);down[k]=false;
     if(k==='KeyL')tickQiHold(player,0);
   }else{
     adventureGrip.direction(k,true);down[k]=true;
     const last=moves.at(-1);key(k);
     if((k==='KeyJ'||k==='KeyK')&&moves.at(-1)!==last)alleyBorrow.tag(k,player,moves.at(-1));
   }
 }
 function control(k,on=true){
   const confirm=k==='KeyE'||k==='Enter',back=k==='Escape'||k==='KeyM';
   if(!A.ready)return;
   if(!on){if(down[k])input(k,false);else flow94.key(k,false);return}
   if(k==='KeyB'){
     sound=!sound;if(!sound)quiet23();volume23();if(sound)tone(692);
     return;
   }
   if(alleyStudy.control(k))return;
   if(k==='KeyT'){softMotion=!softMotion;if(softMotion&&streetBattle.state.intro)streetBattle.intercept('KeyE');return}
   if(k==='KeyF'){A.slow=!A.slow;return}
   if(k==='KeyH'){A.tutorial=!A.tutorial;return}
   if(/^Digit[123]$/.test(k)){switchSchool(Number(k.slice(-1))-1);return}
   if(A.page==='home'){
     if(k==='KeyV'&&A.choice===3){A.half=!A.half;cue23('cloth',.3,1.1);return}
     if(k==='KeyW'||k==='KeyS'){
       A.choice=(A.choice+(k==='KeyW'?3:1))%4;home();cue23('wood',.23,.99+A.choice*.105);
     }else if(k==='KeyA'||k==='KeyD')switchSchool((A.form+(k==='KeyA'?2:1))%3);
     else if(confirm||k==='Space')begin();
     return;
   }
   if(k==='KeyR'){retry();return}
   if(A.page==='won'||A.page==='lost'){
     if(k==='KeyM'||k==='Escape')home();
     else if(confirm)A.page==='lost'?retry():begin();
     return;
   }
   if(A.page==='paused'){
     if(k==='KeyM')home();
     else if(confirm||k==='Escape')pause();
     return;
   }
   if(streetBattle.state.intro){
     if(back)pause();else streetBattle.intercept(k);
     return;
   }
   if(back){pause();return}
   if(A.post)return;
   if(A.intro>0){
     if(confirm||moving.has(k))A.intro=0;
     else return;
   }
   if(moving.has(k))input(k,true);
 }
 function step(){
   const dt=1/60;
   if(A.page!=='fight')return;
   if(streetBattle.state.intro){streetBattle.step(dt);return}
   if(A.intro>0){A.intro=Math.max(0,A.intro-dt);return}
   if(A.drill?.done&&live>A.drill.at+1.15)return;
   if(A.post){
     if((A.post-=dt)<=0){if(A.choice===0&&A.round<2)begin(A.round+1,{next:true});else finish(true)}
     return;
   }
   const hp=player.hp,reads=db.precise||0,art=player.a;
   if(!moves.length&&!adventureGrip.grip&&!player.toss&&!player.a&&!down.KeyL&&!heldQi&&(down.KeyJ||down.KeyK))
     moves.push({k:down.KeyJ?'KeyJ':'KeyK',t:clock});
   const before94=live;
   tick(dt);
   if(live>before94)flow94.post(dt);
   if(!journey93.dojo)alleyStudy.observe();
   const s=A.stats;
   s.time+=dt;s.peak=Math.max(s.peak,chainTime>0?chain:0);
   s.taken+=Math.max(0,hp-player.hp);s.reads+=(db.precise||0)-reads;
   if(player.a?.ultimate&&player.a!==art)s.casts++;
   A.fxMarks=A.fxMarks.filter(e=>live-e.at<.46);
   if(A.call)A.call.span=Math.max(A.call.span,remaining(A.call.f));
   if(alleyStudy.drillTick())return;
   if(A.faint||player.hp<=0){finish(false);return}
   if(!foes.length){clearKeys();A.post=A.choice===0&&A.round<2?1.32:.42;cue23('wood',.3,.77)}
 }
 Object.assign(A,{makeStats,pose93,begin,home,retry,pause,step,control,breakAt,beforeEnemies,fx,label,remaining,totals});
 return A;
})();
