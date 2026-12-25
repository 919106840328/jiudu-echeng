/* Throwaway grab / wall-embed lookdev. Official 擒首摔 stays unchanged unless this patch is injected. */
(function () {
  const LOOK = (window.GRABLOOK = window.GRABLOOK || {
    dummyWalk: false,
    phase: null,
    foe: null,
    hits: 0,
    t: 0,
    dir: 1,
    lift: 0,
    surface: null,
    last: '还没抓住。',
    cracks: []
  });

  const HOLD_MAX = 2.4;
  const EMBED_MAX = 20;
  const THROW_TIME = 0.22;
  const FINISH_HIT = 0.12;
  const FINISH_END = 0.38;

  function say(text) {
    LOOK.last = text;
  }

  function equipGrab() {
    if (!db.known.includes(priceKey(5, 2))) db.known.push(priceKey(5, 2));
    db.slots[5] = 2;
  }

  function heldFoe() {
    return LOOK.foe && foes.includes(LOOK.foe) ? LOOK.foe : null;
  }

  function clearGrab(keepFoe) {
    const f = LOOK.foe;
    if (f && !keepFoe) {
      f.held = false;
      f.embed = null;
    }
    LOOK.phase = null;
    LOOK.foe = null;
    LOOK.hits = 0;
    LOOK.t = 0;
    LOOK.surface = null;
    LOOK.lift = 0;
  }

  function attachHold() {
    const f = heldFoe();
    const p = player;
    if (!f || !p) return;
    f.held = true;
    f.embed = null;
    f.a = null;
    f.stun = 0.45;
    f.vz = 0;
    f.vx = 0;
    f.z = 10;
    f.x = p.x + p.dir * 30;
    f.y = p.y;
    f.dir = -p.dir;
    f.walking = false;
  }

  function beginHold(f) {
    LOOK.phase = 'hold';
    LOOK.foe = f;
    LOOK.hits = 0;
    LOOK.t = 0;
    LOOK.surface = null;
    player.a = null;
    player.skill = 0.2;
    attachHold();
    freeze = Math.max(freeze, 0.05);
    shake = Math.max(shake, 2.4);
    burst(f.x, f.y - 62, '#ffe2a0', 10, 160);
    tone(196, 0.12, 'triangle', 0.16, 90);
    say('抓住了 · 可走动 · J 打 · K 摔');
  }

  function releaseHold(reason) {
    const f = heldFoe();
    if (f) {
      f.held = false;
      f.stun = Math.max(f.stun, 0.2);
    }
    clearGrab();
    say(reason || '松开了。');
  }

  function holdHit() {
    const f = heldFoe();
    if (!f || LOOK.phase !== 'hold') return;
    if (LOOK.hits >= 3) {
      say('抓住时最多打三下，按 K 摔出');
      return;
    }
    LOOK.hits += 1;
    LOOK.t = 0;
    f.hp = Math.max(1, f.hp - 8);
    if (f.dummy) f.hp = f.max;
    f.glow = 0.14;
    freeze = Math.max(freeze, 0.045);
    shake = Math.max(shake, 3.1);
    kickCam(player.dir, 3, 0.08);
    burst(f.x, f.y - 58, '#fff1c1', 12, 190);
    tone(142, 0.12, 'triangle', 0.28, 40);
    flash(f.x, f.y - 96, '−8', '#fff4cd', 15);
    say('抓住打了 ' + LOOK.hits + ' 下 · 还可摔出');
  }

  function throwVector() {
    const up = !!(down.KeyW || down.ArrowUp);
    const left = !!(down.KeyA || down.ArrowLeft);
    const right = !!(down.KeyD || down.ArrowRight);
    if (up) return { x: 0, y: -1, surfaceHint: 'back' };
    if (left && !right) return { x: -1, y: 0, surfaceHint: 'left' };
    if (right && !left) return { x: 1, y: 0, surfaceHint: 'right' };
    return { x: player.dir || 1, y: 0, surfaceHint: player.dir < 0 ? 'left' : 'right' };
  }

  function nearSurface(hint) {
    const p = player;
    if (hint === 'back') return p.y <= scene.min + 78;
    if (hint === 'left') return p.x <= 168;
    if (hint === 'right') return p.x >= scene.width - 168;
    return false;
  }

  function startThrow() {
    const f = heldFoe();
    if (!f || LOOK.phase !== 'hold') return;
    const v = throwVector();
    LOOK.phase = 'throw';
    LOOK.t = 0;
    LOOK.dir = v.x || player.dir || 1;
    LOOK.lift = v.y;
    LOOK.surface = nearSurface(v.surfaceHint) ? v.surfaceHint : null;
    f.held = false;
    say(LOOK.surface ? '摔向' + surfaceName(LOOK.surface) : '摔出去');
  }

  function surfaceName(s) {
    return s === 'back' ? '后景' : s === 'left' ? '左墙' : '右墙';
  }

  function embedTarget(surface) {
    const f = heldFoe();
    if (surface === 'left') return { x: 58, y: f.y, z: 40 };
    if (surface === 'right') return { x: scene.width - 58, y: f.y, z: 40 };
    return { x: clamp(f.x, 80, scene.width - 80), y: scene.min + 6, z: 56 };
  }

  function landThrow() {
    const f = heldFoe();
    if (!f) {
      clearGrab();
      return;
    }
    if (LOOK.surface) {
      const t = embedTarget(LOOK.surface);
      f.x = t.x;
      f.y = t.y;
      f.z = t.z;
      f.vz = 0;
      f.vx = 0;
      f.stun = EMBED_MAX;
      f.embed = LOOK.surface;
      f.knock = 0;
      LOOK.phase = 'embed';
      LOOK.t = 0;
      freeze = Math.max(freeze, 0.08);
      shake = Math.max(shake, 6.2);
      kickCam(LOOK.surface === 'left' ? 1 : LOOK.surface === 'right' ? -1 : 0, 6, 0.14);
      burst(f.x, f.y - f.z - 20, '#ffda84', 18, 230);
      noiseLayer(0.1, 780, 0.2);
      tone(78, 0.2, 'triangle', 0.26, 36);
      LOOK.cracks.push({ surface: LOOK.surface, x: f.x, y: f.y, z: f.z, t: 0, life: 1.6 });
      say('嵌进' + surfaceName(LOOK.surface) + ' · 走近按 J 补一记');
      return;
    }
    const dx = LOOK.dir || player.dir || 1;
    hurtF(f, 22, { kind: 'grab', qi: false, falls: new Set(), hit: new Set() }, 340, 170, true, dx);
    if (f.dummy) {
      f.hp = f.max;
      f.dying = 0;
    }
    clearGrab(true);
    f.embed = null;
    say('摔在地上。靠近墙或后景再摔，才能嵌进去。');
  }

  function canFinish() {
    const f = heldFoe();
    const p = player;
    if (!f || LOOK.phase !== 'embed' || !p) return false;
    return abs(p.x - f.x) < 108 && abs(p.y - f.y) < 58;
  }

  function startFinish() {
    if (!canFinish()) {
      say('走近嵌住的人，再按 J');
      return;
    }
    LOOK.phase = 'finish';
    LOOK.t = 0;
    player.dir = heldFoe().x >= player.x ? 1 : -1;
    say('补上重击');
  }

  function landFinish() {
    const f = heldFoe();
    if (!f) {
      clearGrab();
      return;
    }
    const surface = f.embed;
    const dx = surface === 'left' ? 1 : surface === 'right' ? -1 : player.dir || 1;
    f.embed = null;
    f.z = Math.max(f.z, 8);
    hurtF(f, 36, { kind: 'grab', qi: true, falls: new Set(), hit: new Set() }, 420, 210, true, dx);
    if (f.dummy) {
      f.hp = f.max;
      f.dying = 0;
      f.gone = false;
    }
    freeze = Math.max(freeze, 0.09);
    shake = Math.max(shake, 7.4);
    burst(f.x, f.y - 50, '#ffcf82', 22, 250);
    LOOK.cracks.push({ surface, x: f.x, y: f.y, z: 40, t: 0, life: 0.7 });
    clearGrab(true);
    say('从' + surfaceName(surface) + '里打出来了');
  }

  function dropEmbed() {
    const f = heldFoe();
    if (!f) {
      clearGrab();
      return;
    }
    const surface = f.embed;
    f.embed = null;
    f.z = 24;
    f.vz = -40;
    hurtF(f, 10, { kind: 'grab', qi: false, falls: new Set(), hit: new Set() }, 180, 80, true, surface === 'left' ? 1 : surface === 'right' ? -1 : 1);
    if (f.dummy) {
      f.hp = f.max;
      f.dying = 0;
    }
    clearGrab(true);
    say('嵌久了，人掉下来了');
  }

  function stepGrab(dt) {
    if (mode !== 'play' || !player) return;
    if (player.stun > 0 && (LOOK.phase === 'hold' || LOOK.phase === 'throw')) releaseHold('挨打松手了');
    const f = heldFoe();
    if (LOOK.phase === 'hold') {
      LOOK.t += dt;
      attachHold();
      if (LOOK.t >= HOLD_MAX) startThrow();
    } else if (LOOK.phase === 'throw' && f) {
      LOOK.t += dt;
      const q = clamp(LOOK.t / THROW_TIME, 0, 1);
      if (LOOK.surface) {
        const t = embedTarget(LOOK.surface);
        f.x += (t.x - f.x) * 0.38;
        f.y += (t.y - f.y) * 0.38;
        f.z = 12 + Math.sin(q * Math.PI) * 34;
      } else {
        f.x += (LOOK.dir || 1) * 520 * dt;
        f.z = 10 + Math.sin(q * Math.PI) * 28;
      }
      f.stun = 0.4;
      if (q >= 1) landThrow();
    } else if (LOOK.phase === 'embed' && f) {
      LOOK.t += dt;
      const t = embedTarget(f.embed);
      f.x = t.x;
      f.y = t.y;
      f.z = t.z;
      f.stun = Math.max(f.stun, 0.3);
      f.vx = 0;
      f.vz = 0;
      if (LOOK.t >= EMBED_MAX) dropEmbed();
    } else if (LOOK.phase === 'finish' && f) {
      LOOK.t += dt;
      if (LOOK.t >= FINISH_HIT && !LOOK.finishHit) {
        LOOK.finishHit = true;
        landFinish();
      } else if (LOOK.t >= FINISH_END) {
        LOOK.finishHit = false;
      }
    }
    if (LOOK.phase !== 'finish') LOOK.finishHit = false;
    for (const c of LOOK.cracks) c.t += dt;
    LOOK.cracks = LOOK.cracks.filter((c) => c.t < c.life);
  }

  function grabCombat(p, a, dt) {
    a.t += dt;
    const d = a.dir;
    if (a.t >= a.wind && !a.grabbed) {
      for (const f of foes) {
        if (f.dying || f.boss || f.embed || f.held) continue;
        if (abs(f.y - p.y) > a.width) continue;
        const diff = f.x - p.x;
        if (abs(diff) > a.reach || diff * d < -14) continue;
        if (f.z > 28) continue;
        a.grabbed = f;
        a.hit.add(f.id);
        beginHold(f);
        return;
      }
    }
    if (a.t >= a.dur) {
      if (!a.grabbed) {
        note('抓头要贴近普通敌人，首领抓不住', 1.45);
        say('没抓住');
      }
      p.a = null;
    }
  }

  function drawEmbedPlate(f) {
    if (!f || !f.embed) return;
    const x = proj(f.x, f.y);
    const y = sightY(f.y);
    c.save();
    c.lineWidth = 3;
    c.strokeStyle = '#ffda8c';
    if (f.embed === 'back') {
      rect(x - 58, y - 132, 116, 96, '#2a1c12e6');
      rect(x - 52, y - 126, 104, 84, '#8a6844cc');
      c.strokeRect(x - 58, y - 132, 116, 96);
    } else {
      rect(x - 40, y - 138, 80, 112, '#2a1c12e6');
      rect(x - 34, y - 132, 68, 100, '#8a6844cc');
      c.strokeRect(x - 40, y - 138, 80, 112);
    }
    c.restore();
  }

  function drawCracks() {
    for (const mark of LOOK.cracks) {
      ctxCrack(mark, 1 - mark.t / mark.life);
    }
  }

  function ctxCrack(mark, alpha) {
    const x = proj(mark.x, mark.y);
    const y = sightY(mark.y) - mark.z;
    c.save();
    c.globalAlpha = 0.85 * alpha;
    c.strokeStyle = '#f3d7a0';
    c.lineWidth = 2;
    c.beginPath();
    if (mark.surface === 'back') {
      c.moveTo(x - 18, y - 8);
      c.lineTo(x - 4, y + 10);
      c.lineTo(x + 16, y - 2);
      c.moveTo(x - 2, y + 10);
      c.lineTo(x + 8, y + 22);
    } else {
      const s = mark.surface === 'left' ? 1 : -1;
      c.moveTo(x, y - 26);
      c.lineTo(x + 14 * s, y - 6);
      c.lineTo(x + 4 * s, y + 16);
      c.moveTo(x + 14 * s, y - 6);
      c.lineTo(x + 26 * s, y + 8);
    }
    c.stroke();
    c.restore();
  }

  if (!window.__grabOrigCombat) window.__grabOrigCombat = combat;
  combat = function (p, a, dt) {
    if (a && a.kind === 'grab') return grabCombat(p, a, dt);
    return window.__grabOrigCombat(p, a, dt);
  };

  if (!window.__grabOrigAct) window.__grabOrigAct = act;
  act = function (k, buffered) {
    if (LOOK.phase === 'hold') {
      if (k === 'KeyJ') {
        holdHit();
        return true;
      }
      if (k === 'KeyK') {
        startThrow();
        return true;
      }
      if (k === 'Space' || k === 'KeyL' || k === 'KeyE') return true;
    }
    if (LOOK.phase === 'embed' || LOOK.phase === 'throw' || LOOK.phase === 'finish') {
      if (k === 'KeyJ' && LOOK.phase === 'embed') {
        startFinish();
        return true;
      }
      if (['KeyJ', 'KeyK', 'KeyL', 'Space'].includes(k)) return true;
    }
    if (LOOK.phase === 'hold' || LOOK.phase === 'embed') {
      if (k === 'KeyL') return true;
    }
    return window.__grabOrigAct(k, buffered);
  };

  if (!window.__grabOrigTick) window.__grabOrigTick = tick;
  tick = function (dt) {
    const hold = LOOK.phase === 'hold' && player;
    const x0 = hold ? player.x : 0;
    const y0 = hold ? player.y : 0;
    window.__grabOrigTick(dt);
    if (hold && player && mode === 'play') {
      player.x = clamp(x0 + (player.x - x0) * 0.5, 27, scene.width - 27);
      player.y = clamp(y0 + (player.y - y0) * 0.5, scene.min, 502);
    }
    if (mode === 'play') stepGrab(dt);
  };

  if (!window.__grabOrigEnemy) window.__grabOrigEnemy = enemy;
  enemy = function (f, p, dt) {
    if (f.held || f.embed || (LOOK.foe === f && LOOK.phase)) {
      f.a = null;
      f.cd = 99;
      f.walking = false;
      if (f.dummy) {
        f.hp = f.max;
        f.dying = 0;
        f.gone = false;
      }
      return;
    }
    window.__grabOrigEnemy(f, p, dt);
  };

  if (!window.__grabOrigHurtF) window.__grabOrigHurtF = hurtF;
  hurtF = function (f, dmg, a, force, up, kd, dx) {
    if (f && (f.held || (f.embed && LOOK.phase === 'embed'))) return;
    return window.__grabOrigHurtF(f, dmg, a, force, up, kd, dx);
  };

  if (!window.__grabOrigHurtP) window.__grabOrigHurtP = hurtP;
  hurtP = function (raw, from, car, tier) {
    window.__grabOrigHurtP(raw, from, car, tier);
    if (LOOK.phase === 'hold' || LOOK.phase === 'throw') releaseHold('挨打松手了');
  };

  if (!window.__grabOrigPose) window.__grabOrigPose = pose;
  pose = function (f) {
    if (f === player && LOOK.phase === 'hold') return ['boxing', 13, 0.421, 0, 1];
    if (f === player && LOOK.phase === 'finish') return ['boxing', 7, 0.421, 0, 1];
    if (f.held || f.embed) return ['masks', 3, actorHeight[f.kind] / 254, 0, 1];
    return window.__grabOrigPose(f);
  };

  if (!window.__grabOrigFighterPose) window.__grabOrigFighterPose = fighterPose;
  fighterPose = function (f, poseInfo) {
    if (f.embed) {
      c.save();
      c.fillStyle = '#1a120ccc';
      if (f.embed === 'back') c.fillRect(-28, -78, 56, 70);
      else c.fillRect(-22, -86, 44, 78);
      if (f.embed === 'left') {
        c.rotate(-1.22);
        c.scale(0.62, 0.86);
        c.translate(-18, 22);
      } else if (f.embed === 'right') {
        c.rotate(1.22);
        c.scale(0.62, 0.86);
        c.translate(18, 22);
      } else {
        c.rotate(0.08);
        c.scale(0.58, 0.5);
        c.translate(0, -18);
      }
      window.__grabOrigFighterPose(f, poseInfo);
      c.restore();
      return;
    }
    if (f.held) {
      c.save();
      c.rotate((-f.dir || 1) * 0.22);
      c.translate(0, -4);
      window.__grabOrigFighterPose(f, poseInfo);
      c.restore();
      return;
    }
    window.__grabOrigFighterPose(f, poseInfo);
  };

  if (!window.__grabOrigFighter) window.__grabOrigFighter = fighter;
  fighter = function (f) {
    if (f.embed) drawEmbedPlate(f);
    window.__grabOrigFighter(f);
    if (f.held) word(proj(f.x, f.y), sightY(f.y) - actorHeight[f.kind] * depth(f.y) - 28, '抓住', 12, gold, 'center');
    if (f.embed) word(proj(f.x, f.y), sightY(f.y) - 92, '嵌住', 13, '#ffda8c', 'center');
  };

  if (!window.__grabOrigRoad) window.__grabOrigRoad = road;
  road = function () {
    vehicle = null;
  };

  if (!window.__grabOrigDraw) window.__grabOrigDraw = draw;
  draw = function () {
    window.__grabOrigDraw();
    if (mode !== 'play') return;
    drawCracks();
    if (LOOK.phase) {
      word(480, 78, LOOK.last, 16, '#ffe7a8', 'center');
    }
  };

  window.applyGrabLook = function (dummyWalk) {
    if (typeof dummyWalk === 'boolean') LOOK.dummyWalk = dummyWalk;
    if (typeof HITLOOK !== 'undefined') HITLOOK.dummyWalk = LOOK.dummyWalk;
    equipGrab();
  };

  function makeDummy(x, y, dir) {
    const f = actor(x, y, 'paper');
    f.dir = dir;
    f.cd = 99;
    f.stun = 0;
    f.hp = f.max = 99999;
    f.dummy = true;
    f.held = false;
    f.embed = null;
    f.hitLook = null;
    return f;
  }

  window.lookdevGrabPose = function (place) {
    equipGrab();
    clearGrab();
    LOOK.cracks = [];
    player.z = 0;
    player.vx = 0;
    player.stun = 0;
    player.a = null;
    player.combo = 0;
    player.hp = Math.max(player.hp, 80);
    player.guard = 2;
    vehicle = null;
    let f;
    if (place === 'left') {
      player.x = 118;
      player.y = 348;
      player.dir = -1;
      f = makeDummy(72, 348, 1);
    } else if (place === 'right') {
      player.x = scene.width - 118;
      player.y = 348;
      player.dir = 1;
      f = makeDummy(scene.width - 72, 348, -1);
    } else if (place === 'back') {
      player.x = 560;
      player.y = scene.min + 52;
      player.dir = 1;
      f = makeDummy(608, scene.min + 28, -1);
    } else {
      player.x = 520;
      player.y = 348;
      player.dir = 1;
      f = makeDummy(574, 348, -1);
    }
    foes = [f];
    cam = clamp(player.x - 467, 0, scene.width - 960);
    say(place === 'back' ? '后景木桩就位 · 抓住后按住 W 再按 K' : place === 'left' ? '左墙木桩就位 · 抓住后朝左摔' : place === 'right' ? '右墙木桩就位 · 抓住后朝右摔' : '街心木桩就位 · L 抓头');
    if (typeof draw === 'function') draw();
  };

  window.lookdevGrabAdvance = function (seconds) {
    const steps = Math.max(1, Math.round(seconds * 60));
    for (let i = 0; i < steps; i++) {
      tick(1 / 60);
      ambient += 1 / 60;
    }
    if (typeof draw === 'function') draw();
  };

  window.lookdevGrabHoldHit = holdHit;
  window.lookdevGrabThrow = startThrow;
  window.lookdevGrabFinish = startFinish;

  window.lookdevGrabDemo = function (place) {
    lookdevGrabPose(place || 'left');
    player.a = null;
    attack('grab');
    lookdevGrabAdvance(0.12);
    if (LOOK.phase !== 'hold') return window.lookdevGrabMeasure();
    holdHit();
    if (place === 'back') down.KeyW = true;
    if (place === 'left') down.KeyA = true;
    if (place === 'right') down.KeyD = true;
    startThrow();
    down.KeyW = down.KeyA = down.KeyD = false;
    lookdevGrabAdvance(0.28);
    if (LOOK.phase === 'embed') {
      const f = heldFoe();
      if (f) {
        player.x = f.embed === 'left' ? f.x + 54 : f.embed === 'right' ? f.x - 54 : f.x - 20;
        player.y = f.embed === 'back' ? f.y + 46 : f.y;
        player.dir = f.x >= player.x ? 1 : -1;
      }
      startFinish();
      lookdevGrabAdvance(0.2);
    }
    if (typeof draw === 'function') draw();
    return window.lookdevGrabMeasure();
  };

  window.lookdevGrabMeasure = function () {
    const f = foes[0];
    return {
      phase: LOOK.phase,
      last: LOOK.last,
      surface: LOOK.surface || (f && f.embed) || null,
      hits: LOOK.hits,
      foe: f
        ? { x: Math.round(f.x), y: Math.round(f.y), z: Math.round(f.z), held: !!f.held, embed: f.embed || null, hp: f.hp }
        : null,
      player: { x: Math.round(player.x), y: Math.round(player.y), dir: player.dir }
    };
  };
})();
