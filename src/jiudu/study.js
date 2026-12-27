// Study uses its own notebook. Only eligible adventure encounters update the save.
const alleyStudy=(()=>{
 const pending=new Map();
 let toast,repeatAt=0,kit=-1;
 const book=i=>alleyBorrow.books[i],stage=i=>alleyReels.stage(i);
 const watch=a=>a?.feet09?.shade?0:a?.hook09&&a.beat?1:a?.crane09==='skim'?2:-1;
 function reset(){pending.clear();toast=null;repeatAt=0}
 function show(text,span){toast={text,end:live+span}}
 function update(i,n){
   if(stage(i)>=n)return false;
   alleyReels.mark(i,n);kit=i;
   native94.studyChanged();
   if(n===3&&typeof journey93!=='undefined'&&journey93.active)journey93.stolen(i);
   const b=book(i);
   if(n===2){
     show('已悟「'+b.name+'」　'+b.code+'　命中学会',3.3);
     cue23('cloth',.25,1.36);tone(740,.19,'sine',.17,990);
   }else if(n===3){
     show('习得「'+b.name+'」　'+b.code,2.1);
     cue23('wood',.27,1.29);tone(680,.24,'sine',.19,1160);
   }
   return true;
 }
 function hurt(a){const record=pending.get(a);if(record)record.hit=true}
 function impact(a){
   if(a.borrow!=null&&!journey93.dojo){
     update(a.borrow,3);
     const d=alley09.drill;
     if(d&&d.i===a.borrow&&d.part==='copy'&&!d.done){
       d.done=true;d.at=live;clearKeys();
     }
   }
 }
 function observe(){
   const A=alley09,d=A.drill;
   if(d?.part==='copy')return;
   for(const f of foes){
     const a=f.a,i=watch(a);
     if(i<0||a.did||a.sounded||a.read||stage(i)>=2||f.dying||f.held||f.flight||f.embed||!f.hp||pending.has(a))continue;
     // Register a committed tell once. An earlier jab is never evidence of a sweep.
     pending.set(a,{i,f,hp:f.hp,hit:false});
     update(i,1);
   }
   for(const [a,m] of pending){
     const {i,f}=m;
     const ended=f.a!==a||f.dying||f.gone||f.held||f.flight||f.embed||watch(a)!==i;
     if(!ended&&!a.read&&!(i===0&&a.did))continue;
     pending.delete(a);
     const avoided=a.read||(i===0?a.did:a.sounded&&!a.connected);
     const stopped=ended&&(f.hp<m.hp||f.held||f.flight||A.call?.f===f&&live-A.call.start<.07);
     if(!m.hit&&!a.connected&&player.hp>0&&(avoided||stopped))update(i,2);
     if(d&&d.i===i&&!repeatAt)repeatAt=live+(stage(i)>=2?.58:1.04);
   }
 }
 function open(i){
   const A=alley09;
   clearKeys();
   A.drill=null;A.page='reels';A.menuAge=0;
   alleyReels.open(i==null?(kit<0?0:kit):i);
 }
 function control(k){
   const A=alley09;
   if(A.page==='reels'){
     const event=alleyReels.control(k);
     kit=alleyReels.index();
     if(event==='practice')practice(kit);
     if(event==='exit')A.home();
     return true;
   }
   if(['won','lost','home'].includes(A.page)&&k==='KeyQ'){open(A.page==='home'?undefined:kit<0?A.round:kit);return true}
   const d=A.drill;
   if(!d)return false;
   if(k==='KeyR'){practice(d.i);return true}
   if(k==='KeyQ'||k==='KeyM'){open(d.i);return true}
   if(A.page==='paused')return false;
   if((d.done||repeatAt&&d.part==='read'&&stage(d.i)>=2)&&['KeyW','KeyS','KeyA','KeyD','KeyJ','KeyK','KeyL','Space'].includes(k))return true;
   if((k==='KeyE'||k==='Enter')&&d.done){
     A.choice=d.i+1;A.half=false;A.begin(d.i);return true;
   }
   return false;
 }
 function practice(i){
   const A=alley09;
   A.begin(i,{drill:i});
 }
 function prepare(i){
   const A=alley09,copy=stage(i)>=2;
   const f=foes[i===0?2:0];
   A.drill={i,part:copy?'copy':'read',done:false,at:0,wasKnown:stage(i)===3};
   foes=[f];
   Object.assign(player,{x:475,y:396});
   Object.assign(f,{x:player.x+(copy?[123,73,103]:[136,119,216])[i],y:396,cd:.64});
   if(copy){f.max=f.hp=500;f.cd=999}
   A.intro=.68;cam=78;
   cue23('cloth',.3,1.18);
 }
 function drillTick(){
   const A=alley09,d=A.drill;if(!d)return false;
   if(d.part==='read'&&stage(d.i)>=2&&!repeatAt)repeatAt=live+.65;
   if(!repeatAt&&!d.done&&(!foes.length||foes[0].dying||!player.hp||A.faint||
       (d.part==='read'&&live>7)||(d.part==='copy'&&(foes[0].held||foes[0].flight||foes[0].hp<460)))){
      repeatAt=live+.76;
   }
   if(repeatAt&&live>=repeatAt)practice(d.i);
   return true;
 }
 function dummy(f,dt){
   if(alley09.drill?.part!=='copy'||!f.hp)return false;
   physics(f,dt);
   f.x=clamp(f.x,27,scene.width-27);f.dir=sign(player.x-f.x)||f.dir;
   return true;
 }
 function drillTip(){
   const d=alley09.drill,b=book(d.i),foe=foes[0];
   if(d.done)return 'E　带招回街　　 R　再练　　 M　'+(journey93.unit===cityMasters?'回教头处':'回录像厅');
   if(repeatAt)return d.part==='read'&&stage(d.i)>=2?'已悟　·　接下来换你出手':'重摆架势　·　再试一遍';
   if(d.part==='copy'){
     if(foe&&abs(foe.y-player.y)>26)return '先用 W / S 与对手站在同一排　·　R 重摆';
     if(foe&&(foe.x-player.x)*player.dir<0&&d.i!==1)return '先转身面对对手，再出招　·　R 重摆';
     if(foe&&abs(foe.x-player.x)>[188,98,220][d.i])return '离得有点远，靠近再试　·　R 重摆';
     if(d.i===0)return '空格起跳　→　向对手按方向＋K　·　踢中一次';
     return b.code+'　·　'+(d.i===1?'贴身扫腿，身前身后都能打':'正对目标出掌，掠过身侧换边');
   }
   if(watch(foe?.a)===d.i||d.i===1&&foe?.a?.hook09){
     if(abs(player.y-foe.y)>35)return '已经错开　·　等他收势';
     return d.i===1?'按住 W 让开一排　·　等第二棍扫空':'现在按 W 换排　·　让他扑空';
   }
   return ['等青线出现，按 W 闪开飞踢','等直刺红线出现，按 W 让开两棍','等蓝线出现，按 W 避开穿巷掠影'][d.i];
 }
 function fade(){
   return repeatAt?clamp(1-(repeatAt-live)/.21,0,1):clamp((alley09.intro-.46)/.22,0,1);
 }
 function clue(){
   if(toast&&live<toast.end)return toast.text;
 }
 function preview(){
   const i=[0,1,2].find(i=>stage(i)===2);
   if(i!=null)return '已悟　'+book(i).name+'　·　待试招';
   const n=[0,1,2].filter(i=>stage(i)===3).length;
   return n?'已学 '+n+' / 3　·　再看一遍':'看招　·　拆招　·　试招';
 }
 return {reset,hurt,impact,observe,control,prepare,drillTick,dummy,drillTip,clue,preview,watch,fade,open,practice};
})();
