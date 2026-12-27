// This notebook lives for one page. No character data crosses the boundary.
const journey93=(()=>{
 const A=alley09,ids=['elbow','rider','triple'],secret=['twin','blink','chord'],masters=['gate','swallow','returning'];
 const inputs=['J','K','L＋J','L＋K','空中 L','长按 L'],sources=['买书','偷师','录像学习','师傅传授','街头奇遇'];
 const J={active:false,ids,secret,masters,inputs,sources,tape:null,age:0,time:0,tab:0,row:0,original:[false,false,false],form:0};
 const S=J.book={money:22,steps:0,wins:0,events:[],seals:new Set(),skills:new Set(),slots:['jab','kick','forge','spin','slam','beam'],complete:false};
 const keys=Object.create(null),last={},track={};
 const places={
   street:[['secret',0,242,369,'周记面铺'],['shop',0,781,366,'翻页漫画屋'],['shop',1,1024,368,'二楼录像厅']],
   alley:[['secret',1,199,369,'晾衣婆婆'],['ring',0,572,369,'巷口擂台'],['teacher',0,954,373,'铁杆教头']],
   foodlane:[['teacher',1,637,377,'曲小灯']],
   qin:[['secret',2,259,377,'湖畔琴师'],['teacher',2,747,379,'老许']]
 };
 const map={street:{KeyW:'alley',KeyA:'qin',KeyD:'foodlane'},alley:{KeyS:'street'},foodlane:{KeyA:'street'},qin:{KeyD:'street'}};
 const loc=J.loc={zone:'street',x:536,y:405,dir:1};
 const meta=new Map();
 for(const [s,list] of moveKeys.entries())for(const [j,id] of list.entries()){
   const [name,price,desc]=books[s][2][j];
   meta.set(id,{s,j,id,name,desc,price});
   if(!price)S.skills.add(id);
 }
 const xp=()=>Math.min(16,S.steps);
 const rank=()=>J.native?native94.rank():xp()>=16?2:xp()>=6?1:0;
 const known=id=>S.skills.has(id);
 const coins=()=>S.money,wins=()=>S.wins;
 const tapePrice=i=>known(ids[i])||!ids.some(known)?0:10;
 const canCopy=i=>S.wins>i||alleyReels.stage(i)>0;
 const name=id=>meta.get(id)?.name||alleyBorrow.books[+id.slice(-1)]?.name;
 const art=(id,form=J.form)=>id==='craneKick'?schoolArtBook[form].super:id===schoolArtBook[form].base&&!J.original[form]?schoolArtBook[form].skill:name(id);
 const bar=()=>inputs.slice(2,4).map((cmd,i)=>cmd+' '+art(S.slots[2+i])).join('　　')+'　　蓄 L '+name(S.slots[5]);
 function applyLoadout(){
   if(J.native&&!J.dojo)return native94.loadout();
   if(J.dojo){rackC.apply();schoolClearLesson();db.lesson=-1;return}
   A.form=db.inner=J.form;db.schools=[true,true,true];db.master=Array(3).fill(branchSteps[rank()]);
   db.originalArts=J.original.flatMap(x=>[x,false]);
   db.known=Array.from(S.skills).filter(id=>meta.has(id)).map(id=>{const b=meta.get(id);return priceKey(b.s,b.j)});
   db.slots=S.slots.map(id=>meta.get(id).j);
   db.stat=[0,0,S.wins+Math.min(2,Math.floor(S.seals.size/2)),0,0,0];
   db.coins=S.money;db.acc=[];db.guidance=false;
   player.max=player.hp=maxHp();player.qi=100+Math.min(100,S.wins*40+S.seals.size*5);
   schoolClearLesson();db.lesson=-1;
 }
 function sync(){
   if(!J.active||A.page==='fight')return;
   applyLoadout();
 }
 function record(id,source,price){
   if(known(id)||!Number.isInteger(price)||price<0||S.money<price)return false;
   const first=sources.includes(source)&&!S.seals.has(source),old=rank();
   S.skills.add(id);S.money-=price;if(first)S.seals.add(source);
   if(first&&S.seals.size<=2)S.steps=Math.min(16,S.steps+2);
   const skill=meta.get(id);
   if(skill&&!J.native){
     const oldId=S.slots[skill.s];
     if(meta.get(oldId).price===0)S.slots[skill.s]=id;
     else J.swap={id,oldId,s:skill.s};
   }
   J.newest={id,source,price,first,ascend:old!==rank()};S.events.push(J.newest);
   const extra=({gate:'uproot',craneKick:'ramgate',rider:'windmill',swallow:'cloudkick',returning:'echocharge',twin:'skimwave'})[id];
   if(extra&&!known(extra)){
     S.skills.add(extra);S.events.push({id:extra,price:0,source:'附卷',first:false,ascend:false});
     J.newest.extra=extra;J.leaf=scrollsC.findIndex(row=>row[1]===extra);
   }
   if(id==='hundred'||id==='lowSlide')J.leaf=id==='hundred'?0:1;
   if(J.native)native94.lesson(id,extra);
   sync();return true;
 }
 function learn(id,source,price=0){
   if(!J.active||J.dojo||!meta.has(id)||J.swap)return false;
   const b=meta.get(id);
   const fair=source==='买书'?b.price>0&&price===b.price:source==='师傅传授'?masters.includes(id)&&!price&&(id!=='gate'||S.wins>=2):
     source==='街头奇遇'?secret.includes(id)&&!price:source==='录像学习'?S.wins>0&&ids.includes(id)&&price===tapePrice(ids.indexOf(id)):false;
   return fair&&record(id,source,price);
 }
 function stolen(i){if(!J.dojo&&alleyReels.stage(i)===3)record('borrow'+i,'偷师',0)}
 function wipe(){
   clearKeys();
   for(const k in keys)delete keys[k];
   for(const k in last)delete last[k];
   track.run='';player.walking=false;
 }
 function page(p,quiet=false){
   wipe();A.page=p;J.age=0;A.menuAge=0;
   if(!quiet)cue23('cloth',.21,1.08);
 }
 function readyEnd(){return S.wins===3&&S.seals.size===5}
 function enter(p='street',silent=false){
   if(J.native&&(p==='street'||p==='originNative'))return native94.leave();
   J.tape=null;J.unit=null;A.choice=1;A.form=J.form;A.half=false;
   A.home();streetScenery.leave();streetBattle.leave();foes=[];A.drill=null;
   zone=loc.zone;scene={...world[zone],road:false,edges:[],doors:[],arrivedAt:0};
   Object.assign(player,{x:loc.x,y:loc.y,dir:loc.dir});
   cam=clamp(player.x-480,0,scene.width-960);camY=0;
   if(p==='street'&&S.wins===3&&(!S.complete||readyEnd()&&!S.perfect)){
     S.complete=true;
     if(readyEnd()&&!S.perfect){S.perfect=true;S.money+=24;sync()}
     p='ending';chime();
   }
   page(p,silent);
 }
 function start(){
   if(J.active)return;
   J.active=true;enter('opening',true);
 }
 function travel(k){
   const to=map[loc.zone][k];if(!to)return;
   loc.zone=to;
   loc.x=k==='KeyA'?world[to].width-80:k==='KeyD'?80:k==='KeyW'?653:world[to].width*.5;
   loc.y=k==='KeyW'?448:k==='KeyS'?352:404;
   enter('street');J.fade=.38;
 }
 function near(){
   return places[zone]?.find(([,i,x,y])=>Math.abs(player.x-x)<=108&&Math.abs(player.y-y)<=114);
 }
 function walk(dt){
   const p=player;
   const dx=Number(!!keys.KeyD)-Number(!!keys.KeyA),dy=Number(!!keys.KeyS)-Number(!!keys.KeyW);
   p.walking=!!(dx||dy);
   const run=!!(track.run&&keys[track.run]),v=dt*(run?390:208)/(dx&&dy?1.27:1);
   if(p.walking){
     if(dx)p.dir=dx;
     p.walk+=dt*(run?21:13);p.x=clamp(p.x+dx*v,44,scene.width-44);p.y=clamp(p.y+dy*v*.78,scene.min,474);
     loc.x=p.x;loc.y=p.y;loc.dir=p.dir;
     if(!softMotion&&Math.floor(p.walk/3.14)!==track.foot){track.foot=Math.floor(p.walk/3.14);cue23('step',.085,run?1.15:.97)}
     if(dy<0&&p.y<=scene.min&&map[zone].KeyW)return travel('KeyW');
     if(dy>0&&p.y>=474&&map[zone].KeyS)return travel('KeyS');
     if(dx<0&&p.x<=44&&map[zone].KeyA)return travel('KeyA');
     if(dx>0&&p.x>=scene.width-44&&map[zone].KeyD)return travel('KeyD');
   }
   cam+=(clamp(p.x-480,0,scene.width-960)-cam)*(1-Math.exp(-dt*12));
 }
 function tick(dt){
   if(!J.active)return;
   J.time=(J.time||0)+dt;J.age+=dt;J.fade=Math.max(0,(J.fade||0)-dt);
   if(A.page!=='fight'&&A.page!=='paused'&&!softMotion)ambient+=dt;
   if(A.page==='street')walk(dt);
 }
 function blur(){
   if(A.page==='visit')for(const k of Object.keys(keys))if(keys[k])J.unit.control(k,false);
   wipe();
 }
 const moduleFor=kind=>kind==='shop'?cityShop:kind==='teacher'?cityMasters:citySecrets;
 function visit(n,vol=0){
   if(!n){J.age=0;return}
   const [type,i]=n;
   if(type==='ring'){J.bout=Math.min(2,S.wins);page('ring');return}
   page('visit');J.unit=moduleFor(type);J.site=n;J.unit.open(i,vol);
 }
 function returnShop(){
   const i=J.vol||0;enter('street',true);
   if(A.page==='street')visit(places.street[2],i);
 }
 function reels(i){
   wipe();J.tape=null;alleyStudy.open(i);J.age=0;
 }
 function bout(i,retry=false){
   wipe();J.tape=null;J.bout=i;A.choice=i+1;A.half=false;A.form=J.form;
   A.begin(i,{retry});J.payout=null;
   // Early opponents leave time to try new techniques even on a fresh page.
   for(const f of foes)f.hp=f.max=Math.round(f.max*[.84,.9,1][i]);
 }
 function award(){
   if(J.native)return native94.award();
   if(A.round!==S.wins||S.wins===3)return;
   const i=S.wins++,money=[24,40,46][i],steps=Math.min(16-xp(),[6,6,4][i]),old=rank();
   S.money+=money;S.steps+=steps;
   if(i===1)record('craneKick','巷战',0);
   J.payout={money,steps,ascend:rank()>old};
 }
 function lesson(i){
   if(!S.wins||tapePrice(i)>coins())return;
   wipe();J.vol=i;
   J.tape={i,done:false,price:tapePrice(i),wasKnown:known(ids[i]),at:0};
   A.choice=1;A.form=J.form;A.begin(0);A.intro=0;
   const f=foes[0];foes=[f];Object.assign(player,{x:474,y:401,qi:200});
   Object.assign(f,{x:player.x+[44,59,132][i],y:401,hp:500,max:500,cd:999});
   cam=80;db.lesson=i;
   if(i===2)db.slots[5]=moveKeys[5].indexOf('beam');
 }
 const oldHit=onMasterHit,oldFinish=schoolFinishTape,oldThink=streetBattle.think;
 streetBattle.think=function(f,p,dt){
   if(!J.tape)return oldThink(f,p,dt);
   if(!f.held&&!f.flight&&!f.embed){
     physics(f,dt);f.dir=sign(p.x-f.x)||-1;f.x=clamp(f.x,47,scene.width-47);
     if(!f.a&&!f.knock&&!f.stun&&f.z<1){
       f.y+=clamp(p.y-f.y,-dt*95,dt*95);
       if(abs(f.x-p.x)>68&&J.tape.i!==2)f.x+=f.dir*dt*51;
     }
   }
   return true;
 };
 onMasterHit=function(a,f,damage){oldHit(a,f,damage);if(J.tape&&damage>0)schoolLessonHit(a,f)};
 schoolFinishTape=function(i){
   const t=J.tape;if(!t)return oldFinish(i);
   if(i!==t.i||t.done||(!t.wasKnown&&!learn(ids[i],'录像学习',t.price)))return;
   t.done=true;t.at=live;db.lesson=-1;schoolClearLesson();chime();
 };
 const baseStep=A.step,baseControl=A.control;
 A.step=function(){
   if(!J.active||A.page!=='fight')return baseStep();
   if(J.dojo){school94.step(baseStep);return}
   const t=J.tape;
   if(t?.done&&live>=t.at+.39)return;
   if(t&&!t.done&&(!foes.length||foes[0].dying||foes[0].embed||foes[0].flight))return lesson(t.i);
   baseStep();
   if(t?.done)clearKeys();
   if(A.page==='won'||A.page==='lost'){
     if(A.page==='won')award();
     J.age=0;
   }
 };
 const mod=(v,n)=>(v+n)%n;
 function openMenu(tab=0){J.tab=tab;J.row=0;page('journal')}
 function changeForm(i){if(J.native)return;A.form=J.form=mod(i,3);sync();cue23('wood',.27,1+.12*J.form)}
 const owned=s=>moveKeys[s].filter(id=>known(id)&&id!=='grab'&&id!=='dodge');
 function changeSlot(s,step){
   const a=owned(s);S.slots[s]=a[mod(a.indexOf(S.slots[s])+step,a.length)];
   sync();cue23('wood',.24,.94);
 }
 function menuKey(k,yes,back,dx,dy){
   if(back){page('street');return}
   if(dx){J.tab=mod(J.tab+dx,5);J.row=0;cue23('cloth',.22,.91);return}
   const tab=J.tab;
   if(tab===1){
     if(dy)J.row=mod(J.row+dy,6);
     if(yes||k==='KeyK'||k==='KeyJ')changeSlot(J.row,k==='KeyJ'?-1:1);
   }else if(tab===2){
     if(dy)changeForm(J.form+dy);
     if(k==='KeyJ'&&known(schoolArtBook[J.form].base)){J.original[J.form]=!J.original[J.form];sync();cue23('cloth',.23,1.3)}
     if(yes)page('street');
   }else if(tab===3){
     if(dy)J.row=mod(J.row+dy,3);
     if(yes)page('street');
   }else if(tab===4){
     if(dy)J.row=mod(J.row+dy,2);
     if(yes)page('street');
   }else if(yes)page('street');
 }
 A.control=function(k,on=true){
   if(!J.active)return baseControl(k,on);
   if(k==='Enter')k='KeyE';
   const yes=k==='KeyE',back=k==='Escape'||k==='KeyM',dx=k==='KeyD'?1:k==='KeyA'?-1:0,dy=k==='KeyS'?1:k==='KeyW'?-1:0;
   const p=A.page;
   if(!on){
     keys[k]=false;if(track.run===k)track.run='';
     if(p==='visit')J.unit.control(k,false);
     if(p==='fight')baseControl(k,false);
     return;
   }
   if(k==='KeyB'){baseControl(k,true);return}
   if(J.dojo){
     if(!school94.control(k))baseControl(k,true);
     return;
   }
   if(J.swap){
     if(yes||back){
       const sw=J.swap;J.swap=null;
       if(yes)S.slots[sw.s]=sw.id;
       sync();cue23('cloth',.21,yes?1.38:.76);
       if(p==='won')enter();
       else if(J.tape)returnShop();
       else if(J.unit!==cityShop)enter();
     }
     return;
   }
   if(p==='notesC'){
     if(back||k==='KeyQ'){page(J.prevLeaf||'street');return}
     if(dy||dx){J.leaf=mod(J.leaf+(dy||dx),scrollsC.length);cue23('cloth',.24,.92)}
     const [slot,id]=scrollsC[J.leaf];
     if(yes&&known(id)){S.slots[slot]=id;sync();cue23('wood',.25,1.12)}
     if(k==='KeyV'){school94.enter('notesC');const lab=J.dojo;lab.kits[lab.form][slot]=id;lab.slot=slot;lab.equip=true}
     return;
   }
   if(k==='KeyQ'&&['street','journal'].includes(p)){J.prevLeaf=p;J.leaf=J.leaf||0;page('notesC');return}
   if(k==='KeyV'&&['opening','street','journal','ring'].includes(p)){
     school94.enter(p);return;
   }
   if(p==='visit'){
     if(k==='KeyQ'&&J.unit===cityMasters&&J.site[1]===0&&S.wins>=2&&cityMasters.status()?.phase==='demo'){
       wipe();A.form=J.form;A.choice=2;A.half=false;alleyStudy.practice(1);return;
     }
     keys[k]=true;
     const action=J.unit.control(k,true);
     if(action==='exit')enter();
     else if(action==='reels')reels();
     else if(/^tape[012]$/.test(action))lesson(+action.slice(-1));
     return;
   }
   if(p==='reels'){
     if(back){returnShop();return}
     if(yes&&!canCopy(alleyReels.index())){cue23('wood',.19,.67);return}
     baseControl(k,true);return;
   }
   if(/^Digit[123]$/.test(k)){
     if(['street','journal','opening','ring'].includes(p))changeForm(+k.at(-1)-1);
     return;
   }
   if(p==='opening'){
     if(dx)changeForm(J.form+dx);
     if(yes||k==='Space'){page('street');J.fade=.45}
   }else if(p==='street'){
     if(dx||dy){
       if(!keys[k]&&J.time-last[k]<.29)track.run=k;
       if(!keys[k])last[k]=J.time;
       keys[k]=true;
     }else if(yes)visit(near());
     else if(back)openMenu();
   }else if(p==='ring'){
     if(dy)J.bout=mod(J.bout+dy,Math.min(3,S.wins+1));
     if(dx)changeForm(J.form+dx);
     if(yes)bout(J.bout);else if(back)page(J.native?'station':'street');
   }else if(p==='journal')menuKey(k,yes,back,dx,dy);
   else if(p==='ending'){if(yes||back)page('street')}
   else if(p==='won'||p==='lost'){
     if(k==='KeyR'||p==='lost'&&yes)bout(J.bout,true);
     else if(yes||back)enter();
   }else if(p==='paused'||p==='fight'){
     if(J.tape){
       if(back||k==='KeyQ'||J.tape.done&&yes){returnShop();return}
       if(k==='KeyR'){lesson(J.tape.i);return}
       if(J.tape.done&&k!=='KeyF')return;
     }else if(A.drill){
       if(yes&&A.drill.done){enter();return}
       if(k==='KeyM'||k==='KeyQ'){
         if(J.unit===cityMasters){enter('street',true);if(A.page==='street')visit(places.alley[2])}
         else reels(A.drill.i);
         return;
       }
     }else{
       if(p==='paused'&&k==='KeyM'){enter();return}
       if(k==='KeyR'){bout(J.bout,true);return}
     }
     baseControl(k,true);
   }
 };
 Object.assign(J,{visit,reels,start,tick,blur,applyLoadout,enter,page,wipe,learn,known,coins,wins,tapePrice,stolen,canCopy,places,map,near,moduleFor,meta,art,name,bar,rank,xp,owned,readyEnd});
 return J;
})();
