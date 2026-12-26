'use strict';
// Combat space is 960 x 540. The nameplates never inherit recoil or camera zoom.
const hudInk='#101d1c',hudGold='#f1c97e',hudPaper='#fff0c8';
const faceFont='"STXingkai","Xingkai SC","KaiTi","STKaiti",serif';
const menuFont='"KaiTi","STKaiti","Kaiti SC",serif',digitFont='Georgia,"Times New Roman",serif';
const hueH={red:['#ffbb86','#ec5d38','#a8261d','#661c1c'],amber:['#ffe6ac','#f59746','#cb4528','#8b2814'],
  aqua:['#ddfff1','#56ebce','#16a08e','#126562'],dim:['#b8e3dd','#579288','#317067','#1b5148']};
function typeH(x,y,text,size,color=hudPaper,align='left',font=menuFont,strong=true){
  c.font=(strong?'bold ':'')+size+'px '+font;
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y);
}
function randomH(i){const v=Math.sin(i*199.43)*636.77;return v-Math.floor(v)}
function diamondH(x,y,r,color,outline=false){
  c.save();c.translate(x,y);c.rotate(Math.PI/4);
  if(outline){c.strokeStyle=color;c.lineWidth=.85;c.strokeRect(-r/2,-r/2,r,r)}
  else rect(-r/2,-r/2,r,r,color);
  c.restore();
}
function gradientH(x,y,u,v,...colors){
  const grad=c.createLinearGradient(x,y,u,v);
  colors.forEach((value,i)=>grad.addColorStop(i/(colors.length-1),value));return grad;
}
function inkH(x,y,w,h,base=hudInk){
  c.save();c.translate(x,y);c.scale(w/100,h/40);
  c.beginPath();c.moveTo(2,5);c.lineTo(27,1);c.lineTo(77,2);
  for(let i=0;i<24;i++)c.lineTo(90+randomH(i)*10-i*.32,2+i*1.48);
  c.lineTo(25,39);c.lineTo(3,36);c.closePath();c.fillStyle=base;c.fill();
  for(let i=0;i<11;i++){
    const u=randomH(29*i);
    streakH(62+u*13,1+randomH(i+6)*38,21+randomH(i)*10,.25+randomH(i+66)*1.25,base);
  }
  c.restore();
}
function streakH(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.89,y-.17*h);
  c.lineTo(x+w,y);c.lineTo(x+w*.6,y+h);c.lineTo(x-3,y+h);c.fill();
}
function bannerH(){
  c.save();
  inkH(-19,8,391,77,'#0e201fdb');
  inkH(-22,12,386,64,'#152828d9');
  for(let i=0;i<8;i++){
    const x=313+randomH(i)*52,y=9+randomH(i+9)*68;
    ellipse(x,y,1+i*.36,.6+i*.22,'#1c201dbc');
  }
  line(65,13,341,13,gradientH(65,0,341,0,'#deb377','#e4c38266','#e4c38200'),.7);
  c.restore();
}
function medallionH(x,y,f,isPlayer){
  const src=isPlayer?images.heroArt:f.boss?images.craneArt:images.face;
  const r=isPlayer?37:f.boss?38:29;
  const box=isPlayer?[163,25,687,687]:f.boss?[943,0,510,510]:[0,0,src.width,src.height];
  const hit=clamp(1-(clock-lifeH(f).since)/.21,0,1);
  c.save();c.translate(x,y);
  c.shadowColor='#080c11a8';c.shadowBlur=6;
  ellipse(0,0,r+4,r+4,'#191a16');c.shadowBlur=0;
  c.save();c.beginPath();c.arc(0,0,r-1,0,TAU);c.clip();
  c.drawImage(src,...box,-r,-r,r*2,r*2);
  if(hit>0){c.globalAlpha=.5*hit;rect(-r,-r,2*r,2*r,'#ffb492')}
  c.restore();
  const trim=gradientH(0,-r,0,r,'#fff6b8','#c6823f','#865533','#ffdb83');
  ellipse(0,0,r,r,trim,false,2);ellipse(0,0,r+3.1,r+3.1,'#f2d28cdd',false,.8);
  c.save();c.scale(isPlayer?1:-1,1);
  for(let i=0;i<3;i++){
    c.strokeStyle=['#a72f20','#db5231','#f59c4d'][i];c.lineWidth=2.7-i*.68;
    c.beginPath();c.arc(0,0,r+4.4+i*1.36,Math.PI*.35+i*.4,Math.PI*1.39+i*.06);c.stroke();
  }
  for(const a of [-.78,.78]){
    const dx=Math.cos(a)*(r+2),dy=Math.sin(a)*(r+2);
    diamondH(dx,dy,5.5,hudGold);diamondH(dx,dy,3,'#932e1f');
  }
  c.restore();c.restore();
}
function slantH(x,y,w,h,tip){
  c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w-tip,y+h);c.lineTo(x,y+h);c.closePath();
}
function barH(x,y,w,h,fill,old,palette,hot=false){
  const tip=Math.min(9,h*.53);
  slantH(x-2,y-2,w+4,h+4,tip+2);
  c.lineWidth=1;c.strokeStyle=gradientH(x,y,x+w,y,'#b98547','#ffebad','#cf9453','#f4e3ad');
  c.fillStyle='#0c1918';c.fill();c.stroke();
  c.save();slantH(x,y,w,h,tip);c.clip();
  rect(x,y,w,h,'#442d29');
  if(old>fill)rect(x,y,w*old,h,'#ffe29a');
  const a=clamp(fill,0,1)*w;
  const colors=hueH[palette];
  rect(x,y,a,h,gradientH(0,y,0,y+h,...colors));
  if(a>.5){
    rect(x,y,a,1,'#ffffeaa3');
    rect(x,y+h*.34,a,h*.17,'#ffffc71f');
    rect(x+a-1.6,y,1.6,h,'#fff4c2b9');
    for(let i=0;i<9;i++){
      const left=x+randomH(i+12)*a*.79;
      streakH(left,y+randomH(i+31)*h,Math.min(a-left+x,36),.65,'#ffe5c036');
    }
    if(hot&&!softMotion){
      const offset=x+(ambient*.36%1)*(w+82)-56;
      rect(offset,y,52,h,gradientH(offset,0,offset+52,0,'#ffe39e00','#fff5b370','#ffe39e00'));
    }
  }
  c.restore();
}
function sealH(x,y,text,fg=hudPaper,base='#aa3420'){
  c.save();c.translate(x,y);c.rotate(-.08);rect(-9,-9,18,18,base);
  c.strokeStyle=fg;c.lineWidth=.7;c.strokeRect(-7.6,-7.6,15.2,15.2);
  typeH(0,.1,text,13.2,fg,'center',menuFont);c.restore();
}
function nameH(x,y,name){
  c.save();c.shadowColor='#020700';c.shadowBlur=3;
  typeH(x,y,name,24,hudPaper,'left',faceFont,false);c.restore();
}
function heroPlateH(){
  const m=lifeH(player),p=player,q=clamp(p.qi,0,200),danger=p.hp/p.max<.28;
  bannerH();
  if(danger){
    c.save();c.globalAlpha=.18+(softMotion?0:.1*Math.sin(ambient*7));
    inkH(-19,8,391,77,'#c22b14');c.restore();
  }
  nameH(103,24,'沈砚');sealH(163,24,'侠');
  typeH(324,24,p.hp+' / '+p.max,14,danger?'#ffa989':hudPaper,'right',digitFont);
  barH(94,40,235,13,p.hp/p.max,m.ghost/p.max,'red');
  for(let i=0;i<2;i++){
    const part=clamp((q-100*i)/100,0,1);
    barH(91+i*91,62,86,7.6,part,0,part>=.999?'aqua':'dim',part===1);
  }
  diamondH(179.5,65.6,6,q>=100?'#ffdc87':'#665242');diamondH(179.5,65.6,3,'#15534e');
  const available=q>=55&&p.ranged<=0;
  poly([135,59,141,59,138,63],available?'#fff5b4':'#92876a');
  typeH(273,65.5,'气',13.5,'#b2f6d5');typeH(319,65.5,Math.floor(q),13,'#caffea','right',digitFont);
  medallionH(52,47,p,true);
}
function enemyPlateH(f){
  if(!f)return;
  const m=lifeH(f),boss=f.boss,w=boss?265:165,edge=boss?92:78;
  const open=openHoldsH(f);
  const fill=battleH.intro&&!softMotion?portionH(battleH.intro.t,4.16,4.9):1;
  c.save();
  if(f.dying)c.globalAlpha=clamp((f.dying-.26)*5,0,1);
  c.save();c.translate(960,0);c.scale(-1,1);
  const base=boss?'#0c182cf2':'#221b19ec';
  inkH(-21,6,w+edge+86,boss?83:76,base);
  inkH(-37,12,w+edge+80,63,boss?'#162535ec':'#371c18c7');
  if(boss){
    for(let i=0;i<5;i++){
      const left=w+edge-40-i*4;
      streakH(left,20+i*4,71-i*6,1.3,'#daac6047');
    }
    line(edge,10,edge+w+25,10,gradientH(edge,0,edge+w+25,0,hudGold,'#ffecb300'),1);
  }
  barH(edge,40,w,boss?14:10,fill*f.hp/f.max,fill*m.ghost/f.max,boss?'red':'amber',open);
  c.restore();
  const end=960-edge;
  const mark=boss?'首领':'精英';
  c.save();c.translate(end-117,24);c.rotate(-.05);
  rect(-18,-9,36,18,boss?'#9d2d23':'#c89652');
  c.strokeStyle=boss?'#ffe1aa':'#46230a';c.lineWidth=.8;c.strokeRect(-16.5,-7.5,33,15);
  typeH(0,.4,mark,13,boss?'#ffeac4':'#311d0b','center');c.restore();
  nameH(end-97,24,rankNameH(f));
  const start=end-w;
  if(boss)typeH(start,25,f.hp+' / '+f.max,14,hudPaper,'left',digitFont);
  else typeH(start,64,f.hp+' / '+f.max,12,hudPaper,'left',digitFont);
  if(boss){
    plumeH(start+18,69,.65,-.18,.92);
    line(start+43,69,start+w-85,69,gradientH(start+43,0,end-85,0,'#ffdf929e','#ffdf9212'),.8);
  }
  typeH(end-4,boss?69:64,rankNoteH(f),12.8,open?'#ffeb92':f.a&&!f.a.did?'#ffbb7d':'#ebd4ad','right');
  medallionH(boss?909:916,boss?48:42,f,false);
  c.restore();
}
function districtH(){
  c.save();c.translate(480,0);
  c.shadowColor='#150b00';c.shadowBlur=3;
  const a=gradientH(0,0,0,64,'#152222ed','#122422e3','#15222000');
  poly([-94,0,94,0,67,48,20,54,0,62,-20,54,-67,48],a);
  c.shadowBlur=0;
  for(let d of [-1,1]){
    c.save();c.scale(d,1);
    line(48,24,112,24,gradientH(48,0,112,0,hudGold,'#ffebc400'),1);
    diamondH(52,24,6,hudGold);diamondH(60,24,4,hudGold,true);c.restore();
  }
  c.shadowColor='#000';c.shadowBlur=4;c.shadowOffsetY=1;
  typeH(0,23,arenaH().name,26,'#ffe3a8','center',faceFont,false);
  typeH(0,48,battleH.solo?'单　练':'第 '+'壹贰叁'[battleH.round]+' 场',12.8,'#fff1c8','center');
  c.restore();
}
function comboH(){
  if(chainTime<=0||chain<2)return;
  const since=clock-battleH.hitAt,impact=softMotion?0:Math.pow(clamp(1-since/.21,0,1),2);
  const weight=chain>=8?'#ffd66e':chain>=5?'#ffba61':'#ffedb9';
  c.save();c.globalAlpha=clamp(chainTime*3.3,0,1);
  c.translate(74,135);c.rotate(-.097);
  c.scale(1+impact*.33,1+impact*.33);
  inkH(-104,-32,177,73,'#16201cda');
  for(let i=0;i<11;i++){
    const u=randomH(i+2);ellipse(49+u*22,randomH(i)*56-31,.6+2.2*u,.6+1.5*u,'#261e15a0');
  }
  c.save();c.transform(1,0,-.16,1,0,0);
  c.shadowColor='#860b06';c.shadowOffsetX=1;c.shadowOffsetY=2.5;
  typeH(-19,0,chain,chain>9?45:54,weight,'center',digitFont);c.restore();
  typeH(7,3,'连击',22,weight,'left',faceFont,false);
  streakH(-43,28,92,1.8,'#63402e');streakH(-43,28,92*clamp(chainTime/linkTime(),0,1),1.8,'#f6b752');
  c.restore();
}
function actionH(){
  const b=battleH,seal=sealText&&clock-sealText.at<.82?sealText.label:'';
  const hit=b.captionUntil>clock?b.caption:seal;
  if(!hit)return;
  const a=b.captionUntil>clock?b.captionUntil-clock:.82-clock+sealText.at;
  c.save();c.translate(960,119);c.rotate(.049);c.scale(-1,1);c.globalAlpha=clamp(a*5,0,1);
  const w=Math.max(150,hit.length*23+52);inkH(-10,-20,w,40,'#8a2119ed');
  c.scale(-1,1);
  typeH(-w/2+13,0,hit,22,'#ffedba','center',faceFont,false);
  c.restore();
}

