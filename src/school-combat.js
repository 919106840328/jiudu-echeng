// Combat and skill previews both enter through gripKey / tick. Nothing in
// this module is saved: the loadout is read when an action actually starts.
function schoolTechnique(s,a){
  if(a.schoolArt && a.ultimate)return schoolArtBook[s].super;
  if(a.tideCounter)return '借潮还掌';
  if(a.schoolArt && a.kind==='gate')return '隔山叩';
  if(a.vertical)return '燕停枝';
  if(a.indirect)return '';
  if(s===0){
    if(a.diveThrow||a.wallRam||a.wallBreak||a.thrownId!=null||a.beat)return '擒摔';
    if(a.carry)return '拖撞';
    if(a.rush==='shoulder')return '冲肩';
    if(a.kind==='elbow')return '顶心肘';
    if(a.kind==='shoulder')return '贴山靠';
    if(a.counter&&!a.leg)return '借风反拳';
    if(a.kind==='gate')return '开门炮';
  }
  if(s===1){
    if(a.airCatch)return '空摔';
    if(a.kind==='forge')return '升龙';
    if(a.kind==='rider')return '借势飞踢';
    if(a.turnKick)return '换侧';
    if(a.dropKick)return '下劈';
    if(a.rush==='flying')return '飞踹';
    if(a.kind==='launch'||a.pop)return '挑空';
    if(a.fromAir)return '追空';
    if(a.kind==='swallow')return '翻身剪';
  }
  if(s===2){
    if(a.relay)return '回浪';
    if(a.palm)return '震掌';
    if(a.thrownId!=null)return '摔震';
    if(a.kind==='twist')return '旋风踢';
    if(a.ranged||a.kind==='wave')return '气功';
  }
  return '';
}

