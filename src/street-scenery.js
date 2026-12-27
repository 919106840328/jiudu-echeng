// Adventure encounters own their actors, rewards and save data. These props
// exist only for the current visit. A school demonstration suspends the visit.
const streetScenery=(()=>{
  let state;
  const active=()=>!!state&&state.zone===zone&&!schoolIsTrial()&&!lake&&(phase==='street'||(zone==='alley'&&phase==='boss'));
  const dock=()=>zone==='wharf'&&active();
  const alley=()=>zone==='alley'&&active();
  function enter(){
    if(zone!=='alley'&&zone!=='wharf')return;
    state={zone,supplies:[],spills:[],snag:null,cut:false};
    if(alley())streetRack.reset();
    if(dock()){
      streetCargo.setup();
      for(const f of foes)streetCargo.assign(f);
    }
  }
  function leave(){
    if(!state)return;
    // Travel keeps living fighters in visits. Never cache a carried prop or
    // an impulse that belongs to the old street in that actor list.
    for(const f of [player,...foes]){
      if(!f)continue;
      if(f.cargo){f.cargo.carrier=null;f.cargo=null}
      f.raidAfter=f.laneVy=0;
      f.boxCast=f.gripCast=null;
    }
    state=null;
    streetRack.reset();
  }
  function advance(dt){
    if(!active())return;
    if(player.gripCast&&(player.stun>0||player.a||player.toss<=.10+1e-6))player.gripCast=null;
    if(dock())return streetCargo.advance(dt);
    if(state.snag&&!state.snag.embed){state.snag=null;streetRack.release()}
    streetRack.tick(dt);
  }
  function foe(f,p,dt){
    if(active()&&f.laneVy){
      if(f.knock>0&&!f.held&&!f.flight&&!f.embed){
        f.y=clamp(f.y+f.laneVy*dt,scene.min,502);f.laneVy*=Math.exp(-7*dt);
      }else f.laneVy=0;
    }
    if(dock())streetCargo.step(f,p,dt);
    else enemy(f,p,dt);
  }
  const inReach=(x,y)=>!state.snag&&!state.cut&&abs(x-streetRack.x)<=81&&y<=scene.min+101;
  function pitch(a,v,g){
    if(!active())return;
    const p=player;
    // A counter-throw can start before the captive finishes passing the
    // shoulders. Continue from the actual body position without delaying K.
    if(v.x&&!v.y&&!g.beat&&(g.faceY||g.side!==a.d)){
      a.sweep={from:(a.x-p.x)*a.d,via:g.swing?g.via:g.faceY||1,startY:a.y-p.y};
    }
    if(alley()&&a.back&&inReach(a.endX,p.y)){
      a.wall='后景';a.endY=streetRack.y;a.streetRack=true;
    }
    // Preserve the registered rack and wall contacts used by the J follow-up.
    // A straight throw towards the camera should never select a side wall.
    if(!v.y||(!a.back&&a.wall))return;
    p.gripCast=a.cast={dx:v.x,dy:v.y};
    if(g.faceY===v.y&&!g.beat){
      a.cast.walkingStart=true;
      a.cast.startY=g.offsetY??0;
    }
    if(v.y>0)a.endY=Math.min(502,p.y+(v.x?81:115));
    if(v.x)return;
    a.axisY=a.attack.axisY=v.y;
    a.attack.wall=a.wall;
    a.originY=p.y;
    if(!a.wall)a.endX=p.x;
  }
  function arc(f,a,q){
    f.x=mix(a.pivot,a.endX,q);
    f.y=mix(a.originY,a.endY,q);
  }
  function pin(f,a){
    if(!a.streetRack||!alley()||f.dying||state.snag||state.cut)return false;
    state.snag=f;
    f.pinned=f.stun=3.6;
    f.z=f.crater.z=12;f.crater.streetRack=true;f.crater.wood=true;
    streetRack.catchAt(f);
    return true;
  }
  function snap(f){
    if(!alley()||state.snag!==f)return;
    state.snag=null;state.cut=true;
    streetRack.snap();
  }
  function ground(){
    if(alley())streetRack.draw();
    if(dock())streetCargoArt.ground();
  }
  function layer(stack){
    if(alley())stack.push([streetRack.y+1,streetRack.over]);
    if(dock())streetCargoArt.layer(stack);
    else for(const b of boxes)stack.push([b.y-(player.stand===b?24:0),()=>crate(b)]);
  }
  return {restore(saved){state=saved},get state(){return state},active,dock,alley,enter,leave,advance,foe,pitch,arc,pin,snap,ground,layer};
})();
