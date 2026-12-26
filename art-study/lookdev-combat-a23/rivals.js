// Windup, contact(s), recovery and geometry are used by both the AI and its tells.
const schoolsA2={
  paper:{name:'纸面',speed:82,actions:['straight','pair','knee']},
  stick:{name:'棍手',speed:60,actions:['sweep','point','cleave']},
  shade:{name:'青衣',speed:76,actions:['rush','whirl']}
};
const artsA2={
  straight:{name:'进步直拳',wind:0.39,reach:66,lane:24,step:16,damage:7,recover:0.31},
  pair:{name:'左右连拳',wind:0.50,reach:68,lane:24,step:22,damage:6,recover:0.38,second:0.255},
  knee:{name:'跃步顶膝',wind:0.56,reach:49,lane:27,step:58,damage:10,recover:0.45},
  sweep:{name:'拦腰横扫',wind:0.62,reach:112,lane:39,step:9,damage:10,recover:0.47},
  point:{name:'探步直刺',wind:0.51,reach:124,lane:18,step:24,damage:10,recover:0.39},
  cleave:{name:'当头劈',wind:0.76,reach:93,lane:23,step:33,damage:14,recover:0.62},
  rush:{name:'滑步穿掌',wind:0.60,reach:73,lane:25,step:104,damage:10,recover:0.42},
  whirl:{name:'回潮旋腿',wind:0.56,reach:91,lane:37,step:0,damage:11,recover:0.45,around:true}
};
function beginA2(f,p,id) {
  const move=artsA2[id];
  const step=Math.min(move.step,Math.max(0,abs(p.x-f.x)-(id==='knee'?32:45)));
  f.dir=sign(p.x-f.x)||f.dir;
  f.a={kind:id==='whirl'?'spin':'jab',move,id,t:0,wind:move.wind,first:move.wind,
    dur:move.wind+(move.second||0)+move.recover,step,
    from:f.x,dir:f.dir,beat:0,hit:false,did:false};
  f.turnA=(f.turnA||0)+1;
  lab.nextTell=live+0.38;
  lab.foeMove=schoolsA2[f.kind].name+' · '+move.name;
  lab.lastThreat=live;
}
function stepDistanceA2(a,t) {
  const span=a.id==='rush'?0.20:a.id==='knee'?0.22:0.135;
  return a.step*easeA2((t-a.first+span)/span);
}
function inReachA2(f,p,future=false) {
  const a=f.a, m=a.move;
  const x=future ? clamp(a.from+a.dir*a.step,30,scene.width-30) : f.x;
  const dx=(p.x-x)*a.dir;
  return (m.around?abs(dx)<=m.reach:dx>=-12 && dx<=m.reach)
     && abs(f.y-p.y)<=m.lane && p.z<(a.id==='cleave'?110:a.id==='whirl'?52:63);
}
const originalWindA2=imminentHit;
imminentHit=function(p,f) {
  const a=f.a;
  if (!a?.move) return originalWindA2(p,f);
  return !a.did && !a.hit && !f.dying && f.stun<=0 && a.wind>a.t &&
    a.wind-a.t<=windWindow+1e-8 && inReachA2(f,p,true);
};
function moveA2(f,p,dt) {
  const a=f.a,m=a.move;
  a.t+=dt;
  f.x=clamp(a.from+a.dir*stepDistanceA2(a,a.t),30,scene.width-30);
  if (a.id==='rush' && a.t>a.wind-0.18 && a.t<a.wind) {
    if (!softMotion && (!a.echo || a.t-a.echo>0.052)) {
      effects.push({type:'ghost',pose:['duel',9,0.40,0,1],x:f.x,y:f.y,z:0,d:a.dir,t:0,life:0.14});
      a.echo=a.t;
    }
  }
  if(a.t>=a.wind && !a.did) {
    if(!a.sound) {
      a.sound=true;
      cue23('swing',.14,f.kind==='stick'?.87:1.25);
      noiseLayer(0.10,f.kind==='stick'?1220:1780,0.13,0,'highpass');
      tone(f.kind==='stick'?177:268,0.106,'triangle',0.095,76);
    }
    if(!a.hit && !a.read && inReachA2(f,p)) {
      a.hit=true;
      const before=p.hp;
      hurtP(m.damage,f.x,false,f.streetTier);
      if (p.hp<before) {
        const stick=f.kind==='stick';
        cue23(stick?'elbow':a.id==='whirl'?'kick':a.id==='knee'?'knee':'jab',.43,stick?1.13:.92);
        if(stick)cue23('wood',.21,1.38);
        if (a.id==='whirl' || a.id==='cleave') p.vx*=1.32;
        // A guarded second punch cannot stunlock. Dodge or walk out after the first.
        if (a.id==='pair' && a.beat===0) {
          p.stun=0.105;
          p.guard=0.21;
          p.vx*=0.35;
        }
      }
    }
    if(a.t>=a.wind+0.068) {
      if(m.second && !a.beat && !a.read) {
        a.beat++;a.wind+=m.second; a.sound=a.hit=false;
      } else a.did=true;
    }
  }
  if (a.t>=a.dur) {
    f.a=null;
    f.cd=0.74+0.09*(f.id%4);
    if(f.kind==='shade' && a.id==='whirl' && !a.read) f.retreat=0.24;
  }
}
function thinkA2(f,p,dt) {
  physics(f,dt);
  f.x=clamp(f.x,26,scene.width-26);
  f.y=clamp(f.y,scene.min,502);
  f.wallKick=false;
  if(f.a) return moveA2(f,p,dt);
  const dx=p.x-f.x,dy=p.y-f.y,dist=abs(dx),school=schoolsA2[f.kind];
  f.dir=sign(dx)||f.dir;
  if (f.retreat>0) {
    f.retreat-=dt;
    f.x=clamp(f.x-f.dir*235*dt,32,scene.width-32);
    f.walk+=dt*15;f.walking=true;return;
  }
  const id=school.actions[(f.turnA||0)%school.actions.length], m=artsA2[id];
  const range=m.reach+m.step-9;
  const ready=foes.filter(g=>g.a&&!g.dying).length<2 && live>=lab.nextTell;
  const aligned=abs(dy)<=Math.min(18,m.lane-3);
  if (dist<=range && aligned && f.cd<=0 && ready) {
    beginA2(f,p,id);return;
  }
  const advance=dist>range-6;
  const between=dist<35 && abs(dy)<20;
  const sx=advance?f.dir:between?-f.dir*0.52:0;
  const sy=abs(dy)>7?sign(dy):0;
  if(sx||sy) {
    f.x=clamp(f.x+sx*school.speed*dt,26,scene.width-26);
    f.y=clamp(f.y+sy*school.speed*0.81*dt,scene.min,502);
    f.walking=true;f.walk+=dt*10;
  }
}
function settleA2(dt) {
  for(const h of lab.scars) {
    h.age+=dt;
    if(h.fade!=null) h.fade-=dt;
    h.burst=Math.max(0,h.burst-dt);
  }
  lab.scars=lab.scars.filter(h=>h.fade==null || h.fade>0);
  for(const b of lab.debris) {
    b.vz-=1020*dt;
    b.x+=b.vx*dt; b.z+=b.vz*dt; b.y+=b.vy*dt;
    b.angle+=b.spin*dt; b.life-=dt;
    if (b.z<0) {
      b.z=0;
      if(!b.bounced) {b.vz*=-0.26;b.vx*=0.38;b.bounced=true;}
      else {b.vz=b.vx=b.vy=b.spin=0;}
    }
  }
  lab.debris=lab.debris.filter(b=>b.life>0);
}
