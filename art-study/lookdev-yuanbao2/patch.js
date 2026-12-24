/* Throwaway yuanbao size/bounce lookdev. Official drops stay stacked coins. */
(function () {
  const LOOKDEV = (window.LOOKDEV = window.LOOKDEV || {
    tier: 'now',
    sfx: true,
    sfxLog: [],
    pickupLog: []
  });

  const INK = '#2a1608';
  const GOLD = '#f2c43a';
  const GOLD_DK = '#b07810';
  const GOLD_HI = '#fff3b0';
  const GOLD_MID = '#e0a020';
  const DOME = '#ffe27a';

  // Classic ingot: round belly, raised ends, center dome. No inscription.
  const YUAN = [
    '........................',
    '........................',
    '...##..............##...',
    '..####............####..',
    '.######...####...######.',
    '.#######.######.#######.',
    '########################',
    '########################',
    '.######################.',
    '..####################..',
    '...##################...',
    '....################....',
    '.....##############.....',
    '......############......',
    '........................'
  ];

  function paintMap(map, ox, oy, scale) {
    const h = map.length;
    const w = map[0].length;
    const s = scale;
    c.fillStyle = INK;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (map[y][x] !== '#') continue;
        c.fillRect(ox + (x - 1) * s, oy + y * s, s, s);
        c.fillRect(ox + (x + 1) * s, oy + y * s, s, s);
        c.fillRect(ox + x * s, oy + (y - 1) * s, s, s);
        c.fillRect(ox + x * s, oy + (y + 1) * s, s, s);
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (map[y][x] !== '#') continue;
        const top = y === 0 || map[y - 1][x] !== '#';
        const dome = y >= 4 && y <= 7 && x >= 9 && x <= 14;
        c.fillStyle = top ? GOLD_HI : dome ? DOME : y > h * 0.62 ? GOLD_DK : y > h * 0.48 ? GOLD_MID : GOLD;
        c.fillRect(ox + x * s, oy + y * s, s, s);
      }
    }
  }

  function drawYuanbao(d, x, y) {
    const scale = 2;
    const w = YUAN[0].length * scale;
    const h = YUAN.length * scale;
    const squash = d.squash || 0;
    const sy = squash > 0 ? 0.72 : 1;
    const sx = squash > 0 ? 1.16 : 1;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(sx, sy);
    paintMap(YUAN, -Math.round(w / 2), -Math.round(h / 2) + 2, scale);
    c.restore();
  }

  function drawShadow(d) {
    const x = proj(d.x, d.y);
    const y = sightY(d.y) + 2;
    const lift = Math.max(0, d.z);
    const rw = Math.max(8, 16 - lift * 0.04);
    const rh = Math.max(3, 5 - lift * 0.012);
    c.save();
    c.globalAlpha = Math.max(0.18, 0.42 - lift * 0.002);
    c.fillStyle = '#1a120c';
    c.beginPath();
    c.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function duang(strength) {
    if (!LOOKDEV.sfx) return;
    const s = Math.max(0.28, Math.min(1, strength));
    LOOKDEV.sfxLog.push({ t: typeof clock === 'number' ? clock : 0, s });
    if (LOOKDEV.sfxLog.length > 24) LOOKDEV.sfxLog.shift();
    if (typeof wake === 'function') wake();
    if (typeof tone !== 'function') return;
    tone(196, 0.11, 'square', 0.11 * s, 62);
    tone(740, 0.08, 'triangle', 0.07 * s, 180);
    tone(1180, 0.035, 'square', 0.035 * s, 420);
  }

  function hopOn() {
    return LOOKDEV.tier === 'hop';
  }

  function yuanOn() {
    return LOOKDEV.tier === 'yuan' || LOOKDEV.tier === 'hop';
  }

  function wrapDraw() {
    if (window.__yuan2Draw) return;
    const orig = window.drawDrop;
    window.drawDrop = function (d) {
      if (!d || d.kind === 'food' || !yuanOn()) return orig(d);
      drawShadow(d);
      const x = proj(d.x, d.y);
      const y = sightY(d.y) - d.z;
      drawYuanbao(d, x, y);
    };
    window.__yuan2Draw = true;
  }

  function wrapTick() {
    if (window.__yuan2Tick) return;
    const orig = window.tickDrops;
    window.tickDrops = function (dt) {
      if (!hopOn()) {
        const before = (typeof drops !== 'undefined' ? drops : []).map((d) => ({
          d,
          bounces: d.bounces || 0,
          rest: !!d.rest
        }));
        orig(dt);
        for (const row of before) {
          const d = row.d;
          if (!d || d.got || d.kind !== 'yuan') continue;
          if ((d.bounces || 0) > row.bounces || (d.rest && !row.rest)) {
            d.squash = 5;
            duang(d.rest ? 0.55 : 1 - 0.18 * Math.min(3, d.bounces || 1));
          } else if (d.squash) d.squash--;
        }
        return;
      }
      if (!player || !drops.length) return;
      for (const d of drops) {
        if (d.got) continue;
        if (d.squash) d.squash--;
        if (!d.rest) {
          d.x = clamp(d.x + d.vx * dt, 24, (scene?.width || 960) - 24);
          d.y = clamp(d.y + d.vy * dt, 36, 500);
          d.z += d.vz * dt;
          d.vz -= 780 * dt;
          if (d.z <= 0) {
            d.z = 0;
            d.bounces = (d.bounces || 0) + 1;
            d.squash = 6;
            if (d.vz < -70 && d.bounces < 4) {
              d.vz *= -0.58;
              d.vx *= 0.78;
              d.vy *= 0.78;
              duang(1 - 0.16 * Math.min(3, d.bounces));
            } else {
              d.vz = 0;
              d.vx = 0;
              d.vy = 0;
              d.rest = true;
              duang(0.62);
            }
          }
        }
        if (d.rest && player.z < 22 && Math.hypot(player.x - d.x, player.y - d.y) < 28) collectDrop(d);
      }
      drops = drops.filter((d) => !d.got);
    };
    window.__yuan2Tick = true;
  }

  function wrapSpawn() {
    if (window.__yuan2Spawn) return;
    const orig = window.spawnDrop;
    window.spawnDrop = function (x, y, extra) {
      orig(x, y, extra);
      const d = drops[drops.length - 1];
      if (!d || d.kind !== 'yuan') return;
      d.tier = LOOKDEV.tier;
      d.squash = 0;
      if (hopOn()) {
        d.z = Math.max(d.z, 34);
        d.vz = Math.max(d.vz, 430);
      }
    };
    window.__yuan2Spawn = true;
  }

  function wrapCollect() {
    if (window.__yuan2Collect) return;
    const orig = window.collectDrop;
    window.collectDrop = function (d) {
      const before = db.coins;
      orig(d);
      if (d && d.kind === 'yuan') {
        LOOKDEV.pickupLog.push({
          tier: LOOKDEV.tier,
          before,
          after: db.coins,
          yuan: d.yuan || 0
        });
      }
    };
    window.__yuan2Collect = true;
  }

  function clearStreet() {
    foes.length = 0;
    drops = [];
    shots = [];
    effects = [];
    nextSpawn = live + 1e7;
    nextCar = live + 1e7;
    vehicle = null;
    tipUntil = 0;
  }

  window.lookdevYuanbaoPose = function () {
    if (zone !== 'street') travel('street', 0, true);
    clearStreet();
    player.x = 560;
    player.y = 428;
    player.dir = 1;
    player.z = 0;
    cam = player.x - 405;
    camY = 0;
    LOOKDEV.pickupLog = [];
    return true;
  };

  window.lookdevYuanbaoDrop = function () {
    drops = [];
    spawnDrop(player.x + 52, player.y + 4, {
      kind: 'yuan',
      yuan: 4,
      z: hopOn() ? 36 : 28,
      vx: 12,
      vy: 0,
      vz: hopOn() ? 430 : 236
    });
    const d = drops[0];
    d.x = player.x + 52;
    d.y = player.y + 4;
    d.vx = 12;
    d.vy = 0;
    return d;
  };

  window.lookdevYuanbaoAdvanceTo = function (phase) {
    const d = drops.find((x) => x.kind === 'yuan');
    if (!d) return null;
    if (phase === 'air') {
      for (let i = 0; i < 120 && d.vz > 0; i++) advanceTicks(1);
    } else if (phase === 'land') {
      for (let i = 0; i < 220 && !(d.z <= 0.2 && (d.bounces || 0) >= 1 && !d.rest); i++) advanceTicks(1);
    } else {
      for (let i = 0; i < 300 && !d.rest; i++) advanceTicks(1);
    }
    draw();
    hud();
    return {
      tier: LOOKDEV.tier,
      z: d.z,
      rest: !!d.rest,
      bounces: d.bounces || 0,
      squash: d.squash || 0,
      x: d.x,
      y: d.y
    };
  };

  window.lookdevYuanbaoWalkPickup = function () {
    const target = drops.find((x) => x.kind === 'yuan' && !x.got);
    if (!target) return { ok: false, reason: 'no drop' };
    for (let i = 0; i < 300 && !target.rest; i++) advanceTicks(1);
    const before = db.coins;
    player.x = target.x - 56;
    player.y = target.y;
    player.dir = 1;
    down.KeyD = 1;
    let steps = 0;
    for (; steps < 180 && drops.includes(target); steps++) advanceTicks(1);
    down.KeyD = 0;
    draw();
    hud();
    return {
      ok: db.coins > before && !drops.includes(target),
      before,
      after: db.coins,
      steps,
      leftover: drops.length
    };
  };

  window.applyYuanLook = function (state) {
    Object.assign(LOOKDEV, state || {});
    wrapDraw();
    wrapTick();
    wrapSpawn();
    wrapCollect();
    if (typeof draw === 'function' && mode === 'play') {
      draw();
      hud();
    }
  };

  applyYuanLook(LOOKDEV);
})();
