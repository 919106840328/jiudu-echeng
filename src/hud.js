// Headlamps reveal traffic lanes without a separate icon layer.
function paintLight(r) {
  if (r.hit.has(player.id)) return;
  const { d, eta } = approaching(r);
  if (d < 0 || eta > 2.95) return;
  const s = r.d > 0 ? 0 : 960,
    off = proj(r.x + r.d * (r.w * 0.5 - 4), r.y);
  const x = r.d > 0 ? Math.max(s, off) : Math.min(s, off),
    y = sightY(r.y);
  const blue = r.type === 2 && Math.sin(ambient * 9) > 0;
  const a = clamp((3 - eta) * 0.44, 0.11, 0.9) * (r.brake === 'wait' ? 0.28 : 1);
  c.save();
  c.translate(x, y);
  c.scale(r.d, 1);
  c.globalAlpha = a;
  c.globalCompositeOperation = 'lighter';
  const rgb = r.type === 2 ? (blue ? '69,158,240' : '235,77,44') : r.type === 3 ? '247,220,167' : '247,181,99';
  const g = c.createLinearGradient(-4, 0, 232, 0);
  g.addColorStop(0, 'rgba(' + rgb + ',.64)');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  for (let n of [-1, 1]) {
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-4, n * 10 - 6);
    c.lineTo(235, n * 10 - 26);
    c.lineTo(235, n * 10 + 21);
    c.lineTo(-4, n * 10 + 5);
    c.fill();
    ellipse(0, n * 9, 12, 5, 'rgba(' + rgb + ',.95)');
  }
  if (eta < 0.65 && abs(player.y - r.y) <= r.lane)
    ellipse((proj(player.x, player.y) - x) * r.d, player.y - r.y, 62, 11, 'rgba(' + rgb + ',.29)');
  c.restore();
}
// Coins and XP remain in the ledger. Only a level change gets a brief mark.
let statement=null;
function incomePulse(coins,exp,medals,up){
  if(up)statement={at:clock,level:db.level};
}
function moneySprite(n, x, y, size = 16, stretch = 1) {
  if (!images.charms) return;
  const [l, t, r, b] = rects.charms[n];
  c.drawImage(images.charms, l, t, r - l, b - t, x - size * 0.5 * stretch, y - size * 0.5, size * stretch, size);
}

function lootFlight() {}
function drawLoot(e) {
  const q = e.t / e.life,
    phase = clamp((q - 0.42) / 0.58, 0, 1) ** 2;
  const xx = mix(proj(e.x, e.y), proj(player.x, player.y), phase);
  let yy = mix(sightY(e.y) - e.z, sightY(player.y) - 41 - player.z, phase) - Math.sin(q * Math.PI) * 52;
  c.save();
  c.globalAlpha = clamp((1 - q) * 6, 0, 1);
  moneySprite(e.i, xx, yy, 17 + 7 * (e.i === 15), 0.43 + 0.57 * abs(Math.cos(q * 12)));
  c.restore();
}