const hudXH=f=>(screenH(f)-battleH.offset)*battleH.zoom;
const hudWorldYH=y=>battleH.pivot+(sightY(y)-battleH.pivot)*battleH.zoom;
const hudYH=(f,h)=>hudWorldYH(f.y-(h+f.z)*depth(f.y));
function rankAuraH(f,x,y,s){
  c.save();c.translate(x,y);
  const warm=openHoldsH(f);
  if(!f.boss){
    ellipse(0,-2,32*s,7,warm?'#ffb32d59':'#39140fa1');
    ellipse(0,-2,34*s,7,warm?'#ffdf72':'#e59742',false,warm?2:1);
    if(warm){
      const offset=softMotion?0:(live*33)%46;
      for(let i=0;i<7;i++){
        const z=(offset+i*17)%46;
        diamondH((i%2?1:-1)*(24+i*2.7),-z-4,2+i%3,'#ffda78');
      }
    }
  }else{
    ellipse(0,-2,44*s,9*s,'#7cdaff38');
    ellipse(0,-2,44*s,9*s,'#fad893b5',false,1.1);
    const a=f.a;
    if(a&&!a.form3&&!a.did){
      const q=clamp(a.t/a.wind,0,1);
      if(a.ring){
        ellipse(0,0,156,67,'#ff302e55');
        ellipse(0,0,156*q,67*q,'#ffcc7c',false,2.4);
      }else if(a.fan){
        for(const slope of [-.24,0,.24]){
          const d=f.dir*465;
          line(0,0,d,465*slope,'#c43c3796',6);
          line(0,0,d*q,465*slope*q,'#ffde92',1.9);
        }
      }else{
        ellipse(f.dir*56,0,70,37,'#e3494046');
        line(0,0,126*f.dir*q,0,'#ffe491',2.4);
      }
    }
  }
  c.restore();
}
function smallBar3(f,pos,taken){
  if(f.rank!=='regular'||f.dying||f.hp<=0||f.flight)return;
  const x=clamp(pos,24,936),m=lifeH(f);
  const h=f.held?98:f.embed?111:f.knock>0&&f.z<5?68:actorHeight[f.kind]+(f.a?.id==='cleave'?30:0);
  let y=Math.max(102,hudYH(f,h)-13);
  for(const other of [player,...foes]){
    if(other===f||other.dying||other.held||other.flight||abs(x-hudXH(other))>40)continue;
    const top=hudYH(other,other.rank==='elite'?137:actorHeight[other.kind]);
    if(y>=top-8&&y<=hudYH(other,0)+5)y=top-13;
  }
  for(let i=0;i<5;i++){
    const over=taken.find(([u,v,r,tall])=>abs(u-x)<r+22&&y>=v-tall-4&&y<v+5);
    if(!over)break;
    y=over[1]-over[3]-6;
  }
  y=Math.round(Math.max(100,y));taken.push([x,y+3,22,6]);
  c.save();c.translate(Math.round(x),y);
  const w=38;
  rect(-20,-3,40,6,'#1b1314c9');
  rect(-19,-2,w,4,'#432728');
  rect(-19,-2,w*m.ghost/f.max,4,'#f8cb80');
  rect(-19,-2,w*f.hp/f.max,4,'#e65539');
  rect(-19,-2,w*f.hp/f.max,1.15,'#ffb683');
  line(-20,-2,-20,2,'#d7bd85',1);line(20,-2,20,2,'#d7bd85',1);
  c.restore();
}
function floatingH(){
  const px=hudXH(player),py=hudYH(player,actorHeight.hero);
  const taken=[];
  if(!lab.grip&&!player.a&&!player.stun&&player.z<1&&!player.toss){
    c.save();c.translate(px,py-12+Math.sin(ambient*4)*(softMotion?0:1.75));
    poly([-7,-5,0,4,7,-5,0,-3],'#312514');
    poly([-7,-7,0,2,7,-7,0,-5],'#ffda78');c.restore();
    taken.push([px,py-4,38,30]);
  }
  for(const f of livingH()){
    if(f.flight)continue;
    const pos=hudXH(f);
    if(pos<0||pos>960){
      c.save();c.translate(pos<0?8:952,clamp(hudYH(f,50),163,441));c.scale(pos<0?1:-1,1);
      poly([0,0,12,-8,12,8],'#fdb957');c.restore();continue;
    }
    if(f.rank==='regular'){smallBar3(f,pos,taken);continue}
    if(!openHoldsH(f))continue;
    const x=clamp(pos,24,936);
    let y=Math.max(124,hudYH(f,123)-22);
    if(Math.abs(x-px)<47)y=Math.min(y,py-49);
    c.save();c.translate(x,y);
    const scale=softMotion?1:1+.36*clamp((f.opening-live-breakTimeH+.16)/.16,0,1);
    c.scale(scale,scale);
    c.shadowColor='#221608';c.shadowBlur=6;
    diamondH(0,0,28,'#ffd77b');diamondH(0,0,25,'#4d2013');c.shadowBlur=0;
    typeH(0,0,'破',21,'#ffe8a0','center',faceFont,false);
    c.lineWidth=2;c.strokeStyle='#ffdd75';c.beginPath();
    c.arc(0,0,22,-Math.PI/2,TAU*(f.opening-live)/breakTimeH-Math.PI/2);c.stroke();
    c.restore();taken.push([x,y+21,24,44]);
  }
  return taken;
}
function damageH(taken){
  for(const l of labels){
    const x=clamp((proj(l.x,l.y+95)-battleH.offset)*battleH.zoom,30,930);
    let y=Math.max(99,hudWorldYH(l.y));
    const floor=(x<157&&chainTime>0&&chain>1||x>793&&(battleH.captionUntil>clock||sealText&&clock-sealText.at<.82))?190:99;
    y=Math.max(floor,y);
    for(let i=0;i<6;i++){
      const conflict=taken.find(([u,v,r,tall])=>abs(u-x)<r+18&&y>v-tall-12&&y<v+16);
      if(!conflict)break;
      const above=conflict[1]-conflict[3]-14;
      y=above<floor?conflict[1]+18:above;
    }
    taken.push([x,y+5,18,12]);
    c.save();c.globalAlpha=clamp(l.t*3.4,0,1);
    word(x,y,l.s,l.size+1,l.color,'center');c.restore();
  }
}
function messageH(){
  const b=battleH,g=lab.grip,p=player,ms=heldMsA();
  const pin=foes.find(f=>f.embed&&!f.dying);
  if(g){
    const wall=wallA(p,vectorA()),n=g.count;
    const act=n>=3?'三击已满':n?blowsA2[n-1]:'抓牢';
    return [act+'  '+n+'/3　'+(n<3?'J 连打　':'')+'K '+(wall?'摔向'+wall:'摔出')+'　空格 松手',1-g.age/2.4];
  }
  if(ms>=0)return ms<lab.threshold?['松手抓头　·　按住蓄气',ms/lab.threshold]:
    [p.qi<55?'气不足 55':p.ranged>0?'气功恢复中':'松手发波　·　气功波',(ms-lab.threshold)/(1000-lab.threshold)];
  if(pin)return [targetA(true)===pin?'J 破墙重击　·　长按 L 气功破墙':'走近被嵌住的对手　按 J 补击',pin.pinned/5];
  if(openHoldsH(b.leader)){
    return [closeHoldsH(p,b.leader)?'破绽已现　·　轻按 L 抓头':'破绽已现　·　面向教头靠近按 L'];
  }
  if(hasWind(p))return ['借风　·　J 穿心　 K 挑空'];
  if(b.hintUntil>clock)return [b.hint];
  if(readyH()&&b.solo)return [b.round===1?'回车开打。避开整套铁杆，见「破」字贴身按 L。':'回车开打。上下走位躲掠江，金圈收拢前离开落点。'];
  if(readyH())return [arenaH().tip];
  return null;
}
function promptH(){
  const msg=messageH();if(!msg)return;
  const [label,progress]=msg;
  c.save();
  const idle=readyH();
  const w=Math.min(560,Math.max(233,label.length*15+61));
  const y=idle?470:player.y>425||$('pad').hidden===false?118:472;
  c.translate(480,y);
  inkH(-w/2,-18,w,38,'#102525e6');
  typeH(0,0,label,15.2,hudPaper,'center');
  for(const d of [-1,1])diamondH(d*(w/2-23),0,5,hudGold,true);
  if(progress!=null){
    const n=w*.72;streakH(-n/2,14,n,1.8,'#442e22');
    streakH(-n/2,14,n*clamp(progress,0,1),1.8,progress<.18?'#f56942':hudGold);
  }
  c.restore();
}
function renderHudH(){
  c.save();c.setTransform(cv.width/960,0,0,cv.height/540,0,0);
  const b=battleH,f=targetH(),injured=clamp(1-(clock-lifeH(player).since)/.32,0,1);
  const edge=gradientH(0,0,0,540,'#101715a3','#0e140e00','#0e140e00','#0e140e00','#0e140e00','#10161508','#0c1513d4');
  rect(0,0,960,540,edge);
  if(injured>0&&!softMotion){
    c.save();c.globalAlpha=.38*injured;
    rect(0,0,960,540,gradientH(0,0,960,0,'#ef4e2a','#70160c00','#70160c00','#70160c00','#ef4e2a'));c.restore();
  }
  heroPlateH();enemyPlateH(f);districtH();comboH();actionH();
  damageH(floatingH());
  if(!b.intro&&(!b.brief||lab.grip||heldMsA()>=0||openHoldsH(f)))promptH();
  if(b.intro)drawEntranceH(b.intro.t);
  c.restore();
}
