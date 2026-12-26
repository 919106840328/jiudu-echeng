// Traffic state belongs to this visit and to the actual vehicle, never to a save.
const trafficLife=(()=>{
  const street=()=>!!scene?.road||zone==='foodlane';
  function choose(j){
    if(zone==='foodlane')return 3;
    // Rotate, don't remove, any of the four vehicles in the street sequence.
    if(player.trafficOffset==null){
      const first=zone==='pier'?1:zone==='market'?2:j%4;
      player.trafficOffset=(first-j%4+4)%4;
    }
    return (j+player.trafficOffset)%4;
  }
  function arriveAt(v){
    if(v.type===1&&zone==='pier'&&v.d===-1&&v.y===lanes[0]){
      v.stop=trafficStop.setup(!player.sawBus);
      player.sawBus=true;
    }
    if(v.type===2)v.patrol=trafficPatrol.setup();
    if(v.type===3)v.scoops=0;
  }
  function drive(v,dt){
    if(v.stop){
      trafficStop.drive(v,v.stop,dt);
      trafficStop.street(v.stop);
      if(v.stop.phase==='doors'){
        for(const f of [player,...foes])trafficStop.solid(f,v);
        return false;
      }
    }else if(v.patrol){
      trafficPatrol.drive(v,v.patrol,dt);
      trafficPatrol.bystander(v.patrol,dt);
      if(v.warning&&!v.warning.pulse)return false;
    }else if(v.type===3)trafficRider.drive(v,dt);
    else v.x+=v.d*v.speed*dt;
    return v.speed>0;
  }
  // An actor with an attack in progress, an elite or a carrier owns its movement.
  function free(f){
    return !f.a&&!f.boss&&f.rank!=='elite'&&!f.weapon71&&!f.tactic71&&!f.cargo&&!f.held&&!f.flight&&!f.embed&&
      !f.dying&&!f.schoolDummy&&!f.spar&&f.stun<=0&&f.knock<=0&&f.z<=0;
  }
  function covered(f,v=vehicle){
    return v?.type===1&&v.t>=0&&abs(f.x-v.x)<v.w/2+21&&f.y<=v.y+6&&f.y>v.y-164;
  }
  function yieldToBus(f,p,v){
    if(!v.speed)return false;
    const dy=abs(f.y-v.y),side=Math.sign(f.y-v.y);
    if(dy<=v.lane||(p.y-v.y)*side>=0)return false;
    const along=(f.x-v.x)*v.d;
    const eta=Math.max(-v.t,0)+(along-v.w/2)/v.speed;
    const crossing=(dy+v.lane+13)/(f.kind==='stick'?47:59);
    return along>=-v.w/2-36&&eta<=crossing+1.34;
  }
  function steer(f,p,dt){
    const v=vehicle;
    const movable=v?.type===1&&free(f);
    const yielding=movable&&yieldToBus(f,p,v);
    if(f.busYield&&!yielding)f.cd=Math.max(f.cd,.36);
    f.busYield=!!yielding;
    if(v?.warning&&!v.warning.pulse&&free(f)&&trafficPatrol.retreat(f,p,v.warning,dt))return true;
    if(!movable)return false;
    if(v.stop?.phase==='doors'&&trafficStop.detour(f,p,v,dt))return true;
    if(!yielding)return false;
    physics(f,dt);
    const edge=v.y+Math.sign(f.y-v.y)*52;
    const dy=clamp(edge-f.y,-43*dt,43*dt),dx=abs(p.x-f.x)>128?Math.sign(p.x-f.x)*dt*34:0;
    f.dir=Math.sign(p.x-f.x)||1;f.y=clamp(f.y+dy,scene.min,502);f.x+=dx;
    f.walking=!!(dy||dx);if(f.walking)f.walk+=dt*8;
    return true;
  }
  let source=null;
  function stepEnemy(f,p,dt){
    if(dojo||schoolPracticing())return enemy(f,p,dt);
    if(!vehicle&&!f.busYield)return enemy(f,p,dt);
    if(steer(f,p,dt))return;
    if((covered(f)||covered(p))&&!f.dying&&!f.held&&!f.flight&&!f.embed){
      // A hidden wind-up cannot resolve through a bus or on the first frame after it passes.
      if(!f.boss&&f.rank!=='elite')f.a=null;
      f.cd=Math.max(.42,f.cd);
    }
    source=f;
    try{enemy(f,p,dt)}finally{source=null}
  }
  function blocked(){
    return !!source&&(covered(source)||covered(player));
  }
  function ground(){
    if(dojo||schoolPracticing())return;
    if(vehicle?.patrol)trafficPatrol.paint(vehicle);
    if(vehicle?.type===3)trafficRider.trail(vehicle);
    if(courier?.service)trafficCourier.paint(courier);
  }
  function people(stack){
    if(!vehicle||dojo||schoolPracticing())return;
    const stop=vehicle.stop;
    if(stop)stack.push([440,trafficStop.signpost]);
    for(const h of (stop||vehicle.patrol)?.people||[])stack.push([Math.max(397,h.y),()=>trafficStop.person(h)]);
  }
  function paintVehicle(v){
    if(v.type!==1||v.t<0)return drawCar(v);
    const hidden=[player,...foes].some(f=>covered(f,v));
    c.save();
    if(hidden)c.globalAlpha*=.55;
    drawCar(v);
    c.restore();
  }
  return {street,choose,arriveAt,drive,stepEnemy,blocked,covered,free,ground,people,paintVehicle,
    get source(){return source}};
})();
