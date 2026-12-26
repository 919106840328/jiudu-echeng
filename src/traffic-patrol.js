// 司门口。巡逻车只对看得见的斗殴鸣笛。警灯先圈定街面，笛响时再看谁还在交手。
const trafficPatrol=(()=>{
  const delay=.8,rx=258,ry=115;
  const setup=()=>({people:zone==='market'?[{kind:2,x:866,y:466,dir:-1,walk:true}]:[],warnings:0,pulses:0});
  function siren(pan){
    if(!sound||!ac)return;
    if(!ac.createStereoPanner){alertRoad(2);return}
    const stereo=ac.createStereoPanner();
    stereo.pan.value=pan;stereo.connect(bus);
    const osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;
    osc.frequency.setValueAtTime(548,t);
    osc.frequency.exponentialRampToValueAtTime(824,t+.38);
    osc.frequency.exponentialRampToValueAtTime(548,t+.8);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.103,t+.04);
    gain.gain.exponentialRampToValueAtTime(.065,t+.53);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.82);
    osc.connect(gain);gain.connect(stereo);osc.start(t);osc.stop(t+.83);
  }

  function attacking(f){
    if(f===player&&(grappleState.grip||f.toss>0))return true;
    return !!f.a&&!f.a.evasion&&!['blink','dodge','parry','still'].includes(f.a.kind);
  }
  function contact(f,source){
    if(!vehicle?.patrol||dojo||schoolPracticing())return;
    f.patrolStruck=live+.4;f.patrolHit=0;
    if(source)source.patrolHit=live+.4;
  }
  const inside=(f,w)=>((f.x-w.x)/rx)**2+((f.y-w.y)/ry)**2<=1;
  function role(f){
    if(f.dying||f.gone||f.hp<=0||f.embed)return '';
    if(f!==player&&(f.held||f.flight))return 'victim';
    if(attacking(f)||live<f.patrolHit&&!f.a&&(!f.walking||f!==player))return 'attacker';
    if(live<f.patrolStruck&&!f.walking&&!f.a)return 'victim';
    return '';
  }
  function seesFight(w){
    if(abs(player.x-w.x)>154||!inside(player,w))return false;
    return foes.some(f=>{
      if(f.dying||!f.hp||!inside(f,w))return false;
      if(f.held||f.flight||live<f.patrolStruck||live<player.patrolStruck)return true;
      if(abs(f.y-player.y)>58)return false;
      const gap=abs(f.x-player.x);
      return (attacking(f)&&gap<183)||(attacking(player)&&
        (gap<155||player.a?.ranged&&gap<380));
    });
  }
  function retreat(f,p,w,dt){
    if(!inside(f,w)||live<f.patrolHit||live<f.patrolStruck)return false;
    const dx=f.x-p.x,dy=f.y-p.y;
    if(Math.hypot(dx,dy*1.35)<82)return false;
    physics(f,dt);
    const dir=Math.sign(dx)||-p.dir;
    f.x=clamp(f.x+dir*dt*87,27,scene.width-27);
    f.y=clamp(f.y+(Math.sign(dy)||1)*dt*35,scene.min,502);
    f.dir=-dir;f.walking=true;f.walk+=dt*7;f.cd=Math.max(f.cd,.42);
    return true;
  }
  function shock(w,patrol){
    w.pulse=live;patrol.pulses++;
    // Take both sides of a grab before releasing it. One pass, independent of the hit sweep.
    const targets=[player,...foes].filter(f=>inside(f,w)).map(f=>[f,role(f)]).filter(([,r])=>r);
    const nearest=foes.filter(f=>!f.dying).sort((a,b)=>abs(a.x-player.x)-abs(b.x-player.x))[0];
    const push=Math.sign(player.x-(grappleState.grip?.f||nearest)?.x)||-player.dir;
    siren(clamp((w.x-cam-480)/485,-.93,.93));
    tone(116,.22,'triangle',.17,44);
    if(targets.length){
      if(!softMotion){shake=Math.max(shake,3.8);kickCam(push,3.6,.15)}
      freeze=Math.max(freeze,.065);
    }
    for(const [f,r] of targets){
      const attackingNow=r==='attacker',resistant=f.boss||f.rank==='elite';
      const damage=Math.min(Math.max(0,f.hp-1),(attackingNow?8:2)*(resistant?.5:1));
      const d=f===player?push:Math.sign(f.x-player.x)||-push;
      if(f===player){
        if(streetStall.active&&streetStall.state.carry)furniture71.drop(f);
        interruptGrip();
        adventureGrip.school.reset(f);
        moves=[];heldQi=false;grappleState.input=null;
        f.wind=f.qiHold=null;f.combo=0;chainTime=chain=0;
        f.guard=Math.max(f.guard,attackingNow?.61:1.04);
      }else{
        if(streetStall.active)scuffle71.interrupt(f);
        if(f.held)releaseGripA();
        f.flight=f.reacting=null;
        f.cd=Math.max(f.cd,attackingNow?.94:.69);
        if(!attackingNow)f.patrolSafe=f.safeCatch=live+.62;
      }
      f.hp-=damage;f.a=null;f.patrolStruck=f.patrolHit=0;f.walking=false;
      f.wallKick=false;f.glow=.14;
      f.stun=(attackingNow?.6:.15)*(resistant?.5:1);
      f.knock=0;f.vx=d*(resistant?155:407);
      f.vz=Math.min(f.vz,0);
      if(damage)flash(f.x,f.y-f.z-109,'−'+damage,attackingNow?'#ffad85':'#b0eaff',18);
      burst(f.x,f.y-f.z-44,'#e1faff',9,98);
    }
  }
  function drive(v,patrol,dt){
    if(!v.warning){
      // A braking patrol projects its halt point onto the same plane used by the ring.
      const spot={x:v.x+v.d*192,y:v.y};
      if(v.x>=-20&&v.x<=scene.width+20&&seesFight(spot)){
        v.warning={...spot,start:live,from:v.x,pulse:0};
        patrol.warnings++;
        tone(410,.17,'triangle',.086,616);
        tone(635,.16,'triangle',.077,887,.38);
      }
    }
    const w=v.warning;
    if(w&&!w.pulse){
      const t=clamp((live-w.start+1e-8)/delay,0,1);
      v.x=mix(w.from,w.x,1-(1-t)**2);
      v.speed=480*(1-t);
      if(t>=1)shock(w,patrol);
    }else{
      if(w)v.speed=Math.min(v.v,v.speed+640*dt);
      v.x+=v.d*v.speed*dt;
    }
  }
  function bystander(patrol,dt){
    const h=patrol.people[0];
    if(!h)return;
    const w=vehicle?.warning;
    if(w&&!h.flee&&abs(h.x-w.x)<rx+90){
      h.dir=h.x>=w.x?1:-1;h.flee=true;
    }
    h.x+=h.dir*(h.flee?158:42)*dt;
    if(h.flee)h.y=Math.min(493,h.y+dt*47);
    if(h.x< -76||h.x>scene.width+76)patrol.people.length=0;
  }
  function paint(v){
    const w=v.warning;
    c.save();
    if(w&&(!w.pulse||live-w.pulse<.63)){
      const q=w.pulse?clamp((live-w.pulse)/.63,0,1):0;
      const t=clamp((live-w.start)/delay,0,1);
      const x=proj(w.x,w.y);
      c.translate(x,sightY(w.y));
      c.globalAlpha=1-q;
      const ink=c.createLinearGradient(-rx,0,rx,0);
      ink.addColorStop(0,'#ff5346');ink.addColorStop(.48,'#ffb678');
      ink.addColorStop(.52,'#b8e4ff');ink.addColorStop(1,'#398bff');
      // Thin, fixed perimeter. The second brushstroke fills in over the warning.
      ellipse(0,0,rx,ry,'#201e2e68',false,8);
      ellipse(0,0,rx,ry,ink,false,3);
      c.save();c.globalAlpha*=.14+.09*t;ellipse(0,0,rx,ry,ink);c.restore();
      c.beginPath();c.ellipse(0,0,rx-6,ry-5,0,-Math.PI/2,TAU*t-Math.PI/2);
      c.strokeStyle='#fff5d5';c.lineWidth=2.8;c.stroke();
      if(!w.pulse){
        const src=proj(v.x,v.y)-x;
        for(const side of [-1,1]){
          c.save();c.globalAlpha*=softMotion?.23:.21+.08*Math.sin(16*live*side);
          pathA2([src,-86,side*rx*.91,-36,side*rx*.83,51]);
          c.fillStyle=side>0?'#62bdff':'#ff6553';c.fill();c.restore();
        }
      }else{
        for(let j=0;j<3;j++){
          const a=clamp(q*1.95-j*.26,0,1);
          if(!a||a===1)continue;
          const size=softMotion?.98:.15+.88*(1-(1-a)**2);
          ellipse(0,-10*(1-a),rx*size,ry*size,j===1?ink:'#fff5da',false,1+6*(1-a));
        }
      }
    }
    c.restore();
  }
  return {setup,attacking,contact,drive,paint,bystander,inside,retreat};
})();
