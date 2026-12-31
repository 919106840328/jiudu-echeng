// Adventure adapter. Save data contains only the existing learned-book and slot
// values. Pairs, buffered inputs, holes and flight belong to this visit.
const grappleState = {
  grip:null, input:null, scars:[], debris:[], pops:[],
  vector() {
    const axis=(a,b,c,d,stick)=>Math.sign(+(down[a]||down[b]||0) - +(down[c]||down[d]||0) + (abs(stick)>.36?stick:0));
    return {x:axis('KeyD','ArrowRight','KeyA','ArrowLeft',ax),
      y:axis('KeyS','ArrowDown','KeyW','ArrowUp',ay)};
  },
  report(key,name,ms,failed) {
    if(!failed)return;
    const closed=foes.some(f=>f.rank==='elite'&&!f.dying&&!f.embed&&
      abs(f.x-player.x)<100&&abs(f.y-player.y)<38&&!adventureGrip.street?.open(f));
    if(closed&&name.startsWith('抓空'))note('教头架势未破，正踢或避开棍招再按 L。',1.4);
    else note(name.startsWith('抓空')?'贴近普通敌人再抓，首领无法被抓。':name,1.25);
  },
  reach:data.grab[2],
  damage(...args){applyDamage(...args);},
  throwDamage:()=>Math.round(data.grab[4]*(1+.06*tune(0))),
  follow(){moves.push({k:'KeyJ',t:clock,qi:false});},
  onDrop(g){moves=moves.filter(m=>m.pair!==g);},
  onCatch(){
    if(grappleState.grip.f.cargo)streetCargo.drop(grappleState.grip.f);
    if(grappleState.grip.f.rank==='elite')grappleState.grip.f.opening=0;
    if(typeof schoolLessonCatch==='function')schoolLessonCatch(grappleState.grip.f);
    // Convert commands issued within the four-frame startup, in input order.
    const queued=moves;
    moves=[];
    for(const m of queued) queueGrip(m.k,m.dir);
  }
};
const gripBook = moveKeys[5].indexOf('grab');
const dodgeBook = moveKeys[5].indexOf('dodge');
// The dojo keeps its single-skill trials. Every adventure save starts with 5-2.
function usesGripControls() {
  return !dojo && known(5,gripBook);
}
function heldArt() {
  const skill=moveKeys[5][equippedIndex(5)];
  if(skill!=='grab')return skill;
  // Old saves may still have the permanent ability in the hold slot.
  return ['beam','orb'].find(k=>known(5,moveKeys[5].indexOf(k))) || 'parry';
}
function displayedArt(slotIndex){
  return slotIndex===5 && usesGripControls() ? moveKeys[5].indexOf(heldArt()) : equippedIndex(slotIndex);
}
function queueGrip(k,dir=grappleState.vector()){
  const g=grappleState.grip;
  if(k==='KeyL')return;
  if(streetStall.active)down[k]=false;
  if(k==='Space') {moves=[];releaseGripA();return;}
  const pending=moves.find(m=>m.pair===g && m.type==='throw');
  if(pending){
    if(k==='KeyJ')pending.follow=true;
    return;
  }
  if(k==='KeyJ' && g.count+moves.filter(m=>m.pair===g && m.type==='beat').length>=3)return;
  moves.push({k,t:clock,dir,pair:g,key:k.slice(3),type:k==='KeyK'?'throw':'beat'});
}
function gripKey(k){
  const s=grappleState,p=player;
  if(p.cargo&&streetCargo.key(k))return true;
  if(streetStall.active&&furniture71.key(k))return true;
  if(streetStall.active&&k==='KeyJ'&&p.toss&&foes.some(f=>cab71.buffer(f))){
    down[k]=false;return true;
  }
  if(s.grip){
    if(k==='KeyL' && adventureGrip.school?.enabled()){
      s.input={start:performance.now(),palm:s.grip,used:false};return true;
    }
    if(s.input)s.input.used=true;
    queueGrip(k);return true;
  }
  if(!s.input && adventureGrip.school?.queue(k))return true;
  if(k==='KeyJ'){
    const flying=foes.find(f=>f.flight?.wall && f.flight.d===p.dir);
    if(flying){flying.flight.follow=true;return true;}
  }
  if(k==='KeyL'){
    if(!usesGripControls() || p.z>0 || p.stand || lake)return false;
    if(!s.input && p.hp && p.stun<=0) s.input={start:performance.now(),used:false,
      face:s.vector().x,front71:streetStall.active&&targetA(false,true),seat10:streetStall.active&&furniture71.nearby()};
    return true;
  }
  if(s.input && !s.input.used){
    s.input.used=true;
    const cancelsParry=p.qiHold?.parry && p.a?.kind==='parry';
    if(p.qiHold?.charge || cancelsParry)endQiHold(p);
    if(k==='Space'){
      if(!known(5,dodgeBook) && equippedIndex(5)!==dodgeBook){
        note('学会闪身后可按 L + 空格。',1.2);return true;
      }
      if(cancelsParry)p.skill=0;
      moves=[{k:'dodge',dir:s.vector(),t:clock}];
    }else moves=[{k,qi:true,t:clock}];
    return true;
  }
  if(s.input || p.a?.kind==='grab' || moves.some(m=>m.k==='grab')){
    if(moves.length<5)moves.push({k,t:clock,qi:false,dir:s.vector()});
    return true;
  }
  return false;
}
function gripHold(p){
  const s=grappleState, press=s.input;
  if(!press)return;
  const released=!down.KeyL && !heldQi;
  if(released)s.input=null;
  if(press.used || p.stun>0 || p.z>0 || !p.hp)return;
  const elapsed=performance.now()-press.start;
  if(press.palm){
    if(released&&elapsed+1e-6>=200&&s.grip===press.palm)
      moves.push({k:'palm',t:clock,pair:press.palm,ms:elapsed});
    return;
  }
  if(elapsed+1e-6<200){
    if(released){
      const dock=streetScenery.dock(),face=s.vector().x||(dock&&press.face)||p.dir;
      if(streetStall.active&&press.seat10&&!press.front71&&!p.a&&!(p.toss>0)&&!moves.length&&!targetA(false,true)&&furniture71.take(p,press.seat10))return;
  if(!dock||!streetCargo.tryLift(p,face))moves=[{k:'grab',t:clock,face,front71:press.front71,seat10:press.seat10}];
    }
    return;
  }
  if(press.started)return;
  if(!normalOpenA(p.a))return;
  press.started=true;
  const kind=heldArt();
  if(!qiCost[kind] && kind!=='parry')press.used=true;
  if(p.a?.normal){reward(p.a);p.a=null;}
  startQiKey(kind);
  if(p.qiHold?.charge&&adventureGrip.school?.enabled())p.qiHold.since=press.start;
}
function gripAction(p,m){

  if(streetStall.active&&p.a?.prop71==='throw'&&m.k==='KeyJ'&&!m.qi&&!m.pair){
    const a=p.a;
    if(!a.sent&&a.wind-a.t>.104)return true;
    if(m.prop71)delete m.prop71;
    m.t=clock;
    if(!a.sent||a.t-a.wind<(a.o.kind==='table'?.171:.145))return false;
    p.a=null;
  }
  if(streetStall.active&&(streetStall.state.carry||m.prop71))return furniture71.act(p,m);
  if(m.pair){
    if(m.pair!==grappleState.grip)return true;
    if(m.k==='palm')return adventureGrip.school.palmStrike(m.pair,m);
    const used=gripActA(m);
    if(used)adventureGrip.school?.afterGrip(m);
    return used;
  }
  if(clock-m.t>.295)return true;
  if(p.toss>(action21.toss.end-action21.toss.link)/60+1e-6)return false;
  const used=adventureGrip.school?.action(p,m);
  if(used!=null)return used;
  const pin=m.k==='KeyJ' && !m.qi && !p.z && targetA(true);
  if(!pin && m.k!=='grab' && m.k!=='dodge')return null;
  if(p.z || p.stand || !normalOpenA(p.a))return false;
  if(p.a)reward(p.a);
  p.combo=0;p.wind=null;
  if(m.k==='dodge'){
    if(p.skill>0){note('闪身恢复中',.8);return true;}
    p.skill=0;attack('dodge');p.skill=holdSkillCd.dodge;
    if(!p.a.evasion)p.a.step=m.dir.y?{x:0,y:m.dir.y}:{x:m.dir.x||-p.dir,y:0};
    return true;
  }
  p.dir=pin?sign(pin.x-p.x)||p.dir:m.face;
  if(streetStall.active&&!pin)streetStall.faceGrab(p,m);
  if(streetStall.active&&!pin&&!m.front71&&m.seat10&&!targetA(false,true)&&furniture71.take(p,m.seat10))return true;
  attack('grab');
  if(streetStall.active&&m.front71)p.a.foe10=true;
  if(pin)Object.assign(p.a,{finish:pin,wind:action21.finish.contact/60,
    dur:action21.finish.end/60,fromX:p.x,fromY:p.y});
  else cue23('swing',.13,1.31);
  return true;
}
function gripTick(p,dt){
  p.toss=Math.max(0,(p.toss||0)-dt);
  if(grappleState.grip)beatA2(grappleState.grip,dt);
  settleA2(dt);tickPops21(dt);
}
function gripMove(p,g,x,y,dt){
  if(p.toss>.10 && p.stun<=0){p.x=x;p.y=y;p.dir=p.turnDir;}
  if(grappleState.grip)dragGrip(p,g,x,y,dt);
  adventureGrip.school?.advanceStride(x,y,dt);
}
function gripInjury(car,from) {
  adventureGrip.school?.reset(player);
  const foe=foes.find(f=>f.a && abs(f.x-from)<1);
  cue23(car?'slam':foe?.kind==='stick'?'elbow':foe?.kind==='shade'?'kick':'jab',.43,.93);
  if(foe?.kind==='stick')cue23('wood',.21,1.38);
  if(grappleState.grip || grappleState.input || player.toss || player.a?.kind==='grab')moves=[];
  interruptGrip();grappleState.input=null;
  if(player.qiHold)endQiHold();
}
function resetGrip(){
  adventureGrip.arts?.reset();
  adventureGrip.school?.reset(player);
  cancelGripInput();
  releaseGripA();
  if(player){player.toss=0;player.boxCast=player.gripCast=null;}
  for(const f of foes){
    if(f.flight || f.embed || f.exit21){
      Object.assign(f,{flight:null,embed:null,exit21:null,crater:null,pinned:0,returnLane:0,
        z:0,vz:0,vx:0,knock:0,stun:0,fallSound:false});
    }
    f.reacting=null;
  }
  grappleState.pops=[];grappleState.debris=[];grappleState.scars=[];
}
function cancelGripInput(){
  adventureGrip.school?.cancel();
  grappleState.input=null;
  if(player?.qiHold)endQiHold(player);
  quiet23();
}
function gripFigure(f){
  if(f.embed){
    if(f.rank==='elite'){
      c.save();craterOriginA2(f.crater);pinnedBody21(f,f.crater);c.restore();
    }else embeddedA2(f);
    return true;
  }
  if(f.flight&&!f.flight.free)return true;
  return f!==player&&!!f.held;
}
function gripPose(f,info){
  if(streetStall.active&&furniture71.pose(f))return true;
  if(f.flight)flightFigureA2(f);
  else if(f.exit21 || f.reacting)recoilPose21(f,info);
  else if(f===player && f.stun<=0 && (grappleState.grip || (f.toss>0 && !f.a) || f.a?.kind==='grab'))
    shouldersA2(f,info);
  else return false;
  return true;
}
// The single lower paper strip carries transient controls. Never obscure a
// face, sign or traffic warning with a second world-space prompt.
function gripCue(){
  const p=player,g=grappleState.grip,press=grappleState.input;
  const stall=streetStall.active&&streetStall.state;
  if(schoolTrial?.auto||grappleState.review||p.stun>0)return;
  if(stall&&vehicle?.phase71==='burn'&&wreck71.risk(vehicle,p))
    return ['退出火圈　·　往店檐下走'];
  if(vehicle?.warning&&!vehicle.warning.pulse&&trafficPatrol.inside(p,vehicle.warning))
    return [g?'空格松手　·　避开警灯':'收招　·　离开警戒圈'];
  if(p.cargo||stall?.carry)return ['J 挥砸　·　方向 + K 投出　·　空格放下'];
  if(g&&press?.palm&&!press.used)return ['松手震掌　·　35 气',(performance.now()-press.start)/200];
  if(g){
    const wall=wallA(p,grappleState.vector());
    return ['J 抓打 '+g.count+'/3　·　K 摔'+wall,1-g.age/2.4];
  }
  if(press&&!press.used){
    const t=performance.now()-press.start;
    const k=heldArt();
    if(t<200)return ['松手抓头',t/200];
    if(p.qiHold?.charge&&p.qiHold.since!=null&&db.inner===2&&schoolRank()>=1&&['beam','triple'].includes(k))
      return [t>=500?'松手 · 叠浪':'蓄力 · 叠浪',(t-200)/300];
    if(p.qiHold?.charge)return ['松手 · '+books[5][2][moveKeys[5].indexOf(k)][0],p.qiHold.t/1.2];
  }
  if(stall?.follow)return ['J 追拳',(stall.follow.until-live)/.86];
  const near=targetA(true);
  const pin=near||foes.find(f=>f.embed&&!f.dying&&abs(f.x-p.x)<300);
  if(pin){
    const rack=pin.crater?.streetRack;
    const name=rack?'断绳':pin.crater?.stall71?'破板':'破墙';
    return [(near?'J ':'靠近按 J ')+name+'重击',pin.pinned/(rack?3.6:5)];
  }
  if (p.a?.perched) return ['J 续追　·　S＋K 直劈'];
  if (p.wind?.tideFoot && hasWind(p)) return ['松 L　·　J 还掌　·　K 挑月'];
  return adventureGrip.school?.hint();
}
// Extraction of the old battle engine for standalone studies leaves this null.
adventureGrip={key:gripKey,hold:gripHold,act:gripAction,tick:gripTick,move:gripMove,
  injury:gripInjury,reset:resetGrip,cancel:cancelGripInput,figure:gripFigure,pose:gripPose,overlay:debrisA2,
  get grip(){return grappleState.grip;}};
