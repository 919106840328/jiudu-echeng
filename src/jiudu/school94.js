// A fresh sparring actor is built for each attempt. The street notebook and
// reel stages stay outside of the practice session.
const school94=(()=>{
 const J=journey93,A=alley09;
 const {panel,rule,select,footer,mid,end,sub,title}=journeyView;
 const {wash,seal,t,han}=alleyView;
 const ink='#192e2a',red='#aa3724',dark='#0b211ff4',cream='#fff0cc',gold='#ffd994',rust='#744124',jade='#a7f4d8';
 const modes=[
  ['立桩','同排两人，练连招、追空与连带'],
  ['靠墙','贴近右墙，练反摔和破墙'],
  ['合围','拳、棍、飞踢，三人同时还手'],
  ['横棍','破教头高低架，可抓、可反击'],
  ['鹤影','守楼人两段攻势，试金羽与破招']
 ];
 const instructions=[
  '轻点 L 抓头，反向＋K 摔出，再点 K 追摔',
  'J J K 挑空 → J 追身 → W＋K，再点 K、K',
  'W＋J 引潮，松 W 接 J　·　长按 L 放波，命中后前＋K'
 ];
 function enter(page){
   J.dojo={origin:page,form:J.form,index:0,borrow:true,slow:A.slow,tips:A.tutorial,guide:0};
   rackC.setup(J.dojo);A.slow=false;A.tutorial=true;choose();
 }
 function choose(){
   if(A.page!=='practice94'){flow94.reset();adventureGrip.reset();clearKeys()}
   J.page('practice94');A.drill=null;J.dojo.guide=0;J.dojo.auto=J.dojo.equip=false;J.dojo.demo=null;
 }
 function leave(){
   const lab=J.dojo;
   A.slow=lab.slow;A.tutorial=lab.tips;J.dojo=null;
   J.enter(lab.origin);
 }
 function begin(){
   const lab=J.dojo;
   const n=Math.max(0,lab.index-2);
   J.wipe();A.form=lab.form;A.choice=n+1;A.half=false;A.begin(n);
   if(lab.index<2){
     const wall=lab.index===1,x=wall?scene.width-185:450;
     Object.assign(player,{x,y:396});
     foes=foes.slice(0,2);
     foes.forEach((f,i)=>Object.assign(f,{x:i?(wall?x-86:x+132):x+54,y:396,hp:2000,max:2000,
        cd:99,dir:wall&&i?1:-1,home:i?x+132:x+54}));
     cam=clamp(x-382,0,scene.width-960);A.intro=0;
   }else if(!n)A.intro=.3;
   lab.guide=0;lab.result=null;
 }
 function bag(f,dt){
   if(!J.dojo.auto&&J.dojo.index>=2)return false;
   if(!f.held&&!f.flight&&!f.embed){
     physics(f,dt);f.dir=sign(player.x-f.x)||f.dir;f.x=clamp(f.x,32,scene.width-32);f.cd=99;
   }
   return true;
 }
 function step(original){
   original();
   if(J.dojo.index<2){
     player.qi=200;
     for(const f of foes)if(f.hp<1000&&!f.dying)f.hp=f.max;
   }
   if(['lost','won'].includes(A.page))J.dojo.result=A.page;
 }
 function control(k){
   const lab=J.dojo,p=A.page,yes=k==='KeyE',menu=p==='practice94';
   if(menu&&rackC.key(k))return true;
   if(k==='KeyV'||(menu&&(k==='Escape'||k==='KeyM'))){leave();return true}
   if(/^Digit[123]$/.test(k)){
     lab.form=+k.at(-1)-1;
     if(!menu)begin();else cue23('wood',.25,1.06);
     return true;
   }
   if(menu){
     if(k==='KeyA'||k==='KeyD')lab.form=(lab.form+(k==='KeyA'?2:1))%3;
     else if(k==='KeyW'||k==='KeyS')lab.index=(lab.index+(k==='KeyW'?4:1))%5;
     else if(k==='KeyQ')lab.borrow=!lab.borrow;
     else if(k==='KeyJ')lab.guide^=1;
     else if(yes||k==='Space'){begin();return true}
     else return true;
     cue23('cloth',.22,.96+.11*lab.form);return true;
   }
   if(k==='KeyM'||lab.result&&k==='Escape'){choose();return true}
   if(k==='KeyR'||lab.result&&yes){begin();return true}
   if(lab.result)return true;
   if(p==='paused'&&k==='KeyJ'){lab.guide^=1;return true}
   if(p==='paused'&&(yes||k==='Escape'))lab.guide=0;
   return false;
 }
 function guide(i,x,y,base=false,rank=2){
   if(base){
     for(const [j,[keys,name,desc]] of strings94.routes.entries()){
       const top=y+57*j;
       sub(x,top,keys.split('').join(' '),18,red);
       sub(x+100,top,name,21,ink);
       sub(x+100,top+22,desc,15,rust);
     }
     return;
   }
   const list=flow94.school(i)?.moves||[];
   list.forEach(({name,keys,desc,rank:r},j)=>{
     const top=y+j*70,ok=rank>=r;
     wash(x,top-12,54,24,ok?red:'#8b785c');
     mid(x+27,top,branchRanks[r],14,cream);
     sub(x+67,top,name,21,ok?ink:rust);
     end(x+460,top,keys,16,ok?ink:rust);
     sub(x+68,top+25,desc,15.2,rust);
     if(j!==3)line(x,top+46,x+459,top+46,'#96774657',1);
   });
 }
 function leaf(){
   const ground=!!J.row;
   sub(94,149,'连招谱',26,ink);seal(200,148,ground?'拳':'派',19);
   select(89,185,208,47,!ground,talentNames[J.form]+'　四式',20);
   select(89,242,208,47,ground,'通用　拳腿',20);
   sub(101,336,'同向双按　急跑',17,rust);
   sub(101,365,'急跑 J 冲肩　K 飞踹',16,ink);
   sub(101,395,'闪身借风后接 J / K',16,ink);
   guide(J.form,373,154,ground,J.rank());
   footer('W / S 换谱　　1 / 2 / 3 换心法　　V 满境试招　　M 合上',468);
 }
 function menu(){
   background();rect(0,0,960,540,'#0818189c');
   const lab=J.dojo,i=lab.form;
   panel(35,21,890,498);seal(87,71,'满境',19);
   han(118,70,'百家演武',32,ink);
   for(let j=0;j<3;j++)select(390+124*j,47,112,45,i===j,(j+1)+'　'+talentNames[j],20);
   end(882,69,'A / D 换门',15,rust);
   rule(74,108,807);
   sub(79,137,'W / S　选对手',17,rust);
   for(let j=0;j<5;j++){
     const y=160+47*j,on=lab.index===j;
     select(72,y,254,41,on,['双人立桩','侧墙练摔','三人合围','铁杆教头','守楼鹤影'][j],19);
     if(on)mid(94,y+21,'◆',12,gold);
   }
   line(351,129,351,434,'#95744377',1);
   sub(378,137,lab.guide?'通用拳腿':'流派派生',20,red);end(878,137,lab.guide?'J　看流派派生':'J　看通用拳腿',15,rust);
   guide(i,380,177,!!lab.guide);
   mid(201,414,'Q　偷师招式 '+(lab.borrow?'已开':'已关'),16,rust);
   mid(628,433,modes[lab.index][1],16,red);
   wash(72,455,816,43,ink);
   mid(480,477,'K　自由配装　　E　开始　　V　返回原处　　试招不计修为',18,cream);
 }
 function breakPage(){
   const lab=J.dojo;
   draw();rect(0,0,960,540,'#0c191db6');panel(71,41,818,457);
   han(117,91,lab.result?(lab.result==='won'?'演武得胜':'再试一回'):'停手看招',32,ink);
   end(844,91,'满境　·　'+talentNames[lab.form]+'　·　'+modes[lab.index][0],18,rust);
   rule(112,120,730);
   guide(lab.form,373,156,!!lab.guide);
   sub(109,159,'最高连击　'+A.stats.peak,19,red);
   sub(109,193,'破招　'+A.stats.breaks+'　追击　'+A.stats.punish,16,ink);
   sub(109,247,'最近出招',16,rust);
   for(const [j,item] of flow94.log.slice(-4).reverse().entries())sub(119,276+j*31,item.name,18,ink);
   if(!flow94.log.length)sub(108,278,'试试 J J K 起手',16,rust);
   footer(lab.result?'E 或 R 再战　　M 换场　　V 返回原处':'E 继续　 J 翻谱　 R 重来　 M 换场　 V 返回原处',450);
 }
 function draw94(dt){
   c.setTransform(cv.width/960,0,0,cv.height/540,0,0);
   c.save();if(A.page==='practice94'){if(J.dojo.equip)rackC.draw(dt);else menu()}else breakPage();c.restore();
 }
 function hud(){
   const lab=J.dojo,mark=flow94.latest();
   if(mark&&live-mark.at<1.02&&!A.call?.f?.opening){
     c.save();
     c.globalAlpha=clamp((1.02-live+mark.at)*4,0,1);
     const w=168,x=792;
     wash(x-10,113,w,38,dark);seal(x+13,132,'式',16);
     mid(x+89,132,mark.name,18,schoolArtBook[A.form].gold);
     c.restore();
   }
   if(lab){
     wash(11,454,309,34,dark);
     sub(28,471,'满境  ·  1 2 3 换门　R 重来　M 换场',15,cream);
     const recent=flow94.edge.filter(e=>live-e.at<1.6);
     for(const [j,e] of recent.entries()){
       const x=900-(recent.length-1-j)*52;
       wash(x-24,455,51,33,j===recent.length-1?red:dark);mid(x,471,e.k,e.k.length>1?15:17,cream);
     }
   }
 }
 function tip(){
   const lab=J.dojo;
   if(lab&&lab.index<2){
     if(lab.index===1&&lab.form===0)return '轻点 L → 右＋K 嵌墙 → K 崩墙靠　　R 重摆';
     return Math.floor(live/5)%2?instructions[A.form]:'J J K 挑空　·　J K J 撞肘　·　K K K 连踢　·　K J K 回身';
   }
   if(!lab&&live>4&&live<8&&!streetBattle.leader()?.a)
     return ['抓头后反向＋K，再点 K 接霸王折腰','空中 W＋K　→　K　→　K　燕返三叠','W＋J 把同排小兵引到身前'][A.form];
 }
 function swap(){
   const q=J.swap;if(!q)return;
   c.save();
   rect(0,429,960,111,'#0c201ffb');
   rect(0,429,960,2,'#d7ad71');
   seal(59,479,'新招',16);
   han(99,465,J.art(q.oldId)+'　→　'+J.art(q.id),22,cream);
   han(99,504,J.inputs[q.s]+'　两招已入手札，随时可换',16,gold);
   wash(540,461,175,48,red);wash(727,461,192,48,cream);
   mid(628,485,'E　换上新招',18,cream);mid(823,485,'Esc　保留原招',18,ink);
   c.restore();
 }
 return {enter,control,bag,step,hud,tip,draw:draw94,leaf,swap};
})();
