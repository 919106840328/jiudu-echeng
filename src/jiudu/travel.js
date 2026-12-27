// The camera and the journal are separate from the adventure's HUD and save flow.
const journeyView=(()=>{
 const A=alley09,J=journey93,S=J.book;
 const {wash,seal,t,han,paper,strip,advice}=alleyView,{diamondH:gem,gradientH:grad,poly,randomH:r}=streetHud;
 const ink='#192b2a',red='#a43220',dark='#0b211ff4',tan='#ffd691',rust='#7d4c2b',cream='#fff0cc',jade='#a9e8d5';
 const nums='一二三';
 const mid=(x,y,s,size=18,col=ink)=>t(x,y,s,size,col,'center');
 const end=(x,y,s,size=17,col=ink)=>t(x,y,s,size,col,'right');
 const sub=(x,y,s,size=16,col=rust)=>t(x,y,s,size,col);
 const title=(x,y,s,size=32,col=ink)=>han(x,y,s,size,col,'center');
 const edge=(x,y,w,h,col)=>{c.strokeStyle=col;c.lineWidth=1;c.strokeRect(x,y,w,h)};
 function rule(x,y,w){line(x,y,x+w,y,'#82542e6b',1);gem(x+w*.5,y,6,'#a27143')}
 function panel(x,y,w,h){
   c.save();c.shadowColor='#080c11a8';c.shadowBlur=26;c.shadowOffsetY=9;
   c.drawImage(paper,x,y,w,h);c.restore();
   edge(x+7,y+7,w-14,h-14,'#9756348e');edge(x+10,y+10,w-20,h-20,'#a97b483f');
   for(const a of [x+9,x+w-9])for(const b of [y+9,y+h-9])gem(a,b,5,'#925636');
 }
 function select(x,y,w,h,active,label,n=18){
   if(active)wash(x,y,w,h,ink);
   else line(x+8,y+h-1,x+w-8,y+h-1,'#92603452',1);
   mid(x+w/2,y+h/2,label,n,active?cream:ink);
 }
 function footer(msg,y=490){wash(133,y-18,694,37,dark);mid(480,y,msg,16,cream)}
 function bristles(x,y,w,h){
   c.save();c.beginPath();c.moveTo(x,y);
   for(let i=0;i<145;i++)c.lineTo(x+w+Math.sin(i*.041)*34+Math.cos(i*.108)*10+r(i+72)*26,y+i*h/144);
   c.lineTo(x,y+h);c.closePath();c.clip();c.drawImage(paper,x,y,w+86,h);c.restore();
 }
 function petals(){
   if(softMotion)return;
   for(let i=0;i<22;i++){
     let u=(r(i+162)+ambient*(.039+.017*r(41+i)))%1;
     const x=1110-700*u-r(200+i)*246+Math.cos(i+u*5)*37,y=-32+620*u;
     c.save();c.translate(x,y);c.rotate(i+u*7);c.scale(1,.4+.58*Math.sin(u*19+i));c.globalAlpha=.74;
     poly([-10,-1,-2,-3,6,-3,11,0,1,3],i%3?'#eba433':'#af4124');line(-11,0,7,0,'#78452399',.7);c.restore();
   }
 }
 function opening(){
   const z=softMotion?0:Math.sin(ambient*.41)*3;
   c.drawImage(images.cineCover,-7+z,-4,974,548);
   bristles(-12,-4,478,549);petals();
   const w=389; c.drawImage(images.cineLogo,26,34,w,w*images.cineLogo.height/images.cineLogo.width);
   seal(414,125,'鄂城',17);rule(53,157,327);
   title(213,190,'九 渡 小 游  ·  百 家 演 武',25,red);
   mid(214,231,'二十二钱，先挑一手好拳。',19);
   mid(214,260,'过三阵，见五门，拜街坊为师。',18);
   mid(213,307,'A　‹　起手心法　›　D',15,rust);
   for(let i=0;i<3;i++)select(45+i*113,324,108,43,i===J.form,talentNames[i],23);
   mid(211,392,branchBook[J.form][0][1]+'　·　途中可换',16);
   wash(32,422,192,50,red);title(128,448,'E　入过早街',23,cream);
   wash(229,422,162,50,ink);title(310,448,'V　百家演武',21,cream);
   mid(213,498,'独立试映  9.4C　·　刷新重新开始',14,rust);
 }
 function ringActor(){
   const f=A.cast[S.wins>=2?1:0];
   if(!J.dummy)J.dummy=actor(0,0,'shade');
   const a=S.wins===0?J.dummy:f;
   a.x=572;a.y=369;a.dir=player.x>572?1:-1;fighter(a);
 }
 function ground(){
   background();
   if(A.page==='visit')return;
   const list=J.places[zone].map(site=>[site[3],()=>{
     const [kind,i,sx,y]=site,x=proj(sx,y),d=depth(y);
     shadow(x,y,35*d,8*d,.34);
     if(kind==='ring'){ringActor();return}
     c.save();c.translate(x,y);c.scale(d,d);J.moduleFor(kind).drawNPC(i,softMotion?0:ambient);c.restore();
   }]);
   list.push([player.y,()=>{shadow(proj(player.x,player.y),player.y,32,8,.35);fighter(player)}]);
   for(const [,fn] of list.sort((a,b)=>a[0]-b[0]))fn();
   rect(0,0,960,110,grad(0,0,0,110,'#090d177d','#11161900'));
   rect(0,437,960,103,grad(0,437,0,540,'#16222000','#081719bd'));
 }
 const next=()=>{
   if(zone==='foodlane'&&!J.known('swallow'))return '戏台前按 E　·　跟曲小灯学翻身剪';
   if(zone==='qin'&&!J.known('returning'))return '湖畔右侧按 E　·　向老许学回雁灯';
   if(!S.wins){
     if(zone==='alley')return '巷子中央　·　靠近青衣人按 E 上擂台';
     if(!S.seals.has('买书')&&zone==='street')return '右边可买书　·　向上进晒衣巷';
     return '过早街向上走　·　打完首阵可练录像';
   }
   if(S.wins<3&&zone==='alley')return S.wins===2&&!J.known('gate')?'右侧请教教头　·　中央挑战鹤影':'中央挑战第'+nums[S.wins]+'阵　·　S 回过早街';
   if(S.wins===2&&J.rank()<2&&zone==='street'&&S.seals.size===1&&S.seals.has('录像学习'))return '再学一门即可大成　·　试试左边面铺';
   if(!S.seals.has('录像学习'))return '漫画屋再往右　·　二楼免费试学一卷';
   if(!S.seals.has('偷师'))return '过早街二楼按 Q　·　拆招补练';
   if(S.wins<3)return '去晒衣巷　·　挑战第'+nums[S.wins]+'阵';
   if(!S.seals.has('师傅传授'))return '晒衣巷右侧　·　找教头学开门炮';
   if(!S.seals.has('街头奇遇'))return '过早街左侧　·　看看面师傅的手艺';
   if(!S.seals.has('买书'))return '过早街　·　找阿梨挑一本拳谱';
   return '五印齐全　·　可继续寻访与切磋';
 };
 const guide={
   street:'A 古琴台　　W 晒衣巷　　D 户部巷',alley:'S　回过早街',qin:'D　回过早街',foodlane:'A　回过早街'
 };
 const towns={street:'面铺　　　　　漫画屋　·　二楼',alley:'婆婆　·　擂台　·　教头',qin:'琴师　·　老许',foodlane:'戏台　·　曲小灯'};
 const labels=['书','偷','录','师','遇'];
 function stamps(x,y,sp){
   for(let i=0;i<5;i++){
     const got=S.seals.has(J.sources[i]);
     if(got)seal(x+i*sp,y,labels[i],18);
     else{edge(x+i*sp-11,y-11,22,22,'#815e39aa');mid(x+i*sp,y,labels[i],15,'#866548')}
   }
 }
 function street(){
   wash(13,13,323,70,dark);seal(43,48,'九渡',16);
   han(70,36,world[zone].name,26,cream);end(301,36,S.money+' 钱',18,tan);
   sub(70,63,talentNames[J.form]+' · '+branchRanks[J.rank()]+'　　修为 '+J.xp()+' / 16',15,jade);
   wash(549,14,398,68,dark);
   sub(576,35,'学艺 '+S.seals.size+'/5　巷战 '+S.wins+'/3',16,tan);
   end(922,35,'M 手札　Q 新卷　V 演武',16,cream);
   sub(576,61,next(),16,cream);
   const v=J.near();
   wash(15,486,930,40,dark);
   sub(44,506,guide[zone],16,cream);
   if(v){
     const [kind,i,,,label]=v;
     const tip=kind==='ring'?S.wins===3?'再战':'第'+nums[S.wins]+'阵':kind==='secret'?J.known(J.secret[i])?'回访':'瞧一瞧':kind==='teacher'?J.known(J.masters[i])?'切磋':'请教':i?'看录像':'买书';
     const msg='E　'+label+'　·　'+tip,w=msg.length*19+58;
     wash(932-w,485,w,43,red);mid(932-w/2,506,msg,19,cream);
   }else if(J.age<4&&zone==='street'){
     end(909,506,'WASD 走动　·　靠近人物按 E',17,tan);
   }else end(910,506,'从左到右　'+towns[zone],16,tan);
   if(J.fade&&!softMotion)rect(0,0,960,540,'rgba(250,229,185,'+(J.fade*.94)+')');
 }
 function ring(){
   panel(123,46,714,441);seal(178,98,'打擂',16);
   han(210,98,'晒衣巷',34,ink);end(787,98,J.native?'携带心法　　'+native94.formName():'A / D 换心法　　'+talentNames[J.form]+' · '+branchRanks[J.rank()],17,rust);
   rule(168,133,624);
   for(let i=0;i<3;i++){
     const y=151+i*57,on=i===J.bout;
     if(on)wash(162,y,636,47,ink);
     sub(187,y+24,'第'+nums[i]+'阵　'+['三人合围','铁杆教头','守楼鹤影'][i],21,on?cream:ink);
     sub(430,y+24,'偷师　'+alleyBorrow.books[i].name,16,on?tan:rust);
     end(763,y+24,i<S.wins?'已过阵':i===S.wins?'可挑战':'待破前阵',16,on?jade:rust);
   }
   mid(480,344,['避开青衣飞踢，起跳后向前按 K，踢中就学会。','回马横扫落空后，贴近按 S＋K 还他一脚。','躲开穿巷掠影，面对鹤影按 S＋J 穿身。'][J.bout],17,red);
   mid(480,382,J.bar(),16);
   wash(195,411,570,43,ink);mid(480,432,'W / S 选阵　 E 上场　 V 满境试招　 M 回街',18,cream);
 }
 function route(){
   sub(93,143,'沈砚的行程',23,ink);stamps(299,143,39);
   sub(93,183,'过早街',20,red);sub(196,183,'左边面铺，右边漫画屋与二楼',16,ink);
   const rows=[['W　晒衣巷','三阵擂台、婆婆、铁杆教头'],['A　古琴台','琴师与老许'],['D　户部巷','戏台上找曲小灯']];
   for(const [i,[a,b]] of rows.entries()){
     const y=226+41*i;sub(93,y,a,18,rust);sub(220,y,b,16,ink);
   }
   sub(93,357,'沿相反方向，走到街边就能回来。',16,rust);
   wash(86,384,394,42,ink);mid(282,405,next(),16,cream);
   sub(524,143,'五种学艺',23,ink);
   for(const [i,src] of J.sources.entries()){
     const y=185+i*42,found=S.events.filter(e=>e.source===src);
     sub(523,y,src,17,red);sub(619,y,found.length?J.name(found.at(-1).id):['漫画屋挑一本','遇敌后躲招再还招','二楼选带，实战一次','跟着师傅学一式','街边留心看手艺'][i],16,ink);
     if(found.length)seal(847,y,'成',15);
   }
   sub(523,406,'任选两门各加 2 修为，满印另有赏。',16,rust);
   footer('A / D 翻页　 Q 八卷拾遗　 同向双按急跑　 E 或 M 合上',468);
 }
 function equipment(){
   for(let i=0;i<6;i++){
     const y=128+i*50,a=J.owned(i),on=i===J.row;
     if(on)wash(80,y,389,43,ink);
     sub(103,y+22,J.inputs[i],17,on?tan:rust);
     sub(190,y+22,J.art(S.slots[i]),19,on?cream:ink);
     end(447,y+22,(a.indexOf(S.slots[i])+1)+' / '+a.length,15,on?tan:rust);
   }
   const id=S.slots[J.row],m=J.meta.get(id),item=S.events.find(e=>e.id===id);
   sub(510,148,(item?.source||'起手武学')+'　·　'+J.inputs[J.row]+(J.art(id)!==m.name?'　·　'+m.name:''),16,red);
   han(510,193,J.art(id),32,ink);
   const b=schoolArtBook[J.form],desc=id===b.base&&!J.original[J.form]?b.hint:id==='craneKick'?b.finish:m.desc;
   for(const [i,part] of (desc.match(/.{1,19}/gu)||[]).entries())sub(510,241+i*26,part,17,ink);
   rule(510,327,353);sub(510,355,'轻点 L 擒首　·　L＋空格 闪身',16,rust);
   sub(510,390,'随时换回旧招，不花钱。',16,rust);
   footer('W / S 选位置　　J 上一招　　K 或 E 下一招　　M 合上',468);
 }
 function school(){
   for(let i=0;i<3;i++){
     const y=150+i*80;select(95,y,191,60,i===J.form,(i+1)+'　'+talentNames[i],24);
   }
   const b=branchBook[J.form],a=schoolArtBook[J.form];
   sub(325,150,'三门同修　·　'+J.xp()+' / 16',18,red);
   const id=a.base;
   end(852,150,!J.known(id)?'向教头学开门炮可悟隔山叩':(id!=='dodge'&&S.slots[2]!==id?'先装备'+J.name(id):J.name(id)+'　→　'+J.art(id)),16,ink);
   line(339,203,339,346,'#856438',2);
   for(let i=0;i<3;i++){
     const y=203+71*i,on=J.rank()>=i;
     ellipse(339,y,12,12,on?red:'#c9ae7a');gem(339,y,6,cream);
     sub(368,y,branchRanks[i]+'　'+b[i][0],20,on?ink:rust);
     sub(518,y,b[i][1],17,ink);end(847,y,[0,6,16][i]+' 修为',15,rust);
     sub(518,y+26,b[i][2],14,rust);
   }
   sub(321,409,'绝学　'+a.super+'　·　'+(S.wins<2?'过第二阵学会':S.slots[3]==='craneKick'?'L＋K　耗两格气':'在武学页换回绝学'),17,red);
   footer('W / S 或 1 2 3 切换心法　　J 切换原式与新式　　E 或 M 合上',468);
 }
 function copy(){
   for(let i=0;i<3;i++){
     const b=alleyBorrow.books[i],s=alleyReels.stage(i),y=142+i*76,on=i===J.row;
     if(on)wash(86,y,359,54,ink);
     sub(108,y+28,b.name,22,on?cream:ink);end(423,y+28,['未见','已见','已悟','学会'][s],17,on?tan:red);
   }
   const b=alleyBorrow.books[J.row];sub(489,165,'源自　'+b.foe,18,red);
   han(489,213,b.code,26,ink);sub(489,262,'见到起手，换排避开或打断。',18,ink);
   sub(489,296,'悟到招式后，用它打中一次。',18,ink);
   sub(489,332,'偷师招式不占位置，三门通用。',17,rust);
   rule(96,384,767);mid(480,413,J.row===1&&S.wins>=2?'找铁杆教头，示范时按 Q 练扫堂腿。过早街二楼也能补练。':'见过敌招或打过该阵，到过早街二楼按 Q，可免费拆招陪练。',17,red);
   footer('W / S 查招式　　A / D 翻页　　E 或 M 合上',468);
 }
 function notesC(){
   panel(48,27,864,483);
   han(93,83,'八卷拾遗',32,ink);seal(265,81,'新卷',17);
   end(852,83,'已学 '+scrollsC.filter(r=>J.known(r[1])).length+' / 8　·　'+talentNames[J.form],17,rust);
   rule(94,117,775);
   const pick=J.leaf||0;
   scrollsC.forEach(([s,id,label],i)=>{
     const y=151+i*36,on=i===pick;
     if(on)wash(90,y-17,341,34,ink);
     sub(107,y,J.inputs[s],15,on?tan:rust);sub(187,y,label,18,on?cream:ink);
     end(416,y,S.slots[s]===id?'已装':J.known(id)?'已学':'未得',15,on?tan:red);
   });
   const [s,id,label,book,price,desc,from]=scrollsC[pick];
   sub(483,156,'《'+book+'》　·　'+J.inputs[s],18,red);
   han(481,207,label,32,ink);
   for(const [i,t] of (desc.match(/.{1,19}/gu)||[]).entries())sub(484,256+i*27,t,17,ink);
   rule(483,314,366);
   sub(483,345,J.native?native94.source(id):from+(price>0?'　'+price+' 钱':''),16,rust);
   sub(483,385,J.known(id)?'当前　'+J.art(S.slots[s]):'可先到百家演武试招',17,red);
   footer('W S 选卷　 E 换上已学招　 V 先试这招　 Q 返回',462);
 }
 function journal(){
   panel(46,27,868,484);
   for(const [i,s] of ['行程','武学','心法','偷师','连招'].entries())select(81+108*i,57,99,44,i===J.tab,s,21);
   end(869,80,'沈砚　　体力 '+maxHp()+'　　'+S.money+' 钱',18,ink);
   rule(81,114,798);
   [route,equipment,school,copy,school94.leaf][J.tab]();
 }
 function ending(){
   panel(176,63,608,406);seal(705,135,'小满',21);
   title(480,138,S.perfect?'五 门 皆 有 师':'一 巷 过 三 关',43);rule(239,185,482);
   mid(480,222,'进街时，二十二钱只够挑一本书。',21);
   mid(480,260,J.known('twin')?'回去的时候，连颠锅都能看出拳路。':J.known('blink')?'回去穿过晒衣巷，一片被角也没沾身。':'回去才听出来，拳脚也有轻重缓急。',21);
   stamps(342,317,69);mid(480,371,'共学 '+S.events.length+' 招　·　'+(S.perfect?'满印赏 24 钱':'五印可再领赏')+'　·　现有 '+S.money+' 钱',18,red);
   wash(273,397,414,43,ink);mid(480,419,'E　继续逛街，随时再上擂台',18,cream);
 }
 function lesson(){
   const q=J.tape,i=q.i;
   wash(25,18,910,68,dark);seal(55,51,'录',23);
   han(86,42,tapes[i][0],25,cream);
   sub(86,68,'漫画屋二楼　·　实招陪练',15,tan);
   end(902,39,J.swap?'已学成　·　选好后回录像厅':'R 重摆　　M 回录像厅　　F 慢放',16,cream);
   end(902,65,q.wasKnown?'已学会　·　免费重练':q.price?'成功扣 '+q.price+' 钱':'首卷免费',15,jade);
   if(q.done){
     wash(222,127,516,91,dark);
     title(480,159,(q.wasKnown?'重练得手　':'习得　')+J.name(J.ids[i]),28,cream);
     mid(480,195,J.inputs[J.meta.get(J.ids[i]).s]+'　·　'+(J.swap?'已记入手札':(q.wasKnown?'原配装保留':'已装上')+'　　E 回放映厅'),16,tan);
   }else if(i===2&&schoolWaveUntil>live){
     const n=schoolWaveUntil-live;
     strip('气功已中　·　向前靠近，按 J 追拳　　'+n.toFixed(1)+' 秒',n/3);
   }else strip(['贴近轻点 L，抓住后按 J　·　打中一次即可','空格起跳　→　贴身按 J 或 K 命中','临时借用气功波　·　按住 L 半秒松手，打中后三秒内近身 J'][i]);
 }
 function result(){
   const win=A.page==='won',pause=A.page==='paused',reward=J.payout;
   rect(0,0,960,540,'#0e201f88');panel(157,65,646,410);
   sub(204,109,A.drill&&J.unit===cityMasters?'晒衣巷　·　铁杆教头':A.drill||J.tape?'二楼录像厅':'晒衣巷　·　'+A.label(),17,rust);
   end(753,109,J.native?native94.formName():talentNames[J.form]+'　·　'+branchRanks[J.rank()],17,rust);
   title(480,160,pause?'停 手 看 招':win?'拆 招 得 胜':'再 接 一 招',41);rule(204,197,552);
   if(pause){
     mid(480,230,'WASD 移动　·　双按急跑　·　空格跳　·　J 拳　K 腿',17);
     mid(480,266,'轻点 L 抓头　·　J 连打　·　方向＋K 摔出　·　L＋空格 闪身',16);
     mid(480,305,J.bar(),16,red);
     mid(480,347,'F 慢放'+(A.slow?'开':'关')+'　 H 提示'+(A.tutorial?'开':'关')+'　 B 音效'+(sound?'开':'关')+'　 T '+(softMotion?'减弱动态':'标准动态'),16,rust);
   }else{
     mid(480,235,'用时 '+A.stats.time.toFixed(1)+' 秒　　 最高连击 '+A.stats.peak+'　　 破招 '+A.stats.breaks,18);
     if(J.native)native94.result(win,reward);
     else {
     mid(480,278,win?(reward?'首胜　'+reward.money+' 钱　·　'+(reward.steps?'修为 ＋'+reward.steps:'修为已满')+'　·　'+branchRanks[J.rank()]+' '+J.xp()+' / 16':'温故切磋　·　首胜奖励已领取'):advice(),17,red);
     const gained=flow94.school(J.form).moves.filter(m=>m.rank===J.rank()).map(m=>m.name).join('、');
     const line94=A.round===1?'学会 '+J.art('craneKick')+'　·　Q 新卷「撞城门」'+(reward?.ascend?'　·　'+gained:''):
       A.round===0?'新派生 '+gained+'　·　二楼开放录像陪练':reward?.ascend?'大成　·　'+gained+'　·　可回擂台再试':'三阵已破　·　回街继续学艺';
     mid(480,319,win?(reward?line94:next()):'不扣钱，重试回满体力。',17);
     }
     const s=alleyReels.stage(A.round);
     mid(480,357,alleyBorrow.books[A.round].name+'　·　'+[win?'二楼按 Q 补看':'留意对手的起手','已经见过，可去二楼拆招','已悟　还需命中一次','已学会　'+alleyBorrow.books[A.round].code][s],16,rust);
   }
   if(!J.swap){wash(209,391,542,44,ink);mid(480,413,pause?'E 继续　　R 重来　　M '+(A.drill&&J.unit===cityMasters?'回教头处':A.drill||J.tape?'回录像厅':'回街'):win?'E 回街　　R 再战本阵':'E 重试　　M 回街',18,cream)}
 }
 const old=alleyView.drawFrame;
 alleyView.drawFrame=function(dt=0){
   if(!J.active)return old(dt);
   if(J.dojo&&A.page!=='fight')return school94.draw(dt);
   if(A.page==='fight'||A.page==='reels'){
      old(dt);if(J.swap)school94.swap();return;
   }
   c.setTransform(cv.width/960,0,0,cv.height/540,0,0);c.save();
   if(A.page==='opening')opening();
   else if(['won','lost','paused'].includes(A.page)){draw();result()}
   else{
     ground();
     if(A.page==='street')street();
     else{rect(0,0,960,540,'#09171b73');
       if(A.page==='station')native94.draw();
       else if(A.page==='visit')J.unit.draw(dt);
       else if(A.page==='journal')journal();
       else if(A.page==='notesC')notesC();
       else if(A.page==='ring')ring();
       else if(A.page==='ending')ending();
     }
   }
   if(J.swap)school94.swap();
   c.restore();
 };
 return {lesson,panel,select,rule,footer,ground,mid,end,sub,title};
})();
