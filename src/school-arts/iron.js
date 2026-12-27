// 寸劲 · the planted foot is the pivot. Times below count live steps at 60 Hz.
// Body transfer and the moving ground fracture are independent after release.
function makeIronArt() {
  const scale = 60, ironRange = 478, pace = 965;
  const phases = { elbow: 5, palm: 14, plant: 22 };
  const elbowReach=83, elbowLane=32, shoveTravel=82, bodyGap=35, relayLane=28;
  const damageFor=amount=>Math.round(amount*(1+.06*tune(0)));
  const time = a => a.t * scale + 1e-6;
  const sat = v => clamp(v, 0, 1);
  const out = t => t * (2 - t);
  const ready = f => f && f.hp > 0 && !f.dying && !f.gone && !f.held && !f.flight && !f.embed &&
    f.z < 1 && f.knock <= 0 && !(live < f.patrolSafe);
  // A new contact has a separate hit list. Keep the parent attack's fall set.
  const bits = Array.from({length: 24}, () => ({t: 1, life: 0}));
  const fireLife=1.2, fireInterval=.4, fireDamage=4, fireLimit=3, coldFade=.38;
  const faults=[];
  const lastReach=170, contactGap=39;
  const eliteSlide=35, skids=[];
  const elite=f=>!f.boss && f.rank==='elite';
  let cursor = 0, shove = null, follow = null;
  function mark(kind, x, y, d, z, life, strength = 1) {
    const b = bits[cursor++ % bits.length];
    b.kind = kind; b.x = x; b.y = y; b.d = d; b.z = z;
    b.t = 0; b.life = life; b.strength = strength;
    return b;
  }
  // Near edge only. Never transfer through a bus, a solid tabletop or the end of the lane.
  function clearance(x, y, d, cap, pad) {
    let n = Math.min(cap, d > 0 ? scene.width - 26 - x : x - 26);
    function edge(cx, half) {
      const along = (cx - x) * d;
      if (along > -half) n = Math.min(n, along - half - pad);
    }
    const v = vehicle;
    if (v && v.t >= 0 && v.type !== 3 && (Math.abs(v.y-y) <= v.lane ||
        (v.type === 1 && y <= v.y + 6 && y > v.y - 164))) edge(v.x, v.w/2);
    for (const box of boxes) if (streetCargo.loose(box) && Math.abs(y-box.y)<19) edge(box.x,24);
    if (streetStall.active && !streetStall.state.table && !streetStall.state.tableAway &&
        Math.abs(y-table71.y) < 35) edge(table71.x, table71.w);
    return Math.max(0, n);
  }
  function first(x, y, d, range, width, except, skip) {
    let best = null, limit = clearance(x, y, d, range, 0);
    if (!limit) return null;
    for (const f of foes) {
      const dx = (f.x-x)*d;
      if (f === except || f === skip || dx < 0 || dx > limit || Math.abs(f.y-y)>width || !ready(f)) continue;
      if (best && dx === limit && best.id < f.id) continue;
      best = f; limit = dx;
    }
    return best;
  }
  function hit(f, a, amount, force, up, down, reaction) {
    if (!ready(f) || a.hit.has(f.id)) return false;
    const before=f.hp, stun=f.stun, cooldown=f.cd, velocity=f.vx;
    const planted=!a.ironMountain && (elite(f)||f.boss);
    if(planted){
      force=up=0;
      if(elite(f))reaction='gut';
      down=false;
    }
    a.hit.add(f.id);
    hurtF(f, damageFor(amount), a, f.boss ? 0 : force, up, down, a.dir);
    if (before === f.hp) return false;
    if(planted && f.dying) {
      // The knockout still belongs to the host, without its usual upward kick.
      f.vx=f.vz=f.z=0;
    } else if(planted && f.boss) {
      f.stun=stun; f.cd=cooldown; f.vx=velocity;
    }
    if (f.reacting && !f.boss) {
      f.reacting.kind = reaction;
      f.reacting.life = reaction === 'gut' ? .235 : down ? .32 : .19;
    }
    return true;
  }
  function stepIn(p,d) {
    const lead=first(p.x,p.y,d,102,elbowLane);
    return clearance(p.x,p.y,d,lead ? clamp((lead.x-p.x)*d-54,0,22) : 18,18);
  }
  function relayTarget(f,d,remaining,step=remaining) {
    // The host separates bodies below 39 units. Resolve that contact now,
    // before separation can move the receiver outside the original reach.
    const reach=Math.min(remaining+bodyGap+1e-6,step+contactGap);
    return first(f.x,f.y,d,reach,relayLane,f);
  }
  function lastTarget(g,d,lead,range) {
    if(g.boss || range<=0)return null;
    return first(g.x,g.y,d,range,relayLane,g,lead);
  }
  // Halve the original centre-to-centre distance, never the damage.
  function skidTarget(f,ahead,d,slot,advanced=0) {
    if(slot>=3)return null;
    const reach=(slot===1 ? shoveTravel+bodyGap : lastReach)/2-advanced;
    return lastTarget(f,d,ahead,reach);
  }
  // Snapshot only. Never reserve a target: both collisions test live positions.
  function relayPair(p) {
    if(!p || !schoolArts.enabled(0,0) || mode!=='play' || schoolTrial?.art===1 ||
       p.hp<=0 || p.qi+.0001<100 || p.stun>0 ||
       p.z>0 || p.stand || p.cargo || p.knock>0 || p.toss>.09 || adventureGrip.grip ||
       p.a?.schoolArt || !normalOpenA(p.a)) return null;
    const d=p.dir;
    const f=first(p.x+d*stepIn(p,d),p.y,d,elbowReach,elbowLane);
    if(!f || f.boss || f.hp<=damageFor(data.gate[4]))return null;
    if(elite(f) && f.hp<=damageFor(data.gate[4])+damageFor(data.gate[4]+13))return null;
    const span=clearance(f.x,f.y,d,shoveTravel,15);
    const g=span>0 && (elite(f)?skidTarget(f,null,d,1):relayTarget(f,d,span));
    if(!g)return null;
    if(elite(g) && g.hp<=damageFor(24))return [f,g];
    const h=elite(g)?skidTarget(g,f,d,2):lastTarget(g,d,f,lastReach);
    return h ? [f,g,h] : [f,g];
  }
  function start(p, ultimate) {
    const a = p.a = schoolArtAction('gate', ultimate);
    const d = a.dir;
    // Both beats keep the same lane. The shove tests a narrower lane behind the target.
    a.width = elbowLane;
    a.ironMountain = ultimate;
    a.ironFrom = p.x;
    a.ironTravel = stepIn(p,d);
    a.dur = (ultimate ? 49 : 31)/scale;
    a.wind = (ultimate ? 8 : phases.elbow)/scale;
    a.reach = elbowReach; a.base = data.gate[4];
    p.combo = 0;
    p.vx = 0;
    schoolArtSound(ultimate ? 'charge' : 'wind', ultimate ? .93 : .57);
  }
  function knock(p, a) {
    const d = a.dir, f = first(p.x, p.y, d, a.reach, a.width);
    a.elbowDone = true;
    mark('dust',p.x+28*d,p.y,-d,0,.24,.68);
    if (!f || !hit(f,a,a.base,0,0,false,'gut')) {
      if (!a.ironMountain) a.dur = 18/scale;
      return;
    }
    a.ironTarget = f;
    mark('contact', f.x-14*d, f.y,d,55,.172,.72);
    schoolArtSound('tap',.92);
    if (!f.boss && !f.dying) f.stun = Math.max(f.stun, a.ironMountain ? .325 : .22);
    if (!a.ironMountain && !ready(f)) a.dur = 20/scale;
  }
  function palm(p, a) {
    const f = a.ironTarget, d = a.dir;
    a.palmDone = true;
    if (!ready(f) || !foes.includes(f) || (f.x-p.x)*d < 0 ||
        (f.x-p.x)*d > clearance(p.x,p.y,d,90,0) || Math.abs(f.y-p.y)>a.width) return;
    a.again = true;
    a.hit.clear();
    if (!hit(f,a,a.base+13,0,0,false,'kick')) return;
    mark('contact', f.x-14*d,f.y,d,58,.17,.55);
    mark('dust', p.x-24*d,p.y,-d,0,.28,.96);
    schoolArtSound('wind',.53);
    if (f.boss) { resist(f,null,a); return; }
    schoolArtSound('tap',.48);
    if (elite(f)) { startSkid(f,a,1); return; }
    // Even a lethal palm has momentum. A lethal first elbow has none.
    f.vx = 0;
    if (!f.dying) f.stun = Math.max(f.stun,.39);
    shove = {f,a,d,t:0,advanced:0};
  }
  function transfer(b, dt) {
    const {f,a,d} = b;
    if (f.gone || f.embed || f.flight || f.held || !foes.includes(f) ||
        (!f.dying && (f.stun<=0 || f.z>1 || f.knock>0 || Math.abs(f.vx)>1))) {
      shove = null; return;
    }
    const q = sat((b.t+=dt)*scale/8), wanted = shoveTravel * (1-(1-q)**1.55) - b.advanced;
    const span = clearance(f.x,f.y,d,wanted,15);
    const g = relayTarget(f,d,shoveTravel-b.advanced,span);
    const stop=g && (g.boss || elite(g)) ? contactGap : bodyGap;
    const delta = g ? Math.min(span,Math.max(.25,(g.x-f.x)*d-stop)) : span;
    f.x += delta*d;
    b.advanced += delta;
    if (g && b.advanced > .01 && !a.hit.has(g.id)) {
      shove = null;
      collide(f,g,a,2);
      return;
    }
    if (q>=1 || span<wanted-.001) shove=null;
  }
  // The host integrates flight, gravity and landings. Track the second body
  // through recovery; only contact with a live third body can finish the chain.
  function followThrough(b,dt) {
    const {g,a,d,x,y}=b;
    const traveled=(g.x-x)*d, left=lastReach-traveled;
    if(g.gone || g.flight || g.embed || g.held || !foes.includes(g) ||
       g.knock<=0 || g.z<=0 || g.vx*d<=0 || left<=0 ||
       clearance(x,y,d,traveled,0)<traveled) {
      follow=null;
      return;
    }
    const h=lastTarget(g,d,a.ironTarget,left);
    if(!h)return;
    const gap=(h.x-g.x)*d;
    if(gap>contactGap+1e-6){
      // In a clear line retain more of the airborne body's horizontal
      // momentum. No steering, teleporting or extra impulse in a two-body hit.
      g.vx*=Math.exp(5*dt);
      // The collision solver must not shove an anchored body between ticks.
      if(h.boss || elite(h)) g.vx=d*Math.min(g.vx*d,(gap-contactGap)/dt);
      return;
    }
    follow=null;
    collide(g,h,a,3);
  }
  function collide(source,target,a,slot) {
    const d=a.dir, last=slot===3;
    if(!hit(target,a,last?12:24,last?395:541,last?237:292,true,last?'sweep':'rise'))return;
    if(target.boss){resist(target,source,a);return}
    if(elite(target))startSkid(target,a,slot);
    else if(!last)follow={g:target,a,d,x:target.x,y:target.y};
    if(!source.dying && !elite(source)) {
      source.vx=(last?-88:-112)*d;
      if(last){source.vz=Math.min(source.vz,48);source.wallKick=false}
      else source.stun=Math.max(.31,source.stun);
    }
    const x=(source.x+target.x)/2,y=(source.y+target.y)/2;
    if(last){
      mark('echo',x,y,d,50+source.z*.4,.285);
      mark('dust',target.x,target.y,d,0,.26,.87);
      if(ac && sound && mix23.master) {
        schoolArtBank();
        cue23('knee',.51,.94);
        cue23('body08',.59,1.09,.009);
        cue23('slam',.33,.79,.026);
      }
    } else {
      mark('relay',x,y,d,55,.34);
      mark('dust',source.x,source.y,-d,0,.24,.68);
      mark('dust',target.x,target.y,d,0,.31,1.14);
      relaySound();
    }
    freeze=Math.max(freeze,last?.081:.121);
    if(!softMotion)kickCam(d,last?3.8:5.7,last?.106:.135);
  }
  function startSkid(f,a,slot) {
    if(f.dying)return;
    const d=a.dir;
    f.vx=f.vz=f.z=0;
    f.stun=Math.max(f.stun,.31);
    const trace=mark('skid',f.x,f.y,d,0,.49);
    trace.span=0;
    skids.push({f,a,slot,d,x:f.x,t:0,trace});
    if(ac && sound && mix23.master) {
      cue23('step',.36,.71,.036);
      cue23('cloth',.42,.64,.074);
      cue23('chips',.21,.69,.095);
    }
  }
  function skid(s,dt) {
    const {f,a,slot,d,x,trace}=s;
    if(f.dying || f.gone || !foes.includes(f) || f.held ||
       f.embed || f.flight || f.knock>0 || f.stun<=0 || f.z>0 || Math.abs(f.vx)>1)return false;
    const moved=(f.x-x)*d;
    const next=skidTarget(f,a.ironTarget,d,slot,moved);
    const gap=next?(next.x-f.x)*d:Infinity;
    const u=sat((s.t+=dt)*scale/11);
    // A close neighbour stops the slide. At the very edge of the second
    // relay let the last step close the gap, never hit from a distance.
    const travel=next?Math.max(eliteSlide,moved+gap-contactGap):eliteSlide;
    const barrier=next || first(f.x,f.y,d,eliteSlide+contactGap,relayLane,f,a.ironTarget);
    const space=barrier?(barrier.x-f.x)*d-contactGap:Infinity;
    const wanted=Math.max(0,Math.min(travel*out(u)-moved,space));
    const delta=clearance(f.x,f.y,d,wanted,15);
    f.x+=delta*d;
    trace.span=moved+delta;
    if(next && gap-delta<=contactGap+1e-6) {
      collide(f,next,a,slot+1);
      return false;
    }
    return u<1 && delta+.001>=wanted;
  }
  function resist(boss,source,a) {
    const d=a.dir;
    if(source && !elite(source)){
      source.vx=-281*d;source.vz=174;
      source.z=Math.max(.1,source.z);
      source.fallDir=source.recoil=-d;
      source.wallKick=false;source.fallSound=true;
      source.knock=Math.max(.48,source.knock);
      source.stun=Math.max(.54,source.stun);
      a.falls.add(source.id);
      mark('dust',source.x,source.y,-d,0,.28,.96);
    }
    mark('resist',boss.x-d*19,boss.y,d,58,.33);
    if(ac && sound && mix23.master) {
      schoolArtBank();
      cue23('body08',.74,.72);
      cue23('slam',.62,.68,.007);
      cue23('rock08',.31,.86,.036);
    }
    freeze=Math.max(freeze,.092);
    if(!softMotion)kickCam(-d,3.8,.11);
  }
  function relaySound() {
    // The host contact already plays elbow and slam. Put the low body hit
    // just behind the sharp attack and let the coat snap as the bodies part.
    if (!ac || !sound || !mix23.master) return;
    schoolArtBank();
    cue23('kick',.53,1.07);
    cue23('body08',.78,.86,.009);
    cue23('cloth',.33,.81,.103);
  }
  // One strike on the shared, voice-limited bus. The rubble trails the hit stop.
  function plantSound() {
    if (!ac || !sound || !mix23.master) return;
    schoolArtBank();
    cue23('body08',.66,.94);
    cue23('slam',.49,1.08,.004);
    cue23('rock08',.46,.92,.043);
    cue23('chips',.40,1.16,.116);
  }
  function ground(p,a) {
    const d = a.dir;
    a.ironPlanted = true;
    a.again = true;
    a.hit.clear();
    faults.push({x:p.x,y:p.y,d,a,t:0,len:0,last:-1,done:0,burns:new Map(),edge09:new WeakMap()});
    mark('silt',p.x+17*d,p.y,-d,0,.46,.91);
    mark('silt',p.x+17*d,p.y,d,0,.42,1.12);
    mark('plant',p.x+17*d,p.y,d,0,.29,1.36);
    plantSound();
    freeze=Math.max(freeze,.074);
    if (!softMotion) kickCam(d,4.7,.135);
  }
  // Age is local to the section reached by the advancing tip. Both the
  // drawing and damage use this clock, including after a wall stops it.
  function fireAge(r,dx) {
    const stopped=r.done ? r.t-r.done : 0;
    return Math.min(r.t-1/scale,(r.len-dx)/pace+stopped);
  }
  function scorch(r) {
    for(const f of foes) {
      if(f.hp<=0 || f.dying || f.gone ||
         f.z>0 || f.vz || f.stand || f.held || f.flight || f.embed || live<f.patrolSafe) continue;
      const dx=(f.x-r.x)*r.d;
      if(dx<0 || dx>r.len || Math.abs(f.y-r.y)>30 || fireAge(r,dx)>=fireLife-1e-6) continue;
      let burn=r.burns.get(f.id);
      if(!burn) {
        burn={count:0,next:0};
        r.burns.set(f.id,burn);
      }
      if(burn.count>=fireLimit || r.t+1e-6<burn.next) continue;
      burn.count++;
      burn.next=r.t+fireInterval;
      // Do not call hurtF: a hot tile cannot interrupt a move, grant a
      // combo or knock a grounded target back into the air on every tick.
      const damage=(f.boss || f.rank==='elite') ? fireDamage/2 : fireDamage;
      if (!f.schoolDummy && !f.spar) schoolRecordHit(r.a,f,Math.min(f.hp,damage));
      f.hp=Math.max(0,f.hp-damage);
      f.glow=Math.max(f.glow,.054);
      mark('scald',f.x,f.y,r.d,3,.225);
      if(!f.hp) {
        f.recoil=f.fallDir=r.d;
        r.a.falls.add(f.id);
        kill(f);
        schoolArts.settle(r.a);
      }
    }
  }
  function fracture(r, dt) {
    const {x,y,d,a} = r;
    const from = r.len;
    const segment = Math.min(ironRange-from, pace*dt + (from===0 ? 23 : 0));
    const distance = clearance(x+from*d, y, d, segment, 1);
    r.len += distance;
    if (distance<segment-.001 || r.len>=ironRange-.001) r.done=r.t;
    if (!r.len) return;
    // Only the leading edge launches. Scorching begins on grounded contact.
    for (const f of foes) {
      const dx = (f.x-x)*d;
      const prev09=r.edge09.get(f), on09=ready(f)&&Math.abs(f.y-y)<=30;
      r.edge09.set(f,on09?dx:undefined);
      if(!on09||dx<0||dx>r.len||(dx<from&&!(prev09>=from)))continue;
      if (!hit(f,a,52,256,247,true,'sweep')) continue;
      mark('contact',f.x,f.y,d,12,.28,.97);
      mark('dust',f.x,f.y,d,0,.34,1.2);
      if (r.t-r.last > .075) {
        schoolArtSound('crack',.92);
        r.last = r.t;
      }
    }
  }
  function step(p,a,dt) {
    const n=time(a), ult=a.ironMountain, elbow=ult ? 8 : phases.elbow;
    if (!a.elbowDone) {
      const q = sat((n-(ult ? 3 : 0))/5);
      p.x = a.ironFrom + a.dir*a.ironTravel*q*q*(3-2*q);
      if (n>=elbow) knock(p,a);
    }
    if (!ult && a.ironTarget && !a.palmDone && n>=phases.palm) palm(p,a);
    if (ult && !a.ironPlanted && n>=phases.plant) ground(p,a);
    if (a.t+1e-7>=a.dur) p.a = null;
  }
  function tick(dt) {
    for (const b of bits) if (b.t < b.life) b.t+=dt;
    const count=skids.length;
    if (follow) followThrough(follow,dt);
    for(let i=count-1;i>=0;i--)if(!skid(skids[i],dt))skids.splice(i,1);
    if (shove) transfer(shove,dt);
    for(let i=faults.length-1;i>=0;i--){
      const r=faults[i];
      r.t+=dt;
      if((r.done && r.t>=r.done+fireLife+coldFade)) {
        faults.splice(i,1);
        continue;
      }
      if(!r.done) fracture(r,dt);
      if(r.len>0) scorch(r);
    }
  }
  // Frames are intact drawings from the game's own sheets. The long version
  // shifts the weight onto the front knee; the palm plants at x + 17.
  const box=i=>['boxing',i,.413,0,1];
  const move=i=>['motion',i,.412,0,1];
  const hero=i=>['hero',i,.414,0,1];
  const elbow = [[0,box(4)],[3,hero(6)],[5,box(5)],[9,hero(6)],[11,move(13)],
    [13,move(1)],[14,move(14)],[20,hero(13)],[24,move(1)],[27,hero(4)]];
  const missed = [[0,box(4)],[3,hero(6)],[5,box(5)],[9,hero(6)],[13,box(4)],[16,hero(4)]];
  const mountain = [[0,move(12)],[3,box(4)],[6,hero(6)],[8,box(5)],[12,hero(6)],[15,move(13)],
    [18,box(2)],[20,box(6)],[22,move(15)],[29,box(15)],[34,move(4)],[38,box(4)],[43,move(1)],[46,hero(4)]];
  function pose(p,a) {
    if (!a?.schoolArt || a.kind!=='gate') return;
    const n=time(a), keys=a.ironMountain ? mountain : a.dur<.4 ? missed : elbow;
    for (let i=keys.length-1;i>=0;i--) if (n>=keys[i][0]) return keys[i][1];
  }
  const tar='#231e22', cinnabar='#b6381b', ochre='#d48539', rice='#ffefbf', bone='#fffbde';
  const grain=Array.from({length:120},(_,i)=>(Math.sin(i*54.591+6.334)*4812.18%1+1)%1);
  function blade(x,y,dx,dy,w,widthColor) {
    const k=w/(Math.sqrt(dx*dx+dy*dy)||1);
    const u=-dy*k, v=dx*k;
    c.fillStyle=widthColor;
    c.beginPath(); c.moveTo(x,y);
    c.lineTo(x+.26*dx+u,y+.26*dy+v);
    c.lineTo(x+.74*dx+.26*u,y+.74*dy+.26*v);
    c.lineTo(x+dx,y+dy);
    c.lineTo(x+.57*dx-.51*u,y+.57*dy-.51*v);
    c.lineTo(x+.08*dx-.78*u,y+.08*dy-.78*v);
    c.closePath(); c.fill();
  }
  // An uneven dry edge beside a heavier, unbroken stroke.
  function brush(x,y,dx,dy,w,col,light) {
    blade(x,y,dx,dy,w,col);
    const n=w/(Math.sqrt(dx*dx+dy*dy)||1), u=-dy*n, v=dx*n;
    blade(x-u*.24,y-v*.24,dx*.81,dy*.81,w*.34,light);
    for(let i=0;i<5;i++){
      const t=grain[i]*.23, a=(i%2?1:-1)*(.61+grain[i+5]*.72);
      blade(x+u*a+t*dx,y+v*a+t*dy,dx*(.37+grain[i+2]*.49)-a*u*.52,
        dy*(.37+grain[i+2]*.49)-a*v*.52,w*(i%2?.09:.046),i===2?light:col);
    }
  }
  // Print once at twice the design resolution. The grain belongs to the paper,
  // so it neither crawls in slow motion nor consumes combat randomness.
  function mountainPrint() {
    const paper=document.createElement('canvas');
    paper.width=696; paper.height=408;
    const g=paper.getContext('2d');
    g.setTransform(2,0,0,2,348,368);
    let seed=9421;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function dab(x,y,w,h,ink,a=0) {
      g.fillStyle=ink;
      g.beginPath(); g.ellipse(x,y,w,h,a,0,Math.PI*2); g.fill();
    }
    function wash(x,y,w,h,color) {
      g.save();g.translate(x,y);g.scale(w,h);
      const fog=g.createRadialGradient(0,0,.1,0,0,1);
      fog.addColorStop(0,color);fog.addColorStop(.64,color+'aa');fog.addColorStop(1,color+'00');
      g.fillStyle=fog;g.fillRect(-1,-1,2,2);g.restore();
    }
    function stroke(x,y,tx,ty,w,color) {
      g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);
      g.lineTo(tx,ty);g.stroke();
    }
    function mist(x,y,w) {
      for(let j=0;j<21;j++){
        const dx=(rand()-.5)*w;
        dab(x+dx,y+(rand()-.5)*11-dx*.058,3+rand()*w*.42,.4+rand()*2.2,'#ffeccc48',-.053);
      }
    }
    function pine(x,y,s,d) {
      g.save();g.translate(x,y);g.scale(d*s,s);
      const tone='#151e1c';
      stroke(0,0,-1,-8,1.9,tone);stroke(-1,-8,3,-12,1.5,tone);
      stroke(3,-12,5,-18,.92,tone);
      for(const [u,v,w] of [[-8,-10,6],[12,-13,7],[1,-16,5],[6,-19,6]]){
        stroke(2,v+4,u,v,1,tone);
        for(let i=0;i<18;i++)dab(u+(rand()-.5)*w*2,v+rand()*2-2,rand()*2+.7,rand()*1.25+.3,tone,-.25);
      }
      g.restore();
    }
    function peak(x,y,w,h,shade,base) {
      const wall=g.createLinearGradient(0,y,0,y+h);
      wall.addColorStop(0,shade);wall.addColorStop(.48,base);wall.addColorStop(1,'#bcc2ae0a');
      g.fillStyle=wall;
      g.beginPath();
      // Eroded ledges are steeper on the right, with a bank of pale ink below.
      const ridge=[[-1,1],[-.65,.78],[-.48,.57],[-.42,.34],[-.24,.31],[-.17,.09],
        [-.06,.02],[.13,0],[.22,.13],[.23,.37],[.39,.31],[.46,.45],[.5,.72],[.92,1]];
      for(let i=1;i<ridge.length;i++){
        const [u,v]=ridge[i-1],[dx,dy]=ridge[i];
        const steps=1+Math.ceil((Math.abs(dx-u)*w+Math.abs(dy-v)*h)/2.2);
        for(let j=0;j<steps;j++){
          const t=j/steps;
          g.lineTo(x+w*(u+t*(dx-u))+rand()*3,y+h*(v+t*(dy-v))+rand()*3);
        }
      }
      g.closePath();g.fill();g.save();g.clip();
      for(let i=0;i<84;i++){
        const u=(rand()-.5)*1.3,px=x+u*w,py=y+rand()*.65*h;
        const L=(.12+rand()*.48)*h;
        g.fillStyle=u>.08||i%4===0?'#1423214f':'#e5e0bb50';
        g.beginPath();g.moveTo(px,py);
        g.lineTo(px+rand()*6,py+L*.27);
        g.lineTo(px-3+u*5,py+L*.65);g.lineTo(px-9+u*12,py+L);g.fill();
        stroke(px,py,px-2,py+L*.29,.35+rand()*.58,'#162a2869');
      }
      for(let j=0;j<95;j++)dab(x+(rand()-.5)*w,y+rand()*.72*h,rand()*1.7,.3+rand(),shade,-.35);
      g.restore();
    }
    wash(5,-88,166,96,'#ffe7b9');
    wash(0,-95,130,80,'#f1dfbf');
    dab(46,-125,25,25,'#ca3b1b');
    for(let i=0;i<160;i++)dab(46+(rand()-.5)*39,-125+(rand()-.5)*32,rand()*2,.45,'#ffd57d55');
    mist(73,-117,74);
    peak(-79,-117,65,108,'#6a797bba','#83949780');
    peak(84,-98,69,92,'#657473c4','#76858780');
    mist(-66,-88,96);
    peak(26,-111,66,103,'#405657','#5d7273cd');
    peak(-13,-144,67,142,'#16292c','#364949');
    pine(-15,-141,.72,1);
    pine(-40,-94,.66,-1);
    mist(-41,-67,103);
    peak(-69,-80,66,83,'#233635','#3b5350');
    peak(65,-77,59,80,'#253336','#455656');
    pine(66,-74,.77,1);
    pine(-69,-78,.97,-1);
    mist(27,-35,137);mist(-73,-26,88);
    for(let i=0;i<3;i++){
      const x=-62-i*11,y=-135+Math.sin(i*2)*4,w=5-i;
      stroke(x-w,y-2,x,y,1,'#282421');stroke(x,y,x+w,y-4,.87,'#282421');
    }
    for(let i=0;i<70;i++){
      const x=(rand()-.5)*259;
      dab(x,-9-rand()*12-x*.06,3+rand()*24,.4+rand()*1.5,i%3?'#1f2726ae':'#cdac78a0',-.065);
    }
    return paper;
  }
  const landscape=mountainPrint();
  function mountainSeal(n) {
    const alpha=sat(n/9)*sat((34-n)/12);
    if (!alpha) return;
    c.save();
    c.globalAlpha*=alpha*(softMotion?.55:.98);
    const travel=softMotion ? 1 : out(sat(n/20));
    c.translate(-48-41*travel,-3);
    c.scale(.81+.19*travel,.72+.28*travel);
    c.drawImage(landscape,-174,-184,348,204);
    c.restore();
  }
  function draw(p,a,front) {
    if (!a?.schoolArt || a.kind!=='gate') return;
    const n=time(a), k=depth(p.y), d=a.dir;
    c.save();
    c.translate(proj(p.x,p.y),sightY(p.y)-p.z*k);
    c.scale(d*k,k);
    if (a.ironMountain && !front) mountainSeal(n);
    const attack=n-(a.ironMountain ? 8 : 5);
    if (!front && attack>=-2 && attack<5 && !softMotion) {
      c.globalAlpha*=sat(1-Math.abs(attack-1)/5)*.8;
      brush(-77,-51,113,-13,6,tar,rice);
      blade(-96,-49,88,-10,1.7,cinnabar);
    }
    if (a.again && !a.ironMountain && !front && n<22) {
      c.globalAlpha*=sat((22-n)/8);
      brush(-30,-60,100,-5,7,cinnabar,bone);
      brush(-74,-45,111,-11,3,tar,ochre);
    }
    if (a.ironMountain && front && n>=18 && n<26) {
      const t=sat((n-18)/4);
      c.globalAlpha*=sat((26-n)/5)*(softMotion?.25:.84);
      brush(28,-100+66*t, -9, 21+18*t,5.6,tar,rice);
      blade(37,-109+71*t, -15, 23+18*t,1.8,cinnabar);
    }
    c.restore();
  }
  // A single broken ridge behind both shoulders, scored by a dry stroke
  // in front. The whole print is pinned to the point of body contact.
  function printRelay(t,front) {
    const u=softMotion ? .28 : out(sat(t*1.55));
    const flash=softMotion ? .32 : sat(1-t*4.2);
    if (!front) {
      c.globalAlpha*=softMotion ? .42 : .98;
      c.translate(9*u,33-6*u);
      c.scale(.84+.19*u,.92+.12*u);
      c.drawImage(landscape,-174,-184,348,204);
      brush(-58,-10,178,-46,6,tar,ochre);
      return;
    }
    const reach=75+39*u;
    brush(-57,6,reach+57,-15-15*u,5.8,tar,bone);
    blade(-42,10,reach+28,-12-9*u,2.5,cinnabar);
    blade(-17,5,reach+18,-9-11*u,1.9,bone);
    brush(-4,3,28+9*u,-44-17*u,4.5,cinnabar,rice);
    blade(-4,2,-17,30,3,tar);
    blade(0,0,45,21,2.4,ochre);
    if (!softMotion) for (let i=0;i<17;i++) {
      const angle=grain[i]*1.63-.99, r=(32+grain[i+20]*57)*(.72+u);
      const x=Math.cos(angle)*r, y=Math.sin(angle)*r, w=.9+grain[i+46]*2.2;
      ellipse(x,y,w*1.34,w,i%4===0?rice:i%3===0?cinnabar:tar);
    }
    if (!flash) return;
    c.globalAlpha*=flash;
    blade(-7,1,25,-36,4,bone);
    blade(-3,4,43,16,2.6,rice);
    ellipse(1,0,11,6,bone);
  }
  // A broken ink ring is reserved for the last, lighter contact.
  function printEcho(t) {
    const u=softMotion?.38:out(sat(t*1.32));
    const radius=34+u*26;
    // Leave breaks between the ink arcs. A narrow paper edge keeps them
    // visible where both dark costumes overlap at the second impact.
    c.save();
    c.scale(1,.84);
    for(let j=0;j<5;j++){
      const start=j*1.257-.12,end=start+.8+grain[j]*.35;
      c.beginPath();c.arc(0,0,radius,start,end);
      c.lineWidth=4+grain[j+6]*3;c.strokeStyle='#251919d9';c.stroke();
      c.beginPath();c.arc(0,0,radius-1.6,start+.03,end-.06);
      c.lineWidth=1.65;c.strokeStyle=j%2?rice:'#efb353';c.stroke();
    }
    c.restore();
    for(let i=0;i<15;i++){
      const angle=i*Math.PI*2/15+.18;
      const r=radius*(.99+.22*grain[i+6]);
      const x=Math.cos(angle)*r,y=Math.sin(angle)*r*.84;
      const dx=-y*.54,dy=x*.39;
      const w=1.6+grain[i+48]*4;
      blade(x,y,dx,dy,w,tar);
      if(i%3!==1)blade(x*.93,y*.93,dx*.91,dy*.91,w*.36,i%2?rice:cinnabar);
      if(!softMotion) {
        const s=1+u*(.24+grain[i+29]*.62);
        ellipse(x*s,y*s,w*.66,w*.43,i%4?tar:ochre);
        blade(x*1.07,y*1.07,x*.42,y*.42,1.3,i%3?tar:rice);
      }
    }
    brush(-34,6,78+u*32,-15,4,tar,bone);
    blade(-4,-2,32,14,2.4,cinnabar);
    ellipse(1,0,9*(1-u)+.1,5*(1-u)+.1,bone);
  }
  // Paired dry heel marks stay on the ground as the elite slides.
  function printSkid(b,t) {
    if(b.span<1)return;
    const len=b.span;
    for(const side of [-1,1]){
      const x=side*15-5,y=6+side*4;
      brush(x,y,len+5,-1,4.2,'#191517f5','#be7938');
      blade(x+1,y+1,len+4,-1,1.35,'#fbd296');
      if(!softMotion&&t<.55){
        const lift=3+9*t;
        for(let i=0;i<5;i++){
          const dx=grain[i+2]*len;
          blade(x+dx,y,-3-grain[19+i]*6,-lift*grain[6+i],1.3,i%2?rice:tar);
        }
      }
    }
  }
  // An ink wave folds back against the direction of the incoming body.
  function printResist(t) {
    const u=softMotion?.38:out(sat(1.45*t));
    const r=28+u*31;
    c.translate(-u*16,0);
    for(let i=0;i<3;i++){
      const radius=r+i*9;
      c.beginPath();
      c.arc(6,0,radius,-1.47+.13*i,1.35-.1*i);
      c.lineWidth=10-i*3;c.strokeStyle=i===1?'#834329cd':'#231f23ed';c.stroke();
      c.beginPath();
      c.arc(6,0,radius-3,-1.38+.28*i,.96+.11*i);
      c.lineWidth=2.2-i*.47;c.strokeStyle=i===1?ochre:rice;c.stroke();
    }
    brush(6,-1,-64-34*u,15,7,tar,rice);
    blade(8,1,-45,-18,4,cinnabar);
    if(!softMotion)for(let i=0;i<19;i++){
      const a=grain[i+3]*2.7-1.42,span=(r+13+grain[i+36]*20);
      const x=6+Math.cos(a)*span,y=Math.sin(a)*span;
      blade(x,y,-4-20*grain[42+i],y*.23,1+grain[i+60]*2,i%4?tar:rice);
    }
    ellipse(4,-1,11-7*u,6-4*u,bone);
  }
  function printContact(t) {
    const u=out(sat(t*1.36));
    const spread=softMotion ? .71 : .46+u*.88;
    c.scale(spread,spread);
    brush(-16,7,67,-27,6.6,tar,rice);
    blade(-6,13,16,-25,4,cinnabar);
    blade(-1,5,28,-43,3.3,ochre);
    blade(-4,0,25,19,3.8,tar);
    blade(-10,-6,37,8,2.2,bone);
    if (!softMotion) for(let j=0;j<9;j++) {
      const s=grain[j]*2.33-1.28, r=(17+42*grain[j+22])*(.33+u);
      const x=Math.cos(s)*r, y=Math.sin(s)*r;
      const m=.5+grain[j+51]*1.8;
      ellipse(x,y,m,m*.85,j%3===0?cinnabar:j%4===0?rice:tar);
    }
    ellipse(1,-1,12*(1-u)+.1,7*(1-u)+.1,bone);
  }
  function printDust(t) {
    const u=softMotion?.52:out(t);
    brush(0,-1,43+41*u,-5-4*u,3.4,'#542e1ea3',rice);
    blade(8,3,55+56*u,-5.3,1.2,ochre);
    if(softMotion)return;
    for(let i=0;i<12;i++){
      const x=6+u*(16+grain[i]*64), y=1-u*(16+grain[43+i]*31)+t*t*27;
      const s=grain[70+i]*2.1+.45;
      if(y<4) ellipse(x,y,s*1.4,s,i%3===0?tar:i%2?rice:ochre);
    }
  }
  // Contact stays under the heel of the palm. The wash opens along the floor.
  function printPlant(t) {
    const snap=softMotion ? .32 : sat(1-t*3.4);
    const q=softMotion ? .68 : out(t);
    ellipse(0,0,20+6*q,5,tar);
    brush(-3,-3,26+37*q,-20,4.5,tar,bone);
    brush(-2,0,-36-39*q,-11,3.5,cinnabar,rice);
    blade(-8,1,18,-49,3.1,rice);
    if (!snap) return;
    c.globalAlpha*=snap;
    blade(-42,2,98,-4,4.2,bone);
    blade(-2,0,-18,-27,4.5,tar);
    blade(2,0,27,-36,3.2,cinnabar);
    ellipse(0,-2,13,6,bone);
  }
  function printSilt(t) {
    const u=softMotion ? .56 : out(sat(t*1.52));
    const span=19+101*u;
    c.globalAlpha*=softMotion ? .42 : .94;
    blade(0,3,span,-3,9,'#342426af');
    blade(2,5,span*.92,1,2.4,ochre);
    brush(1,1,span,-7,4.1,tar,rice);
    if (softMotion) return;
    for (let i=0;i<10;i++) {
      const advance=.24+grain[i+12]*.72;
      const x=span*advance, y=-2-(4+grain[i+36]*13)*4*u*(1-u);
      const w=4+grain[i+57]*12;
      ellipse(x,y,w,w*.43,i%3 ? '#49312962' : '#e5c28c86');
      blade(x-w,y,w*2.7,-2-grain[i]*5,1.5,i%3 ? tar : rice);
    }
  }
  // Three nested tongues share a root on the split stone. Use the actual
  // wave clock, so the flame holds on hit stop and cannot outrun the crack.
  function flame(w,h,lean,color) {
    c.fillStyle=color;
    c.beginPath();c.moveTo(-w,1);
    c.bezierCurveTo(-w*1.1,-.28*h,w*.4,-.48*h,-w*.22+lean,-h);
    c.bezierCurveTo(w*.92+lean,-.79*h,w*.18,-.56*h,w*.67,-.39*h);
    c.quadraticCurveTo(w*.97,-.45*h,w*1.17,-.65*h);
    c.quadraticCurveTo(w*1.34,-.24*h,w*.62,0);
    c.closePath();c.fill();
  }
  function scaldSparks(t) {
    const lift=softMotion?.23:out(t);
    ellipse(0,-2,12*(1-lift)+2,3,'#ffec9e');
    for(let i=0;i<(softMotion?3:8);i++) {
      const dx=(grain[i+31]-.5)*35,dy=10+grain[i+16]*25;
      blade(dx*lift,-dy*lift,dx*.32,-dy*.33,2.1,i%2?'#ff7b13':'#fff394');
    }
  }
  function fissureFire(x,y,len,v,i,age) {
    if(age>=fireLife-1e-6 || len<3)return;
    const heat=.32+.68*sat(1-age/fireLife);
    const rise=softMotion?.58:.62+.38*sat(age*17);
    const phase=i*2.15+(softMotion?0:age*27);
    const h=(30+grain[13+i]*30+(i%3===1?10:0))*rise*heat*(1+.24*Math.sin(phase));
    const w=Math.min(len*.42,9+grain[i+9]*11);
    c.save();c.translate(x+len*.49,y+v*.49);
    c.globalAlpha*=sat(heat*2.25)*(softMotion?.72:1);
    const halo=c.createRadialGradient(0,-5,2,0,-5,w*2.5);
    halo.addColorStop(0,'#ffb32ac4');halo.addColorStop(.52,'#ff602064');halo.addColorStop(1,'#fb370000');
    c.fillStyle=halo;c.fillRect(-w*2.5,-w*2.5-5,w*5,w*5);
    const bend=Math.sin(phase)*w*.87+w*.44;
    const plume=c.createLinearGradient(0,0,0,-h);
    plume.addColorStop(0,'#ffb515');plume.addColorStop(.51,'#fd490a');
    plume.addColorStop(1,'#e02c05aa');
    flame(w,h,bend,plume);
    flame(w*.81,h*(.63+.2*grain[i+17]),bend*.58,'#ff8612');
    flame(w*.58,h*.55,-bend*.28,'#ffcd36');
    flame(w*.38,h*.35,.25*bend,'#fff6b8');
    if(!softMotion) {
      c.translate((i%3===2?.76:-.86)*w,1);
      flame(w*.42,h*(.52+.16*Math.cos(phase)),-w*.28,'#ff8b18');
      flame(w*.24,h*.28,-w*.16,'#ffec81');
      const loft=(age/.39)%1;
      for(let j=0;j<3;j++){
        const a=i*3+j;
        const dx=(grain[a+13]-.26)*36+loft*13;
        const dy=-h*.6-(13+grain[a+32]*54)*loft;
        blade(dx,dy,2+grain[a]*4,-2-grain[a+18]*6,.7+grain[a+42]*1.3,j?'#ff9b1e':'#ffeba0');
      }
    }
    c.restore();
  }
  // Carry the ember seam through the joints between paving stones.
  function seam(x,y,len,v,i,w,ink) {
    const neck=w*(.44+.5*grain[40+i]),tip=w*(.44+.5*grain[41+i]);
    const split=len*(.25+.4*grain[i+55]),bend=v*split/len+(grain[i+19]-.5)*5;
    c.fillStyle=ink;c.beginPath();c.moveTo(x-.6,y-neck);
    c.lineTo(x+split*.64,y+bend*.64-w*.76);
    c.lineTo(x+split,y+bend-w*1.27);
    c.lineTo(x+len+.6,y+v-tip);
    c.lineTo(x+len+.6,y+v+tip);
    c.lineTo(x+split+2,y+bend+w*.65);
    c.lineTo(x+split*.39,y+bend*.39+w);
    c.lineTo(x-.6,y+neck);c.closePath();c.fill();
  }
  function paintFault(r, front) {
    if (!r.len) return;
    // The local X scale projects exactly to the live tip at all depths.
    const age=r.done ? r.t-r.done : 0;
    const start=proj(r.x,r.y), end=proj(r.x+r.d*r.len,r.y);
    c.save();
    c.translate(start,sightY(r.y)+2);
    c.scale((end-start)/r.len,depth(r.y));
    c.globalAlpha*=sat((fireLife+coldFade-age)/coldFade);
    for(let i=0,x=0;x<r.len;i++){
      const step=27+grain[i]*26, len=Math.min(step,r.len-x);
      const y=i?grain[20+i]*13-6:0, v=(grain[21+i]*13-6-y)*len/step;
      const q=sat((r.len-x + age*pace)/266);
      if(!front){
        const since=fireAge(r,x+len*.49);
        const heat=since>=fireLife-1e-6 ? 0 : .36+.64*sat(1-since/fireLife);
        const width=5.5+grain[i+5]*5;
        seam(x,y,len,v,i,width+3,'#451c12bb');
        seam(x,y,len,v,i,width,'#211819');
        if(len>=step*.6){
          const sign=i%2 ? 1:-1;
          const branch=sign*(11+14*grain[i+30]);
          blade(x+4,y,len*.53,branch,3.8,tar);
          blade(x+5,y,len*.48,branch*.93,1.42,heat>.38?'#ff7014':'#9f4b24');
          blade(x+10,y,len*.62,sign*(11+11*grain[i+31]),1.2,tar);
        }
        if(heat>0) {
          fissureFire(x,y,len,v,i,since);
          seam(x,y,len,v,i,2.1+heat*4.9,'#e6470a');
          seam(x,y,len,v,i,.85+heat*3.4,'#ffa516');
          seam(x,y,len,v,i,heat*2.3,'#fff8b6');
        }
        blade(x+len*.22,y+v*.22+width,len*.71,v*.73-2,1.9,tar);
      } else if (q<1) {
        c.save(); c.globalAlpha*=1-q;
        const h=12+grain[31+i]*34;
        blade(x,y,14,-h*(softMotion ? .25 : .56),3.7,tar);
        blade(x+3,y,13,-h*(softMotion ? .18 : .47),1.6,'#ffcb46');
        // Let the ink split before the first stones rise.
        const lift=sat((q-.17)/.83);
        if (!softMotion && lift>0) for(let j=0;j<4;j++) {
          const g=i*4+j, x0=x+24*grain[g+16]+lift*16;
          const y0=y-(.25+grain[60+g])*h*3.45*lift*(1-lift);
          chipA2(x0,y0,1.35+3.1*grain[6+g],lift*6+g,false,g);
        }
        c.restore();
      }
      x+=step;
    }
    c.restore();
  }
  // Broken gold strokes on the paving, beneath shadows and feet.
  function goldStep(f,dir) {
    const k=depth(f.y);
    c.save();c.translate(proj(f.x,f.y),sightY(f.y));c.scale(dir*k,k);
    c.beginPath();c.moveTo(-30,-1);
    c.bezierCurveTo(-36,13,16,19,30,3);
    c.bezierCurveTo(16,12,-26,9,-30,-1);
    c.fillStyle='#321e12de';c.fill();
    c.beginPath();c.moveTo(-28,0);
    c.bezierCurveTo(-28,12,12,17,29,3);
    c.bezierCurveTo(17,10,-23,11,-28,0);
    c.fillStyle='#ffcb53';c.fill();
    blade(-22,8,19,3,1.3,bone);
    blade(-11,14,30,-2,.75,rice);
    blade(21,8,12,-8,1.55,'#ffb026');
    c.restore();
  }
  function paintRelayCue(pair) {
    const d=player.dir,sweep=(live*1.35)%(pair.length-1);
    const t=softMotion?.55:sweep%1;
    c.save();
    c.globalAlpha*=down.KeyL?1:softMotion?.8:.83+.11*Math.cos(t*Math.PI*2);
    for(let i=0;i<pair.length-1;i++){
      const f=pair[i],g=pair[i+1];
      const x=proj(f.x,f.y),y=sightY(f.y)+10*depth(f.y);
      const dx=proj(g.x,g.y)-x,dy=sightY(g.y)+10*depth(g.y)-y;
      blade(x,y,dx,dy,3.8,'#2c201ace');
      blade(x,y,dx,dy,1.25,'#ffc450');
      if(!softMotion && Math.floor(sweep)!==i)continue;
      const u=.18+.64*t,tx=x+dx*u,ty=y+dy*u;
      c.save();
      c.globalAlpha*=softMotion?.83:Math.sin(Math.PI*t);
      blade(tx-7*d,ty-4,9*d,4,1.55,bone);
      blade(tx-7*d,ty+4,9*d,-4,1.55,bone);
      c.restore();
    }
    for(const f of pair)goldStep(f,d);
    c.restore();
  }
  function paint(front) {
    for(const r of faults) paintFault(r,front);
    if(!front) {
      const pair=relayPair(player);
      if(pair) paintRelayCue(pair);
    }
    for (const b of bits) {
      const behind=b.kind==='dust'||b.kind==='silt'||b.kind==='skid';
      if (b.t>=b.life || (b.kind!=='relay' && behind===front)) continue;
      const t=b.t/b.life, k=depth(b.y);
      c.save();
      c.translate(proj(b.x,b.y),sightY(b.y)-b.z*k);
      c.scale(b.d*k*b.strength,k*b.strength);
      c.globalAlpha*=b.kind==='skid'?sat((1-t)*1.8):Math.pow(1-t,1.32);
      if(b.kind==='relay') printRelay(t,front);
      else if(b.kind==='skid') printSkid(b,t);
      else if(b.kind==='resist') printResist(t);
      else if(b.kind==='echo') printEcho(t);
      else if(b.kind==='scald') scaldSparks(t);
      else if(b.kind==='contact') printContact(t);
      else if(b.kind==='dust') printDust(t);
      else if(b.kind==='silt') printSilt(t);
      else printPlant(t);
      c.restore();
    }
  }
  return {start,step,draw,pose,tick,paint};
}
