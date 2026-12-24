/* Throwaway yuanbao lookdev. Official drops stay stacked coins. Does not write look into saves. */
(function () {
  const LOOKDEV = (window.LOOKDEV = window.LOOKDEV || {
    look: 'stack',
    row: false,
    hideChrome: false,
    sfx: true,
    sfxLog: [],
    pickupLog: []
  });

  const SIZE = 15;
  const INK = '#2a1608';
  const GOLD = '#f0c14a';
  const GOLD_DK = '#b8860b';
  const GOLD_HI = '#fff1b0';
  const GOLD_MID = '#e0a825';

  const BOAT = [
    '..................',
    '...##........##...',
    '..####......####..',
    '.################.',
    '##################',
    '##################',
    '.################.',
    '..##############..',
    '...############...',
    '....##########....',
    '..................'
  ];
  const COIN = [
    '.....######.....',
    '...##......##...',
    '..##........##..',
    '.##..........##.',
    '.##...####...##.',
    '.##...####...##.',
    '.##..........##.',
    '..##........##..',
    '...##......##...',
    '.....######.....'
  ];

  function paintMap(map, ox, oy, fill, hi) {
    const h = map.length;
    const w = map[0].length;
    c.fillStyle = INK;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (map[y][x] !== '#') continue;
        c.fillRect(ox + x - 1, oy + y, 1, 1);
        c.fillRect(ox + x + 1, oy + y, 1, 1);
        c.fillRect(ox + x, oy + y - 1, 1, 1);
        c.fillRect(ox + x, oy + y + 1, 1, 1);
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (map[y][x] !== '#') continue;
        const edge = y === 0 || map[y - 1][x] !== '#';
        c.fillStyle = edge ? hi : y > h * 0.62 ? GOLD_DK : fill;
        c.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }

  function drawBoat(x, y, stretch) {
    const w = BOAT[0].length;
    const h = BOAT.length;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(stretch, 1);
    paintMap(BOAT, -Math.round(w / 2), -Math.round(h / 2), GOLD, GOLD_HI);
    c.fillStyle = GOLD_MID;
    c.fillRect(-3, -1, 6, 2);
    c.restore();
  }

  function drawCoin(x, y, stretch) {
    const w = COIN[0].length;
    const h = COIN.length;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(stretch, 1);
    paintMap(COIN, -Math.round(w / 2), -Math.round(h / 2), GOLD, GOLD_HI);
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

  function lookOf(d) {
    if (d && d.look) return d.look;
    return LOOKDEV.look || 'stack';
  }

  function wrapDraw() {
    if (window.__yuanLookDraw) return;
    const orig = window.drawDrop;
    window.drawDrop = function (d) {
      if (!d || d.kind === 'food') return orig(d);
      const look = lookOf(d);
      if (look === 'stack') return orig(d);
      const x = proj(d.x, d.y);
      const y = sightY(d.y) - d.z;
      const stretch = 0.7 + 0.3 * Math.abs(Math.cos(clock * 10));
      c.save();
      if (look === 'boat') drawBoat(x, y, stretch);
      else drawCoin(x, y, stretch);
      c.restore();
    };
    window.__yuanLookDraw = true;
  }

  function wrapTick() {
    if (window.__yuanLookTick) return;
    const orig = window.tickDrops;
    window.tickDrops = function (dt) {
      const before = (typeof drops !== 'undefined' ? drops : []).map((d) => ({
        d,
        bounces: d.bounces || 0,
        rest: !!d.rest
      }));
      orig(dt);
      for (const row of before) {
        const d = row.d;
        if (!d || d.got || d.kind !== 'yuan') continue;
        const bounced = (d.bounces || 0) > row.bounces;
        const settled = d.rest && !row.rest;
        if (bounced || settled) duang(settled ? 0.55 : 1 - 0.18 * Math.min(3, d.bounces || 1));
      }
    };
    window.__yuanLookTick = true;
  }

  function wrapSpawn() {
    if (window.__yuanLookSpawn) return;
    const orig = window.spawnDrop;
    window.spawnDrop = function (x, y, extra) {
      orig(x, y, extra);
      const d = drops[drops.length - 1];
      if (d && d.kind === 'yuan' && !d.look && !LOOKDEV.row) d.look = LOOKDEV.look;
    };
    window.__yuanLookSpawn = true;
  }

  function wrapCollect() {
    if (window.__yuanLookCollect) return;
    const orig = window.collectDrop;
    window.collectDrop = function (d) {
      const before = db.coins;
      orig(d);
      if (d && d.kind === 'yuan') {
        LOOKDEV.pickupLog.push({
          look: lookOf(d),
          before,
          after: db.coins,
          yuan: d.yuan || 0
        });
      }
    };
    window.__yuanLookCollect = true;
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

  window.lookdevYuanbaoDrop = function (look) {
    LOOKDEV.row = false;
    LOOKDEV.look = look || LOOKDEV.look;
    drops = [];
    spawnDrop(player.x + 46, player.y + 4, {
      kind: 'yuan',
      yuan: 4,
      z: 28,
      vx: 18,
      vy: 0,
      vz: 236
    });
    const d = drops[0];
    d.look = LOOKDEV.look;
    d.x = player.x + 46;
    d.y = player.y + 4;
    return d;
  };

  window.lookdevYuanbaoRow = function () {
    LOOKDEV.row = true;
    drops = [];
    const looks = ['stack', 'boat', 'coin'];
    looks.forEach((look, i) => {
      spawnDrop(player.x + 28 + i * 34, player.y + 6, {
        kind: 'yuan',
        yuan: 2,
        z: 28,
        vx: 0,
        vy: 0,
        vz: 236
      });
      const d = drops[drops.length - 1];
      d.look = look;
      d.x = player.x + 28 + i * 34;
      d.y = player.y + 6;
      d.vx = 0;
    });
    return drops.map((d) => d.look);
  };

  window.lookdevYuanbaoAdvanceTo = function (phase) {
    const d = drops.find((x) => x.kind === 'yuan');
    if (!d) return null;
    if (phase === 'air') {
      for (let i = 0; i < 90 && d.z < 22; i++) advanceTicks(1);
      for (let i = 0; i < 40 && d.vz > 0; i++) advanceTicks(1);
    } else if (phase === 'land') {
      for (let i = 0; i < 180 && !(d.z <= 0.2 && (d.bounces || 0) >= 1 && !d.rest); i++) advanceTicks(1);
    } else {
      for (let i = 0; i < 240 && !d.rest; i++) advanceTicks(1);
    }
    draw();
    hud();
    return {
      look: lookOf(d),
      z: d.z,
      rest: !!d.rest,
      bounces: d.bounces || 0,
      x: d.x,
      y: d.y
    };
  };

  window.lookdevYuanbaoWalkPickup = function () {
    const target = drops.find((x) => x.kind === 'yuan' && !x.got);
    if (!target) return { ok: false, reason: 'no drop' };
    for (let i = 0; i < 240 && !target.rest; i++) advanceTicks(1);
    const before = db.coins;
    const start = { x: player.x, y: player.y };
    player.x = target.x - 52;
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
      start,
      end: { x: player.x, y: player.y },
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
