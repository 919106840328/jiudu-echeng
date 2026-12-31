function tick(dt) {
  if (mode !== 'play') return;
  if (typeof streetBattle !== 'undefined' && streetBattle.step(dt)) return;
  clock += dt;
  const practicing = schoolPracticing();
  if (!journey93.active) if (!practicing) score();
  if (freeze > 0) {
    freeze -= dt;
    return;
  }
  if(!practicing&&!journey93.active)wards08.update(dt);
  if(mode!=='play')return;
  live += dt;
  if (!journey93.active) native94.sync();
  flow94.pre(dt);
  adventureGrip?.arts?.tick(dt);
  if (!journey93.active) if (!practicing) tickRun(dt);
  if (dojo) dojoTick(dt);
  shake = Math.max(0, shake - dt * 25);
  chainTime -= dt;
  let p = player;
  const grip = adventureGrip?.grip, beforeX = p.x, beforeY = p.y;
  adventureGrip?.tick(p, dt);
  physics(p, dt);
  p.ranged -= dt;
  if (!dojo) p.qi = Math.min(200, p.qi + dt * blueRegen());
  tickQiHold(p, dt);
  let dx = Number(!!down.KeyD) - Number(!!down.KeyA),
    dy = Number(!!down.KeyS) - Number(!!down.KeyW);
  lock -= dt;
  fade = Math.max(0, fade - dt);
  if (abs(dx) > 0.1 || abs(dy) > 0.1) walkTo = null;
  if (walkTo) {
    const tx = walkTo.x - p.x,
      ty = walkTo.y + 2 - p.y;
    if (abs(tx) < 14 && abs(ty) < 14) {
      interact(walkTo);
      return;
    }
    dx = clamp(tx / 20, -1, 1);
    dy = clamp(ty / 20, -1, 1);
  }
  let len = Math.max(1, Math.hypot(dx, dy));
  if (p.stun <= 0) {
    if (!p.a && abs(dx) > 0.1) p.dir = sign(dx);
    if (moves.length) {
      let m = moves[0];
      const used = adventureGrip?.act(p, m) ?? (clock - m.t > 0.295 || act(m.k, m.qi));
      if (used && moves[0] === m) moves.shift();
    }
    if (p.a) combat(p, p.a, dt);
    let v = 218 * (1 + 0.05 * tune(5)) * (p.a ? (p.a.normal ? 0.21 : 0) : 1);
    if (p.cargo) v *= streetCargo.walkRate(p.cargo);
    if(streetStall.active&&streetStall.state.carry)v*=streetStall.state.carry.kind==='table'?.63:.84;
    if (v && (dx || dy)) {
      p.x += (dt * dx * v) / len;
      p.y += (dt * dy * v * 0.72) / len;
      p.walking = true;
      p.walk += dt * 14;
    }
  }
  p.x = clamp(p.x, 27, scene.width - 27);
  p.y = clamp(p.y, scene.min, 502);
  adventureGrip?.move(p, grip, beforeX, beforeY, dt);
  if (streetStall.active) streetStall.spacing(p, beforeX);
  if (!journey93.active) if (!wards08.training() && !practicing && !adventureGrip?.grip && !p.toss && directionMove(p, dx, dy, dt)) return;
  cam += (clamp(p.x + clamp(dx, -1, 1) * 46 - 480, 0, scene.width - 960) - cam) * (1 - Math.exp(-dt * 6.7));
  camY += ((p.y - 398) * 0.061 - camY) * (1 - Math.exp(-dt * 5.3));
  for (let sh of shots) {
    if ((sh.wait -= dt) > 0) continue;
    let a = sh.a,
      k = a.kind;
    sh.x += sh.d * sh.speed * dt;
    sh.y += sh.slope * sh.speed * dt;
    sh.z = Math.max(0, (sh.z || 0) - dt * 220);
    sh.t -= dt;
    if (k === 'returning') returnTurn(sh, p);
    checkRider(sh.x, sh.y, sh.z, sh.d, 21, a.width, true, a);
    for (let f of foes)
      if (
        !f.dying &&
        !sh.hit.has(f.id) &&
        abs(f.x - sh.x) < (k === 'orb' ? 24 : 37) &&
        abs(f.y - sh.y) < a.width &&
        abs(f.z - sh.z) < 74
      ) {
        sh.hit.add(f.id);
        hurtF(
          f,
          Math.round(a.base * (1 + 0.06 * tune(a.ranged ? 4 : 0))),
          a,
          k === 'returning'
            ? sh.back
              ? 226
              : 61
            : k === 'orb'
              ? 103
              : k === 'chord'
                ? 99
                : k === 'sixRay'
                  ? 67
                  : 220,
          k === 'returning' && sh.back ? 285 : k === 'chord' ? 169 : k === 'beam' || k === 'wave' ? 156 : 0,
          (k === 'returning' && sh.back) || k === 'beam' || k === 'wave' || (k === 'chord' && sh.echo === 2),
          sh.d
        );
        if (shotImpact(sh, f)) break;
      }
    if (sh.x < -30 || sh.x > scene.width + 30 || sh.y < 277 || sh.y > 560) sh.t = 0;
    if (sh.t <= 0 && !shots.some((x) => x !== sh && x.a === a && x.t > 0)) reward(a);
  }
  shots = shots.filter((s) => s.t > 0);
  if (streetStall.active) streetStall.tick(dt);
  if (!practicing && !journey93.active) summon();
  if (native94.enemy()) alley09.beforeEnemies(dt);
  for (let f of foes) {
    if (streetStall.active) streetStall.foeStep(f, p, dt);
    else if (streetScenery.active()) streetScenery.foe(f, p, dt);
    else trafficLife.stepEnemy(f, p, dt);
    if (mode !== 'play') return;
  }
  foes = foes.filter((f) => !f.gone);
  for (let f of foes)
    for (let g of foes)
      if (f !== g && !f.dying && !g.dying && abs(f.x - g.x) < 39 && abs(f.y - g.y) < 23 && f.stun <= 0) {
        let s = f.id > g.id ? 1 : -1;
        f.y += s * dt * 14;
        f.x += s * dt * 20;
      }
  if (!practicing && !journey93.active) featherStep(dt);
  if (mode !== 'play') return;
  if (lake) {
    reflectTick(dt);
    if (mode !== 'play') return;
  }
  if (!practicing) {
    streetScenery.advance(dt);
    if (mode !== 'play') return;
    if (!journey93.active && !wards08.training()) road(dt);
    if (mode !== 'play') return;
    if (!journey93.active && !wards08.training()) deliver(dt);
    if (!journey93.active) tickDrops(dt);
  } else schoolTrialTick();
  effects = effects.filter((e) => (e.t += dt) < e.life);
  for (let b of bits) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 380 * dt;
    b.t -= dt;
  }
  for (let l of labels) {
    l.t -= dt;
    l.y -= dt * 45;
  }
  bits = bits.filter((b) => b.t > 0);
  labels = labels.filter((l) => l.t > 0);
  if (pending && mode === 'play' && !p.a && !shots.length && p.z < 1) {
    let name = pending;
    pending = null;
    if (name === 'heaven' || name === 'win') {
      talk(name, () => {
        resume();
        note(
          name === 'win'
            ? '工钱簿有了　·　去古琴台问老许要录音，再找江汉关的小满'
            : '获得鹤羽　·　可在行囊佩戴，必杀返还 15 气',
          4.3
        );
      });
    }
  }
  if (!journey93.active && native94.live()) {
    flow94.post(dt);
    if (native94.enemy() || player?.a?.borrow != null) alleyStudy.observe();
  }
}
function frame(t) {
  const delta = then ? Math.min(0.085, (t - then) / 1000) : 0;
  then = t;
  if (journey93.active) {
    native94.frame(delta);
    requestAnimationFrame(frame);
    return;
  }
  ambient += delta;
  if (typeof streetCinema !== 'undefined') streetCinema.tick(delta);
  if (mode === 'menu' && panel === 'folio') journalUI.tick(delta);
  if (mode === 'menu' && panel === 'school') {
    schoolDemoFrame(delta);
    requestAnimationFrame(frame);
    return;
  }
  if (mode === 'play') {
    accum += delta;
    while (accum >= 1 / 60 && mode === 'play') {
      if (!moves.length && player && !adventureGrip?.grip && !player.toss && !player.cargo && (!player.a || down.KeyJ && forms10.chain(player.a,'KeyJ')) && !down.KeyL && !heldQi && (down.KeyJ || down.KeyK))
        moves.push({ k: down.KeyJ ? 'KeyJ' : 'KeyK', t: clock });
      tick(1 / 60);
      accum -= 1 / 60;
    }
  } else if (mode === 'menu' && panel === 'leaf') bookStrip?.view.tick(delta * 1000);
  else if (mode === 'mini') miniTick(t);
  else if (mode === 'start') clock += delta;
  if (
    mode === 'play' ||
    mode === 'start' ||
    mode === 'dialog' ||
    mode === 'mini' ||
    (mode === 'filmstrip' && projection && t - projection.stamp < 195) ||
    frames < 2
  ) {
    draw();
    frames++;
  }
  requestAnimationFrame(frame);
}
let then = 0,
  accum = 0;
