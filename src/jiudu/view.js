const alleyView=(()=>{
 const A=alley09,{typeH:print,gradientH:grad,faceFont:brush,diamondH:gem,randomH:r,streakH:dash,poly}=streetHud;
 const red='#aa3223',coal='#172524',cream='#fff0c8',tan='#edcc8c',jade09='#a6ebd7',ink='#141f20';
 const kai='"KaiTi","STKaiti",serif',sans='"Microsoft YaHei",sans-serif';
 const han=(x,y,s,size,col,align='left')=>print(x,y,s,size,col,align,brush,false);
 const t=(x,y,s,size,col,align='left')=>print(x,y,s,size,col,align,kai,true);
 const caption=(x,y,s,size,col,align='left')=>print(x,y,s,size,col,align,sans,false);
 const choices=['三阵连战','三人合围','铁杆教头','守楼鹤影'];
 const intros=['小巷里先让出半步，看谁先出手。','避开正面的拳，留意背后的脚步。','等他扫完第二棍，再上前擒拿。','看落点，避开正锋再还手。'];
 const formKeys=['L＋J　隔山叩','L＋J　升龙后向前按 J','L＋空格　迎拳闪身，再按 J'];
 const paper=document.createElement('canvas');paper.width=768;paper.height=920;
 function grain(){
   const p=paper.getContext('2d');p.scale(1.6,1.6);
   const m=p.createLinearGradient(0,0,320,520);
   m.addColorStop(0,'#e7cc97');m.addColorStop(.33,'#f8eaca');m.addColorStop(.76,'#efddb6');m.addColorStop(1,'#d7b87e');
   p.fillStyle=m;p.fillRect(0,0,480,575);
   for(let i=1;i<12500;i++){
    p.fillStyle=i%3?'#7c3c1112':'#fffbe943';
    p.fillRect(r(i+101)*480,r(i+800)*575,.5+r(i+200)*1.6,r(i+13)*1.45);
   }
   for(let i=1;i<200;i++){
     p.save();p.translate(r(i+46)*480,r(i+611)*575);p.rotate(r(i+199)*.8-.4);
     p.fillStyle='#6536150b';p.fillRect(0,0,r(i+12)*22,1);p.restore();
   }
 }
 grain();
 // Fibres and brush ends are stationary. Only the stamped marks move.
 function wash(x,y,w,h,color,seed=5){
   c.save();c.translate(x,y);
   c.fillStyle=color;c.beginPath();c.moveTo(6,1);
   c.lineTo(w*.75,-.4);c.lineTo(w-7,1);
   for(let j=0;j<20;j++)c.lineTo(w-r(j+seed)*Math.min(16,w*.09),j*h/20);
   c.lineTo(w*.85,h-1);c.lineTo(w*.37,h+.8);c.lineTo(1,h-1);
   for(let j=20;j>0;j--)c.lineTo(r(22+j+seed)*Math.min(12,w*.08),j*h/20);
   c.fill();for(let j=0;j<14;j++)dash(w-15-r(j)*9,h*r(j+65),12+r(j+89)*8,.3+r(j)*.75,color);c.restore();
 }
 function seal(x,y,text,unit=15){
   c.save();c.translate(x,y);c.rotate(.057);
   const h=text.length*unit+6,w=unit+8;
   rect(-w/2,-h/2,w,h,red);c.strokeStyle='#f7d99d';c.lineWidth=.9;
   c.strokeRect(-w/2+2,-h/2+2,w-4,h-4);
   Array.from(text).forEach((v,i)=>t(0,(i-(text.length-1)/2)*unit,v,unit-1,'#fff1c8','center'));c.restore();
 }
 function lower(){
   rect(0,454,960,86,grad(0,454,0,540,'#06151200','#0a171986','#081517ed'));
 }
 function air(){
   if(softMotion)return;
   for(let i=0;i<8;i++){
     let u=(r(i+11)+ambient*.043)%1;
     c.save();c.translate(1060-1230*u,76+r(i+53)*153+32*u+Math.sin(7*u+i)*27);
     c.rotate(i+u*5);c.globalAlpha=.52;
     poly([-6,0,-1,-2,7,0,0,2],i%3?'#ffe9a7':'#ce663d');c.restore();
   }
 }
 function portrait(){
   // Widen the shot to show stance and feet, keeping the alley recognisable.
   c.save();c.translate(650,355);c.scale(1.42,1.42);c.translate(-592,-365);
   cam=110+(softMotion?0:Math.sin(ambient*.34)*5);background();air();streetScenery.ground();
   const pos=[ [player,589,406] ];
   if(A.choice===0)pos.push([foes[0],690,408],[A.cast[0],834,398],[A.cast[1],759,340]);
   else if(A.round===0)pos.push([foes[0],691,407],[foes[1],819,399],[foes[2],759,348]);
   if(A.round===1)pos.push([foes[0],761,405]);
   if(A.round===2)pos.push([foes[0],764,404]);
   for(const [f,x,y] of pos){
     f.x=x;f.y=y;f.dir=f===player?1:-1;
     shadow(proj(x,y),sightY(y),f.boss?45:33,8,.35);
   }
   for(const [f] of pos.sort((a,b)=>a[2]-b[2]))fighter(f);
   streetRack.over();c.restore();
   rect(0,0,960,540,grad(0,0,0,540,'#06101260','#3c1b0600','#97501b05','#1d1b1444'));
   lower();
 }
 function menu(){
   portrait();
   c.save();
   const edge=j=>395-36*Math.sin(j/29)+14*Math.cos(j/16)+r(j+2)*12;
   c.beginPath();c.moveTo(0,0);
   for(let j=0;j<=138;j++)c.lineTo(edge(j),j*4);
   c.lineTo(0,540);c.closePath();c.shadowBlur=22;c.shadowColor='#160f08ac';c.fillStyle='#191b12';c.fill();c.shadowBlur=0;
   c.clip();c.drawImage(paper,0,0,480,575);
   // Broken dry-ink margin.
   for(let j=0;j<138;j++){
     let x=edge(j)-r(j+55)*9;
     dash(x-3,j*4,15,4+r(j+68)*7,'#65472944');
     dash(x-9,j*4,14,.5+r(j+2),'#fbf2ce8f');
   }
   for(let i=0;i<2;i++)line(24+i*4,0,24+i*4,540,i?'#6c4e2639':'#8c542953',i?.7:1.6);
   c.save();c.globalAlpha=.13;
   c.beginPath();c.arc(212,109,91,-.6,3.98);c.lineWidth=7;c.strokeStyle='#a06932';c.stroke();c.restore();
   t(55,36,'拳 过 九 渡　·　鄂 城 篇',14,'#754227');
   line(237,35,311,35,'#9b663c',.8);gem(316,35,5,'#9e5633');
   for(let i=0;i<3;i++){
     c.save();c.translate(90+i*88,[103,99,106][i]);c.rotate([-.085,.02,-.054][i]);
     han(0,0,'晒衣巷'[i],i===0?94:90,coal,'center');c.restore();
   }
   seal(322,99,'试映',17);
   t(56,167,'偷 师 卷',16,red);caption(148,166,'9.3　 见招学招',14,'#725334');
   line(54,187,317,187,'#805f3d71',1);
   for(let i=0;i<4;i++){
     let y=218+42*i,hot=A.choice===i;
     if(hot)wash(40,y-19,284,38,grad(46,0,325,0,'#172828','#243433','#233836db'),i+1);
     if(hot){gem(61,y,10,'#ffc471');gem(61,y,4,red)}
     else gem(61,y,5,'#9a7241',true);
     han(81,y,choices[i],hot?29:25,hot?cream:'#3c3023');
     t(289,y,['通关','壹','贰','叁'][i],14,hot?'#ffcd81':'#865e3b','right');
   }
   line(54,374,317,374,'#805f3d71',1);
   t(55,403,'心法',16,'#714729');
   for(let i=0;i<3;i++){
    const sel=A.form===i,x=142+i*70;
    if(sel)wash(x-33,386,66,33,red);
    han(x,403,schoolArtBook[i].name,23,sel?cream:ink,'center');
   }
   caption(55,446,'W / S  选阵　　　 A / D  换心法',14,'#573e2b');
   wash(43,470,246,44,'#982e22');
   han(85,493,'入 巷 试 手',26,'#ffeaca');
   t(246,493,'E',21,'#ffeac4','center');gem(246,492,28,'#ffdea6',true);
   c.restore();
   c.save();c.shadowBlur=5;c.shadowColor='#090e12';
   t(932,27,(A.slow?'F  慢放中　　 ':'')+'B  音效'+(sound?'开':'关')+'　　 T  '+(softMotion?'减弱动态':'标准动态'),14,cream,'right');
   // A punched film ticket is also a shortcut. Keep it away from fighters.
   c.save();c.shadowBlur=0;c.translate(434,24);
   const accent='#efce94';wash(-3,0,254,64,'#111f20f2');
   for(let j=0;j<20;j++){
     rect(3+j*12,4,6,2,'#b59a68a8');rect(3+j*12,58,6,2,'#b59a68a8');
   }
   rect(8,15,34,34,'#993725');c.strokeStyle=accent;c.lineWidth=1;c.strokeRect(10,17,30,30);
   t(25,32,'Q',22,cream,'center');han(52,21,'二楼录像厅',21,cream);
   const count=[0,1,2].filter(i=>alleyReels.stage(i)===3).length;
   t(230,22,count+' / 3',16,accent,'right');t(52,45,alleyStudy.preview(),13.5,accent);c.restore();
   han(687,483,intros[A.choice],23,cream,'center');
   caption(687,516,A.choice===3?'V  切换起手　·　'+(A.half?'朱翎变式  /  半血':'守楼初式  /  满血'):'独立试映　·　不读写冒险存档',14,A.choice===3?'#ffe89a':'#f2dfbc','center');c.restore();
 }
 function hits(){
   const skill=A.flourish,e=skill?.echo;
   if(e&&live-skill.at<.33){
     const u=clamp((live-skill.at)/.33,0,1),x=proj(e.from,e.row),to=proj(e.to,e.row),s=e.dir;
     c.save();c.translate(x,sightY(e.row)-36);c.scale(s,1);
     c.globalAlpha=(1-u)*.85;
     const w=Math.min(210,abs(to-x)+22);
     for(let j=0;j<3;j++){
       c.beginPath();c.moveTo(-6,13-5*j);c.quadraticCurveTo(w*.44,34-11*j,w+14*u,-5-16*u+6*j);
       c.quadraticCurveTo(w*.42,20-10*j,-6,9-4*j);c.fillStyle=['#13667b','#9df6e3','#faf6cf'][j];c.fill();
     }
     c.restore();
   }
   for(const m of A.fxMarks){
     const u=clamp((live-m.at)/.46,0,1),a=1-u,d=m.d;
     const x=proj(m.x,m.y),y=sightY(m.y)-m.z;
     c.save();c.translate(x,y);c.scale(d,1);c.globalAlpha=a;
     if(!softMotion){
       for(let j=0;j<17;j++){
         const rad=j*2.39,dist=26+(1-a*a)*(18+r(j+11)*63);
         c.save();c.rotate(rad);c.translate(dist,0);
         const col=j%3===0?'#142a29':m.boss?'#93ebee':'#ffc471';
         poly([0,-1.7,2+13*r(j),-.7,12,-4,9,0,3,2],col);c.restore();
       }
     }
     c.rotate(-.63);const q=softMotion?31:30+61*(1-a*a);
     poly([-q,0,-12,-6,12,-2,q,0,-6,4],'#fff4bf');c.restore();
   }
 }
 function strip(s,k){
   c.save();
   const w=Math.min(800,Math.max(164,s.length*16.5+35)),x=480-w*.5;
   wash(x,499,w,33,'#0e201fef');t(480,516,s,16,cream,'center');
   if(k!=null)dash(x+12,530,(w-26)*clamp(k,0,1),2.2,'#ffcf74');c.restore();
 }
 function drillHUD(d){
   const b=alleyBorrow.books[d.i],copy=d.part==='copy',list=['壹','贰','叁'];
   c.save();
   const fade=alleyStudy.fade();
   if(fade&&!softMotion){
     c.save();c.globalAlpha=.78*fade;
     for(let j=0;j<10;j++)wash(-30,j*55-4,1060,61,'#091919',j);
     c.restore();
   }
   wash(24,18,912,70,'#0d1e20ee');
   seal(59,53,list[d.i],24);
   han(88,43,copy?b.name:b.foe,26,cream);
   const coach=journey93.unit===cityMasters;
   t(88,69,coach?'铁杆教头　·　'+(copy?'亲手试招':'看棍拆招'):'二楼录像厅　·　'+(copy?'下卷　试招':'上卷　拆招'),15,tan);
   t(900,42,(coach?'M 回教头处':'M 回录像厅')+'　　R 重来　　F '+(A.slow?'慢放中':'慢放'),15,cream,'right');
   t(900,67,native94.formName()+(journey93.native?'　·　随冒险存档':'　·　仅本页内保留'),14,tan,'right');
   for(let i=0;i<2;i++){
      const x=388+i*103,on=i===0?!copy:copy;
      if(on)wash(x-3,33,90,40,d.done?'#98402a':'#d6b073');
      t(x+42,54,i?(d.done?'已习得':'试一招'):'拆一招',18,on&&!d.done?ink:cream,'center');
   }
   if(d.done){
     const u=clamp((live-d.at)*5,0,1);c.globalAlpha=.4+.6*u;
     wash(281,133,398,78,'#0c2123ef');
     seal(333,172,d.wasKnown?'成':'悟',27);
     han(495,161,(d.wasKnown?'演武得手　':'习得　')+b.name,28,cream,'center');
     t(495,191,b.code+'　·　三门通用',15,tan,'center');
   }
   c.restore();
   strip(alleyStudy.drillTip());
 }
 function fightHUD(){
   if(typeof journey93!=='undefined'&&journey93.active&&journey93.tape){journeyView.lesson();return}
   if(A.drill){drillHUD(A.drill);return}
   if(streetBattle.entrance()){wash(799,485,134,37,'#11212ae0');t(915,505,'E  跳过登场',15,cream,'right');return}
   streetHud.draw();schoolArts.flourish();
   if(flow94.enabled()&&!A.intro)school94.hud();
   const boss=foes.find(f=>f.boss&&!f.dying);
   if(boss){
      const x=735;
      c.save();c.translate(x,69);wash(-85,-11,110,23,'#152633');
      t(-30,1,!boss.red3?'初式':'变式',14,!boss.red3?'#b9dbe3':tan,'center');
      c.restore();
   }
   if(A.intro>0||A.post&&A.choice===0&&A.round<2){
     const post=A.post>0;
     c.save();c.globalAlpha=clamp((post?A.post:A.intro)*4,0,1);
     wash(338,114,284,59,'#0e1e20e8');han(480,143,post?'再进一阵':A.label(),33,tan,'center');
     c.restore();
   }
   if(streetBattle.state.intro)return;
   const call=A.call,rem=call?A.remaining(call.f):0;
   const lingering=call&&(call.paid?live-call.at<.62:rem>0||live-call.start<.42);
   if(lingering){
     const msg=A.flourish?.echo&&live-A.flourish.at<.54?A.flourish.name:call.paid?(call.grab?'擒拿得手':'趁隙追击'):call.reason;
     const tail=!A.tutorial?'':call.paid?(call.refund?'回气 '+call.refund:'气已满'):rem>0?(call.f.boss?'趁势追打':'贴近按 L'):'';
     c.save();
     wash(365,73,230,41,'#152724ed');
     seal(390,93,call.paid?'中':'破',19);
     han(tail?450:492,94,msg,21,cream,'center');
     if(tail)t(542,94,tail,14,call.paid?jade09:'#ffcf73','center');
     if(rem>0&&!call.paid)dash(380,111,196*clamp(rem/call.span,0,1),2.5,'#ffd57f');
     c.restore();
   }
   const cue=gripCue();
   if(A.page!=='fight')return;
   if(A.tutorial&&alleyStudy.clue()&&!adventureGrip.grip)strip(alleyStudy.clue());
   else if(cue){
     const skill=flow94.enabled()&&A.form===0&&A.tutorial&&flow94.hint();
     if(skill&&skill.includes('崩墙靠'))strip('J 破墙重击　·　K 崩墙靠');
     else if(skill&&adventureGrip.grip)strip('J 补拳　·　'+skill+'　·　W＋K 上架');
     else if(skill&&skill.includes('霸王折腰'))strip(skill);
     else strip(...cue);
   }
   else if(A.tutorial&&!A.intro&&!A.post&&!streetBattle.state.intro){
     const hint=flow94.enabled()&&(flow94.hint()||school94.tip())||clue();
     if(hint)strip(hint);
   }
   if(A.slow||!sound){
     wash(5,502,105,29,'#142527dd');
     t(55,517,[A.slow?'慢放':'',sound?'':'静音'].filter(Boolean).join(' · '),14,cream,'center');
   }
 }
 function clue(){
   if(A.call&&A.remaining(A.call.f)>0&&!A.call.paid)return;
   if(clock<tipUntil&&/抓空|架势|首领|气不足|尚缺|气不够/.test(tip))return tip;
   const foe=streetBattle.leader(),a=foe?.a;
   if(foe?.boss&&a?.id==='rain'&&!a.sounded)return a.unbound09?'羽锋已散　·　接 K 截招':'近身先 J 后 K 截羽　·　远处走出落点';
   if(foe?.boss&&a?.id==='dive'&&!a.sounded)return '离开落点　·　等他落地再打';
   if(foe?.rank==='elite'&&/护腿/.test(streetBattle.rankNote(foe)))return '棍压膝前　·　这次改用 J 拆开';
   if(foe?.rank==='elite'&&a?.hook09&&!a.beat)return '直刺后还有一记回扫　·　按 W 或 S 错开';
   if(live<3.5)return ['WASD 移动　 J 拳　 K 腿　 轻点 L 抓头　 空格 跳','K 正踢破势　·　棍招打空后也能近身擒拿','见「可截」就近身踢断　·　首领不可擒拿'][A.round];
   if(live<7.5&&alleyReels.stage(A.round)>=2)return alleyBorrow.books[A.round].name+'　·　'+alleyBorrow.books[A.round].code;
   if(live<7.5&&A.round===0&&typeof journey93!=='undefined'&&journey93.active)return journey93.bar();
   if(live<7.5)return [formKeys[A.form]+'　　L＋K 绝学','晾衣架附近抓住人　·　W＋K 后摔　·　靠近按 J 断绳','掌到身前按 L＋空格　·　松 L 接 J 反击'][A.round];
   if(live<10)return (A.round===0?['寸劲　·　对齐两人，借前排撞开后排','飞燕　·　先升龙，再追拳，松开前方可停身','回澜　·　精准闪身接 J，掌风连及第二人']:
       ['寸劲　·　双按前方急跑，J 冲肩撞开起势','飞燕　·　向前起跳按 K，截住回扫或掠影','回澜　·　迎招闪身，松 L 按 J 还掌'])[A.form];
 }
 function card(){
   const paused=A.page==='paused',lost=A.page==='lost',won=A.page==='won';
   const stats=A.totals();
   rect(0,0,960,540,'#0714169e');
   c.save();c.translate(480,267);const h=paused?444:388,y=-h/2;
   c.shadowColor='#0b110f';c.shadowBlur=28;rect(-286,y,572,h,'#332110');c.shadowBlur=0;
   c.drawImage(paper,-286,y,572,h);
   c.strokeStyle='#81512c8c';c.lineWidth=1;c.strokeRect(-278,y+8,556,h-16);
   t(-248,y+36,'晒衣巷　·　'+A.label(),15,'#803920');
   t(245,y+36,schoolArtBook[A.form].name+'　·　第 '+A.attempt+' 回',15,'#803920','right');
   const title=paused?'停 手 看 招':lost?'惜　败':A.choice===0?'三 阵 皆 破':'拆 招 得 胜';
   han(0,y+83,title,48,coal,'center');
   line(-245,y+118,245,y+118,'#ac875a',1);gem(0,y+118,8,'#94522d');
   if(paused){
     const text=[
       ['WASD 移动　 同向双按急跑　 空格跳','J 拳　 K 腿　 轻点 L 抓人'],
       ['抓住后 J 抓打　 方向＋K 摔出','W＋K 上架　 靠近 J 断绳'],
       ['L＋空格 闪身　 长按 L 放气功','L＋K　'+schoolArtBook[A.form].super]
     ];
     text.forEach(([a,b],i)=>{t(-239,y+147+i*29,a,15.2,ink);t(43,y+147+i*29,b,15.2,ink)});
     t(0,y+241,formKeys[A.form],18,red,'center');
     t(0,y+276,advice(),16,coal,'center');
     t(0,y+312,'F 慢放'+(A.slow?'开':'关')+'　 H 提示'+(A.tutorial?'开':'关')+'　 B 音效'+(sound?'开':'关')+'　 T '+(softMotion?'减弱动态':'标准动态'),14,'#715135','center');
   }else{
     const items=[['用时',stats.time.toFixed(1)+' 秒'],['最高连击',stats.peak],['破招',stats.breaks],['追击得手',stats.punish]];
     items.forEach(([a,b],i)=>{const x=-180+i*120;t(x,y+143,a,14,'#78502f','center');han(x,y+178,String(b),30,ink,'center')});
     t(0,y+217,lost?advice():'借风 '+stats.reads+' 次　　 擒拿 '+stats.catches+' 次　　 断绳 '+stats.snap+' 次　　 绝学 '+stats.casts+' 次',16,ink,'center');
     if(!won)t(0,y+252,(A.lastHit?.name?'败于「'+A.lastHit.name+'」　·　':'')+'本阵重来，血气回满',15,red,'center');
     else t(0,y+252,'1 寸劲　　2 飞燕　　3 回澜　　换心法再试本阵',15,red,'center');
   }
   let row;
   if(A.drill)row=alleyStudy.drillTip();
   else if(paused){
     const known=alleyBorrow.books.map((b,i)=>alleyReels.stage(i)>=2?b.name+' '+['空中前＋K','S＋K','S＋J'][i]:'').filter(Boolean);
     row=known.length?known.join('　 '):'躲过对手的绝活即可试招　·　首页 Q 看录像';
   }else row='Q　录像厅　　'+alleyStudy.preview();
   t(0,h/2-88,row,15,red,'center');
   wash(-244,h/2-62,488,39,coal);
   const buttons=A.drill?'E 继续　　 R 重试　　 M 回录像厅':paused?'E 继续　　 R 重试本阵　　 M 回选阵':lost?'E 重试本阵　　 M 回选阵':(A.choice===0?'E 再战三阵':'E 再试一阵')+'　　 R 重试本阵　　 M 回选阵';
   t(0,h/2-42,buttons,17,cream,'center');c.restore();
 }
 function advice(){
    if(A.page==='lost'&&A.lastHit){
      const tip={rain:'离远就走出三圈。贴身先出拳，见金羽再出腿。',skim:'等直线锁定就往上或下走，近身可用 K 截掌。',palm:'近掌出手很快，腕上金光一亮就按 L＋空格。',dive:'脚下现圈立刻走开。等他扑空，再回身追击。',sweep:'直刺后还有回扫，纵向错开。扫空后按 L 擒住。',low:'棍压膝前会挡腿，试试改用直拳。',wheel:'先避低扫，再躲回身上扫。第二棍后再靠近。',ram:'别在棍尖正面等。按 W 或 S 让开这一刺。',anvil:'棍举过肩，离开正前方，等他砸空再抓。',shade:'留意绕后的青衣人。转身抓住他，往另两人身上摔。'}[A.lastHit.k];
      if(tip)return tip;
    }
    return ['别在两人中间站定。错开半步，抓住前排往后排摔。','贴近踢开架势，或避开最后一棍。金圈亮起就能抓。','掌到身前再闪。遇到三羽或下坠，先走出脚下的圈。'][A.round]}
 function drawFrame(dt=0){
    c.setTransform(cv.width/960,0,0,cv.height/540,0,0);
    if(A.page==='reels')alleyReels.draw(dt);
    else if(A.page==='home')menu();
    else{draw();if(A.page!=='fight')card()}
 }
 const streetHUD=hud;
 hud=function(){
   if(journey93.active)return fightHUD();
   streetHUD();native94.hud();
 };
 return {drawFrame,hits,air,paper,seal,han,t,wash,strip,advice};
})();
