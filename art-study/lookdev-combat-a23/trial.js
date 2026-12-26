// In-memory sparring session. The public input boundary is pressA / releaseA.
// A physical L press changes state once: pending -> consumed -> released.
const lab = { state:'loading', threshold:200, infinite:false, spot:'back', roster:'all', speed:1, log:[], input:null };
const baseA = { act, combat, enemy, hurtF, hurtP, pose, fighterPose, fighter };
const grappleState=Object.assign(lab,{
  throwDamage:()=>24,
  report:recordA,damage:baseA.hurtF,vector:vectorA,follow:()=>submitA('KeyJ','J'),
  onDrop:g=>{moves=moves.filter(m=>m.k.grip!==g);},
  onCatch(){
        for (const m of moves) {
          const type = {KeyJ:'beat',KeyK:'throw',Space:'drop'}[m.k.type];
          if (type) Object.assign(m.k,{grip:lab.grip,type});
        }
  }
});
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
  if(a.kind==='grab' || a.step)return combatGrip(p,a,dt);
  baseA.combat(p,a,dt);
};
hurtP = function(...args) {
  const hp = player.hp;
  baseA.hurtP(...args);
  if (hp === player.hp) return;
  interruptGrip();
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
  if(captiveTick(f,p,dt)) return;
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
    dragGrip(p,g,x,y,dt);
  }
  if (!foes.length && lab.state === 'play') lab.state = 'won';
  if (lab.state !== 'play') clearA();
}
