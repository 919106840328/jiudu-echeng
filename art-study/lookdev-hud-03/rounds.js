'use strict';
// A single street-sized training floor, with three different pieces of scenery.
// The name of the scene is only changed during painting, so no story spawns,
// map exits, road events or tower progression can enter a round.
const stagesH=[
  {name:'过早街',key:'street',subtitle:'街斗 · 三名小兵',x:453,y:356,zoom:1.16,
    foes:[['stick',64,0,1.1],['paper',324,57,2.5],['paper',-297,26,3.55]],
    tip:'轻按 L 抓头，J 连打三下，按 W + K 摔进后景。'},
  {name:'晒衣巷',key:'alley',subtitle:'精英 · 铁杆教头',x:425,y:360,zoom:1.13,
    foes:[['stick',65,0,.68,'elite'],['paper',-292,61,3.6],['shade',347,-34,4.6]],
    tip:'K 正踢破势，见「破」按 L。按回车开打可等教头先出招。'},
  {name:'黄鹤楼',key:'tower',subtitle:'首领 · 守楼鹤影',x:450,y:390,zoom:1.08,
    foes:[['crane',241,0,.65,'boss'],['paper',64,0,1.31],['paper',-320,-40,3.8]],
    tip:'抓纸面撞鹤影。避开青色冲线，见金圈及时离开。'}
];
const battleH={
  round:0,run:null,lastHit:null,hitAt:-9,modeBeforePause:'ready',
  zoom:1,offset:0,completed:new Set(),best:[0,0,0],hint:'',hintUntil:0,
  caption:'',captionUntil:0,brief:false
};
const arenaH=()=>stagesH[battleH.round];
const livingH=()=>foes.filter(f=>!f.dying&&f.hp>0);
const screenH=f=>proj(f.x,f.y);
const gravityH=()=>clamp(screenH(player)-480/battleH.zoom,0,960-960/battleH.zoom);
// Show the eaves on the back lane. Follow a step toward the foreground
// without letting the controls hide the player's feet.
const pivotH=()=>315+210*clamp((player.y-360)/134,0,1);
const readyH=()=>lab.state==='ready';
const endedH=()=>lab.state==='won'||lab.state==='lost';
function lifeH(f){
  return f.meterH??=( {hp:f.hp,ghost:f.hp,since:-10} );
}
function healthH(f,dt){
  const m=lifeH(f);
  if(f.hp<m.hp){m.ghost=Math.max(m.hp,m.ghost);m.since=clock;}
  m.hp=f.hp;
  if(clock-m.since>.15)m.ghost=Math.max(f.hp,m.ghost-f.max*dt*1.35);
}
function setRoundH(index,solo=false){
  const b=battleH,stage=stagesH[index];
  b.solo=solo&&index>0;
  b.round=index;lab.roster=stage.foes[0][0];resetA('back');
  // start with the supplied opponent and add the rest of the cast
  scene={...world.street,road:false};
  Object.assign(player,{x:stage.x,y:stage.y,dir:1});
  for(const [i,[kind,dx,dy,delay,rank]] of stage.foes.entries()){
    if(b.solo&&i)break;
    const x=player.x+dx,y=player.y+dy;
    const f=i?spawn(kind,x,y):foes[0];
    Object.assign(f,{x,y,dir:-Math.sign(dx),cd:delay});
    f.rank=rank||'regular';
    if(rank==='elite')Object.assign(f,{max:156,hp:156,opening:0});
    if(rank)Object.assign(f,{turn3:0,recover3:0,red3:false});
    lifeH(f);
  }
  lifeH(player);
  lab.total=foes.length;
  bits=[];boxes=[];doors=[];drops=[];courier=vehicle=null;
  cam=clamp(player.x-480,0,scene.width-960);
  Object.assign(b,{run:{peak:0,damage:0,hits:0,pins:0,breaks:0,catches:0},hitChain:0,
    lastHit:null,hitAt:-9,hint:'',hintUntil:0,caption:'',captionUntil:0,zoom:stage.zoom});
  b.pivot=pivotH();
  b.offset=gravityH();
  b.leader=foes.find(f=>f.rank!=='regular');
  b.intro=index===2&&!b.solo?{t:0}:null;
}
onChainHit=function(a,f){
  const b=battleH;
  b.lastHit=f;b.hitAt=clock;
  b.run.hits++;b.run.peak=Math.max(chain,b.run.peak);
  if(!b.solo)b.best[b.round]=Math.max(chain,b.best[b.round]);
};
const reportH=recordA;
recordA=function(key,name,ms,bad){
  reportH(key,name,ms,bad);
  if(bad&&key==='L'&&name.startsWith('抓空'))name=failedGripH(name);
  if(bad){battleH.hint=name;battleH.hintUntil=clock+1.05;}
};
lab.report=recordA;
const hitWallH=wallImpactA2;
wallImpactA2=function(f,smash){
  hitWallH(f,smash);
  if(smash)battleH.run.breaks++;else battleH.run.pins++;
  battleH.caption=smash?'破墙重击':f.embed==='后景'?'摔入后景':'摔入'+f.embed;
  battleH.captionUntil=clock+.84;
};
function stepH(dt){
  if(lab.state!=='play')return;
  const b=battleH,old=foes.slice();
  stepA(dt);
  for(const f of old){
    b.run.damage+=Math.max(0,lifeH(f).hp-f.hp);
    healthH(f,dt);
  }
  healthH(player,dt);
  b.offset+=(gravityH()-b.offset)*Math.min(1,dt*9.5);
  b.pivot+=(pivotH()-b.pivot)*Math.min(1,dt*12);
  if(lab.state==='won'&&!b.solo)b.completed.add(b.round);
}
function targetH(){
  const f=battleH.leader;
  return f&&!f.gone&&(!f.dying||f.dying>.26)?f:null;
}
// Keep the combat projection and screen-space HUD independent.
function transformH(){
  const b=battleH;
  c.translate(0,b.pivot);c.scale(b.zoom,b.zoom);c.translate(-b.offset,-b.pivot);
}
const cameraH=camImpulse;
camImpulse=function(){
  transformH();
  cameraH();
};
signs=()=>{};
stageScenery=()=>{
  const f=battleH.leader;
  if(f?.a?.form3&&!f.dying)telegraph3(f);
};
const sceneryH=background;
background=function(){
  const host=zone;
  try {zone=arenaH().key;sceneryH();}
  finally {zone=host;}
};
fighter=function(f){
  const h=f===player,x=screenH(f),y=sightY(f.y),s=depth(f.y);
  if(f.embed)return embeddedA2(f);
  if(f.held||(f.flight&&!f.flight.free)||x< -145||x>1105)return;
  if((f.boss||f.rank==='elite')&&!f.dying&&!f.flight)rankAuraH(f,x,y,s);
  if(f.boss&&battleH.intro&&!softMotion)return descendH(f,x,y,s,battleH.intro.t);
  if(f.a?.move&&!f.a?.form3)return rivalA2(f);
  if(h){
    ellipse(x,y-2,33*s,7.3*s,'#20171177');
    ellipse(x,y-2,32*s,7*s,'#ffe297bb',false,1.25);
    baseA.fighter(f);
    const ms=heldMsA();
    if(ms>=0&&!lab.grip){
      const q=clamp((ms-lab.threshold)/(1000-lab.threshold),0,1);
      const px=x+f.dir*39*s,py=y-62*s;
      c.save();c.globalAlpha=.78;
      pool(px,py,14+23*q,ms>=lab.threshold?jade:gold);
      if(ms>=lab.threshold)for(let i=0;i<3;i++){
        const a=ambient*6+i*TAU/3;
        slash(px,py,13+q*12,a,a+1.5,jade,2,1);
      }
      c.restore();
    }
    return;
  }
  c.save();c.translate(x,y);c.scale(s,s);
  if(f.dying)c.globalAlpha=clamp(f.dying*4.2,0,1);
  if(f.glow>0)c.translate((f.recoil||-f.dir)*f.glow*38,0);
  const info=pose(f);
  fighterPose(f,info);
  if(f.glow>0){
    c.globalCompositeOperation='lighter';c.globalAlpha*=.45;
    fighterPose(f,info);
  }
  c.restore();
};
// Bring sparks and fragments through the same view transform as the combatants.
const drawWorldH=draw;
draw=function(){
  // Draw numbers in screen space, after reserving the attack telegraphs.
  const pendingLabels=labels;
  labels=[];
  try {drawWorldH()} finally {labels=pendingLabels}
  if(mode==='play')renderHudH();
};
hud=function(){
  c.save();transformH();debrisA2();c.restore();
};
