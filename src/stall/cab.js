// The standard road clock, driver and moving contacts remain in traffic.js.
const cab71=(()=>{
  const front=v=>v.x+v.d*v.w/2;
  const edge=v=>front(v)+v.d*19;
  const stopped=v=>v?.type===0&&v.brake==='wait'&&v.speed===0&&v.pause>0;
  const eligible=(v,f)=>v.t>=0&&!v.hit.has(f.id)&&!f.dying&&!f.gone&&f.hp>0&&
    !f.held&&!f.embed&&!f.boss&&abs(f.y-v.y)<=v.lane;
  function across(v,f,a){
    return stopped(v)&&eligible(v,f)&&a&&a.d===-v.d&&!a.back&&!a.pop&&!a.airCatch&&
      !a.attack.diveThrow&&(a.endX-edge(v))*a.d>=0&&(edge(v)-a.pivot)*a.d>0;
  }
  function buffer(f){
    if(!across(vehicle,f,f.flight)||f.flight.passed71)return false;
    f.flight.punch71=true;
    return true;
  }
  function brace(p,beforeX){
    const v=vehicle,d=p.dir;
    if(!stopped(v)||p.z||p.stun>0||d===v.d||abs(p.y-v.y)>v.lane)return;
    const limit=edge(v)-78*d,g=grappleState.grip;
    if(g&&(p.x-beforeX)*d>0&&(beforeX-edge(v))*d<0){
      const x=d*Math.max(beforeX*d,Math.min(p.x*d,limit*d));
      g.f.x+=x-p.x;p.x=x;
    }
    const f=p.toss&&foes.find(f=>f.flight&&!f.flight.free);
    if(f&&across(v,f,f.flight)&&(p.x-limit)*d>0)
      p.x=f.flight.pivot=clamp(p.x-d*Math.min(4.5,(p.x-limit)*d),27,scene.width-27);
  }
  function horn(){
    tone(377,.17,'triangle',.19,365);
    tone(489,.16,'sine',.13,478,.009);
  }
  function rebound(v,f){
    v.hit.add(f.id);
    v.bumpedAt=v.t;
    // Drag is exp(-7t). The recoil carries a little under 42 street units,
    // back into J range, with a low arc and a short grounded recovery.
    if(!f.dying&&f.hp>0){
      Object.assign(f,{a:null,recoil:v.d,vx:277*v.d,vz:152,z:Math.min(16,f.z)+.1,
        glide:0,fallDir:v.d,fallSound:true,wallKick:false,knock:.19,
        stun:Math.max(f.stun,.64),cd:Math.max(f.cd,.86)});
      if(rowA2(f)!=null)bruise21(f,null,v.d,true);
    }
    freeze=Math.max(freeze,.083);
    if(!softMotion){shake=Math.max(shake,4);kickCam(v.d,4.8,.14)}
    const x=front(v);
    burst(x,v.y-37,'#ffda8a',13,173);
    effects.push({type:'ring',t:0,life:.19,x,y:v.y,z:37,color:'#fff1ae'});
    cue23('slam',.65,1.09);
    noiseLayer(.09,1630,.19);
    tone(154,.17,'triangle',.24,66);
    tone(871,.12,'sine',.07,510,.025);
    horn();
    streetStall.event('cab',f);
    wreck71.dent(v,f.impact71,f.impact71?.prop71?2:1);
  }
  // Evaluate the actual released pose once, after school-specific arc changes.
  function intercept(f,a){
    const v=vehicle;
    if(!across(v,f,a)||a.passed71)return false;
    if(a.q<.12)a.bonnet71=v;
    if(a.bonnet71===v){
      const q=clamp((a.d*(f.x-a.pivot)+3)/(a.d*(edge(v)-a.pivot)+3),0,1);
      f.z=Math.min(f.z,64-49*q*q);
    }
    if((f.x-edge(v))*a.d<0)return false;
    a.passed71=true;
    if(f.z>=v.clear||a.bonnet71!==v&&(f.x-edge(v))*a.d>23)return false;
    a.cab71=true;f.flight=null;
    f.x=clamp(edge(v),26,scene.width-26);
    grappleState.damage(f,grappleState.throwDamage(),a.attack,277,152,true,v.d);
    reward(a.attack);
    rebound(v,f);
    if(a.punch71&&!f.dying&&!moves.length&&!grappleState.input&&!grappleState.grip&&player.stun<=0)
      grappleState.follow();
    return true;
  }
  function drive(v,dt){
    if(v.damage71==null)Object.assign(v,{brakedAt:-10,bumpedAt:-10,leavingAt:-10,damage71:0,phase71:'intact'});
    if(v.brake==='disabled'){
      wreck71.tick(v);
      if(v.clearAt71!=null&&v.t>=v.clearAt71){
        vehicle=null;nextCar=live+rand(3.1,5.4);
      }
      return true;
    }
    const was=v.brake;
    stepDriver(v,dt);
    if(was==='cruise'&&v.brake==='slow'){
      v.brakedAt=v.t;
      noiseLayer(.29,2210,.085,0,'highpass');
      tone(536,.26,'triangle',.065,238);
      dust(v.x+51*v.d,v.y,-v.d,'#edce9b',6);
    }
    if(was==='wait'&&v.brake==='go')v.leavingAt=v.t;
    for(const f of foes){
      if(!stopped(v))break;
      if(!eligible(v,f)||f.flight||f.stun<=0||f.vx*v.d>=0||f.z>=v.clear)continue;
      if((f.x-edge(v))*v.d<=0&&(f.x-front(v))*v.d>=-12){
        f.x=edge(v);rebound(v,f);
      }
    }
    return false;
  }
  function lamp(x,y,r,bright,fade){
    const glow=c.createRadialGradient(x,y,1,x,y,r);
    glow.addColorStop(0,bright);glow.addColorStop(1,fade);
    ellipse(x,y,r,r,glow);
  }
  function draw(v){
    if(v.damage71==null)return drawCar(v);
    const x=proj(v.x,v.y),y=sightY(v.y),s=depth(v.y);
    if(x< -232||x>1210)return;
    // Nothing from the intact cab, including its wheels, survives underneath.
    if(v.phase71==='wreck'){salvage71.draw(v,x,y,s);return}
    const slow=v.brake==='slow',parked=stopped(v);
    const t=v.t-v.brakedAt,b=v.t-v.bumpedAt,go=v.t-v.leavingAt;
    const dent=softMotion?0:Math.cos(b*36)*Math.exp(-b*10);
    const pitch=softMotion ? 0 : (slow||parked ? .28 : 0)+Math.sin(t*9)*Math.exp(-t*3.6)
      +dent*.63-Math.sin(go*10)*Math.exp(-go*4)*.7;
    const hot=slow||parked;
    c.save();
    c.translate(x,y);c.scale(s,s);
    if(hot){
      ellipse(-v.d*80,0,32,6,'#f547292a');
      ellipse(-v.d*87,-2,17,3,'#fb804743');
    }
    c.translate(-v.d*4.5*dent,0);
    c.rotate(.043*v.d*pitch);
    c.scale(1,1-.057*pitch);
    // Keep the native atlas registration, wheels, shadow and brake lights.
    c.save();c.scale(1/s,1/s);c.translate(-x,-y);drawCar(v);c.restore();
    c.scale(-v.d,1);
    taxiArt71.body(v);
    if(v.brake==='disabled'){c.restore();return}
    c.globalCompositeOperation='lighter';
    const beam=c.createLinearGradient(-80,-30,-213,1);
    beam.addColorStop(0,hot?'#ffcb6652':'#f6d88930');
    beam.addColorStop(1,'#f5db9d00');
    c.beginPath();c.moveTo(-80,-32);c.lineTo(-225,-21);
    c.lineTo(-225,10);c.lineTo(-80,-26);c.fillStyle=beam;c.fill();
    lamp(-81,-29,hot?26:18,'#ffd770b0','#ffd17000');
    rect(-84,-32,6,6,'#fff1c1');
    if(hot){
      lamp(82,-30,26,'#ff462ec4','#ff311300');
      rect(80,-35,6,9,'#ff6742');
      line(73,-31,93,-31,'#ff946dcd',1.4);
      if(parked&&v.pause<.38)lamp(-81,-29,34,'#fff59bea','#ffcf6000');
    }
    if(b<.22&&!softMotion){
      const q=b/.22;
      c.globalAlpha=(1-q)**2;
      lamp(-90,-35,48,'#ffef9acf','#ffc65000');
      for(let i=0;i<7;i++){
        const a=i*.43+1.95,r=18+(i%3)*9;
        const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
        line(-90+dx*q,-35+dy*q,-90+dx*(q+.72),-35+dy*(q+.72),'#ffe7a3',i%2?1:2.2);
      }
    }
    c.restore();
  }
  return {drive,intercept,draw,buffer,brace};
})();
