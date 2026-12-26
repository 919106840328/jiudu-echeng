// The engine and the driver run on street time. Smoke and fire are drawn
// from that clock, so pause, hit stop and slow motion need no separate timers.
const wreck71=(()=>{
  const warning=2.45,rx=151,ry=55;
  const front=v=>v.x+v.d*v.w/2;
  const available=v=>v&&v.type===0&&v.t>=0&&v.speed===0&&
    ((v.brake==='wait'&&v.pause>0)||(v.brake==='disabled'&&v.damage71<4));
  function mark(v,phase){
    v.phase71=phase;
    if(phase==='empty')v.clearAt71=v.t+9;
    if(phase==='burn')v.clearAt71=null;
    if(phase==='wreck')v.clearAt71=v.t+6;
    if(streetStall.state.carEvents.length>=24)streetStall.state.carEvents.shift();
    streetStall.state.carEvents.push({kind:phase,time:live,x:v.x,y:v.y,damage:v.damage71});
  }
  function dent(v,a,amount){
    if(!available(v)||a?.car71===v)return false;
    if(a)a.car71=v;
    const was=v.damage71;
    v.damage71=Math.min(4,was+amount);v.bumpedAt=v.t;
    if(!was)mark(v,'dent');
    cue23('chips',.27,1.15);tone(209,.16,'triangle',.17,55);
    burst(front(v)-13*v.d,v.y-37,'#ffd57f',8,151);
    freeze=Math.max(freeze,.065);
    if(was<2&&v.damage71>=2){
      v.brake='disabled';v.pause=0;v.disabledAt=v.t;v.driver71='door';
      mark(v,'stall');
      noiseLayer(.31,756,.29);tone(179,.36,'sawtooth',.09,33);
      cue23('break',.42,.97);
      if(db.guidance)note('司机弃车了，留意车头的火光。',1.45);
    }
    return true;
  }
  function melee(a,x,y,reach,power){
    const v=vehicle;
    if(!available(v)||abs(y-v.y)>v.lane||!reach)return false;
    const gap=(front(v)-x)*a.dir;
    if(gap< -16||gap>reach+13)return false;
    return dent(v,a,power);
  }
  function approach(p,beforeX){
    const v=vehicle;
    if(!v||v.type!==0||v.phase71==='wreck'||!(v.brake==='wait'||v.brake==='disabled')||p.z>0||p.stun>0||
      grappleState.grip||p.toss||abs(p.y-v.y)>v.lane)return;
    const edge=front(v)+42*v.d;
    if((beforeX-edge)*v.d>=0&&(p.x-edge)*v.d<0)p.x=edge;
  }
  function projectile(b,r){
    const v=vehicle;
    if(!available(v)||abs(b.y-v.y)>v.lane||b.z>96||abs(b.x-front(v))>r+13)return false;
    dent(v,b.a,b.a.o.kind==='table'?3:2);
    return true;
  }
  // The evacuation margin only affects the decision to run.
  function risk(v,f,pad=0){
    return ((f.x-(v.x+44*v.d))/(rx+pad))**2+((f.y-v.y)/(ry+pad))**2<=1;
  }
  const inside=(v,f)=>f.z<79&&risk(v,f);
  function blast(v){
    v.blastAt=v.t;mark(v,'wreck');salvage71.tick(v,0);
    const x=v.x+44*v.d;
    cue23('slam',.89,.59);noiseLayer(.48,594,.44);noiseLayer(.22,2140,.25,.07);
    tone(121,.45,'triangle',.49,26);tone(72,.54,'sine',.37,31,.05);
    if(!softMotion){kickCam(-1,7,.21);shake=Math.max(6,shake)}
    freeze=Math.max(.098,freeze);
    // One radial pulse, separate from the car's earlier bumper hit list.
    for(const f of foes){
      if(f.dying||f.held||f.flight||f.embed||!inside(v,f))continue;
      hurtF(f,34,null,346,224,true,f.x<x?-1:1);
    }
    if(inside(v,player))hurtP(22,x,true);
  }
  function tick(v){
    const t=v.t-v.disabledAt;
    while(v.ripples71?.length&&v.t-v.ripples71[0].at>=.46)v.ripples71.shift();
    if(v.phase71==='wreck'){salvage71.tick(v,v.t-v.blastAt);return}
    if(v.driver71==='door'&&t>=.29){
      v.driver71='running';mark(v,'escape');cue23('wood',.27,.65);
    }
    if(v.driver71!=='safe')escape71.tick(v,t);
    if(v.driver71==='running'&&t>=1.88){
      v.driver71='safe';mark(v,'empty');
    }
    if(v.driver71==='safe'&&v.damage71>=4&&v.phase71==='empty'){
      v.fireAt=v.t;v.nextCrackle=0;mark(v,'burn');
      noiseLayer(.44,1310,.18);
      if(db.guidance)note('车头起火！先撤出火圈。',1.4);
    }
    if(v.phase71!=='burn')return;
    if(v.t>=v.nextCrackle){
      const late=v.t-v.fireAt>1.55;
      v.nextCrackle=v.t+(late?.19:.39);
      noiseLayer(.115,2150,.12);tone(late?778:561,.085,'triangle',.10,396);
    }
    if(v.t-v.fireAt>=warning)blast(v);
  }
  function ground(v){
    taxiArt71.wetRoad(v,warning);
    if(v.phase71!=='burn')return;
    taxiArt71.halo(v,rx,ry,clamp((v.t-v.fireAt)/warning,0,1));
  }
  // Fade the wreck, detached parts, smoke and puddle reflections together
  // before the road is handed back to the normal traffic scheduler.
  function layer(v,draw){
    if(v.clearAt71==null||v.clearAt71-v.t>=.65)return draw(v);
    c.save();c.globalAlpha*=easeA2((v.clearAt71-v.t)/.65);
    draw(v);c.restore();
  }
  function scenery(stack){
    const v=vehicle;
    if(v?.brake!=='disabled')return;
    if(v.driver71!=='safe')stack.push([v.y-29,()=>escape71.draw(v)]);
    stack.push([v.y-31,()=>layer(v,()=>taxiArt71.heat(v,rx,ry,warning))]);
    if(v.phase71==='burn'&&risk(v,player))stack.push([player.y-.2,()=>taxiArt71.warning(player,v)]);
    if(v.ripples71?.length)stack.push([v.y+20,()=>taxiArt71.spray(v)]);
    if(v.phase71==='wreck')stack.push([v.y+19,()=>layer(v,salvage71.loose)]);
  }
  return {dent,melee,approach,projectile,tick,ground,scenery,risk,layer};
})();