const schoolBattle=(()=>{
const rules={
  doubleTap:250,palmCost:35,
  yan:{launch:569,rush:540,pop:476,limit:[4,5,5],drift:.21,assist:425,
    fist:10,kick:12,drop:21,reverse:19,finisher:18},
  iron:{slam:28,heavy:39,reach:77,heavyReach:91,lockout:.74,stop:.113,ram:27},
  tide:{window:3,step:154,extra:7,shock:14,returnHit:18},
  rush:{
    shoulder:{name:'冲肩',kind:'shoulder',wind:.09,active:.19,duration:.44,reach:73,width:34,travel:120,lift:0,damage:19},
    flying:{name:'飞踹',kind:'fly',wind:.113,active:.207,duration:.49,reach:90,width:32,travel:150,lift:39,damage:22}
  },
  pitch:[
    {name:'快摔',range:206,damage:22,cross:12},
    {name:'横掷',range:310,damage:21,cross:24},
    {name:'挑摔',range:78,damage:18,cross:14},
    {name:'重摔',range:242,damage:33,cross:17}
  ],
  grip:[0,6,8,10]
};
const colors=['#ffd092','#a6f0da','#abe2ff'];
const levelNow=()=>dojo||lake?-1:schoolRank();
const enabled=()=>levelNow()>=0;
const state={get form(){return enabled()?db.inner:-1},stride:null,lastPress:null};
const living=()=>foes.filter(f=>!f.gone&&!f.dying&&f.hp>0);
const grounded=f=>!f.held&&!f.embed&&!f.flight&&f.z<12&&f.knock<=0;
const stampForm=(a,source=null)=>Object.assign(a,{style:source?.style??state.form,
  rank:source?.rank??levelNow()});
const schoolAction=(kind,dir,source)=>stampForm({kind,dir,hit:new Set(),falls:new Set(),qi:false,rate:1},source);
function markMove(title,sec=.5){
  if(title.includes('接')||title.includes('追击'))state.hint={title,until:live+sec,style:state.form};
}
function hint(){
  if(!enabled())return;
  const h=state.hint;
  if(h&&h.style===state.form&&live<h.until)return [h.title];
  else if(state.form===2&&player.tideUntil>live)return ['J · 踏浪掌',(player.tideUntil-live)/rules.tide.window];
}
function cancel(){state.stride=state.lastPress=null}
function reset(p){
  cancel();state.hint=null;
  if(!p)return;
  p.chase=p.yanTarget=p.plant=p.landFist=p.tideFoe=null;
  p.glide=p.forgeBonus=p.tideUntil=p.braceUntil=0;
  p.rebounded=false;
}
function cost(k){return state.form===2&&k==='beam'?40:qiCost[k]}
function charge(p,ms){
  const a=p.a;
  if(!a||!['beam','triple'].includes(a.kind))return;
  a.twinWave=a.style===2&&a.rank>=1&&ms+1e-6>=500;
  if(a.kind==='beam'){
    if(a.style===2)p.ranged=.56;
    a.base=Math.round((a.style===2?27:33)*(1+.48*clamp((ms-200)/800,0,1)));
  }
}
const sendShot=launchShots;
launchShots=function(p,a,d){
  sendShot(p,a,d);
  if(a.style!==2||!a.twinWave)return;
  const echo={...a,indirect:true,base:Math.round(a.base*.42),hit:new Set(),falls:new Set()};
  const sh=shots.at(a.kind==='triple'?-2:-1);
  shots.push({...sh,a:echo,hit:echo.hit,wait:.19,echo:1});
};

// The second physical press owns the stride. Repeats, blur, recovery and
// opposing inputs cannot turn a held direction into another rush.
const oppositeKey={KeyW:'KeyS',KeyS:'KeyW',KeyA:'KeyD',KeyD:'KeyA'};
function canRun(){
  const p=player;
  return mode==='play'&&!p.cargo&&!dojo&&!lake&&!grappleState.input&&!moves.length&&!p.a&&!p.z&&p.hp>0&&p.stun<=0&&
    !(p.toss>0)&&!(grappleState.grip?.beat>0);
}
function directionPress(key,t){
  if(grappleState.grip&&(key==='KeyA'||key==='KeyD')&&player.dir!==(key==='KeyA'?-1:1)){
    grappleState.grip.turn={to:-player.dir,at:live};
  }
  if(!canRun()||down[oppositeKey[key]]){state.stride=state.lastPress=null;return}
  if(state.stride)return;
  const l=state.lastPress;
  if(l?.key===key&&l.up&&t>=l.t&&t-l.t<=rules.doubleTap+1e-6){
    state.stride={key,grip:grappleState.grip,time:0,distance:0,frame:0};
    state.lastPress=null;
  }else state.lastPress={key,t,up:false};
}
function advanceStride(x,y,dt){
  const r=state.stride,g=grappleState.grip,p=player;
  if(!canRun()||r&&(!down[r.key]||g!==r.grip)){
    state.stride=state.lastPress=null;return;
  }
  if(!r)return;
  const v=grappleState.vector(),len=Math.max(1,Math.hypot(v.x,v.y));
  const speed=g ? .65 : .7-.4*(1-clamp(r.time/.08,0,1))**2;
  const extra=218*(1+.05*tune(5))*speed*dt/len;
  const before=p.x,back=p.y;
  p.x=clamp(p.x+extra*v.x,g?80:27,scene.width-(g?80:27));
  p.y=clamp(p.y+extra*v.y*.72,scene.min,502);
  const delta=Math.hypot(p.x-x,(p.y-y)/.72);
  const prev=Math.floor(r.distance/72);
  r.time+=dt;r.distance+=delta;r.frame=delta>.01?(Math.floor(r.distance/24)+1)%6:-1;
  if(Math.floor(r.distance/72)!==prev)cue23('step',.21,1.02+prev%2*.06);
  if(!g)return;
  g.f.x+=p.x-before;g.f.y+=p.y-back;
  if(state.form===0&&levelNow()>=1&&r.time>=.085&&
    ((r.key==='KeyA'&&p.x<=133)||(r.key==='KeyD'&&p.x>=scene.width-133)||(r.key==='KeyW'&&p.y<=scene.min+14))){
    const dir={x:r.key==='KeyA'?-1:r.key==='KeyD'?1:0,y:r.key==='KeyW'?-1:0};
    g.ram=true;throwA(dir,'拖撞');state.stride=null;return;
  }
  if(!enabled()||delta<.15||r.distance<16)return;
  g.swept??=new Set();
  for(const f of living()){
    if(f===g.f||f.embed||f.flight||f.z>44||g.swept.has(f.id))continue;
    if(abs(f.x-g.f.x)>44||abs(f.y-g.f.y)>27)continue;
    g.swept.add(f.id);
    const a=Object.assign(schoolAction('grab',p.dir),{carry:true});
    hurtF(f,14,a,285,146,true,p.dir);cue23('elbow',.55,.88);markMove('借人开路');
  }
}
function direction(k,pressed){
  if(!oppositeKey[k])return;
  // A paused or slowed menu demonstration uses its own key time. A human
  // double tap, including in free practice, always uses real milliseconds.
  if(pressed)directionPress(k,schoolTrial?.auto?schoolTrial.frame*1000/60:performance.now());
  else{
    if(state.stride?.key===k)state.stride=null;
    if(state.lastPress?.key===k)state.lastPress.up=true;
  }
}
function queue(k){
  const button=k==='KeyJ'||k==='KeyK',p=player;
  const rush=button&&state.stride&&canRun(),dir=grappleState.vector();
  cancel();
  if(rush){
    moves.push({k:k==='KeyJ'?'shoulder':'flying',dir,t:clock});return true;
  }
  if(!enabled()||moves.some(m=>m.k==='grab')||p.a?.kind==='grab')return false;
  if(k==='KeyL'&&p.z>0&&!p.stand&&state.form===1&&levelNow()>=2&&dir.y>0){
    moves.push({k:'snatch',dir,t:clock});return true;
  }
  if(!button||down.KeyL||heldQi)return false;
  if(k==='KeyJ'&&foes.some(f=>f.flight?.wall&&f.flight.d===p.dir))return false;
  const pursuit=foes.find(f=>f.flight?.pop&&f.flight.d===p.dir&&(f.x-p.x)*p.dir>-40);
  const ahead=pursuit&&!moves.length?action21.toss.impact/60-pursuit.flight.t:
    moves.length===2&&moves.every(m=>m.k==='KeyJ')?.13:0;
  moves.push({k,t:clock+ahead,dir,pursuit,qi:false});
  return true;
}
function afterGrip(m){
  const g=m.pair;
  if(m.type==='beat'&&g.beat>0&&!g.hit)g.lesson=stampForm({});
  if(m.type==='throw'&&m.follow&&g.f.flight?.pop)g.f.flight.pursue=true;
}
function rushAttack(k,v){
  const m=runStyle(k,state.form),p=player;
  if(v.x)p.dir=v.x;
  attack(k==='flying'?'kick':'jab');
  Object.assign(p.a,{kind:m.kind,rush:k,rate:1,base:m.damage,wind:m.wind,dur:m.duration,
    reach:m.reach,width:m.width,dir:p.dir,stepY:v.y,laneOnly:!v.x&&!!v.y});
  p.combo=0;p.chase=null;
  if(m.lift){p.z=.1;p.vz=Math.sqrt(2520*m.lift);p.airUsed=false}
  cue23('swing',.36,k==='flying'?1.18:.84);
  dust(p.x,p.y,p.dir,'#f1d295',8);
}
function moveRush(p,a,dt){
  const m=runStyle(a.rush,a.style),t=a.t+=dt;
  const at=u=>1-(1-clamp(u/(a.wind+m.active+.04),0,1))**1.45;
  let span=(at(t)-at(t-dt))*m.travel*(a.braked?0:a.connected ? .47 : 1);
  // Leave room for the follow-up hand even if the run began at point blank.
  if(!a.connected||a.braked){
    for(const f of living()){
      const gap=(f.x-p.x)*a.dir;
      if(f.held||f.embed||f.flight||f.z>72||gap< -12||abs(f.y-p.y)>a.width)continue;
      span=Math.min(span,Math.max(0,gap-42));
    }
  }
  p.x=clamp(p.x+a.dir*span*(a.laneOnly ? .24 : 1),27,scene.width-27);
  p.y=clamp(p.y+a.stepY*span*(a.laneOnly ? .81 : .43),scene.min,502);
  if(t>=a.wind&&t<a.wind+m.active){
    if(!softMotion&&(!a.ghost||t-a.ghost>.052)){
      a.ghost=t;effects.push({type:'ghost',pose:pose(p),x:p.x,y:p.y,z:p.z,d:a.dir,t:0,life:.125});
    }
    for(const f of living()){
      const dx=(f.x-p.x)*a.dir;
      if(a.hit.has(f.id)||f.embed||f.held||f.flight||dx< -16||dx>a.reach||
        abs(f.y-p.y)>a.width||abs(p.z-f.z)>73)continue;
      a.hit.add(f.id);
      const lock=a.style===0&&a.rush==='shoulder';
      const lift=a.style===1&&a.rush==='flying';
      if(lock||lift)a.braked=true;
      hurtF(f,a.base,a,lock?33:lift?48:a.rush==='flying'?321:250,lift?rules.yan.rush:lock?0:142,!lift&&!lock,a.dir);
    }
  }
  if(t>=a.dur){reward(a);p.a=null;}
}
const normalWindow=normalOpenA;
normalOpenA=a=>a?.rush?!!a.connected&&a.t>=a.wind+.075:
  a?.yan?!a.finalAir&&a.connected&&a.t>=a.wind+.041:normalWindow(a);
function eligibleAir(p){
  return living().filter(f=>!f.boss&&f.rank!=='elite'&&!f.held&&!f.embed&&!f.flight&&f.z>=13&&
    (f.x-p.x)*p.dir>=-18&&abs(f.x-p.x)<100&&abs(f.y-p.y)<33&&abs(f.z-p.z)<71)
    .sort((f,g)=>abs(f.x-p.x)-abs(g.x-p.x))[0];
}
function chaseTarget(){
  const p=player,f=p.chase?.foe;
  if(!f||f.gone||f.dying||f.flight||f.embed||f.z<=5||live>p.chase.until||
    abs(f.x-p.x)>143||abs(f.y-p.y)>40||(f.x-p.x)*p.dir< -13)return;
  return f;
}
function leapAfter(f){
  const p=player;
  p.dir=sign(f.x-p.x)||p.dir;p.chase=null;
  p.z=.1;p.vz=state.form===1?clamp(f.vz+115,418,566):clamp(f.vz+77,335,471);
  p.airUsed=false;p.airCount=0;p.a=null;
  p.vx=p.dir*clamp((abs(f.x-p.x)-56)*5,0,213);
  dust(p.x,p.y,p.dir,'#edcc92',5);cue23('cloth',.28,1.45);
}
function action(p,m){
  const k=m.k,a=p.a,cmd={...m,type:k,dir:m.dir||grappleState.vector()};
  if(m.pursuit?.flight?.pop)return false;
  if(a?.rush){
    if(!normalOpenA(a))return false;
    reward(a);p.a=null;
  }
  if(k==='shoulder'||k==='flying'){
    if(p.z||p.a||p.toss>0)return false;
    rushAttack(k,cmd.dir);return true;
  }
  if(!enabled()||m.qi)return null;
  if(k==='Space'&&p.z>0&&!p.stand&&!p.airStep&&heldArt()==='blink'){
    if(!normalOpenA(p.a))return false;
    if(p.skill>0)return true;
    p.vz=231;p.airStep=true;p.airUsed=false;p.skill=holdSkillCd.blink;
    attack('blink');return true;
  }
  if(k==='grab'&&p.a?.elbowOpen)p.a=null;
  if(k==='KeyJ'&&p.a?.pinned&&targetA(true))p.a=null;
  if(k==='snatch'&&state.form===1&&p.z>0&&a?.kind==='forge'&&a.connected&&a.t*a.rate>=.229)p.a=null;
  if(k==='snatch'&&cmd.dir.y>0&&state.form===1&&levelNow()>=2&&p.z>0&&!p.toss&&!p.airUsed){
    if(!normalOpenA(p.a))return false;
    const f=eligibleAir(p);
    if(f)return snatch(p,f);
    note('空中无可擒目标',.8);return true;
  }
  if(k==='snatch')return true;
  if(k==='KeyJ'||k==='KeyK'){
    if(k==='KeyK'&&['kick','backheel'].includes(a?.kind)&&a.t<a.dur-.073)return false;
    const f=chaseTarget();
    if(f&&!p.z&&normalOpenA(p.a)&&!(p.toss>.1)&&!targetA(true))leapAfter(f);
    if(state.form===1&&p.z>0&&!p.stand){
      if(a?.kind==='forge'&&a.connected&&a.t*a.rate>=.229)p.a=null;
      return startYan(p,cmd);
    }
    if(state.form===2&&!p.z&&k==='KeyJ'&&p.tideUntil>live&&!targetA(true)&&!p.toss&&!hasWind(p)){

      if(startReturnPalm(p,cmd))return true;
    }
    // Allow a direction change on the next confirmed light, never mid-swing.
    if(cmd.dir.x&&normalOpenA(p.a)&&!p.toss)p.dir=cmd.dir.x;
  }
  return null;
}
const plainMove=combat;
combat=function(p,a,dt){
  if(streetStall.active){
    if(a.prop71)return furniture71.move(p,a,dt);
    if(!a.t)streetStall.pursue(p,a);
  }
  if(a.landStep&&a.t<a.wind){
    const step=a.landStep*Math.min(dt,a.wind-a.t)/a.wind;
    p.x=clamp(p.x+step*a.dir,27,scene.width-27);
  }
  if(a.yan)return flyYan(p,a,dt);
  if(a.approach)stepPalm(p,a,dt);
  if(a.rush)return moveRush(p,a,dt);
  if(a.airCatch){
    a.t+=dt;
    p.x=clamp(a.startX+a.dir*32*easeA2(a.t/.28),27,scene.width-27);
    if(a.t>=a.dur)p.a=null;
    return;
  }
  if(a.palm)return movePalm(p,a,dt);
  if(a.pinned){
    const stop=a.pinned.x-a.dir*53;
    const dx=clamp((stop-p.x)*a.dir,0,540*dt*a.rate);
    p.x+=dx*a.dir;
    p.y+=clamp(a.pinned.y-p.y,-162*dt,162*dt);
    if((a.t+=dt)>=a.dur)p.a=null;
    return;
  }
  if(a.rebound){
    if((a.t+=dt)>=a.wind+.066)p.a=null;
    return;
  }
  plainMove(p,a,dt);
};

// Hold → contact → follow. Concealed players and moving victims continue to use
// the paired original drawings. Each throw owns its angle, branch and style.
const beforeWall=wallA,standardPitch=throwA,standardFlight=flyA,regularArc=launch21;
wallA=function(p,v){
  if(v.y>0&&!v.x&&streetScenery.active())return '';
  if(!enabled())return beforeWall(p,v);
  const heavy=grappleState.grip?.count===3;
  const reach=(state.form===0?62:0)+(heavy?34:0);
  if(!reach)return beforeWall(p,v);
  if(v.y<0)return p.y<=scene.min+78+reach*.46?'后景':'';
  return (v.x||p.dir)<0?(p.x<=168+reach?'左墙':''):(p.x>=scene.width-168-reach?'右墙':'');
};
function branchIndex(g,v){
  if(!g.count&&state.form===1&&!v.y&&!v.x)return 2;
  return g.count;
}
throwA=function(v,key){
  player.plant=null;
  const g=grappleState.grip,p=player,f=g.f;
  if(!enabled()){
    standardPitch(v,key);
    streetScenery.pitch(f.flight,v,g);
    return;
  }
  const index=branchIndex(g,v),m=rules.pitch[index];
  const closeSlam=state.form===0&&!g.ram&&!v.x&&!v.y&&(index===0||index===3);
  const reverse=state.form===0&&v.y>=0&&v.x&&g.turn?.to===v.x&&live-g.turn.at<.38;
  standardPitch(v,key);
  const a=f.flight;
  Object.assign(stampForm(a.attack),{thrownId:f.id,branch:index,
    diveThrow:closeSlam,wallRam:!!g.ram,reverse:!!reverse});
  if(closeSlam)a.wall='';
  if(reverse&&!a.wall){p.guard=Math.max(p.guard,.17);cue23('cloth',.43,.81)}
  if(!a.wall&&!a.back)a.endX=clamp(p.x+a.d*m.range,37,scene.width-37);
  if(closeSlam){
    a.endX=clamp(p.x+a.d*(index===3?rules.iron.heavyReach:rules.iron.reach),32,scene.width-32);
    a.endY=p.y+3;p.plant=a;
  }
  if(reverse&&!a.wall&&!a.back)a.endX=clamp(p.x+a.d*192,32,scene.width-32);
  streetScenery.pitch(a,v,g);
  a.pop=!a.wall&&!a.back&&index===2&&!reverse;
  a.attack.pop=a.pop;
  a.attack.wall=a.wall;
  if(closeSlam)return markMove(index===3?'伏虎重砸':'伏虎摔');
  if(g.ram)return markMove('抵山');
  if(reverse&&!a.wall)return markMove('回身背摔');
  markMove(a.wall&&index===3?'压肘重摔':a.back&&!a.wall?'过肩摔':m.name);
};
launch21=function(f,a){
  if(!regularArc(f,a))return false;
  if(!a.back&&!a.wall){
    if(a.attack.diveThrow){
      const q=a.q;
      f.x=mix(a.pivot-a.d*3,a.endX,1-(1-q)**1.6);
      f.z=64*(1-q*q)+7*Math.sin(q*Math.PI);
    }else if(a.attack.branch===1)f.z-=37*4*a.q*(1-a.q);
    if(a.pop)f.z+=40*a.q;
  }
  return true;
};
flyA=function(f,dt){
  const a=f.flight;
  if(a.attack.style==null)return standardFlight(f,dt);
  if(a.airCatch)return diveWithFoe(f,a,dt);
  const heavy=a.attack.diveThrow||a.attack.wallRam;
  const factor=heavy?1.64:!a.back&&!a.wall&&a.attack.branch<=1?1.38:1;
  standardFlight(f,dt*(a.free?factor:1));
  if(f.flight||a.cab71)return;
  if(a.pursue&&!f.dying&&!grappleState.grip&&!moves.length&&!grappleState.input)grappleState.follow();
  if(a.attack.style===0&&(!a.pop||heavy)){
    f.safeCatch=live+rules.iron.lockout;
    if(!a.wall)ironImpact(f,a.attack);
  }
  if(a.wall)f.pinPower=a.attack.branch===3?13:0;
  if(a.attack.style===2)quake(f,a.attack,149,58,17,'回澜');
  slamShock(f,a);
};
grappleState.damage=function(f,dmg,a,force,up,kd,d){
  if(a.style==null)stampForm(a,grappleState.grip?.f===f?grappleState.grip.lesson:null);
  if(a.style<0){
    if(a.axisY&&!a.wall){f.laneVy=a.axisY*force*.62;force=0}
    return applyDamage(f,dmg,a,force,up,kd,d);
  }
  if(grappleState.grip?.f===f){
    stampForm(a,grappleState.grip.lesson);a.beat=grappleState.grip.count;
    dmg=rules.grip[a.beat]+(a.style===0?2:0);
  }else if(a.thrownId!=null){
    const rule=rules.pitch[a.branch];
    if(f.id!==a.thrownId){
      dmg=rule.cross;force=a.branch===1?385:279;
      cue23('kick',.38,.89);
    }else if(a.wall)dmg=a.wallRam?rules.iron.ram:a.branch===3?22:15;
    else if(a.diveThrow){
      dmg=a.branch===3?rules.iron.heavy:rules.iron.slam;
      force=53;up=184;kd=true;
    }else if(a.reverse){dmg=rule.damage+5;force=225;up=187;kd=true}
    else if(a.pop){dmg=rule.damage;force=21;up=a.style===1?rules.yan.pop:378;kd=false}
    else{dmg=rule.damage;force=a.branch===3?134:277}
  }else if(f.crater?.broken===undefined&&f.crater?.fade!=null){
    a.wallBreak=true;
    dmg+=f.pinPower||0;
    if(a.style===0)dmg+=9;
  }
  if(a.axisY&&!a.wall&&f.id===a.thrownId){f.laneVy=a.axisY*force*.62;force=0}
  applyDamage(f,dmg,a,force,up,kd,d);
  if(a.wallBreak&&a.style===0&&a.rank>=2)quake(f,a,182,74,26,'崩壁');
};
function quake(from,a,rx,ry,dmg,title){
  const wave=Object.assign(schoolAction('wave',a.dir,a),{qi:true,indirect:true});
  const x=from.x,y=from.y;
  shockRing(x,y,colors[a.style]);
  cue23('slam',.46,.86);kickCam(a.dir,3,.13);
  for(const f of living()){
    if(f===from||f.flight||f.embed||f.held||f.z>76||wave.hit.has(f.id))continue;
    if(((f.x-x)/rx)**2+((f.y-y)/ry)**2>1)continue;
    wave.hit.add(f.id);hurtF(f,dmg,wave,291,184,true,sign(f.x-x)||a.dir);
  }
  if(wave.hit.size){
    markMove(title);
  }
  return wave.hit;
}
function palmStrike(g,cmd){
  if(g.beat>0&&stepTime21(g)<grabArts21[g.count].link)return false;
  const p=player;
  if(p.qi<rules.palmCost){note('震掌需 '+rules.palmCost+' 气',.98);return true}
  p.qi-=rules.palmCost;releaseGripA();
  attack('beam');
  Object.assign(p.a,{palm:true,target:g.f,wind:.096,dur:.37,base:31,qi:true,ranged:false,reach:103,width:40});
  p.guard=Math.max(p.guard,.13);
  return true;
}
function movePalm(p,a,dt){
  a.t+=dt;
  if(!a.sent&&a.t>=a.wind){
    a.sent=true;
    const f=a.target;
    if(!f.dying&&!f.flight&&!f.embed&&abs(f.x-p.x)<=a.reach&&(f.x-p.x)*a.dir>=-15&&abs(f.y-p.y)<a.width){
      a.hit.add(f.id);
      hurtF(f,a.base,a,511,233,true,a.dir);
      quake(f,a,a.style===2?174:116,a.style===2?72:46,a.style===2?23:14,'震掌');
      gain(a.style===2?14:5);markMove('贴身震掌');
    }
  }
  if(a.t>=a.dur)p.a=null;
}
function snatch(p,f){
  // A committed catch is a short joint descent, followed by one landing hit.
  attack('airJ');
  const a=p.a;
  Object.assign(a,{airCatch:true,fromAir:true,normal:false,startX:p.x,wind:.13,dur:.46,base:28,rate:1});
  f.flight={airCatch:true,free:true,attack:a,d:a.dir,t:0,q:.17,startX:f.x,startY:f.y,startZ:f.z};
  f.a=f.reacting=null;f.vx=f.vz=0;
  p.chase=null;p.airUsed=true;p.vz=Math.min(-87,p.vz);p.guard=Math.max(p.guard,.35);
  cue23('catch',.38,1.09);markMove('摘燕');return true;
}
function diveWithFoe(f,b,dt){
  const p=player,a=b.attack;
  const t=clamp((b.t+=dt)/.245,0,1);
  b.q=.17+.83*t;
  f.x=clamp(mix(b.startX,a.startX+a.dir*89,t),28,scene.width-28);
  f.y=mix(b.startY,p.y,t);
  f.z=mix(b.startZ,0,t*t)+23*Math.sin(t*Math.PI);
  if(t<1)return;
  f.flight=null;a.hit.add(f.id);
  hurtF(f,a.base,a,295,146,true,a.dir);
  dust(f.x,f.y,a.dir,'#bfe7d5',14);cue23('slam',.63,.9);kickCam(a.dir,4,.12);
  gain(12);freeze=Math.max(.075,freeze);
}
function shockRing(x,y,color){
  effects.push({type:'ring',life:.29,t:0,x,y,z:13,color});
}
// Only contacts outside combat() and the projectile loop need gear scaling.
// Counter palms and slam splash share the normal gear and reward pipeline.
function contactStat(f,a){
  if(a.palm||a.kind==='wave'&&a.indirect&&!a.ranged)return 4;
  if(a.ranged&&a.wallBreak&&f.crater?.fade!=null&&!f.crater.broken)return 4;
  if(a.airCatch)return 1;
  if(a.kind==='grab')return 0;
  if(a.yan||a.rush)return a.leg?1:0;
  return null;
}
const damageBefore=applyDamage;
applyDamage=function(f,dmg,a,force,up,kd,dir){
  if(!a||f.dying||!f.hp)return damageBefore(f,dmg,a,force,up,kd,dir);
  if(a.style==null)stampForm(a);
  const first=!a.connected,hp=f.hp;
  const stat=contactStat(f,a);
  if(stat!=null&&(a.style>=0||a.rush))dmg=Math.round(dmg*(1+.06*tune(stat)));
  if(a.heavyA){force=329;up=197;kd=true}
  if(a.style===1&&a.kind==='launch')up=rules.yan.launch;
  if(a.style===2&&a.heavyA){force=404;up=108}
  if(a.style===2&&a.rush==='shoulder'){force=182;up=0;kd=false}
  if(first&&a.style===2&&state.form===2&&a.normal&&
    player.tideUntil>live&&!a.indirect){
    a.relay=true;a.tideKind=player.tideKind;player.tideUntil=0;dmg+=rules.tide.extra;
    if(!up){force=227;up=157;kd=true}
  }
  damageBefore(f,dmg,a,force,up,kd,dir);
  a.connected=true;
  if(f.hp>=hp||dojo)return;
  if(f.schoolDummy&&typeof schoolTrialContact==='function')schoolTrialContact(a,f);
  if(first&&!a.indirect&&(a.normal||a.yan)){
    let qi=has(lensID+2)?4+2*markRank(lensID+2):0;
    if(a.yan&&!a.normal)qi+=Math.round(10*.05*tune(4))+(!a.leg&&has(7)?5+markRank(7)*2:0);
    if(qi)gain(qi);
  }
  if(a.style<0)return;
  if(!f.dying&&!f.boss&&a.style===0&&a.rush==='shoulder'&&a.rank>=1){
    // No elite-only guard in the adventure. Extend the same grounded stun
    // so a late L can still catch a soldier without pinning a boss.
    f.stun=Math.max(f.stun,.87);f.cd=Math.max(f.cd,1.13);
    markMove('冲肩破势 · L 接擒');
  }
  if(first&&a.rush){
    markMove(runStyle(a.rush,a.style).name);
    freeze=Math.max(freeze,.068);kickCam(dir,4,.12);cue23('slam',.45,.93);
  }
  if(first&&a.style===0&&a.normal&&!a.leg){
    gain(4);freeze=Math.max(freeze,a.kind==='hammer'?.075:.046);
  }
  if(!f.dying&&up>=300&&!f.boss&&!a.indirect){
    player.chase={foe:f,until:live+.71};
    if(a.style===1){f.vx*=.55;f.glide=rules.yan.drift;player.yanTarget=f}
  }
  if(a.style===2&&!a.indirect&&state.form===2){
    if(first&&(a.kind==='wave'||a.ranged)){
      player.tideKind=a.kind;
      player.tideUntil=live+rules.tide.window;
      player.tideFoe=f.dying?null:f;
    }
    if(first&&a.relay)returnWave(f,a);
  }
  if(first&&a.style===0&&(a.beat||a.wallBreak))ironBeat(f,a);
};

// The body and the shock share their contact set. Someone already knocked
// down by the flying victim never takes a second hit on the same throw.
function slamShock(f,flight){
  const a=flight.attack;
  if(f.flight||a.style!==0||a.rank!==2||!a.diveThrow||a.branch!==3||a.wall||!a.connected)return;
  const shock=Object.assign(schoolAction('grab',a.dir,a),{indirect:true,slamShock:true});
  const rx=166,ry=68;
  shockRing(f.x,f.y,colors[0]);
  for(const g of living()){
    if(g===f||g.flight||g.embed||g.held||g.z>72||flight.hit.has(g.id))continue;
    if(((g.x-f.x)/rx)**2+((g.y-f.y)/ry)**2>1)continue;
    flight.hit.add(g.id);shock.hit.add(g.id);
    hurtF(g,18,shock,269,161,true,sign(g.x-f.x)||a.dir);
  }
  if(shock.hit.size)markMove('伏虎重砸 · 震地');
};

function runStyle(k,s){
  const m=rules.rush[k];
  if(k==='flying')return s===1?{...m,name:'掠燕',lift:48,damage:18}:m;
  if(s===2)return {...m,name:'推山掌',wind:.112,reach:101,travel:103,width:39,damage:16};
  if(s===0)return {...m,name:'铁山靠',damage:22};
  return {...m,name:'突拳'};
}
const formHands=attack;
attack=function(k){
  formHands(k);
  const a=stampForm(player.a);
  if(a.style<0)return;
  if(k==='airJ'||k==='airK')a.fromAir=true;
  if(k==='beam'&&a.style===2)a.width=62;
  if(k==='rider'&&a.style===1){
    a.canRebound=!player.rebounded;
    if(!airPrey(player))a.wind=Math.max(a.wind,(player.z-49)/390);
  }
  if(!['jab','jab2','hammer','launch','kick','backheel'].includes(k))return;
  if(a.style===1){
    a.wind*=.86;a.dur*=.87;
    a.base=({jab:8,jab2:8,launch:10})[k]||a.base;
  }else if(a.style===0){
    if(!a.leg){a.base+=2;a.wind+=.008;a.dur+=.018}
  }else{
    if(!a.leg){a.reach+=12;a.width+=5;a.base-=1;a.wind+=.01}
  }
};

// 飞燕. Only a real airborne hit supports the next one. The arc peaks below
// the HUD even when every continuation is buffered at the earliest frame.
const freeFall=physics;
physics=function(f,dt){
  if(f.glide>0&&f.z>0&&!f.flight&&!f.held){
    f.vz+=rules.yan.assist*dt;
    f.glide=Math.max(0,f.glide-dt);
  }
  const a=f.a,above=f.z>0;
  freeFall(f,dt);
  if(f===player){
    if(f.landFist&&(f.z||f.stun>0||live>f.landFist.until||state.form!==1))f.landFist=null;
    if(above&&!f.z&&a?.spikedFoe&&f.a===a&&!a.spikedFoe.dying&&state.form===1){
      f.landFist={target:a.spikedFoe,until:live+.24};
      f.a=f.chase=null;f.combo=0;
      markMove('燕落 · J 接拳',.31);
    }
  }
  if(f.z>0)return;
  f.glide=0;
  if(f===player){
    f.yanTarget=null;
    f.rebounded=false;
    if(f.a?.kind!=='forge')f.forgeBonus=0;
  }
  if(f.spike){
    dust(f.x,f.y,f.spike,'#c1e7cf',11);
    cue23('slam',.53,1.08);kickCam(f.spike,3,.08);
    freeze=Math.max(freeze,.05);f.spike=0;
  }
};
function airPrey(p){
  const near=f=>!f.dying&&!f.gone&&!f.embed&&!f.flight&&!f.held&&f.z>3&&
    abs(p.y-f.y)<36&&abs(p.x-f.x)<125&&(f.x-p.x)*p.dir>=-12;
  if(p.yanTarget&&near(p.yanTarget))return p.yanTarget;
  return living().filter(near).sort((a,b)=>abs(p.x-a.x)-abs(p.x-b.x))[0];
}
function startYan(p,cmd){
  if(p.toss>.1||!normalOpenA(p.a))return false;
  const m=rules.yan,rank=levelNow(),i=(p.airCount||0)+1;
  const limit=m.limit[rank]+(p.forgeBonus||0);
  if(p.airUsed||i>limit)return true;
  const k=cmd.type==='KeyK',drop=k&&cmd.dir.y>0;
  // If the player held back a few frames before K, walking in the air may
  // have flipped the sprite. Decide "back" relative to the juggled target.
  const opponent=p.yanTarget;
  const cross=opponent&&k&&!drop&&rank>=1&&cmd.dir.x&&
    (opponent.x-p.x)*cmd.dir.x<0&&p.z>20&&opponent.x-cmd.dir.x*46>=29&&
    opponent.x-cmd.dir.x*46<=scene.width-29&&airPrey({...p,dir:-cmd.dir.x})===opponent;
  if(cross)p.dir=-cmd.dir.x;
  const f=airPrey(p),d=p.dir;
  const to=f&&f.x+d*46;
  const turn=!!(f&&k&&!drop&&rank>=1&&cmd.dir.x===-d&&p.z>20&&to>=29&&to<=scene.width-29);
  const finalAir=drop||turn||i===limit,x=p.x,y=p.y;
  attack(k?'airK':'airJ');
  // Undo the common airborne snap. Close distance along the wind-up instead.
  p.x=x;p.y=y;p.vx=0;p.airCount=i;p.airUsed=true;
  const a=Object.assign(p.a,{yan:true,fromAir:true,normal:false,qi:false,rate:1,
    target:f,startX:x,startY:y,turnKick:turn,dropKick:drop,finalAir,originalDir:d,
    toX:turn?to:f?x+d*clamp((f.x-x)*d-53,0,63):x+d*(k?19:11),
    toY:f?y+clamp(f.y-y,-13,13):y,reach:k?99:84,width:34,
    wind:turn?.142:drop?.092:k?.078:.062,dur:finalAir?.36:.257,
    base:drop?m.drop:turn?m.reverse:finalAir?m.finisher:k?m.kick:m.fist});
  if(drop&&f){
    p.vz=clamp(232+(f.z-p.z)*6+f.vz*.5,165,528);
    p.glide=.1;
  }
  if(turn)p.vz=Math.max(137,p.vz);
  if(f&&i===1&&p.z<65)p.vz=Math.max(p.vz,clamp((f.z-p.z)*5,282,536));
  const name=drop?'燕落':turn?'回身踢':finalAir?'穿云脚':k?'追风腿':'托燕拳';
  markMove(name,.43);cue23('swing',.29,k?1.26:1.48);
  return true;
}
function flyYan(p,a,dt){
  const t=a.t+=dt,q=clamp(t/a.wind,0,1),m=rules.yan;
  if(!a.connected){
    p.x=clamp(mix(a.startX,a.toX,q*(2-q)),27,scene.width-27);
    p.y=clamp(mix(a.startY,a.toY,q),scene.min,502);
  }
  if(a.turnKick&&q>.56)a.dir=p.dir=-a.originalDir;
  if(t>=a.wind&&!a.sent){
    a.sent=true;
    if(a.dropKick){p.vz=-622;p.glide=0}
  }
  if(a.sent&&!a.connected&&t<a.wind+.135){
    // Never transfer an in-progress pursuit to someone behind the target.
    for(const f of a.target?[a.target]:living()){
      const dx=(f.x-p.x)*a.dir,dz=f.z-p.z;
      if(f.dying||f.gone||f.held||f.embed||f.flight||a.hit.has(f.id)||dx< -14||
        dx>a.reach||abs(f.y-p.y)>a.width||dz>(a.target?112:67)||dz< (a.dropKick?-119:-76))continue;
      a.hit.add(f.id);
      const follow=!a.finalAir&&!f.boss&&f.z>2,leg=a.kind==='airK';
      const lift=Math.min(clamp((leg?147:192)+(14-dz)*3,81,276),Math.max(38,(158-f.z)*5));
      hurtF(f,a.base,a,follow?(leg?128:55):a.dropKick?64:412,
        follow?lift:a.dropKick?-688:109,!follow,a.dir);
      if(!a.connected)continue;
      gain(10);
      if(f.reacting){
        if(follow)f.reacting.kind=leg?'kick':'rise';
        if(a.dropKick)f.reacting.kind='gut';
      }
      if(follow&&!f.dying){
        p.yanTarget=f;p.airUsed=false;
        p.glide=f.glide=m.drift;
        p.vz=Math.min(clamp((leg?155:187)+(dz-12)*3,125,338),Math.max(43,(145-p.z)*6));
        p.vx=a.dir*(leg?93:47);
        freeze=Math.max(freeze,leg?.046:.032);
      }else{
        p.yanTarget=null;p.glide=f.glide=0;
        if(a.dropKick)f.spike=a.dir;
        else p.vz=Math.min(p.vz,-86);
        freeze=Math.max(freeze,.074);
      }
      cue23(leg?'kick':'elbow',leg?.46:.37,a.finalAir?.91:1.22);
      break;
    }
  }
  if(t>=a.dur||(!p.z&&t>=a.wind+.077))p.a=null;
}

const ordinaryAct=act;
act=function(k,buffered){
  const p=player,window=p.landFist,before=p.a;
  const used=ordinaryAct(k,buffered);
  if(!window||!used)return used;
  p.landFist=null;
  const a=p.a,t=window.target;
  if(k!=='KeyJ'||buffered||!a||before===a||a.style!==1||a.rank<2||!a.normal||a.counter||
    !['jab','hammer'].includes(a.kind)||t.dying||t.gone||t.held||t.flight||t.embed)return used;
  const gap=(t.x-p.x)*a.dir;
  if(gap<0||gap>120||abs(t.y-p.y)>37)return used;
  Object.assign(a,{landStep:clamp(gap-44,0,29),wind:2/60,dur:.21,reach:97,width:37});
  markMove('燕落接拳');cue23('cloth',.3,1.26);
  return used;
};

function ironBeat(f,a){
  const n=a.wallBreak?4:a.beat,d=a.dir||player.dir;
  freeze=Math.max(freeze,[0,.047,.067,.085,.108][n]);
  if(n>=2){
    tone(105,.115,'sine',.19,42);kickCam(d,n+.46,.093);
    dust(player.x,player.y,-d,'#d9b57b',n+1);
  }
}
function ironImpact(f,a){
  if(!a.diveThrow&&!a.reverse)return;
  const m=rules.iron,d=a.dir||player.dir,heavy=a.branch===3;
  player.braceUntil=live+(a.diveThrow?.145:.089);
  freeze=Math.max(freeze,m.stop+(heavy?.022:0));
  kickCam(d,heavy?7:5,.155);tone(93,.21,'sine',.36,30);
  cue23('slam',.56,heavy?.66:.79,.027);
  dust(f.x,f.y,-d,'#e3b476',14);
  shockRing(f.x,f.y,colors[0]);
}

// 回澜. A confirmed, outgoing wave buys one forward step. The destination
// is fixed on key-down, not a teleport to a moving enemy.
function tideTarget(p,d){
  const m=rules.tide;
  const near=f=>!f.held&&!f.flight&&!f.embed&&!f.dying&&!f.gone&&f.z<74&&
    (f.x-p.x)*d>=-5&&(f.x-p.x)*d<=m.step+75&&abs(f.y-p.y)<=43;
  return p.tideFoe&&near(p.tideFoe)?p.tideFoe:living().filter(near)
    .sort((a,b)=>abs(p.x-a.x)-abs(p.x-b.x))[0];
}
function startReturnPalm(p,cmd){
  const m=rules.tide;
  if(!normalOpenA(p.a)&&!(p.a?.ranged&&p.a.sent))return false;
  const d=cmd.dir.x||p.dir,f=tideTarget(p,d);
  if(!f)return false;
  const span=clamp((f.x-p.x)*d-51,0,m.step);
  p.dir=d;p.vx=0;p.combo=0;
  attack('jab');
  Object.assign(p.a,{approach:true,fromX:p.x,toX:p.x+d*span,fromY:p.y,toY:p.y+clamp(f.y-p.y,-16,16),
    reach:95,width:40,wind:.09+span/1700,dur:.34,base:14});
  cue23('cloth',.37,1.09);return true;
}
function stepPalm(p,a,dt){
  if(a.t>=a.wind)return;
  const q=clamp((a.t+dt)/a.wind,0,1);
  p.x=clamp(mix(a.fromX,a.toX,q*(2-q)),27,scene.width-27);
  p.y=clamp(mix(a.fromY,a.toY,q),scene.min,502);
}
function returnWave(f,a){
  // Only the stepping palm earns the extra refund, never its echo or splash.
  gain(12+(a.rank>=1&&a.approach?12:0));
  const m=rules.tide;
  const spread=a.tideKind==='triple';
  const hit=quake(f,a,spread?246:150,spread?94:66,m.shock,spread?'分水':'回浪');
  // A second enemy within both the hand and the wave only takes one hit.
  for(const id of hit)a.hit.add(id);
  if(a.rank>=2){
    const back=Object.assign(schoolAction('wave',-a.dir,a),{indirect:true,qi:true,ranged:true,
      width:50,base:m.returnHit});
    back.hit=hit;back.hit.add(f.id);launchShots(player,back,-a.dir);
  }
  markMove((a.rank>=2?'潮生 · ':'')+(spread?'分水':'回浪'));
  cue23('cloth',.5,.83);freeze=Math.max(freeze,.073);
}

// Dispatched only after an actual direct contact, including the six equipped
// skill interactions. Dead targets and bosses never become pinned or caught.
const equippedContact=hurtF;
hurtF=function(f,dmg,a,force,up,kd,d){
  const hp=f.hp,ground=grounded(f),p=player;
  const spike=a?.style===1&&a.rank>=2&&a.dropKick&&a.target===f&&f.z>2&&!f.boss;
  equippedContact(f,dmg,a,force,up,kd,d);
  if(spike&&f.hp<hp&&f.hp>0)a.spikedFoe=f;
  if(!a||a!==p.a||a.rush||a.indirect||f.hp>=hp||!f.hp||f.boss||f.embed)return;
  if(a.style===0&&a.kind==='elbow'&&ground){
    Object.assign(f,{z:0,vz:0,vx:0,knock:0,wallKick:false,fallSound:false,stun:.46});
    f.y=clamp(f.y,p.y-29,p.y+29);
    f.cd=Math.max(f.cd,.69);
    a.elbowOpen=true;
    markMove('顶肘破势 · L 接擒');
  }
  if(a.style===0&&a.kind==='shoulder'&&ground&&!a.pinned&&
    (a.dir>0?scene.width-f.x:f.x)<=140&&rowA2(f)!=null){
    shoulderPin(f,a);
  }
  if(a.style===1&&a.kind==='forge'&&!a.extra){
    a.extra=true;p.forgeBonus=1;
    markMove('升龙 · 再追一式');
  }
  if(a.style===1&&a.kind==='rider'&&a.canRebound&&!a.rebound){
    a.rebound=true;p.rebounded=true;
    Object.assign(f,{vx:a.dir*76,vz:390,knock:0,wallKick:false,fallSound:false,glide:rules.yan.drift});
    p.airUsed=false;p.yanTarget=f;p.vz=310;p.vx=-a.dir*91;
    p.z=Math.max(.1,p.z);
    cue23('kick',.53,1.14);markMove('借力回弹 · J / K 追击');
  }
};

function shoulderPin(f,a){
  const d=a.dir;
  a.pinned=f;
  f.x=d>0?scene.width-58:58;f.z=40;f.dir=-d;
  if((f.x-player.x)*d<48)player.x=f.x-d*48;
  f.embed=d>0?'右墙':'左墙';f.pinned=f.stun=5;
  f.knock=f.vx=f.vz=f.pinPower=0;f.wallKick=f.fallSound=false;
  f.crater={x:f.x,y:f.y,z:f.z,dir:d,back:false,seed:f.id*17,wood:false,age:0,fade:null};
  grappleState.scars.push(f.crater);
  wallImpactA2(f,false);markMove('贴山靠 · 嵌墙');
}
// One row per delivery state. Anchor each exposure on the hips so the
// planted foot stays on the lane while the body leans into the stride.
const cuts=[0,380,735,1078,1490,1830,2172],hips=[169,531,894,1271,1634,1999];
rects.sprint=[0,362].flatMap(y=>hips.map((pivot,i)=>[cuts[i],y,cuts[i+1],y+351,pivot]));
const pairedPose=pose,pairedTurn=turn22;
const punchFrame=(i,y=0)=>['boxing',i,.421,y,1];
const stanceFrame=(i,y=0)=>['hero',i,.417,y,1];
const motionFrame=(i,y=0)=>['motion',i,.412,y,1];
pose=function(f){
  const a=f.a;
  if(f===player&&state.stride?.frame>=0&&!state.stride.grip&&f.walking&&!f.z&&!a&&!f.toss&&f.stun<=0){
    const i=state.stride.frame;
    if(images.sprint)return ['sprint',i+(race?6:0),110/351,-2,1];
    return i===3?stanceFrame(3):['tech',[8,9,10,8,9,10][i],.392,[0,-2,-5,0,-2,-5][i],1];
  }
  if(!enabled()||f!==player||f.hp<=0||f.stun>0||grappleState.grip||f.toss>0||a?.airCatch||a?.counter)
    return pairedPose(f);
  if(!a)return f.braceUntil>live&&!f.z&&!f.walking?punchFrame(15):pairedPose(f);
  const k=a.kind,t=a.t-a.wind;
  if(k==='hammer'&&!a.heavyA||k==='backheel')return pairedPose(f);
  const keyframe=(before,contact,after,hold=.105)=>t<0?before:t<hold?contact:after;
  if(a.yan){
    if(a.dropKick)return t<0?motionFrame(10,-12):f.z>0?motionFrame(11):punchFrame(15);
    if(a.turnKick)return keyframe(punchFrame(10),punchFrame(11),motionFrame(7),.144);
    if(a.finalAir)return keyframe(stanceFrame(8),stanceFrame(10),motionFrame(7),.138);
    return k==='airJ'?keyframe(motionFrame(7),motionFrame(6,-3),motionFrame(7)):
      keyframe(stanceFrame(8),stanceFrame(9),motionFrame(7));
  }
  if(a.rush==='flying'){
    if(a.style===1)return keyframe(stanceFrame(8),stanceFrame(10),motionFrame(7),.195);
    if(a.style===2)return keyframe(motionFrame(10,-10),motionFrame(11),stanceFrame(8),.18);
    return keyframe(punchFrame(8),punchFrame(9),punchFrame(8),.18);
  }
  if(a.style===0){
    if(k==='jab')return keyframe(punchFrame(2),punchFrame(3),punchFrame(2),.092);
    if(k==='jab2')return keyframe(punchFrame(4),punchFrame(5),punchFrame(4));
    if(k==='hammer'||a.rush)return keyframe(punchFrame(6),punchFrame(7),punchFrame(4),a.rush?.187:.125);
    if(k==='launch')return keyframe(motionFrame(7),motionFrame(6),punchFrame(2));
  }
  if(a.style===1){
    if(k==='jab')return keyframe(stanceFrame(4),stanceFrame(5),stanceFrame(4),.082);
    if(k==='jab2')return keyframe(punchFrame(0),punchFrame(1),punchFrame(2),.082);
    if(k==='hammer')return keyframe(punchFrame(10),punchFrame(11),stanceFrame(8),.124);
    if(k==='kick'||k==='launch')return keyframe(stanceFrame(8),stanceFrame(k==='kick'?9:10),stanceFrame(8));
    if(a.rush)return keyframe(stanceFrame(4),stanceFrame(5),punchFrame(2),.171);
  }
  if(a.style===2){
    if(k==='jab'||k==='jab2'||k==='hammer'||k==='beam'||k==='wave'||a.rush){
      const double=a.approach||a.rush||k==='jab2'||k==='beam';
      if(t<0)return motionFrame(a.t<a.wind*.4?12:13);
      return t<(a.ranged||a.rush ? .161 : .116)?(double?stanceFrame(13):motionFrame(14)):motionFrame(12);
    }
    if(k==='kick')return keyframe(punchFrame(10),punchFrame(11),punchFrame(8));
    if(k==='launch')return keyframe(motionFrame(13),stanceFrame(10),motionFrame(12));
  }
  return pairedPose(f);
};
turn22=function(p){
  // Retain the two-person keyframes through release. Sink at the knees while
  // the victim strikes the street, then stand back up.
  const a=p.plant;
  if(!a?.free)return pairedTurn(p);
  if(a.q<.47)hero22(7,4);
  else if(a.q<.88)link22(5);
  else stamp('boxing',15,.421,1,7);
  if(!softMotion&&a.q<.94){
    ribbon(9,-72,79,-1.61+a.q*2.35,1.08,5,.93,'#e4a14aaf');
    ribbon(9,-72,84,-1.48+a.q*2.35,.83,1.7,.93,'#ffebbfdf');
  }
};

// These marks are drawn in the fighter's local coordinates. Their centre
// follows the striking limb and stops on the same frame as the hit.
function streak(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.89,y-.17*h);
  c.lineTo(x+w,y);c.lineTo(x+w*.6,y+h);c.lineTo(x-3,y+h);c.fill();
}
function aura(f){
  if(f.stun>0)return;
  if(!softMotion&&state.stride?.frame>=0&&!state.stride.grip&&f.walking&&!f.z&&!f.a){
    const v=grappleState.vector(),phase=state.stride.frame%3;
    c.save();c.rotate(Math.atan2(v.y*.72,v.x));
    if(v.x)streak(-68,-6,54,2,'#f9db9866');
    ellipse(-19-10*phase,-3-phase*2,9+3*phase,2,'#d6aa6266');
    ellipse(-32-11*phase,-5-phase*3,3+phase,1.4,'#ffe4b497');
    c.restore();
  }
  const a=f.a;
  if(!(a?.yan||a?.approach||state.form===2&&f.tideUntil>live))return;
  c.save();c.translate(0,-f.z);c.scale(f.dir,1);
  if(a?.yan){
    const t=a.t-a.wind;
    if(!softMotion&&t>-.048&&t<.19){
      const q=clamp((t+.04)/.22,0,1);
      c.globalAlpha=.9*(1-q);
      const dir=a.dropKick?1:-1;
      const theta=a.dropKick?-1.95:a.turnKick?-.7:a.kind==='airJ'?1.06:.47;
      for(let i=0;i<2;i++){
        const end=theta+dir*(q*1.9+.52);
        ribbon(3,-58,(a.kind==='airJ'?62:76)+i*5,Math.min(end,end-dir*1.12),1.12,
          i?1.3:4.4,.95,i?'#fff6ce':'#a4efdc');
      }
    }
  }else{
    const q=a?.approach?clamp(a.t/a.dur,0,1):0;
    c.globalAlpha=a?.approach?1-q:.46+.22*clamp((f.tideUntil-live)/3,0,1);
    if(!softMotion&&a?.approach){
      for(let j=0;j<4;j++)streak(-108+j*17,-11-j*5,80-j*11,2,'#d7f8ff');
    }
    const r=16+(softMotion?0:3*Math.sin(live*10))+q*48;
    ribbon(39+q*31,-65,r,-1.4,3.7,2.2,.74,'#abe2ff');
    ribbon(39+q*31,-65,r+4,1.08,2.12,1.4,.75,'#fff9d0');
  }
  c.restore();
}
// Hollow crests keep both silhouettes visible. The second wave and the
// returning wave differ in colour, size and direction.
function crest(sh){
  const back=sh.a.indirect&&sh.a.kind==='wave',echo=sh.a.indirect&&!back;
  const size=back?.77:echo?.71:1;
  c.scale(size,size);
  const water=back?'#86ecd7':'#a8e9ff';
  pool(0,0,34,back?'#52c8bd':'#4992ac');
  for(let i=0;i<3;i++){
    const r=39-i*7;
    ribbon(-25,0,r,1.13-i*.12,2.32-i*.18,10-i*1.7,1.2,['#125062c9',water,'#f9f3ce'][i]);
  }
  ribbon(-17,0,26,-1.1,1.97,4,1.1,'#d6ffff',-1);
  if(!softMotion)for(let i=0;i<11;i++){
    const t=((i*.63)%1+live*2.8)%1,y=((i*.37)%1-.5)*69;
    c.globalAlpha=.9*(1-t);streak(-8-74*t,y,8+t*16,1.8,i%3?water:'#fff6d6');
}
}
return {state,aura,crest,enabled,queue,action,afterGrip,palmStrike,advanceStride,direction,reset,cancel,cost,charge,hint};
})();
adventureGrip.school=schoolBattle;
adventureGrip.direction=schoolBattle.direction;
