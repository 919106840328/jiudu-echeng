/* Throwaway hit-reaction lookdev. Official hurtF numbers stay unchanged unless this patch is injected. */
(function () {
  const LOOK = (window.HITLOOK = window.HITLOOK || {
    preset: 'kit',
    voice: true,
    dummyWalk: true,
    log: [],
    last: null
  });

  const PRESETS = {
    current: null,
    lightA: { name: 'lightA', stun: 0.32, force: 120, up: 0, kd: false },
    lightB: { name: 'lightB', stun: 0.38, force: 165, up: 0, kd: false },
    heavyA: { name: 'heavyA', stun: 0.44, force: 220, up: 0, kd: false },
    heavyB: { name: 'heavyB', stun: 0.52, force: 290, up: 36, kd: false },
    launch: { name: 'launch', stun: 0.27, force: 45, up: 467, kd: false },
    down: { name: 'down', stun: 0.62, force: 370, up: 160, kd: true }
  };

  const HEAVY_KINDS = ['jab2', 'hammer', 'backheel', 'elbow', 'shoulder', 'round'];
  const LIGHT_KINDS = ['jab', 'kick', 'airJ', 'airK'];
  const DOUBLE_KINDS = ['twin', 'staff', 'storm', 'wheelFire', 'gate', 'swallow', 'craneKick'];
  let lastCryAt = -1;
  let cryBurst = 0;

  function classifyKit(a, up, kd) {
    if (kd) return PRESETS.down;
    if (up >= 300) return PRESETS.launch;
    const k = a && a.kind;
    if (DOUBLE_KINDS.includes(k) && a && !a.again) return PRESETS.heavyA;
    if (HEAVY_KINDS.includes(k)) return PRESETS.heavyA;
    if (LIGHT_KINDS.includes(k) || !a) return PRESETS.lightB;
    if (a && a.qi) return PRESETS.heavyA;
    return PRESETS.lightB;
  }

  function lookOf(preset) {
    if (!preset) return 'current';
    if (preset.kd) return 'down';
    if (preset.up >= 300) return 'launch';
    if (preset.name.indexOf('heavy') === 0) return 'heavy';
    return 'light';
  }

  function shout(startHz, endHz, len, amp, hush) {
    tone(startHz, len, 'sine', 0.11 * amp * hush, endHz);
    tone(startHz * 2.05, len * 0.92, 'triangle', 0.035 * amp * hush, endHz * 1.8);
    tone(startHz * 3.1, len * 0.7, 'sine', 0.018 * amp * hush, endHz * 2.4);
    noiseLayer(len * 0.55, 1450, 0.028 * amp * hush, 0.008, 'bandpass');
  }

  function minionCry(f, tier) {
    if (!LOOK.voice || f === player || f.boss) return;
    if (typeof wake === 'function') wake();
    if (!sound || !ac) return;
    if (clock - lastCryAt > 0.09) cryBurst = 0;
    cryBurst += 1;
    lastCryAt = clock;
    const hush = cryBurst === 1 ? 1 : cryBurst === 2 ? 0.55 : 0.28;
    const pitch = 0.94 + ((f.id || 1) % 5) * 0.035;
    const dying = f.hp <= 0;
    if (dying) {
      shout(210 * pitch, 118 * pitch, 0.26, 1.05, hush);
      return;
    }
    if (tier === 'light') {
      shout(248 * pitch, 176 * pitch, 0.13, 0.82, hush);
      return;
    }
    if (tier === 'heavy') {
      shout(214 * pitch, 132 * pitch, 0.2, 1, hush);
      return;
    }
    if (tier === 'launch') {
      shout(188 * pitch, 276 * pitch, 0.24, 0.96, hush);
      return;
    }
    shout(176 * pitch, 108 * pitch, 0.24, 1.08, hush);
  }

  if (!window.__hitlookOrigSummon) window.__hitlookOrigSummon = summon;
  summon = function () {};

  if (!window.__hitlookOrigHurtF) window.__hitlookOrigHurtF = hurtF;
  hurtF = function (f, dmg, a, force, up, kd, dx) {
    let preset = null;
    if (LOOK.preset === 'kit') preset = classifyKit(a, up, kd);
    else if (LOOK.preset && LOOK.preset !== 'current') preset = PRESETS[LOOK.preset] || null;
    if (preset) {
      force = preset.force;
      up = preset.up;
      kd = preset.kd;
    }
    const x0 = f.x;
    window.__hitlookOrigHurtF(f, dmg, a, force, up, kd, dx);
    if (preset && !f.boss && !f.dying) f.stun = Math.max(f.stun, preset.stun);
    const tier = lookOf(preset);
    if (!f.boss) {
      f.hitLook = preset ? tier : 'current';
      if (tier === 'heavy') f.glow = Math.max(f.glow, 0.16);
      if (tier === 'light') f.glow = Math.max(f.glow, 0.12);
      minionCry(f, f.hp <= 0 ? 'down' : tier === 'current' ? (kd ? 'down' : up >= 300 ? 'launch' : 'light') : tier);
    }
    LOOK.last = {
      kind: a && a.kind,
      tier: f.hitLook,
      stun: f.stun,
      force,
      up,
      kd: !!kd
    };
    if (f.dummy) {
      f.hp = f.max;
      f.dying = 0;
      f.gone = false;
    }
    LOOK.log.push({
      id: f.id,
      kind: f.kind,
      move: a && a.kind,
      preset: LOOK.preset || 'current',
      tier: f.hitLook,
      force,
      up,
      kd: !!kd,
      stun: f.stun,
      knock: f.knock,
      x0,
      x1: f.x,
      z: f.z
    });
  };

  if (!window.__hitlookOrigPose) window.__hitlookOrigPose = pose;
  pose = function (f) {
    const info = window.__hitlookOrigPose(f);
    if (f !== player && f.hitLook === 'heavy' && f.stun > 0 && f.z <= 4 && !(f.knock > 0)) {
      return [info[0], info[1], info[2], (info[3] || 0) + 4, info[4]];
    }
    return info;
  };

  if (!window.__hitlookOrigFighterPose) window.__hitlookOrigFighterPose = fighterPose;
  fighterPose = function (f, poseInfo) {
    if (f !== player && f.hitLook === 'heavy' && f.stun > 0 && f.z <= 4 && !(f.knock > 0)) {
      c.save();
      c.rotate((f.recoil || -f.dir || 1) * -0.48);
      c.translate((f.recoil || 1) * 10, 6);
      window.__hitlookOrigFighterPose(f, poseInfo);
      c.restore();
      return;
    }
    window.__hitlookOrigFighterPose(f, poseInfo);
  };

  if (!window.__hitlookOrigBurst) window.__hitlookOrigBurst = burst;
  burst = function (x, y, color, n, v) {
    if (LOOK.preset === 'kit') {
      const busy = foes.filter((g) => g.stun > 0 || g.knock > 0 || g.z > 4).length;
      if (busy >= 2) n = Math.min(n || 12, 5);
    }
    return window.__hitlookOrigBurst(x, y, color, n, v);
  };

  if (!window.__hitlookOrigActionFx) window.__hitlookOrigActionFx = actionFx;
  actionFx = function (f, a, h) {
    if (LOOK.preset === 'kit' && foes.length >= 3) {
      c.save();
      c.globalAlpha *= 0.38;
      window.__hitlookOrigActionFx(f, a, h);
      c.restore();
      return;
    }
    window.__hitlookOrigActionFx(f, a, h);
  };

  if (!window.__hitlookOrigKill) window.__hitlookOrigKill = kill;
  kill = function (f, byTraffic) {
    if (f && f.dummy) {
      f.hp = f.max;
      f.dying = 0;
      f.gone = false;
      return;
    }
    return window.__hitlookOrigKill(f, byTraffic);
  };

  if (!window.__hitlookOrigEnemy) window.__hitlookOrigEnemy = enemy;
  enemy = function (f, p, dt) {
    if (f.dummy) {
      f.cd = 99;
      f.a = null;
      if (!LOOK.dummyWalk) {
        physics(f, dt);
        f.x = clamp(f.x, 26, scene.width - 26);
        f.y = clamp(f.y, scene.min, 502);
        f.walking = false;
        f.hp = f.max;
        f.dying = 0;
        return;
      }
    }
    window.__hitlookOrigEnemy(f, p, dt);
    if (f.dummy) {
      f.a = null;
      f.cd = 99;
      f.hp = f.max;
      f.dying = 0;
      f.gone = false;
    }
  };

  if (!window.__hitlookOrigFighter) window.__hitlookOrigFighter = fighter;
  fighter = function (f) {
    window.__hitlookOrigFighter(f);
    if (f.dummy && !f.dying) {
      word(proj(f.x, f.y), sightY(f.y) - actorHeight[f.kind] * depth(f.y) - 18, LOOK.dummyWalk ? '木桩 · 走动' : '木桩 · 站定', 12, gold, 'center');
    }
  };

  window.applyHitLook = function (preset, voice, dummyWalk) {
    LOOK.preset = preset && preset !== 'current' ? preset : null;
    if (typeof voice === 'boolean') LOOK.voice = voice;
    if (typeof dummyWalk === 'boolean') LOOK.dummyWalk = dummyWalk;
  };

  function placePlayer() {
    player.x = 520;
    player.y = 420;
    player.z = 0;
    player.vx = 0;
    player.dir = 1;
    player.stun = 0;
    player.a = null;
    player.combo = 0;
  }

  window.lookdevHitPose = function (count) {
    const n = count || 1;
    placePlayer();
    foes = [];
    for (let i = 0; i < n; i++) {
      const f = actor(548 + i * 22, 420, 'paper');
      f.dir = -1;
      f.cd = 99;
      f.stun = 0;
      f.hp = f.max = 99;
      f.hitLook = null;
      foes.push(f);
    }
    LOOK.log = [];
    LOOK.last = null;
    if (typeof draw === 'function') draw();
  };

  window.lookdevDummy = function () {
    placePlayer();
    const f = actor(620, 420, 'paper');
    f.dir = -1;
    f.cd = 99;
    f.stun = 0;
    f.hp = f.max = 99999;
    f.dummy = true;
    f.hitLook = null;
    foes = [f];
    LOOK.log = [];
    LOOK.last = null;
    if (typeof draw === 'function') draw();
  };

  window.lookdevHitOnce = function (kind) {
    player.a = null;
    player.stun = 0;
    attack(kind || 'jab');
    const a = player.a;
    a.t = a.wind;
    combat(player, a, 1 / 60);
  };

  window.lookdevHitAdvance = function (seconds) {
    const steps = Math.max(1, Math.round(seconds * 60));
    for (let i = 0; i < steps; i++) {
      tick(1 / 60);
      ambient += 1 / 60;
    }
    if (typeof draw === 'function') draw();
  };

  window.lookdevHitMeasure = function (kind) {
    lookdevHitPose(1);
    const f = foes[0];
    const x0 = f.x;
    lookdevHitOnce(kind || 'jab');
    let maxDx = 0;
    let maxZ = 0;
    let stun0 = f.stun;
    let knock0 = f.knock;
    let recover = 0;
    const tier = f.hitLook;
    for (let i = 0; i < 90; i++) {
      tick(1 / 60);
      ambient += 1 / 60;
      maxDx = Math.max(maxDx, Math.abs(f.x - x0));
      maxZ = Math.max(maxZ, f.z);
      if (f.stun <= 0 && f.z <= 0 && f.knock <= 0) {
        recover = (i + 1) / 60;
        break;
      }
      recover = (i + 1) / 60;
    }
    return {
      preset: LOOK.preset || 'current',
      kind: kind || 'jab',
      tier,
      stun0,
      knock0,
      maxDx: Math.round(maxDx * 10) / 10,
      maxZ: Math.round(maxZ * 10) / 10,
      recover: Math.round(recover * 1000) / 1000,
      hp: f.hp
    };
  };

  window.lookdevHitCrowd = function () {
    lookdevHitPose(3);
    lookdevHitOnce('spin');
    return foes.map((f) => ({
      id: f.id,
      stun: f.stun,
      knock: f.knock,
      z: f.z,
      x: f.x,
      hp: f.hp,
      tier: f.hitLook
    }));
  };
})();