const streetHud=(()=>{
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
const poly=(points,color)=>{pathA2(points);c.fillStyle=color;c.fill()};
const meters=new WeakMap();
function lifeH(f){
  let m=meters.get(f);
  if(!m){
    m={hp:f.hp,ghost:f.hp,since:-10,time:clock};
    meters.set(f,m);
  }
  if(f.hp<m.hp){m.ghost=Math.max(m.hp,m.ghost);m.since=clock}
  if(f.hp>m.hp)m.ghost=f.hp;
  m.hp=f.hp;
  if(clock-m.since>.15){
    const dt=Math.max(0,clock-m.time);
    m.ghost=Math.max(f.hp,m.ghost-(f===player?maxHp():f.max)*dt*1.35);
  }
  m.time=clock;
  return m;
}
const openHoldsH=f=>streetBattle.open(f);
const rankNoteH=f=>streetBattle.rankNote(f);
const rankNameH=f=>f.kind==='crane'?'守楼鹤影':f.kind==='cutter'?'裁纸客':'铁杆教头';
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
  const src=isPlayer?images.portrait:f.kind==='crane'?images.craneArt:f.boss?images.masks:images.ironFace;
  const r=isPlayer?37:f.boss?38:29;
  const box=isPlayer?[163,25,687,687]:f.kind==='crane'?[943,0,510,510]:f.boss?cutterBox():[0,0,src?.width,src?.height];
  const hit=clamp(1-(clock-lifeH(f).since)/.21,0,1);
  c.save();c.translate(x,y);
  c.shadowColor='#080c11a8';c.shadowBlur=6;
  ellipse(0,0,r+4,r+4,'#191a16');c.shadowBlur=0;
  c.save();c.beginPath();c.arc(0,0,r-1,0,TAU);c.clip();
  if(src)c.drawImage(src,...box,-r,-r,r*2,r*2);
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
function cutterBox(){
  const [l,t,r,b]=rects.masks[12],side=Math.min(r-l,(b-t)*.52);
  return [(l+r-side)/2,t,side,side];
}
function levelMark(){
  const elapsed=statement?clock-statement.at:10;
  if(elapsed<0||elapsed>2.5||statement.level!==db.level)return;
  const bob=softMotion?0:3.6*Math.sin(elapsed*8);
  c.save();c.translate(82,20-bob);
  c.globalAlpha=clamp((2.5-elapsed)*2,0,1);
  c.shadowBlur=5;c.shadowColor='#351103';
  for(let j=0;j<2;j++){
    poly([-8,2,0,-6,8,2,8,6,0,-1,-8,6],j?'#ffc857':'#fff4ac');c.translate(0,7);
  }
  c.restore();
}
function heroPlateH(){
  const m=lifeH(player),p=player,q=dojo?200:clamp(p.qi,0,200),max=maxHp(),danger=p.hp/max<.28;
  bannerH();
  if(danger){
    c.save();c.globalAlpha=.18+(softMotion?0:.1*Math.sin(ambient*7));
    inkH(-19,8,391,77,'#c22b14');c.restore();
  }
  nameH(103,24,'沈砚');sealH(163,24,'侠');
  typeH(184,24,journey93.active?native94.formName():'Lv. '+db.level,14,hudGold,'left',digitFont);
  typeH(324,24,p.hp+' / '+max,14,danger?'#ffa989':hudPaper,'right',digitFont);
  barH(94,40,235,13,p.hp/max,m.ghost/max,'red');
  for(let i=0;i<2;i++){
    const part=clamp((q-100*i)/100,0,1);
    barH(91+i*91,62,86,7.6,part,0,part>=.999?'aqua':'dim',part===1);
  }
  diamondH(179.5,65.6,6,q>=100?'#ffdc87':'#665242');diamondH(179.5,65.6,3,'#15534e');
  const cost=schoolBattle.cost(heldArt());
  if(cost){
    const x=91+86*cost/100;
    poly([x-3,59,x+3,59,x,63],q>=cost&&p.ranged<=0?'#fff5b4':'#92876a');
  }
  typeH(273,65.5,'气',13.5,'#b2f6d5');typeH(319,65.5,dojo?'∞':Math.floor(q),13,'#caffea','right',digitFont);
  const ratio=db.level===maxLevel?db.carry/160:db.xp/expGoal();
  streakH(93,77,222,1.2,'#0e1517');
  if(ratio>0)streakH(93,77,222*clamp(ratio,0,1),1.2,'#edc882');
  medallionH(52,47,p,true);levelMark();
}
function enemyPlateH(f){
  if(!f)return;
  const m=lifeH(f),boss=f.boss,w=boss?265:165,edge=boss?92:78;
  const open=openHoldsH(f);
  const fill=streetBattle.fill();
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
    if(f.kind==='crane')streetBattle.plume(start+18,69,.65,-.18,.92);
    line(start+43,69,start+w-85,69,gradientH(start+43,0,end-85,0,'#ffdf929e','#ffdf9212'),.8);
  }
  typeH(end-4,boss?69:64,rankNoteH(f),12.8,open?'#ffeb92':f.a&&!f.a.did?'#ffbb7d':'#ebd4ad','right');
  if(open){
    const t=clamp((f.opening-live)/f.openDuration,0,1);
    rect(end-92,73,87,2,'#7a4824');
    rect(end-92,73,87*t,2,'#ffd982');
  }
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
  typeH(0,23,scene.name,Math.min(25,90/scene.name.length),'#ffe3a8','center',faceFont,false);
  const sub=dojo?'练　功':phase==='last'?'夜　擂':phase==='test'?'第 '+tSpawn+' 阵':schoolRank()>=0?talentNames[db.inner]:'鄂　城';
  typeH(0,46,journey93.active?alley09.label():sub,12.8,'#fff1c8','center');
  c.restore();
}
function comboH(){
  if(chainTime<=0||chain<2)return;
  const since=clock-streetBattle.lastHit(),impact=softMotion?0:Math.pow(clamp(1-since/.21,0,1),2);
  const weight=chain>=8?'#ffd66e':chain>=5?'#ffba61':'#ffedb9';
  c.save();c.globalAlpha=clamp(chainTime*3.3,0,1);
  // Keep the grab instructions legible against the rear left corner.
  const close=proj(player.x,player.y)<260&&player.y<360;
  if(adventureGrip?.arts?.focused()){c.translate(51,195);c.scale(.7,.7)}
  else c.translate(74,close?125:135);
  c.rotate(-.097);
  const scale=close?.82+impact*.1:1+impact*.33;
  c.scale(scale,scale);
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
const hudXH=f=>proj(f.x,f.y),hudYH=(f,h)=>sightY(f.y)-(h+f.z)*depth(f.y);
function smallBar3(f,pos,taken){
  if(f.boss||f.rank==='elite'||f.spar||f.schoolDummy||f.dying||f.hp<=0||f.flight)return;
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
function draw(){
  const foe=streetBattle.leader();
  const fighting=foe||chainTime>0||player.a||foes.some(f=>!f.dying&&abs(f.x-player.x)<337);
  const m=lifeH(player),target=fighting||dojo?1:0;
  const dt=clamp(clock-(m.focusAt??clock),0,.1);
  m.focusAt=clock;
  m.focus=softMotion||m.focus==null?target:mix(m.focus,target,1-Math.exp(-dt*12));
  c.save();
  const scale=.86+.14*m.focus;
  c.translate(3*(1-m.focus),3*(1-m.focus));c.scale(scale,scale);c.globalAlpha=.94+.06*m.focus;
  heroPlateH();c.restore();
  districtH();
  enemyPlateH(foe);
  // Calling out the cutter need not dismiss an existing alley encounter.
  const second=foe?.boss&&foes.find(f=>f.rank==='elite'&&!f.gone);
  if(second){
    // Reserve the rightmost space below the portrait for the live menu button.
    c.save();c.translate(808-960*.82,85);c.scale(.82,.82);enemyPlateH(second);c.restore();
  }
  comboH();
  const taken=labels.filter(l=>l.target!=null&&l.t>.08)
    .map(l=>[proj(l.x,l.y+95),sightY(l.y)+l.size*.6,22,l.size]);
  for(const f of foes){
    const x=hudXH(f);
    if(x>0&&x<960)smallBar3(f,x,taken);
  }
  if(db.guidance&&!fighting&&!race&&!dojo&&!lake){
    const goal=objective();
    if(goal){
      inkH(2,85,Math.min(500,goal.length*12+45),27,'#0d1d1ddb');
      typeH(17,99,goal,12.5,hudPaper);
    }
    if(db.lesson!==-1){
      const [n,action]=tapes[db.lesson];
      word(17,128,'▶ '+n+'　'+action,13,cream);
    }
  }
  return {foe,second};
}
return {draw,diamondH,gradientH,typeH,streakH,randomH,faceFont,poly};
})();
