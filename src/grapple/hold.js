// Shared by the adventure and the review room. Inputs and rewards stay with the host.
function targetA(embedded = false,step10=false) {
  const p = player;
  return foes.filter(f => !f.dying && !f.boss && rowA2(f)!=null && !f.flight && !f.held && !!f.embed === embedded &&
    (embedded || (f.z < 12 && f.knock <= 0 && !(live < f.safeCatch) &&
      (f.rank !== 'elite' || !adventureGrip?.street || adventureGrip.street.open(f)))) &&
    (f.x-p.x)*p.dir >= (embedded ? -32 : -15) && abs(f.x-p.x) <= (embedded ? 94 : (grappleState.reach ?? 83)+(step10?3:0)) &&
    abs(f.y-p.y) <= (embedded ? (f.crater?.stall71 ? 104 : 48) : (step10&&(f.x-p.x)*p.dir>0?31:30)))
    .sort((a,b) => (!embedded && (+(b.rank==='elite') - +(a.rank==='elite'))) ||
      abs(a.x-p.x)+abs(a.y-p.y) - abs(b.x-p.x)-abs(b.y-p.y))[0];
}
function releaseGripA() {
  const g = grappleState.grip;
  grappleState.grip = null;
  if (!g) return;
  const f = g.f;
  f.held = false; f.stun = 0.21; f.cd = 0.47; f.z = 0;
  grappleState.onDrop(g);
}
function strikeA(f, damage, force, up, dir, knock = true) {
  const a = {kind:'grab',dir, hit:new Set([f.id]),falls:new Set(),qi:false,rate:1};
  grappleState.damage(f, damage, a, force, up, knock, dir);
}
function wallA(p,v) {
  if (v.y<0) return p.y<=scene.min+78 ? '后景' : '';
  return (v.x || p.dir)<0 ? (p.x<=168 ? '左墙' : '') : (p.x>=scene.width-168 ? '右墙' : '');
}
// The pivot and throw share a committed facing. Flight is simulated separately
// from the player, so guarding or catching someone else never erases a wall hit.
function throwA(v, key) {
  const f = grappleState.grip.f, p = player, back = v.y < 0, d = back && (grappleState.review || !streetScenery.active()) ? p.dir : v.x || p.dir;
  const wall = wallA(p,v);
  const x = f.x, y = f.y;
  releaseGripA();
  f.flight = { t:0, wall, back, d, x,y, pivot:p.x, hit:new Set(),
    attack:{kind:'grab',dir:d,hit:new Set([f.id]),falls:new Set(),qi:false,rate:1},
    endX:back ? clamp(p.x + d*59,78,scene.width-78) :
         wall ? (d < 0 ? 58 : scene.width-58) : clamp(p.x + d*235,33,scene.width-33),
    endY:back ? (wall ? scene.min+6 : Math.max(scene.min+10,p.y-115)) : p.y };
  if(streetStall.active)streetStall.pitch(f.flight,f);
  f.stun = 1; f.dir=-d; p.dir = d;
  p.toss = action21.toss.end/60; p.castBack=back; p.turnDir=d;
  grappleState.report(key,wall ? '摔向'+wall : '摔出');
  tone(264,0.12,'triangle',0.15,105);
}
const easeA2 = t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function flyA(f,dt) {
  const a=f.flight;
  a.t+=dt;
  if(!launch21(f,a)) return;
  if(streetStall.active&&cab71.intercept(f,a))return;
  for(const other of foes) {
    if (other===f || other.flight || other.embed || other.held || other.dying || a.hit.has(other.id)) continue;
    if (abs(f.x-other.x)<42 && abs(f.y-other.y)<30 && abs(f.z-other.z)<91) {
      grappleState.damage(other,13,a.attack,284,198,true,a.d);
      cue23('knee',.42,1.14);
      a.hit.add(other.id);
    }
  }
  const hitCrate=!grappleState.review&&streetCargo.contact(f,a);
  const hitTable=streetStall.active&&streetStall.tableContact(f,a);
  if(!hitCrate&&!hitTable&&a.t*60 < action21.toss.impact-1e-6)return;
  f.flight=null;
  const damage=a.wall?15:grappleState.throwDamage();
  grappleState.damage(f,damage,a.attack,a.wall?0:277,a.wall?0:146,true,a.d);
  if(hitCrate)streetCargo.rebound(f,a.d,a.axisY);
  if(!dojo)reward(a.attack);
  if (a.wall) {
    // A fatal pin uses the original death exactly once. Delay its fall only.
    f.embed=a.wall; f.pinned=f.stun=f.dying?1.12:5;
    f.knock=f.vx=f.vz=0; f.fallSound=false;
    f.crater={x:f.x,y:f.y,z:f.z,dir:a.d,back:a.back,seed:grappleState.review?17:f.id*17,
      wood:a.back && (f.x<433 || f.x>882),age:0,fade:null};
    if(!a.streetRack||!streetScenery.pin(f,a))grappleState.scars.push(f.crater);
    if(streetStall.active)streetStall.pin(f,a);
    wallImpactA2(f,false);
    tone(69,0.23,'sine',0.29,31,0.064);
    if(a.follow && !f.dying && !moves.length && !grappleState.input && !grappleState.grip) grappleState.follow();
  } else {
    cue23('slam',.66,.94);
    dust(f.x,f.y,a.d,'#e1ba7d',14);
    if(a.table71)streetStall.slam(f,a.d);
    else {freeze=0.07; kickCam(a.d,4,0.12);}
  }
}
function wallImpactA2(f,smash) {
  const hole=f.crater;
  wallSound23(smash,hole.wood);
  const n=hole.streetRack?(smash?8:0):smash?24:15;
  let seed=hole.seed+(smash?31:0);
  const pick=(lo,hi)=>mix(lo,hi,((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
  for(let i=0;i<n;i++) {
    const theta=(i+pick(-0.3,0.3))*TAU/n;
    const r=pick(0.82,1.07)*(smash?51:41);
    const x=Math.cos(theta),z=Math.sin(theta);
    grappleState.debris.push({x:f.x+x*r,y:f.y+pick(0,9),z:f.z+47+z*r*0.76,
      vx:x*pick(100,smash?285:174),vy:pick(0,65),vz:z*pick(84,smash?214:130)+pick(50,108),
      angle:pick(0,6),spin:pick(-12,12),wood:hole.wood,size:pick(1.7,5.7),life:pick(0.52,0.92),bounced:false});
  }
  hole.burst=smash?0.24:0.15;
  const z=smash?hole.contactZ:f.z+48;
  effects.push({type:'ring',x:f.x,y:f.y,z,t:0,life:0.27,color:smash?'#ffedac':'#f0ab67'});
  freeze=smash?0.105:0.082; shake=smash?7:5;
  kickCam(hole.dir,smash?7:5,0.16);
  tone(smash?126:96,0.31,'sine',0.43,32);
  noiseLayer(0.19,hole.wood?1480:840,0.34);
  noiseLayer(0.12,3140,0.15,0.074,'highpass');
}
function loosenA2(f) {
  f.crater.fade=1.6; f.embed=null; f.stun=f.knock=0.45;
  f.fallSound=true; f.vz=-40; f.cd=0.67;
}
function smashA2(f,wave=null) {
  const hole=f.crater;
  const marker=effects.length;
  const d=hole.back ? sign(f.x-player.x)||player.dir : -hole.dir;
  loosenA2(f);
  if (wave) {
    grappleState.damage(f,Math.round(wave.base),wave,226,207,true,d);
    grappleState.report('L','气功破墙');
  } else {
    strikeA(f,45,hole.back?247:432,264,d);
    grappleState.report('J','破墙重击');
  }
  f.wallKick=false; f.returnLane=hole.back?0.51:0;
  f.exit21={t:0,back:hole.back,d:hole.dir};
  // Hold a short grounded recovery after the descent, including on side walls.
  if(!f.dying) {f.stun=0.78;f.knock=0.70;}
  hole.broken=true;
  hole.contactZ=wave?hole.z+48:(sightY(f.y)-sightY(player.y)+96*depth(player.y))/depth(f.y);
  effects=effects.filter((e,i)=>i<marker || (e.type!=='hit' && e.type!=='ring'));
  focus21(f);
  noiseLayer(0.13,2180,0.18,0.12,'highpass');
  if(hole.streetRack)streetScenery.snap(f);
  if(streetStall.active)streetStall.breakPin(f);
  wallImpactA2(f,true);
  burst(f.x,f.y-100,gold,26,250);
}
const blowsA2=['短拳击腹','提膝撞击','压肘重击'];
function gripActA(cmd) {
  const g=grappleState.grip;
  if (cmd.type==='drop') {releaseGripA();grappleState.report(cmd.key,'松手');return true;}
  if (g.beat>0 && stepTime21(g)+1e-6<grabArts21[g.count].link) return false;
  if (cmd.type==='throw') {
    throwA(cmd.dir,cmd.key);
    if (cmd.follow && g.f.flight.wall) g.f.flight.follow=true;
    else if(cmd.follow&&streetStall.active)cab71.buffer(g.f);
    return true;
  }
  if (g.count>=3) {grappleState.report('J','已打满 · K 摔出');return true;}
  g.beat=grabArts21[g.count+1].end/60;
  g.span=g.beat; g.count++; g.hit=false; g.dir=player.dir;
  cue23('swing',g.count===1?.105:.16,[0,1.36,1.05,.95][g.count]);
  return true;
}
function beatA2(g,dt) {
  g.beat=Math.max(0,g.beat-dt);
  if(g.beat && !g.hit && stepTime21(g)+1e-6>=grabArts21[g.count].contact) {
    g.hit=true;
    const marker=effects.length;
    strikeA(g.f,6,0,0,g.dir,false);
    focus21(g.f);
    // Keep damage figures, but use the paired contact point instead of the
    // generic, torso-centred flash from the basic attack.
    effects=effects.filter((e,i)=>i<marker || e.type!=='hit');
    gain(8);
    grappleState.report('J',blowsA2[g.count-1]+' '+g.count+'/3');
    if(g.count===2) g.f.vx=0;
    if(g.f.dying) releaseGripA();
  }
}
function normalOpenA(a) {
  return !a || (a.normal && a.t >= a.wind + (a.hit.size ? 0.022 : 0.046));
}

function combatGrip(p,a,dt) {
  if (a.finish) {
    a.t+=dt;
    const f=a.finish;
    if (!a.did) {
      if (!f.embed || f.dying) {p.a=null;return;}
      const q=easeA2((a.t*60-3)/7);
      const dip=curve21([[0,0],[4,-4],[7,-2],[10,0]],a.t*60)[0];
      p.x=clamp(mix(a.fromX,f.x-55*a.dir,q)+a.dir*dip,27,scene.width-27);
      p.y=clamp(mix(a.fromY,f.y+6,q),scene.min,502);
      if(!a.drove && a.t*60>=7) {
        a.drove=true;
        cue23('swing',.23,1.06);
        dust(p.x-21*a.dir,p.y,a.dir,'#d9b685',6);
        noiseLayer(0.09,1400,0.13,0,'highpass');
      }
      if (a.t+1e-6>=a.wind) {
        a.did=true; p.guard=Math.max(p.guard,0.16);
        smashA2(f);
      }
    }
    if(a.t>=a.dur) p.a=null;
    return;
  }
  if (a.kind === 'grab') {
    a.t += dt;
    if (!a.tried && a.t >= a.wind) {
      a.tried = true;
      if(streetStall.active)streetStall.reach(p);
      const f = targetA();
      if(!f&&!a.foe10&&streetStall.active&&furniture71.take(p))return;
      if (f) {
        Object.assign(f,{a:null,reacting:null,exit21:null,held:true,vx:0,vz:0,z:0,stun:1,knock:0,wallKick:false});
        grappleState.grip = {f,count:0,age:0,beat:0,fromX:f.x,fromY:f.y,travel:0,moving:false,rest:0};
        cue23('cloth',.36,1.16);
        cue23('catch',.25,1.03);
        dust(f.x,f.y,p.dir,'#ecc997',5);
        p.a = null;
        // J/K pressed during the short grab startup should belong to the grip.
        grappleState.onCatch();
        tone(155,0.11,'triangle',0.23,69);
        grappleState.report('L','抓住了',a.inputMs);
      } else grappleState.report('L','抓空 · 靠近正面',a.inputMs,true);
    }
    if (a.t >= 0.215) p.a = null;
    return;
  }
  if (a.step) {
    const q = t => 1-(1-clamp(t/0.254,0,1))**2;
    const distance = q(a.t+dt)-q(a.t);
    p.x += distance*132*a.step.x; p.y += distance*92*a.step.y;
    if (!a.t || (a.t < 0.2 && a.t-a.ghost > 0.044)) {
      a.ghost = a.t;
      effects.push({type:'ghost',pose:pose(p),x:p.x,y:p.y,z:0,d:p.dir,t:0,life:0.145});
    }
    trail(p,jade);
    if ((a.t+=dt)>=a.dur) p.a=null;
    return;
  }
}
function captiveTick(f,p,dt) {
  tickRecoil21(f,dt);
  if (f.held || f.embed || f.flight) {
    f.glow -= dt;
    if (f.flight) flyA(f,dt);
    else if (f.embed && (f.pinned-=dt)<=0 && p.a?.finish!==f) loosenA2(f);
    return true;
  }
  if (f.returnLane>0) {
    const t=0.51-f.returnLane;
    f.y=Math.min(502,f.y+dt*(115+325*easeA2(t/0.43)));
    f.returnLane-=dt;
  }
  return false;
}
function dragGrip(p,g,x,y,dt) {
  const grip=grappleState.grip;
  if (grip.beat>0.05) p.dir=grip.dir;
  const slow=grip.beat>0.05?0.11:0.62;
  if (g===grip) {p.x=mix(x,p.x,slow);p.y=mix(y,p.y,slow);}
  const f=grip.f, q=easeA2((grip.age+dt)/0.082);
  p.x=clamp(p.x,80,scene.width-80);
  stride23(grip,g===grip?p.x-x:0,g===grip?p.y-y:0);
  const position=pair21(grip).foe;
  if(!grappleState.review&&streetScenery.active())streetCarry.drag(grip,position,dt);
  f.x=mix(grip.fromX,p.x+p.dir*position[0],q);
  f.y=mix(grip.fromY,p.y+(grip.pivot?grip.offsetY:-.7),q); f.dir=-p.dir; f.stun=1;
  if ((grip.age+=dt)>=2.4 && grip.beat<0.05) throwA(grappleState.vector(),'超时');
}
function interruptGrip() {
  for (const f of foes) if (f.flight) {
    f.flight.follow=false;
    if (!f.flight.free) {
      f.flight=null;f.vz=0;f.stun=0.28;f.cd=0.51;
      grappleState.report('受击','摔投中断',null,true);
    }
  }
  if (grappleState.grip) { releaseGripA(); grappleState.report('受击','抓持中断',null,true); }
  player.toss=0;
}
function settleA2(dt) {
  for(const h of grappleState.scars) {
    h.age+=dt;
    if(h.fade!=null) h.fade-=dt;
    h.burst=Math.max(0,h.burst-dt);
  }
  grappleState.scars=grappleState.scars.filter(h=>h.fade==null || h.fade>0);
  for(const b of grappleState.debris) {
    b.vz-=1020*dt;
    b.x+=b.vx*dt; b.z+=b.vz*dt; b.y+=b.vy*dt;
    b.angle+=b.spin*dt; b.life-=dt;
    if (b.z<0) {
      b.z=0;
      if(!b.bounced) {b.vz*=-0.26;b.vx*=0.38;b.bounced=true;}
      else {b.vz=b.vx=b.vy=b.spin=0;}
    }
  }
  grappleState.debris=grappleState.debris.filter(b=>b.life>0);
}
