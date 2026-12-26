// Ordinary traffic uses only real, settled drops. The player's paid order never
// enters this path, and the same drop cannot be banked by two collectors.
const trafficRider=(()=>{
  const available=d=>d.kind==='yuan'&&d.rest&&!d.got&&d.yuan>0;
  function next(v,x,y){
    let best,nearest=Infinity;
    for(const d of drops){
      const dx=(d.x-x)*v.d;
      if(!available(d)||dx<=0||dx>=nearest||abs(d.y-y)>.87*dx+17)continue;
      if(d.y<scene.min+2||d.y>500)continue;
      best=d;nearest=dx;
    }
    return best;
  }
  function drive(v,dt){
    const x=v.x+v.d*v.w/2,step=v.speed*dt;
    const goal=!v.flustered&&next(v,x,v.y);
    v.x+=v.d*step;
    if(v.flustered)return;
    const shift=goal?(goal.y-v.y)*step/Math.max(step,abs(x-goal.x)):0;
    v.y=clamp(v.y+clamp(shift,-.87*step,.87*step),scene.min+2,500);
    let collected=false;
    for(const d of drops){
      const along=(d.x-x)*v.d;
      if(!available(d)||along< -14||along>step+14||abs(d.y-v.y)>23)continue;
      collectDrop(d);
      v.scoops++;v.banked=(v.banked||0)+d.yuan;v.lastScoop=live;
      burst(d.x,d.y-11,'#ffcb55',6,76);
      tone(890+v.scoops%5*99,.113,'sine',.118,1520);
      collected=true;
    }
    if(collected){
      drops=drops.filter(d=>!d.got);
      // A street combo may already have earned a snack. Toss that actual
      // bundle to the hero, preserving its item, quantity and transfer on exit.
      const snack=v.scoops>=3&&!v.tossed&&drops.find(d=>d.rest&&!d.got&&d.kind==='food'&&
        abs(d.x-v.x)<245&&abs(d.y-v.y)<142);
      if(snack){
        v.tossed=true;
        const x=v.x-v.d*31,y=v.y;
        Object.assign(snack,{x,y,z:62,vz:193,vx:(player.x-x)/.7,vy:(player.y-y)/.7,rest:false});
        tone(528,.21,'triangle',.14,1200);
      }
      write();
    }
  }
  function trail(v){
    if(v.flustered)return;
    let x=v.x+v.d*v.w/2,y=v.y;
    const offset=softMotion?0:(live*91)%39;
    for(let i=0;i<12;i++){
      const d=next(v,x,y);
      if(!d)break;
      const sx=proj(x,y),ex=proj(d.x,d.y);
      const len=Math.hypot(ex-sx,d.y-y);
      c.save();c.translate(sx,sightY(y));c.rotate(Math.atan2(d.y-y,ex-sx));
      line(0,0,len,0,'#ffbd4329',23);line(0,0,len,0,'#ffdd7970',1.4);
      for(let j=offset;j<len;j+=39){
        line(j-7,-5,j,0,'#fff0abce',2);line(j-7,5,j,0,'#fff0abce',2);
      }
      c.restore();x=d.x;y=d.y;
    }
  }
  function box(v){
    if(!v.scoops)return;
    c.save();c.translate(-34*v.d,-49);
    if(live-v.lastScoop<.32)ellipse(0,0,20,20,'#ffda8055');
    rect(-16,-10,32,20,'#462918');rect(-15,-9,30,18,'#225447');
    c.fillStyle='#ffdc78';c.font='bold 14px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    c.fillText('×'+v.scoops,0,0);
    c.restore();
  }
  return {drive,trail,box};
})();
