// In-memory sparring session. The public input boundary is pressA / releaseA.
// A physical L press changes state once: pending -> consumed -> released.
const lab = { state:'loading', threshold:200, infinite:false, spot:'back', roster:'all', speed:1, log:[], input:null };
const baseA = { act, combat, enemy, hurtF, hurtP, pose, fighterPose, fighter };
const silentA = () => {};
xp = givePage = train = onMasterHit = onChainHit = reward = summon = road = tickRun = silentA;
directionMove = () => false;
lose = () => { lab.state = 'lost'; };
const namesA = {jab:'直拳',jab2:'连拳',hammer:'重拳',kick:'正踢',launch:'挑空',airJ:'空中拳',airK:'飞踢',
  forge:'炉火升龙拳',spin:'回潮旋腿',slam:'沉江锤',beam:'气功波',dodge:'闪避'};
const keyNameA = k => k === 'Space' ? '空格' : k.slice(3);
function recordA(key, name, ms, bad = false) {
  lab.log.unshift({key,name,ms,bad});
  lab.log.length = Math.min(5, lab.log.length);
}
function clearA() {
  lab.input = null;
  down = {};
  moves = [];
  ax = ay = 0;
}
function resetA(spot = lab.spot) {
  quiet23();
  clearA();
  Object.assign(lab,{state:'ready',spot,log:[],grip:null,pops:[],review:false,scars:[],debris:[],nextTell:0,foeMove:'',lastThreat:null});
  db = blank();
  db.acc = [];
  db.guidance = true;
  db.slots = [0,0,1,1,0,4];
  zone = 'street'; scene = world.street; mode = 'play'; phase = 'road';
  player = actor(spot === 'left' ? 139 : spot === 'right' ? scene.width - 139 : 441,
    spot === 'back' ? scene.min + 42 : 411);
  player.dir = spot === 'right' ? -1 : 1;
  player.qi = 200;
  foes = []; bits = []; labels = []; effects = []; shots = [];
  clock = live = shake = freeze = chain = chainTime = dead = camY = fade = lastGround = 0;
  sealText = pulse = null;
  cam = clamp(player.x - 480,0,scene.width-960);
  const x = player.x, y = player.y, d = player.dir;
  const wall = spot === 'left' || spot === 'right';
  const crew = lab.roster!=='all' ? [[lab.roster,x+d*55,y,1.15]] : [
    ['stick', x + d * 55, y, 1.15],
    ['paper', x + d * (wall ? 252 : -216), y + 55, 1.7],
    ['shade', x + d * (wall ? 456 : 309), scene.min + 28, 2.45],
    ['paper', x + d * (wall ? 638 : 403), 467, 3.25]
  ];
  for (const [kind,xx,yy,cd] of crew) {
    const f = spawn(kind,xx,yy);
    f.cd = cd; f.dir = sign(x - xx);
  }
  lab.total = crew.length;
  bits = [];
}
function vectorA() {
  const hasKey = (a,b) => +(down[a] || down[b] || false);
  return {x:hasKey('KeyD','ArrowRight') - hasKey('KeyA','ArrowLeft'),
    y:hasKey('KeyS','ArrowDown') - hasKey('KeyW','ArrowUp')};
}
function submitA(type, key, ms) {
  const cmd = {type,key,ms,dir:vectorA(),grip:lab.grip};
  // A direction pressed after L is released is the first drag step, not a retarget.
  cmd.facing = cmd.dir.x || player.dir;
  // Keep the J presses that belong to this particular catch in front of K.
  // Start the queue timeout after the preceding strike's link window opens.
  if(cmd.grip && (type==='beat' || type==='throw')) {
    const g=cmd.grip;
    if(type==='throw') moves=moves.filter(m=>m.k.grip===g && m.k.type==='beat');
    let count=g.count;
    let wait=g.beat>0 ? Math.max(0,grabArts21[count].link-stepTime21(g)) : 0;
    for (const m of moves) {
      if(m.k.type==='beat' && m.k.grip===g && count<3) wait+=grabArts21[++count].link;
    }
    if(type==='beat' && count>=3) {
      if(g.count===3 && g.hit) recordA('J','已打满 · K 摔出');
      return;
    }
    moves.push({k:cmd,t:clock+wait/60});
    return;
  }
  // Give an explicit cancel priority over any buffered repeat of a normal.
  if (['dodge','forge','spin','beam','grab','drop'].includes(type)) moves = [];
  if(type==='KeyJ') {
    // Let a punch overlap the end of the throw. Resolve position and facing
    // again after impact so turning away still lets J hit a different foe.
    const pin=foes.find(f=>f.flight?.wall && f.flight.d===cmd.facing);
    if(pin) {
      if(moves.some(m=>m.k.pin===pin)) return;
      cmd.pin=pin;
    }
  }
  const wait=cmd.pin ? Math.max(0,action21.toss.impact/60-cmd.pin.flight.t) : 0;
  if (moves.length < 2) moves.push({k:cmd,t:clock+wait});
}
function pressA(k, now) {
  if (lab.state === 'ready') lab.state = 'play';
  if (lab.state !== 'play' || down[k]) return;
  if (k === 'KeyL') {
    if (lab.input) return;
    lab.input = {start:now, used:!!lab.grip || player.z > 0, limit:lab.threshold};
    if (lab.grip) recordA('L','抓持中 · K 摔出');
    else if (player.z > 0) submitA('slam','L');
    return;
  }
  down[k] = true;
  if (!['Space','KeyJ','KeyK'].includes(k)) return;
  const key = keyNameA(k), l = lab.input;
  if (lab.grip) {
    const pendingThrow=moves.find(m=>m.k.type==='throw');
    if (pendingThrow && k==='KeyJ') {pendingThrow.k.follow=true;return;}
    submitA(k === 'Space' ? 'drop' : k === 'KeyJ' ? 'beat' : 'throw',key);
  } else if (l && !l.used) {
    l.used = true;
    submitA(k === 'Space' ? 'dodge' : k === 'KeyJ' ? 'forge' : 'spin','L+'+key,Math.round(now-l.start));
  } else submitA(k,key);
}
function releaseA(k, now) {
  delete down[k];
  if (k !== 'KeyL' || !lab.input) return;
  const l = lab.input;
  lab.input = null;
  if (!l.used && lab.state === 'play') {
    const ms = Math.max(0,now-l.start);
    submitA(ms < l.limit ? 'grab' : 'beam','L',Math.floor(ms));
  }
}
function targetA(embedded = false) {
  const p = player;
  return foes.filter(f => !f.dying && !f.boss && !f.flight && !f.held && !!f.embed === embedded &&
    (embedded || (f.z < 12 && f.knock <= 0)) &&
    (f.x-p.x)*p.dir >= (embedded ? -32 : -15) && abs(f.x-p.x) <= (embedded ? 94 : 83) && abs(f.y-p.y) <= (embedded ? 48 : 30))
    .sort((a,b) => abs(a.x-p.x)+abs(a.y-p.y) - abs(b.x-p.x)-abs(b.y-p.y))[0];
}
function releaseGripA() {
  const g = lab.grip;
  lab.grip = null;
  if (!g) return;
  const f = g.f;
  f.held = false; f.stun = 0.21; f.cd = 0.47; f.z = 0;
  moves = moves.filter(m=>m.k.grip !== g);
}
function strikeA(f, damage, force, up, dir, knock = true) {
  const a = {kind:'grab',dir, hit:new Set([f.id]),falls:new Set(),qi:false,rate:1};
  baseA.hurtF(f, damage, a, force, up, knock, dir);
}
function wallA(p,v) {
  if (v.y<0) return p.y<=scene.min+78 ? '后景' : '';
  return (v.x || p.dir)<0 ? (p.x<=168 ? '左墙' : '') : (p.x>=scene.width-168 ? '右墙' : '');
}
// The pivot and throw share a committed facing. Flight is simulated separately
// from the player, so guarding or catching someone else never erases a wall hit.
function throwA(v, key) {
  const f = lab.grip.f, p = player, back = v.y < 0, d = back ? p.dir : v.x || p.dir;
  const wall = wallA(p,v);
  const x = f.x, y = f.y;
  releaseGripA();
  f.flight = { t:0, wall, back, d, x,y, pivot:p.x, hit:new Set(),
    endX:back ? clamp(p.x + d*59,78,scene.width-78) :
         wall ? (d < 0 ? 58 : scene.width-58) : clamp(p.x + d*235,33,scene.width-33),
    endY:back ? (wall ? scene.min+6 : Math.max(scene.min+10,p.y-115)) : p.y };
  f.stun = 1; f.dir=-d; p.dir = d;
  p.toss = action21.toss.end/60; p.castBack=back; p.turnDir=d;
  recordA(key,wall ? '摔向'+wall : '摔出');
  tone(264,0.12,'triangle',0.15,105);
}
const easeA2 = t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function flyA(f,dt) {
  const a=f.flight;
  a.t+=dt;
  if(!launch21(f,a)) return;
  for(const other of foes) {
    if (other===f || other.flight || other.embed || other.held || other.dying || a.hit.has(other.id)) continue;
    if (abs(f.x-other.x)<42 && abs(f.y-other.y)<30 && abs(f.z-other.z)<91) {
      strikeA(other,13,284,198,a.d);
      cue23('knee',.42,1.14);
      a.hit.add(other.id);
    }
  }
  if(a.t*60 < action21.toss.impact-1e-6) return;
  f.flight=null;
  strikeA(f,a.wall?15:24,a.wall?0:277,a.wall?0:146,a.d);
  if (a.wall) {
    // A fatal pin uses the original death exactly once. Delay its fall only.
    f.embed=a.wall; f.pinned=f.stun=f.dying?1.12:5;
    f.knock=f.vx=f.vz=0; f.fallSound=false;
    f.crater={x:f.x,y:f.y,z:f.z,dir:a.d,back:a.back,seed:lab.review?17:f.id*17,
      wood:a.back && (f.x<433 || f.x>882),age:0,fade:null};
    lab.scars.push(f.crater);
    wallImpactA2(f,false);
    tone(69,0.23,'sine',0.29,31,0.064);
    if(a.follow && !f.dying && !moves.length && !lab.input && !lab.grip) submitA('KeyJ','J');
  } else {
    cue23('slam',.66,.94);
    dust(f.x,f.y,a.d,'#e1ba7d',14);
    freeze=0.07; kickCam(a.d,4,0.12);
  }
}
function wallImpactA2(f,smash) {
  const hole=f.crater;
  wallSound23(smash,hole.wood);
  const n=smash?24:15;
  let seed=hole.seed+(smash?31:0);
  const pick=(lo,hi)=>mix(lo,hi,((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
  for(let i=0;i<n;i++) {
    const theta=(i+pick(-0.3,0.3))*TAU/n;
    const r=pick(0.82,1.07)*(smash?51:41);
    const x=Math.cos(theta),z=Math.sin(theta);
    lab.debris.push({x:f.x+x*r,y:f.y+pick(0,9),z:f.z+47+z*r*0.76,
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
    baseA.hurtF(f,Math.round(wave.base),wave,226,207,true,d);
    recordA('L','气功破墙');
  } else {
    strikeA(f,45,hole.back?247:432,264,d);
    recordA('J','破墙重击');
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
  wallImpactA2(f,true);
  burst(f.x,f.y-100,gold,26,250);
}
const blowsA2=['短拳击腹','提膝撞击','压肘重击'];
function gripActA(cmd) {
  const g=lab.grip;
  if (cmd.type==='drop') {releaseGripA();recordA(cmd.key,'松手');return true;}
  if (g.beat>0 && stepTime21(g)+1e-6<grabArts21[g.count].link) return false;
  if (cmd.type==='throw') {
    throwA(cmd.dir,cmd.key);
    if (cmd.follow && g.f.flight.wall) g.f.flight.follow=true;
    return true;
  }
  if (g.count>=3) {recordA('J','已打满 · K 摔出');return true;}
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
    recordA('J',blowsA2[g.count-1]+' '+g.count+'/3');
    if(g.count===2) g.f.vx=0;
    if(g.f.dying) releaseGripA();
  }
}
function normalOpenA(a) {
  return !a || (a.normal && a.t >= a.wind + (a.hit.size ? 0.022 : 0.046));
}
act = function(cmd) {
  const p = player, a = p.a, {type:k,key,ms} = cmd;
  const report = (name,fail=false) => {recordA(key,name,ms,fail);return true;};
  if (cmd.grip !== lab.grip) return true;
  if (lab.grip) return gripActA(cmd);
  if (p.toss > (action21.toss.end-action21.toss.link)/60+1e-6) return false;
  if (cmd.pin?.flight && cmd.pin.flight.d===p.dir) return false;
  if (cmd.pin?.dying && cmd.pin.embed && p.dir===cmd.facing) return true;
  if (k === 'KeyJ' || k === 'KeyK' || k === 'Space') {
    const finisher = k === 'KeyJ' && !p.z && targetA(true);
    if (finisher && normalOpenA(a)) {
      p.combo=0; p.dir=sign(finisher.x-p.x)||p.dir;
      attack('grab');
      Object.assign(p.a,{finish:finisher,wind:action21.finish.contact/60,dur:action21.finish.end/60,fromX:p.x,fromY:p.y});
      return true;
    }
    const third = !p.z && p.combo === 2 && clock-p.last <= 0.72 && k === 'KeyJ';
    if (k === 'Space' && p.z>0 && !p.stand) return report('已在空中',true);
    if (!baseA.act(k,false)) return false;
    if (p.a === a && a) return report('空中已出手',true);
    if (third && p.a?.kind === 'jab' && !p.a.counter) {
      attack('hammer'); p.a.heavyA = true; p.combo = 0;
    }
    if (k === 'Space') return report('轻功跳');
    return report((p.a?.counter ? '借风 · ' : '') + (namesA[p.a?.kind] || '空中已出手'));
  }
  if (!normalOpenA(a)) return false;
  if (k === 'slam') {
    if (!p.z || p.airUsed) return report('空中已出手',true);
    if (p.qi < 100) return report('气不足 100',true);
    p.airUsed = true; p.qi -= 100;
  } else if (p.z > 0) return report('空中无法发动',true);
  else if (k === 'dodge') {
    if (p.skill > 0) return report('闪避恢复中',true);
    // The base wind check expects a nonnegative skill timer on the activation frame.
    p.wind = null; p.skill = 0;
    attack('dodge');
    p.skill = 0.64; p.combo = 0;
    if (!p.a.evasion) {
      const v = cmd.dir;
      p.a.step = v.y ? {x:0,y:v.y} : {x:v.x || -p.dir,y:0};
    }
    return report(p.a.evasion ? '借风 · 接 J 或 K' : '闪避');
  } else if (k === 'beam') {
    if (p.ranged > 0) return report('气功恢复中',true);
    if (p.qi < 55) return report('气不足 55',true);
    p.qi -= 55; p.ranged = 0.76;
  } else if (k === 'forge' || k === 'spin') {
    if (p.qi < 100) {
      if (!baseA.act(k === 'forge' ? 'KeyJ' : 'KeyK',false)) return false;
      return report('气不足 · '+namesA[p.a.kind],true);
    }
    p.qi -= 100;
  }
  p.combo = 0; p.wind = null;
  if (k === 'grab' || k === 'beam') p.dir=cmd.facing;
  attack(k);
  if (k === 'grab') {p.a.inputMs=ms; cue23('swing',.13,1.31); return true;}
  if (k === 'beam') {
    p.a.base = Math.round(p.a.base*(1+0.48*clamp((ms-200)/800,0,1)));
    tone(650,0.32,'triangle',0.19,125);
  }
  return report(namesA[k]);
};
combat = function(p,a,dt) {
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
      const f = targetA();
      if (f) {
        Object.assign(f,{a:null,reacting:null,exit21:null,held:true,vx:0,vz:0,z:0,stun:1,knock:0,wallKick:false});
        lab.grip = {f,count:0,age:0,beat:0,fromX:f.x,fromY:f.y,travel:0,moving:false,rest:0};
        cue23('cloth',.36,1.16);
        cue23('catch',.25,1.03);
        dust(f.x,f.y,p.dir,'#ecc997',5);
        p.a = null;
        // J/K pressed during the short grab startup should belong to the grip.
        for (const m of moves) {
          const type = {KeyJ:'beat',KeyK:'throw',Space:'drop'}[m.k.type];
          if (type) Object.assign(m.k,{grip:lab.grip,type});
        }
        tone(155,0.11,'triangle',0.23,69);
        recordA('L','抓住了',a.inputMs);
      } else recordA('L','抓空 · 靠近正面',a.inputMs,true);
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
  baseA.combat(p,a,dt);
};
hurtP = function(...args) {
  const hp = player.hp;
  baseA.hurtP(...args);
  if (hp === player.hp) return;
  for (const f of foes) if (f.flight) {
    f.flight.follow=false;
    if (!f.flight.free) {
      f.flight=null;f.vz=0;f.stun=0.28;f.cd=0.51;
      recordA('受击','摔投中断',null,true);
    }
  }
  if (lab.grip) { releaseGripA(); recordA('受击','抓持中断',null,true); }
  if (lab.input && !lab.input.used) {
    lab.input.used = true;
    recordA('受击','蓄力中断',null,true);
  }
  moves = [];
  player.toss = 0;
};
hurtF = function(f,dmg,a,force,up,kd,dx) {
  if (f.embed && !f.dying && a?.kind==='beam') return smashA2(f,a);
  if (f.held || f.flight || f.embed) return;
  f.exit21=null;
  bruise21(f,a,dx,kd||a?.heavyA);
  const beat=a?.lastBeat;
  if (a?.heavyA) baseA.hurtF(f,dmg,a,329,197,true,dx);
  else baseA.hurtF(f,dmg,a,force,up,kd,dx);
  if(a?.lastBeat!==beat) hitSound23(a);
};
enemy = function(f,p,dt) {
  tickRecoil21(f,dt);
  if (f.held || f.embed || f.flight) {
    f.glow -= dt;
    if (f.flight) flyA(f,dt);
    else if (f.embed && (f.pinned-=dt)<=0 && p.a?.finish!==f) loosenA2(f);
    return;
  }
  if (f.returnLane>0) {
    const t=0.51-f.returnLane;
    f.y=Math.min(502,f.y+dt*(115+325*easeA2(t/0.43)));
    f.returnLane-=dt;
  }
  if (f.boss || f.dying || f.spar || (f.a&&!f.a.move)) return baseA.enemy(f,p,dt);
  if (f.stun>dt || f.z>0) {
    // Keep the original fall and wall-bounce physics, but never start an
    // unrelated base attack on the frame the feet touch down.
    f.retreat=0;
    f.spar=true;
    try { baseA.enemy(f,p,dt); } finally { f.spar=false; }
    return;
  }
  thinkA2(f,p,dt);
};
function stepA(dt) {
  if (lab.state !== 'play') return;
  const p = player, g = lab.grip, x = p.x, y = p.y;
  const running = freeze <= 0;
  if (running) {
    p.toss = Math.max(0,(p.toss||0)-dt);
    if (g) beatA2(g,dt);
    settleA2(dt);
    tickPops21(dt);
    while (moves.length && clock+dt-moves[0].t > 0.295) {
      const cmd = moves.shift().k;
      recordA(cmd.key,'动作未收招',cmd.ms,true);
    }
  }
  const lockThrow=p.toss>0.10;
  tick(dt);
  if(lockThrow && p.stun<=0 && p.toss>0.1) {p.x=x;p.y=y;p.dir=p.turnDir;}
  if (lab.infinite) p.qi = 200;
  const grip = lab.grip;
  if (grip && running) {
    if (grip.beat>0.05) p.dir=grip.dir;
    const slow=grip.beat>0.05?0.11:0.62;
    if (g===grip) {p.x=mix(x,p.x,slow);p.y=mix(y,p.y,slow);}
    const f=grip.f, q=easeA2((grip.age+dt)/0.082);
    p.x=clamp(p.x,80,scene.width-80);
    stride23(grip,g===grip?p.x-x:0,g===grip?p.y-y:0);
    const position=pair21(grip).foe;
    f.x=mix(grip.fromX,p.x+p.dir*position[0],q);
    f.y=mix(grip.fromY,p.y-0.7,q); f.dir=-p.dir; f.stun=1;
    if ((grip.age+=dt)>=2.4 && grip.beat<0.05) throwA(vectorA(),'超时');
  }
  if (!foes.length && lab.state === 'play') lab.state = 'won';
  if (lab.state !== 'play') clearA();
}
