// 飞燕 · 跟随原引擎的升龙和追空。新增状态仅存到本次腾空结束。
function makeSwallowArt() {
  const jade = '#77c9b8', ink = '#163938', white = '#fffce7';
  const saturate = n => Math.max(0, Math.min(1, n));
  const active = f => f && f.hp > 0 && !f.gone && !f.dying && !f.held && !f.flight && !f.embed;
  const length = (x, y) => Math.hypot(x, y) || 1;
  let branch = null;
  let plumes = [], threads = [];
  function mark(x, y, z, d, type, scale = 1, bird = null) {
    const life = type === 'spill' ? .46 : type === 'feathers' ? .43 : type === 'step' ? .22 : type === 'heel' ? .14 : .245;
    const feathers = bird && !softMotion ? landingFeathers(bird, scale) : null;
    plumes.push({ x, y, z, d, type, scale, bird, feathers, time: 0, life: life * Math.sqrt(scale) });
  }
  function trace(p, a, offset, z, size) {
    if (softMotion) return;
    let tail = threads.at(-1);
    if (!tail || tail.owner !== a || tail.points.at(-1)?.time > .06) {
      tail = { owner: a, size, points: [] };
      threads.push(tail);
    }
    const last = tail.points.at(-1), x = p.x + a.dir * offset;
    if (last && Math.abs(last.x - x) + Math.abs(last.z - z) < 1.4) return;
    tail.points.push({ x, y: p.y, z, time: 0 });
  }

  // First follow-up only. Preserve the game's own rank gates, hit limits,
  // attack costs, target priority, back-kick, sky catch and air step.
  function action(nativeAction, p, command) {
    if (!branch) return nativeAction(p, command);
    const prev = p.a, vz = p.vz, glide = p.glide;
    const used = nativeAction(p, command), a = p.a;
    if (prev === a || !branch) return used;
    if (!branch.fist && a?.yan && a.kind === 'airJ' && p.airCount === 1 && branch.forge.connected) {
      branch.fist = a;
    } else {
      if (branch.stop && a?.yan && a.dropKick) {
        // The native pursuit can add lift and snap toward the old target.
        // Leave the launch budget unchanged and lock the takeoff footprint.
        Object.assign(a, { schoolArt: true, vertical: true, perchAt: branch.perchAt, target: null, column: p.x, row: p.y });
        p.vx = 0;
        p.vz = vz;
        p.glide = glide;
      }
      branch = null;
    }
    return used;
  };

  // Once the first fist recovers, ordinary air steering resumes before the
  // next queued K. S alone is preparation for a straight drop here. Keep
  // the key live for startYan, but don't let that input walk out of the
  // column between the fist and the kick. Other steering stays available.
  function move(p, grip, x, y, dt) {
    if (p.stun > 0 || !p.hp) return;
    if (branch?.stop && p.z > 0 && !p.a &&
        down.KeyS && !down.KeyW && !down.KeyA && !down.KeyD) {
      p.y = y;
      p.walking = false;
    }
  };

  function catchBeat(p, contact = live) {
    const b = branch, a = b?.fist;
    if (!b || b.stop || !a || a !== p.a || !a.connected || p.stun > 0 || !p.z) return;
    if (b.hit == null) {
      b.hit = contact;
      b.prey = p.yanTarget;
      if (!active(b.prey) || !a.hit.has(b.prey.id)) { branch = null; return; }
    }
    if (!active(b.prey) || live - b.hit > .100001 || moves.length) {
      branch = null;
      return;
    }
    if (b.up == null || b.up < b.hit - .050001 || b.up > b.hit + .100001) return;
    // The short hold only removes horizontal inertia. Gravity keeps running.
    b.stop = true;
    b.perchAt = live;
    a.perched = true;
    p.vx = 0;
    mark(p.x, p.y, p.z + 24, a.dir, 'brake');
    schoolArtSound('air', .39);
  }

  function key(code, pressed) {
    if (!branch) return false;
    const forward = branch.forge.dir > 0 ? 'KeyD' : 'KeyA';
    if (code !== forward || branch.stop) return false;
    if (pressed) {
      branch.held = true;
      branch.up = null;
    } else if (branch.held) {
      branch.held = false;
      branch.up = live;
      catchBeat(player);
    }
    return false;
  }

  function tick(dt) {
    for (const plume of plumes) plume.time += dt;
    plumes = plumes.filter(f => f.time < f.life);
    for (const s of threads) {
      for (const pt of s.points) pt.time += dt;
      while (s.points.length && s.points[0].time > .29) s.points.shift();
    }
    threads = threads.filter(s => s.points.length);
    if (!branch) return;
    const p = player, a = p.a, b = branch;
    if (!p.hp || p.stun > 0 ||
        (!p.z && a !== b.forge) || (a && a !== b.forge && a !== b.fist)) {
      branch = null;
      return;
    }
    if (a === b.forge) {
      if (a.rise && a.t * a.rate < .34) trace(p, a, 17, p.z + 81, 8);
      return;
    }
    if (b.fist) {
      if (!b.stop && a !== b.fist) { branch = null; return; }
      if (b.prey && !active(b.prey)) { branch = null; return; }
      // Art tick runs before physics. A connection first seen here
      // happened on the previous simulation step, excluding hit stop.
      catchBeat(p, live - dt);
      if (b.stop && live - b.hit < .201) p.vx = 0;
    }
  }

  function dive(p, a) {
    // Match the heel and its hit test even if an old pursuit left drift.
    p.x = a.column;
    p.y = a.row;
    p.vx = 0;
    if (a.t < a.wind) return;
    if (!a.sent) {
      a.sent = true;
      p.glide = 0;
      p.vz = -622;
      a.diveHeight = Math.max(1, p.z);
      schoolArtSound('wind', .55);
    }
    if (p.z > 0) trace(p, a, 9, p.z + 12, 8);
    if (!a.hit.size) {
      // Only one real body under the shadow, even at a crossing of lanes.
      const f = foes.filter(g => active(g) && Math.abs(g.x - a.column) < 42 &&
          Math.abs(g.y - a.row) < 28 && p.z - g.z < 73 && p.z - g.z > -22)
        .sort((u, v) => Math.abs(u.x - a.column) - Math.abs(v.x - a.column) || u.id - v.id)[0];
      if (f) {
        a.hit.add(f.id);
        a.target = f;
        const hp = f.hp, dir = Math.sign(f.x - p.x) || a.dir;
        hurtF(f, a.base, a, 64, -688, true, dir);
        if (hp > f.hp) {
          gain(10);
          p.glide = f.glide = 0;
          p.yanTarget = null;
          if (!f.boss && f.reacting) f.reacting.kind = 'gut';
          freeze = Math.max(freeze, .076);
          mark(p.x + heel * a.dir, p.y, p.z, a.dir, 'heel');
          schoolArtSound('drop', .89);
        }
      }
    }
    if (!p.z) mark(p.x + heel * a.dir, p.y, 0, a.dir, 'spill', 1, swallowPose(p));
    if (!p.z || a.t > .45) p.a = null;
  }

  function start(p, ultimate) {
    branch = null;
    if (!ultimate) {
      attack('forge');
      branch = { forge: p.a, held: !!down[p.dir > 0 ? 'KeyD' : 'KeyA'] };
      return true;
    }
    const a = p.a = schoolArtAction('fly', true);
    Object.assign(a, { crane: true, leg: true, wind: .15, dur: 2, count: 0, phase: 'coil', phaseT: 0 });
    p.airUsed = true;
    p.vx = p.vz = p.glide = p.combo = 0;
    p.chase = p.yanTarget = p.landFist = null;
    schoolArtSound('charge', .73);
    mark(p.x, p.y, 3, a.dir, 'press');
    return true;
  }
  function phase(a, next) {
    a.phase = next;
    a.phaseT = 0;
  }
  function shoulder(p, a) {
    // At full extension the outstretched foot is about 50 pixels ahead.
    // No target lock. A moving or sidestepping opponent can leave that arc.
    return foes.filter(f => active(f) && !a.hit.has(f.id) && f.knock <= 0 && f.z < 18 &&
        Math.abs(p.y - f.y) <= 32 && (f.x - p.x) * a.dir >= -4 &&
        (f.x - p.x) * a.dir <= 65 && Math.abs(p.z - f.z - 77) < 11)
      .sort((u, v) => (u.x - v.x) * a.dir || u.id - v.id)[0];
  }
  function perch(p, a, f) {
    const hp = f.hp, last = a.count === 1;
    a.hit.add(f.id);
    hurtF(f, Math.round((last ? 59 : 47) * (1 + .06 * tune(1))), a, last ? 253 : 64, last ? 136 : 0, last, last ? -a.dir : a.dir);
    if (f.hp >= hp) return;
    if (f.reacting && !f.boss) f.reacting.kind = last ? 'kick' : 'gut';
    a.wingStart = wingLift(a);
    a.count++;
    a.foot = f;
    a.beatAt = a.t;
    p.vz = last ? 233 : 423;
    phase(a, last ? 'cross' : 'bridge');
    freeze = Math.max(freeze, last ? .096 : .068);
    // The host already gives every impact a short kick. Only accent the
    // finishing blow. Pin the shoe to the shoulder before the rebound.
    if (last && !softMotion) kickCam(-a.dir, 4.1, .115);
    a.plant = clamp(p.z - f.z - 72, -6, 11);
    // The two atlas kicks place the boot at different offsets from the hip.
    const toe = last ? 50 : 55, sole = p.z - a.plant + (last ? 6 : 2);
    mark(p.x + toe * a.dir, p.y, sole, a.dir, 'step', last ? 1 : .66);
    mark(p.x, p.y, p.z + 48, a.dir, 'feathers', last ? 1 : .69);
    schoolArtSound(last ? 'heavy' : 'crack', last ? .98 : .77);
  }

  const cleared = (p, a) => a.count && (p.x - a.foot.x) * a.dir > 16;
  function step(p, a, dt) {
    if (a.vertical) return dive(p, a);
    a.neckLift = mix(a.neckLift || 0, clamp(p.vz / 480, -1, 1), 1 - Math.exp(-dt * 17));
    a.phaseT += dt;
    const t = a.phaseT, d = a.dir;
    if (a.phase === 'coil') {
      if (t + 1e-6 < a.wind) return;
      phase(a, 'lift');
      p.z = .1;
      p.vz = 487;
      p.stand = null;
      schoolArtSound('air', .92);
      return;
    }
    if (a.phase === 'land') {
      if (t >= .15) p.a = null;
      return;
    }
    if (!p.z || p.stand) {
      const width = a.phase === 'fold' ? .92 : a.count === 2 ? 1.16 : a.count ? 1 : .78;
      mark(p.x, p.y, 0, d, 'spill', width, cranePose(p, a));
      phase(a, 'land');
      p.vx = p.vz = p.glide = 0;
      p.airUsed = false;
      if (cleared(p, a)) p.dir = -d;
      schoolArtSound('tap', .42);
      return;
    }
    // Ordinary engine gravity is the sole source of arc height between
    // contacts. A missed second step continues its natural fall to ground.
    if (a.phase !== 'fold' && a.count && down.KeyS) {
      phase(a, 'fold');
      p.vz = Math.min(-203, p.vz);
      schoolArtSound('wind', .42);
    }
    const v = a.phase === 'lift' ? 139 : a.phase === 'bridge' ? 163 :
      a.phase === 'cross' ? 227 * (1 - .5 * saturate(t / .53)) : 42;
    p.x = clamp(p.x + d * v * dt, 27, scene.width - 27);
    if (p.z > 28 || p.vz > 0) trace(p, a, -7, p.z + 26, 13);
    if ((a.phase === 'lift' && p.vz >= 0) || (a.phase === 'bridge' && p.vz < -90)) {
      const f = shoulder(p, a);
      if (f) perch(p, a, f);
    }
    // Don't turn away while another shoulder can still enter the arc.
    // Preview the turn in the pose only. Facing for combat changes on landing.
    if (a.turnAt == null && cleared(p, a) && p.vz < 0 &&
        (p.z < 66 || (a.phase === 'cross' && t >= .28))) a.turnAt = a.t;
    // Once the last shoulder is behind us, start leading the turn with
    // the crane. On a single step wait until a second hit is impossible.
    if (a.bankAt == null && (a.turnAt != null || (a.phase === 'cross' && cleared(p, a) && p.vz < 0))) {
      a.bankAt = a.t;
      a.bankTime = a.phase === 'cross' ? .25 : .14;
    }
    if (a.phase === 'bridge' && !a.roll && p.vz < 82) {
      schoolArtSound('air', .69);
      a.roll = true;
    }
  }

  // Hand-picked contacts from this project's original combat atlases.
  const body = (i, off = 0, flip = 1) => ['hero', i, .413, off, flip];
  const turn = (i, off = 0, flip = 1) => ['motion', i, .411, off, flip];

  // The atlas kick is diagonal, with the boot 50 px ahead of the hip.
  // Pivot just this descending sprite around its hip, keeping the shoe
  // within 13 px of the column and its sole on the physics plane. Use the normal depth pass.
  function gripPose(nativePose, f, info) {
    if (nativePose(f,info)) return true;
    if (f !== player || !f.a?.vertical ||
        !f.a.sent || f.stun > 0 || info[0] !== 'motion' || info[1] !== 11) return false;
    c.save();
    c.translate(0, -f.z - 62);
    c.scale(f.dir, 1);
    c.rotate(.72);
    c.translate(0, 43);
    stamp(info[0], info[1], info[2], 1, 7);
    c.restore();
    return true;
  };
  function pose(p, a) {
    if (p.stun > 0) return;
    if (a?.vertical) return a.t < .05 ? turn(7, -3) : !a.sent ? turn(10, -8) : turn(11);
    if (a?.perched && branch?.stop) {
      // Keep the extended fist through hit stop, including an early release.
      // Measure from contact, so a late release never replays the strike.
      const since = live - branch.hit;
      if (since < .033) return turn(6, -3);
      return turn(7, -3 - 4 * (1 - saturate((since - .033) / .085)));
    }
    if (!a?.crane) return;
    const t = a.phaseT;
    if (a.turnAt != null && a.phase !== 'land' && cleared(p, a)) {
      const age = a.t - a.turnAt;
      if (age < .066) return turn(9, -2);
      return p.z > 26 || age < .15 ? turn(7, -3, -1) : body(8, 0, -1);
    }
    switch (a.phase) {
      case 'coil': return t < .06 ? turn(5) : turn(4);
      case 'lift':
        if (p.vz < 75) return p.vz > -140 ? body(12, -6) : p.z > 38 ? turn(7, -3) : body(8);
        return p.z < 24 ? body(8) : p.z < 47 ? turn(7, -4) : body(11);
      case 'bridge':
        if (t < .049) return body(11, a.plant + 360 * t);
        if (t < .128) return body(12, -6);
        if (t < .223) return turn(8, -2);
        if (t < .30) return turn(9, -1);
        if (t < .39) return turn(7, -7);
        if (p.vz > -239) return turn(10, -8);
        return p.z > 41 ? turn(11) : body(12);
      case 'cross':
        if (t < .057) return turn(11, a.plant + 175 * Math.min(t, .066 - t));
        return t < .16 ? body(12, 4 - 8 * saturate((t - .066) / .086)) : t < .28 ? turn(8) : turn(7);
      case 'fold': return t < .087 ? turn(7) : body(12);
      case 'land': return t < .09 ? body(15) : turn(5);
    }
  }

  // Brush with independent leading/trailing edges and a split tip. The
  // directions below are local to the stroke rather than the camera.
  function blade(x, y, cx, cy, ex, ey, w, color) {
    const dx = ex - x, dy = ey - y, s = w / length(dx, dy), ox = dy * s, oy = -dx * s;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(cx + ox, cy + oy, ex, ey);
    c.quadraticCurveTo(cx - ox * .63, cy - oy * .63, x, y);
    c.fillStyle = color;
    c.fill();
  }
  function place(x, y, z, d) {
    const scale = depth(y);
    c.translate(proj(x, y), sightY(y) - z * scale);
    c.scale(d * scale, scale);
  }
  // Four physical vanes, nine simulation steps. Store world positions
  // independently of paint calls, camera motion and the preview speed.
  const wakeFrame = () => ({ tips: Array.from({ length: 4 }, () => ({})) });
  const wakeFrames = Array.from({ length: 9 }, wakeFrame);
  const wakePath = wakeFrames.map(() => ({}));
  let wakeIndex = 0, wakeCount = 0;
  function vanePositions(p, b, d, frame) {
    const cos = b.crane ? 1 : Math.cos(b.angle), sin = b.crane ? 0 : Math.sin(b.angle);
    function put(i, x, y) {
      const pt = frame.tips[i];
      pt.x = d * (b.x + b.size * (x * cos - y * sin));
      pt.z = b.z - b.size * (x * sin + y * cos);
    }
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      if (b.crane) {
        const fan = craneFan(b, s), tip = frame.tips[i];
        cranePrimary(b, fan, 0, tip);
        put(i, s * (tip.x + tip.y * fan.shear), tip.y);
        const j = i ? 0 : -2;
        put(i + 2, (-69 + 5 * Math.abs(j)) * b.tail + 6 * j * b.bend, craneTrain(b) + 4 * j + 8);
      } else {
        const { tx, ty } = swallowTip(b, s);
        put(i, tx, ty * s);
        put(i + 2, i ? -80 : -84, b.tail * s + b.sway);
      }
    }
    frame.x = p.x;
    frame.y = p.y;
    frame.d = d;
    frame.crane = !!b.crane;
    frame.time = live;
    frame.strength = ease((b.emerge - .49) / .45) * (1 - (b.crane ? b.settle : b.fall) * .8);
    frame.fold = b.crane ? b.tuck : b.quill;
    frame.bend = b.crane ? b.bend : 0;
  }
  function recordFlight() {
    const p = player;
    if (softMotion || !p?.hp || p.stun > 0) {
      wakeCount = 0;
      return;
    }
    const last = wakeFrames[wakeIndex];
    if (wakeCount && last.time === live) return;
    const b = p.z > 0 && (p.a?.crane ? cranePose(p, p.a) : swallowPose(p));
    if (!b || b.emerge < .49) {
      if (live - last.time > .077) wakeCount = 0;
      return;
    }
    const d = b.crane ? p.a.dir : b.dir;
    const owner = b.crane ? p.a : p.a?.vertical ? p.a.perchAt : branch.perchAt;
    if (last.owner !== owner || last.d !== d || live - last.time > .035) wakeCount = 0;
    wakeIndex = (wakeIndex + 1) % wakeFrames.length;
    const frame = wakeFrames[wakeIndex];
    frame.owner = owner;
    vanePositions(p, b, d, frame);
    wakeCount = Math.min(wakeCount + 1, wakeFrames.length);
  }

  function featherTrail(vane, head, opacity) {
    const tail = vane >= 2, sign = vane % 2 ? 1 : -1;
    const scale = depth(head.y);
    const limit = scale * (tail ? 91 : head.crane ? 86 : 66);
    let count = 0, distance = 0;
    for (let j = 0; j < wakeCount; j++) {
      const f = j === 0 ? head : wakeFrames[(wakeIndex + wakeFrames.length - j) % wakeFrames.length];
      const tip = f.tips[vane], k = depth(f.y);
      const age = saturate((live - f.time) / .138);
      const q = wakePath[count];
      // Leave the fresh point on the moving feather. Only the older
      // ink drifts back and slowly separates perpendicular to the stroke.
      q.x = proj(f.x, f.y) + k * (tip.x - f.d * age * (tail ? 53 : 22));
      q.y = sightY(f.y) - k * (tip.z - (7 + sign * 5) * age * age);
      if (count) {
        const prev = wakePath[count - 1];
        const gap = Math.hypot(q.x - prev.x, q.y - prev.y);
        if (gap < .7) continue;
        if (distance + gap > limit) {
          const t = (limit - distance) / gap;
          q.x = mix(prev.x, q.x, t);
          q.y = mix(prev.y, q.y, t);
          distance = limit;
        } else distance += gap;
      }
      q.fade = 1 - Math.max(age, distance / limit);
      q.time = f.time;
      count++;
      if (distance >= limit || age >= 1) break;
    }
    if (count < 2 || distance < 3) return;
    const pressure = saturate(distance / limit);
    const width = scale * (tail ? 6.7 : head.crane ? 7.4 : 5.9) * (.66 + .34 * pressure);
    const first = wakePath[0], last = wakePath[count - 1];
    const inkWash = c.createLinearGradient(first.x, first.y, last.x, last.y);
    inkWash.addColorStop(0, '#0f29346b');
    inkWash.addColorStop(.38, '#0c363e64');
    inkWash.addColorStop(.84, '#18394224');
    inkWash.addColorStop(1, '#203e4200');
    const glint = c.createLinearGradient(first.x, first.y, last.x, last.y);
    glint.addColorStop(0, head.crane ? '#f6df99ba' : '#9df2dabb');
    glint.addColorStop(.37, head.crane ? '#ffe4a543' : '#b4f4ed54');
    glint.addColorStop(.74, '#93d2c400');
    for (let j = 0; j < count; j++) {
      const q = wakePath[j], a = wakePath[Math.max(0, j - 1)], b = wakePath[Math.min(count - 1, j + 1)];
      const dx = b.x - a.x, dy = b.y - a.y;
      const mag = length(dx, dy);
      q.nx = dy / mag;
      q.ny = -dx / mag;
      q.r = j === count - 1 ? 0 : width * q.fade ** .51 * (j ? 1 + .24 * Math.sin(q.time * 84 + vane) : .39);
    }
    function wash(radius, drift, color) {
      c.beginPath();
      for (let edge = 1; edge >= -1; edge -= 2) {
        let px, py;
        for (let j = 0; j < count; j++) {
          const q = wakePath[edge > 0 ? j : count - j - 1];
          const w = q.r * (drift * (1 - q.fade) + radius * edge);
          const x = q.x + q.nx * w, y = q.y + q.ny * w;
          if (!j) c.lineTo(x, y);
          else c.quadraticCurveTo(px, py, (px + x) * .5, (py + y) * .5);
          px = x; py = y;
        }
        c.lineTo(px, py);
      }
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    c.save();
    c.globalAlpha *= opacity * (.35 + .65 * pressure) * (tail ? 1 - .66 * head.bend : 1 - .64 * head.fold);
    wash(1.97, -.35, '#1537371c');
    wash(.99, .28, inkWash);
    wash(.38, -.43, inkWash);
    wash(.22, -.9, glint);
    wash(.083, 2.2, glint);
    // Each speck keeps the seed of the frame where it left the quill.
    // The soft edge separates from the darker grains as the ink dries.
    for (let j = 1; j < count; j++) {
      const q = wakePath[j], prev = wakePath[j - 1];
      for (let k = 0; k < 4; k++) {
        const f = .125 + .25 * k;
        const age = 1 - mix(prev.fade, q.fade, f);
        const seed = q.time * 151 + vane * 4.3 + k * 5.12;
        const flutter = Math.sin(seed);
        const offset = (3 + 17 * age) * flutter * scale;
        const x = mix(prev.x, q.x, f) + offset * q.nx;
        const y = mix(prev.y, q.y, f) + offset * q.ny;
        const r = scale * (.85 + 2.3 * flutter * flutter) * Math.sin(age * Math.PI);
        ellipse(x, y, r * 2.15, r * 1.8, '#102f351e');
        ellipse(x, y, r * 1.15, r, k ? '#0c2e379e' : head.crane ? '#f6da9d99' : '#a2e3cdab');
        if (k === 2) ellipse(x + 5 * flutter, y + 3, r * .55, r * .45, '#11212794');
      }
    }
    c.restore();
  }
  function paintFlight() {
    if (wakeCount < 2 || softMotion) return;
    let head = wakeFrames[wakeIndex];
    const opacity = head.strength * (1 - ease((live - head.time) / .078));
    if (opacity <= 0) return;
    for (let i = 0; i < 4; i++) featherTrail(i, head, opacity);
  }

  function silk(thread) {
    const points = thread.points.map(q => [proj(q.x, q.y), sightY(q.y) - q.z * depth(q.y)]);
    const n = points.length - 1;
    if (n < 2) return;
    const tail = thread.points[n], fade = 1 - saturate(tail.time / .256);
    if (fade <= 0) return;
    // The width pressure follows the actual ballistic path, including an
    // early landing or a second leap. Nothing is drawn ahead of the feet.
    const normal = points.map((point, i) => {
      const l = points[Math.max(0, i - 1)], r = points[Math.min(i + 1, n)];
      const dx = r[0] - l[0], dy = r[1] - l[1];
      const factor = Math.sin(Math.PI * i / n) ** .68 * Math.min(1, n / 8) * thread.size / length(dx, dy);
      return [dy * factor, -dx * factor];
    });
    function ribbonAt(offset, width, tint) {
      c.beginPath();
      for (let side = 1; side >= -1; side -= 2) {
        for (let j = 0; j <= n; j++) {
          const i = side > 0 ? j : n - j;
          const pressure = offset + side * width * (.94 + Math.sin(i * 3.93) * .06);
          c.lineTo(points[i][0] + normal[i][0] * pressure, points[i][1] + normal[i][1] * pressure);
        }
      }
      c.closePath();
      c.fillStyle = tint;
      c.fill();
    }
    c.save();
    c.globalAlpha *= thread.owner.crane && thread.owner.phase === 'land' ?
      fade * (1 - saturate(thread.owner.phaseT / .09)) : fade;
    ribbonAt(.04, .83, '#113f3d71');
    ribbonAt(-.15, .41, '#72cebfd4');
    ribbonAt(.12, .315, white);
    ribbonAt(.62, .073, '#fffae5e3');
    ribbonAt(-.86, .06, '#ebeee8ae');
    c.restore();
  }

  // The ink starts in the jacket at the shoulder. During the kick we
  // align the tip of the bill (39,-3), not the centre of the bird, to
  // the boot. The two then share the same vertical motion, even on hit stop.
  const heel = 10;
  function swallowPose(p) {
    if (!(p?.z || p?.a?.vertical) || p.stun > 0 || !p.hp) return;
    const a = p.a, kick = a?.vertical;
    if (!kick && (!branch?.stop || (a && a !== branch.fist))) return;
    const dir = kick ? a.dir : branch.fist.dir;
    const elapsed = live - (kick ? a.perchAt : branch.perchAt);
    const age = kick ? elapsed : elapsed;
    const open = saturate(age / .106);
    const spread = 1 - (1 - open) ** 2;
    const wind = kick ? a.t / a.wind : 0;
    const turn = ease(wind);
    const emerge = Math.max(turn, saturate(age / .137));
    const fall = kick && a.sent ? saturate(1 - p.z / a.diveHeight) : 0;
    // The braking stroke starts on release, even if K is buffered or
    // delayed. The outer quills trail the wrist by roughly 1.5 ticks.
    const wing = swallowBeat(age);
    const tip = swallowBeat(age - .024);
    const arc = Math.sin(turn * Math.PI);
    const bank = spread * (1 - turn) * wing;
    const angle = mix(-1.96 + 1.8 * ease(open), .91 + .23 * fall, turn) + .075 * bank + (softMotion ? 0 : .11 * arc);
    const growth = mix(.44, 1, ease((emerge - .18) / .58));
    const size = mix((.16 + .7 * spread) * growth, .78 - .09 * fall, turn) * (softMotion ? .87 : 1);
    const billX = size * (39 * Math.cos(angle) + 3 * Math.sin(angle));
    const billY = size * (39 * Math.sin(angle) - 3 * Math.cos(angle));
    const back = -7 - 24 * spread - 9 * Math.sin(Math.PI * open);
    const height = 68 + 46 * spread - 3.2 * bank;
    // The breast pitches first. Let the wrists sweep back, then collect
    // the long feathers, then streamline the fork once the foot extends.
    const fold = mix(.84 * (1 - ease(open)), .81 + .09 * fall, ease((wind - .05) / .86));
    const quill = mix(.9 * (1 - ease((age - .01) / .112)), .88 + .08 * fall, ease((wind - .25) / .98));
    const tail = mix(16 + 10 * spread - 4.5 * bank, 12, ease((wind - .42) / 1.02));
    const sway = softMotion ? 0 : 14 * Math.sin(Math.PI * ease((wind - .12) / 1.18)) + 4 * bank + 4 * Math.sin(Math.PI * fall);
    return {
      dir, age, emerge, turn, fall, open, angle, size, wing, tip, fold, quill, tail, sway,
      x: mix(back, heel - billX, turn) - 15 * arc,
      z: p.z + mix(height, billY + 1, turn),
      opacity: (softMotion ? .68 : .97) * ease((emerge - .32) / .48) * (kick ? 1 : saturate(p.z / 25))
    };
  }
  function swallowBeat(t) {
    if (softMotion) return 0;
    const u = Math.max(0, t - .025);
    return Math.cos(u * Math.PI * 2 / .144) * (1 - .44 * ease((u - .079) / .13));
  }
  function swallowTip(b, side) {
    const f = b.tip * (1 - b.quill);
    const tx = -30 + 16 * f - 44 * b.quill;
    const ty = -(side > 0 ? 1 : .83) * (81 + 21 * side * f - 12 * f * f - 60 * b.quill);
    return { tx, ty, f };
  }
  function swallowWing(b, side) {
    // A three-quarter view. The near and far wings share one beat, but
    // project to different spans as the swallow pitches over the boot.
    const a = b.wing * (1 - b.fold);
    const { tx, ty, f } = swallowTip(b, side);
    const reach = side > 0 ? 1 : .83;
    const wx = 8 + 9 * a - 28 * b.fold;
    const wy = -reach * (38 + 8 * a * side - 5 * a * a - 23 * b.fold);
    const bend = 9 + 6 * (a - f) - 6 * b.fold;
    const cx = mix(wx, tx, .42) + bend, cy = mix(wy, ty, .54) - 5;
    c.save();
    c.scale(1, side);
    c.beginPath();
    c.moveTo(12, -4);
    c.quadraticCurveTo(13 - 9 * b.fold, wy * .6, wx, wy);
    c.quadraticCurveTo(cx, cy, tx, ty);
    // Stagger the short secondaries behind the primaries. Their tips
    // stay attached to the wrist rather than stretching with the wing.
    for (let i = 0; i < 4; i++) {
      const t = (i + 1) / 4;
      const x = mix(tx, -18, t), y = mix(ty, -8, t);
      const notch = (1 - .9 * b.quill) * (1 - .49 * t);
      c.quadraticCurveTo(mix(tx, -15, t - .08), mix(ty, -6, t - .12), x + 3 * notch, y + 3 * notch);
      c.lineTo(x - 3 * notch, y - 5 * notch);
    }
    c.quadraticCurveTo(-15, -6, -12, 0);
    c.closePath();
    c.lineJoin = 'round'; c.lineWidth = 2; c.strokeStyle = '#c9e6d3'; c.stroke();
    c.fillStyle = '#091826'; c.fill();
    const w = 1 - .51 * b.fold;
    blade(8, -8, wx + 2, wy - 9, tx, ty, 15 * w, '#225065');
    blade(10, -5, wx + 8, wy - 10, tx, ty, 2.5, white);
    blade(6, -7, wx, wy - 10, tx + 2, ty + 2, 2, '#63abac');
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      const x = 7 - 3.6 * i, ex = mix(tx, -18, t), ey = mix(ty, -8, t);
      const qx = mix(wx, -17, t) - 4, qy = mix(wy - 4, -14, t);
      blade(x, -6, qx, qy, ex, ey, (5.6 + i * .35) * w, i % 2 ? '#183547' : '#2c4958');
      blade(x, -6, qx - 1, qy, ex, ey, 1.1, '#7b9da7');
    }
    blade(7, -5, 0, wy * .54, wx - 13 * w, wy, 4, '#8bd0bf');
    blade(8, -8, 1, wy * .6, wx - 12 * w, wy, 1.4, '#f4d396');
    c.restore();
  }
  function inkSwallow(b) {
    c.save();
    c.rotate(b.angle);
    c.scale(b.size, b.size);
    c.globalAlpha *= b.opacity;
    const spread = b.tail;
    if (!softMotion) {
      c.save();
      c.globalAlpha *= ease((b.emerge - .37) / .49) * (.59 + .41 * b.fall);
      // The dry edges of the two tail streamers turn with the spine.
      for (const s of [-1, 1]) {
        const y = s * spread + b.sway;
        blade(-1, -s * 8, -60, y * .87, -120, y * 1.35, 29, '#112625a6');
        blade(-17, s * 4, -65, y * .73, -149, y * .95, 8, '#0f292fc7');
        blade(-8, 0, -57, y * .53, -131, y * 1.32, 15, '#1132309a');
        blade(-11, 0, -68, y * .75, -111, y * 1.48, 4, '#73d2baba');
        blade(-18, s * 4, -62, y * .7, -125, y * 1.55, 1.8, '#fff3d4c7');
        for (let i = 0; i < 7; i++) {
          const u = (b.age * 1.4 + i * .614) % 1;
          const r = (1 - u) * (1.9 + i % 3);
          ellipse(-31 - 94 * u, y * (.54 + u) + s * Math.sin(i * 19.8) * 23, r * 1.36, r,
            i % 3 ? '#0d272bdc' : '#fbe8b6');
        }
      }
      c.restore();
    }
    // Long outer tail feathers, short inner fan and white windows.
    c.beginPath(); c.moveTo(-14, -5);
    c.quadraticCurveTo(-49, -10, -84, -spread + b.sway);
    c.quadraticCurveTo(-67, -spread + 11 + b.sway * .65, -37, 0);
    c.quadraticCurveTo(-65, spread - 9 + b.sway * .65, -80, spread + b.sway);
    c.quadraticCurveTo(-42, 9, -14, 5);
    c.lineWidth = 1.8; c.strokeStyle = '#cde4d1'; c.stroke();
    c.fillStyle = '#0a1c2a'; c.fill();
    for (const s of [-1, 1]) blade(-19, s * 3, -33, s * 6, -47, s * 7, 3, white);
    swallowWing(b, -1);
    swallowWing(b, 1);
    // Blue-black mantle, pale breast, vermilion throat and a short bill.
    c.beginPath(); c.moveTo(-33, 0);
    c.bezierCurveTo(-20, -8, -4, -15, 11, -11);
    c.quadraticCurveTo(24, -17, 29, -6);
    c.lineTo(39, -3); c.lineTo(29, 0);
    c.bezierCurveTo(18, 19, -4, 13, -33, 0);
    c.lineWidth = 1.8; c.strokeStyle = '#f9edc9'; c.stroke();
    c.fillStyle = '#0b1926'; c.fill();
    blade(-30, 0, -3, -15, 14, -8, 9, '#36586a');
    blade(-25, 1, -3, -10, 10, -8, 3, '#80bdb2');
    blade(-24, -2, -11, -9, 8, -10, 1.2, '#fff3d4');
    c.beginPath(); c.moveTo(-23, 3);
    c.quadraticCurveTo(2, 8, 14, 0);
    c.lineTo(20, 6); c.quadraticCurveTo(5, 18, -23, 3);
    c.fillStyle = white; c.fill();
    blade(10, 0, 18, 9, 28, -1, 8, '#bf3b22');
    blade(13, 1, 17, 7, 23, 3, 2, '#ffa359');
    blade(16, -10, 23, -12, 27, -6, 3, '#df5631');
    ellipse(22, -5, 1.85, 1.7, '#ffe6ad');
    ellipse(22.5, -5, .82, .88, '#132738');
    c.restore();
  }

  // One projection for the painted primaries and the ink they leave in
  // the air. Include the shear of the far wing as it crosses the back.
  function craneFan(b, side) {
    const near = -side * b.yaw;
    const bank = softMotion ? 0 : side * b.bend;
    const open = 1 - b.tuck, sweep = -side * b.tail * b.tuck;
    const reach = 1 + .29 * near + .15 * b.bend;
    return { near, bank, open, sweep, reach, shear: -.26 * Math.min(0, near) * open };
  }
  function cranePrimary(b, fan, i, out) {
    const { near, bank, open, sweep, reach } = fan;
    const t = i / 12, f = 1 - t, arc = Math.sin(t * Math.PI);
    const flex = mix(b.tip, b.wing, t * .79);
    const span = (135 - 66 * flex * flex) * reach;
    const high = -125 * flex - 4 + 39 * bank;
    out.x = (mix(27, span, f) + (24 + 14 * flex) * arc + (15 + 13 * flex) * Math.sin(t * 7.1) * f + 4 * Math.sin(i * 4)) * open +
      sweep * (73 - 36 * t) + 10 * b.tuck;
    out.y = mix(13, high, f) * open + (15 + 14 * arc - 7 * f) * b.tuck +
      open * (13 * arc - 6 * Math.cos(t * 7) + 8 * near + 3 * Math.sin(i * 4.7));
    out.arc = arc;
    out.flex = flex;
  }
  function craneTrain(b) {
    return 15 + 6 * b.lift + 10 * b.stroke - 18 * b.settle + 17 * b.bend;
  }
  function craneWing(b, side, brush) {
    const wing = craneFan(b, side), point = {};
    const { near, bank, open, sweep, reach } = wing;
    const wrist = (55 - 17 * b.wing * b.wing) * reach;
    const arc = -55 * b.wing - 13 + 13 * bank;
    c.save();
    c.scale(side, 1);
    c.transform(1, 0, wing.shear, 1, 0, 0);
    for (let i = 12; i >= 0; i--) {
      if (brush && i !== 0 && i !== 4 && i !== 9) continue;
      cranePrimary(b, wing, i, point);
      const { x: tx, y: ty, arc: fan, flex } = point;
      const t = i / 12, f = 1 - t;
      const x = mix(5, wrist, f * f) * open + 17 * f * sweep;
      const y = arc * f * open + 5 * b.tuck;
      const cx = mix(x, tx, .6) + open * (flex * 12 - 3 * f);
      const cy = mix(y, ty, .5) + (11 * flex - 14 * (1 - flex * flex)) * open - b.tuck * 8;
      if (brush) {
        brush(cx, cy, tx, ty, 25 - i, .29 + .025 * side + i * .007, i ? white : jade);
        continue;
      }
      const w = (23 + 6 * fan - 9 * t) * (.44 + .56 * open);
      blade(x, y, cx, cy, tx + .6, ty + .7, w + 1.6, '#cd973f');
      blade(x, y, cx, cy, tx, ty, w, i % 3 ? '#14191f' : '#1f2929');
      blade(x + 2, y, cx + 3, cy + 2, tx, ty, 2, i % 4 ? '#644c2f' : '#448d78');
      blade(x, y, cx, cy - 1, tx - 2, ty + 2, 1, i % 3 ? '#252425' : '#ae8a4c');
    }
    if (brush) { c.restore(); return; }
    // Ivory washes over the darker shafts as the bird takes shape.
    c.globalAlpha *= ease((b.emerge - .42) / .32);
    // A second overlapping layer of pale coverts hides the quill roots.
    for (let i = 0; i < 13; i++) {
      const t = i / 12, f = 1 - t, wing = mix(b.wing, b.tip, f * .51);
      const x = wrist * f * open + 21 * sweep * f;
      const y = arc * f * open;
      const ex = x + (11 + 24 * f + 12 * Math.sin(t * 5) + 2 * Math.sin(i * 3.7)) * open + 32 * sweep;
      const ey = y + (19 - (35 * wing + 7 - 11 * bank) * f * f + 2 * Math.cos(i * 3)) * open + 11 * b.tuck;
      const cx = mix(x, ex, .6) + wing * 6 * open;
      const cy = mix(y, ey, .7) - 6;
      const w = (17 + 3 * f) * (.42 + .58 * open);
      blade(x * .5, y * .5, cx, cy, ex, ey, w + 2, '#9a6d35');
      blade(x * .51, y * .51, cx, cy, ex, ey - 1, w, i % 2 ? '#f6e5c4' : '#fffae4');
      blade(x * .51, y * .51, cx + 2, cy, ex, ey - 1, 2, '#be995da1');
      blade(x * .61, y * .61, cx, cy - 2, ex, ey - 2, 3.2, '#fffefa');
      blade(x * .45, y * .45, x, y - 5, mix(x, ex, .55), mix(y, ey, .53), 9, '#e3b46b');
      blade(x * .45, y * .45, x, y - 5, mix(x, ex, .55), mix(y, ey, .53), 7, '#fff8df');
      blade(x * .5, y * .5, x + 3, y - 1, ex, ey, 2.2, '#c78d4d70');
    }
    const x = wrist * open + 20 * sweep, y = arc * open;
    blade(-5, 6, x * .49, y * .8 - 7, x + 7, y - 4, 17, '#ab8047');
    blade(-5, 6, x * .49, y * .8 - 7, x + 7, y - 5, 13, '#fffae4');
    blade(-4, 5, x * .53, y * .73 - 5, x + 4, y - 4, 2, '#d6a245');
    c.restore();
  }

  function paintCrane(b) {
    c.save();
    c.scale(b.size, b.size);
    const y = b.yaw, tail = b.tail, h = b.head;
    const dy = 6 * b.lift + 10 * b.stroke - 18 * b.settle;
    const end = craneTrain(b);
    const bill = 65 * h, crown = -39 - dy - 15 * (1 - h * h);
    const soot = '#151d20', ochre = '#aa7938', rice = '#fff8df';
    for (const s of [-1, 1]) {
      const x = -84 * tail + 7 * s, z = end + 16 + 4 * s;
      blade(-14 * tail, 9, -49 * tail, end + 4, x, z, 3.6, soot);
      blade(x + 6 * tail, z - 2, x, z, x - 12 * tail, z + 6, 2.7, soot);
    }
    craneWing(b, 1);
    // Fanned train and a pearly mantle. Only the head leads the turn.
    for (let i = -3; i <= 3; i++) {
      const x = (-69 + 5 * Math.abs(i)) * tail + 6 * i * b.bend;
      const z = end + i * 4 + 8;
      blade(4, 2, -48 * tail, i * 4, x, z, 12, ochre);
      blade(3, 2, -48 * tail, i * 4, x, z, 10.5, i < 0 ? rice : soot);
    }
    blade(24 * y, -13, -y, 10, -52 * tail, end, 33, soot);
    blade(23 * y, -13, -y, 10, -52 * tail, end, 30, rice);
    for (let i = 0; i < 4; i++) {
      blade(17 * y, -4, -26 * tail, 2 + i * 3, -50 * tail + i * 4, end + i * 3,
        5, i % 2 ? '#f6f1dc' : '#cda569');
    }
    craneWing(b, -1);
    // The white nape curves around the black throat. Foreshorten the bill
    // and hide the eye in the back view instead of reflecting the silhouette.
    const nx = 21 * y, mx = 23 * y + 11 * h;
    c.lineCap = 'round';
    function neck(offset, width, tint) {
      c.beginPath(); c.moveTo(6 * y + offset, 1);
      c.bezierCurveTo(nx + 14 * y + offset, 2, mx + offset, crown - 1, bill + offset, crown);
      c.lineWidth = width; c.strokeStyle = tint; c.stroke();
    }
    neck(0, 12.5, ochre);
    neck(0, 11, soot);
    neck(-2 * h, 3.7 + 4.3 * b.bend, rice);
    blade(-22 * tail, 11, 12 * y, 10, nx + 9 * h, -19, 19, rice);
    blade(-21 * tail, 9, 18 * y, 7, nx + 4 * h, -12, 3, '#d7ad60');
    blade(bill, crown - 1, bill + 15 * h, crown - 4, bill + 32 * h, crown - 8, 7, soot);
    blade(bill, crown, bill + 14 * h, crown - 3, bill + 28 * h, crown - 7, 1.4, '#e3b457');
    ellipse(bill, crown, 6 + 4 * h * h, 6.1, soot);
    blade(bill - 15 * h, crown + 6, bill - 5 * h, crown - 3, bill + 8 * h, crown + 1, 7, rice);
    ellipse(bill - h * 2, crown - 5, 5.3 + 3 * h * h, 2.9, '#c4301a');
    blade(bill - h * 10, crown - 4, bill - h * 4, crown - 9, bill + h * 4, crown - 6, 1.7, '#ffb060');
    c.globalAlpha *= h * h;
    ellipse(bill + 4 * h, crown - 1, 2.5, 2.2, soot);
    ellipse(bill + 5 * h, crown - 1, 1, .95, '#ffcf6a');
    c.restore();
  }

  function craneWash(t, lift) {
    // Split the broad wash into a wet core and a dry, broken tail.
    const tip = 19 * lift;
    blade(63, 53, -15, -29, -157, 36 + tip, 68, '#0c2527b3');
    blade(50, 37, -37, -11, -186, 47 + tip, 27, '#173d3cba');
    blade(68, 61, 6, 9, -128, 27 + tip, 11, '#429c8eaa');
    for (let i = 0; i < 10; i++) {
      const u = Math.sin(i * 6.93), v = Math.cos(i * 41);
      blade(60 - i * 5, 47 + u * 19, -23, -15 + u * 33,
        -136 + v * 41, 34 + tip + 23 * u, i % 4 ? 1.6 : 4.7, i % 3 ? '#092b2dc4' : '#8fdbca9a');
    }
    blade(68, 58, 18, -5, -135, 14 + tip, 2.8, '#d7fae6c6');
    blade(55, 60, -8, 1, -115, 36 + tip, 1.7, '#ecb568');
    for (let i = 0; i < 17; i++) {
      const q = (i * .618 + t * .91) % 1;
      const x = -21 - q * 150, y = 21 + q * tip + Math.sin(i * 38.1) * (18 + 24 * q);
      const r = (1 - q * q) * (1.1 + (i % 5) * .58);
      ellipse(x, y, r * 1.35, r, i % 4 === 1 ? '#ffeead' : i % 3 ? '#102428eb' : '#95decdbb');
      if (i % 3 === 0) ellipse(x - 5, y + 4, r * .4, r * .34, '#0c2527cf');
    }
  }
  // A continuous beat. A contact reuses the current lift, so striking a
  // shoulder a little earlier or later cannot snap the wingtips to a pose.
  function ease(t) {
    t = saturate(t);
    return t * t * (3 - 2 * t);
  }
  function wingLift(a, delay = 0) {
    const t = a.t - a.wind - delay;
    if (softMotion) return .62;
    if (a.beatAt == null) {
      return .84 + .16 * ease((t - .05) / .12) - 1.57 * ease((t - .24) / .2) + 1.1 * ease((t - .44) / .2);
    }
    const beat = a.t - a.beatAt - delay;
    const low = a.count === 2 ? -.82 : -.64;
    if (beat < .156) return mix(a.wingStart, low, ease((beat - .008) / .148));
    if (beat < .35) return mix(low, 1, ease((beat - .156) / .194));
    if (a.count === 2) return 1 - 1.12 * ease((beat - .365) / .19);
    return 1 - .32 * Math.sin(saturate((beat - .35) / .223) * Math.PI) ** 2;
  }
  function cranePose(p, a) {
    if (!a?.crane || a.phase === 'land') return;
    const beat = a.beatAt == null ? 0 : a.t - a.beatAt;
    const time = a.t;
    const rise = ease((time - .025) / .205);
    const emerge = saturate(time / .247);
    const lift = a.neckLift || 0;
    const stroke = softMotion || !a.count ? 0 :
      (a.count === 2 ? 1 : .68) * Math.sin(Math.PI * saturate(beat / .217)) ** 2;
    const settle = a.phase === 'coil' || p.vz > 0 ? 0 : ease(1 - p.z / 62);
    const tuck = Math.max(1 - ease((time - .08) / .125), settle,
      a.phase === 'fold' ? ease(a.phaseT / .118) : 0);
    // Head leads the shoulders, the tail and the wet ink follow through.
    // The projected heading passes through zero in a rear view.
    const u = a.bankAt == null ? 0 : (a.t - a.bankAt) / a.bankTime;
    // Mirror the small shoulder roll between contacts too. It is only
    // a lean: the line of sight stays on the next shoulder.
    const roll = dt => softMotion || a.count !== 1 ? 0 :
      Math.sin(Math.PI * saturate((beat - .112 - dt) / .344)) ** 2;
    const head = 1 - 2 * ease(u * 1.28) - .42 * roll(-.023);
    const yaw = 1 - 2 * ease(u) - .38 * roll(0);
    const tail = 1 - 2 * ease((u - .17) / .94) - .29 * roll(.033);
    const bend = 1 - yaw * yaw;
    const wing = wingLift(a), tip = wingLift(a, .032);
    const scale = depth(p.y), clearance = (sightY(p.y) - 63) / scale - p.z;
    const span = .86 + .15 * saturate(p.z / 103) + .053 * stroke;
    const room = Math.max(.58, (clearance - 90) / (133 + 37 * bend));
    const size = mix(.044, Math.min(span, room), rise) * (1 - .23 * settle);
    const h = 54 + 43 * rise + 4 * lift - 6 * stroke;
    const px = proj(p.x, p.y), space = (a.dir > 0 ? px : 960 - px) / scale;
    const edge = (6 + 108 * size) * rise * (1 - settle);
    const back = mix(-5 - 29 * rise, -38, settle) * yaw;
    return {
      crane: true, size, rise, emerge, lift, settle, stroke, yaw, head, tail, bend, wing, tip, tuck,
      x: clamp(back, edge - space, 960 / scale - space - edge),
      z: p.z + mix(h - 6 * bend, 38, settle),
      opacity: (softMotion ? .64 : .94) * ease((emerge - .34) / .5)
    };
  }
  // Match the near seam of the jacket to the active cel. The crouch
  // lowers it by almost a head and the first raised knee lifts it again.
  function shoulderInk(p, b, front) {
    const u = b.emerge;
    if (u <= 0 || u >= 1) return;
    const sprite = pose(p, p.a);
    const id = sprite?.[0] === 'motion' ? sprite[1] : 0;
    const sx = id === 4 ? 1 : id === 5 ? -4 : id === 6 ? -6 : -10;
    const sy = id === 4 ? 47 : id === 5 ? 63 : id === 6 ? 76 : id === 7 ? 69 : 75;
    const dx = b.x - sx, dy = p.z + sy - b.z;
    const wet = ease(u / .32);
    const lift = ease((u - .105) / .455);
    const rim = b.crane ? '#edc081' : '#80d4c3';
    const fade = 1 - ease((u - .41) / .59);
    c.save();
    c.translate(-dx, -dy);
    if (front) {
      // The first short stroke crosses the sleeve. A broken, soft edge
      // follows the weave and leaves the face and the fist clear.
      const size = (.25 + .75 * wet) * (softMotion ? .72 : 1);
      c.globalAlpha *= fade * (.24 + .76 * ease(u / .16)) * (softMotion ? .48 : .76);
      c.scale(size, size);
      c.translate(-1 - 4 * lift, -2 * lift);
      const pool = c.createRadialGradient(-3, 0, 1, -3, 0, 18);
      pool.addColorStop(0, '#091c25fa');
      pool.addColorStop(.52, '#113238bb');
      pool.addColorStop(1, '#11363900');
      c.save(); c.scale(1.15, .81);
      rect(-24, -19, 42, 38, pool);
      c.restore();
      for (let i = 0; i < 12; i++) {
        const y = Math.sin(i * 2.4) * 9;
        const x = -6 - 11 * Math.cos(i * 2.17) ** 2;
        const r = 1.2 + 2.34 * Math.sin(i * 5.3) ** 2;
        ellipse(x, y, 1.45 * r, r, i % 3 ? '#081e27aa' : '#1c46468f');
        blade(6, y * .53, -8, y + 3, x - 5 * lift, y - 5 * lift, 3.2, '#0a202baf');
      }
      const run = -16 - 16 * lift;
      blade(7, 3, -8, 6, run, -4 - 15 * lift, 8, '#0c252c');
      blade(6, 2, -8, 6, run, -3 - 15 * lift, 2.8, rim);
      blade(1, 3, -11, 5, run - 3, -1 - 16 * lift, 1.35, white);
      if (!softMotion) for (let i = 0; i < 13; i++) {
        const f = Math.sin(i * 5.2);
        const x = run * (.54 + .46 * Math.cos(i * 4.3)) - 3;
        const y = 11 * f - 5 * lift;
        const r = .55 + 1.9 * Math.sin(i * 7.8) ** 2;
        ellipse(x, y, r, r * .88, i % 4 ? '#0a242ab5' : rim);
        blade(3, f * 4, -11, y + 6, x - 5, y, .9, i % 3 ? '#215956' : white);
      }
    } else if (lift > 0) {
      // Write from sleeve to breast along the moving back. Stop at
      // the advancing point on the curve, never at the final silhouette.
      c.globalAlpha *= fade * (softMotion ? .46 : .97);
      const bow = b.crane ? 67 : 53;
      for (let i = 0; i < 9; i++) {
        const v = Math.sin(i * 4.93), t = ease((u - .11 - .045 * v) / .43);
        const cx = -bow + 12 * v, cy = 5 + 15 * v;
        const x = t * (2 * (1 - t) * cx + t * (dx - 6 - 5 * v));
        const y = t * (2 * (1 - t) * cy + t * (dy - 7 * v));
        const tone = i === 7 ? rim : i === 8 ? white : i % 2 ? '#0c2028c2' : '#16444591';
        blade(0, 0, cx * t, cy * t, x, y, i >= 7 ? 2.5 : 10 + 7 * t, tone);
        if (!softMotion && i < 7) {
          const r = (1 + 2.2 * v * v) * wet;
          ellipse(x + v * 3, y, r, r * .8, '#09212bc9');
          ellipse(x - 9 * v, y + 5 * v, r * .46, r * .41, i % 2 ? ink : rim);
          for (let j = 0; j < 5; j++) {
            const n = i * 5 + j, s = .25 + .69 * Math.cos(n * 2.613) ** 2;
            const px = s * (2 * (1 - s) * cx * t + s * x) - 13 * t * Math.sin(n * 3.4);
            const py = s * (2 * (1 - s) * cy * t + s * y) + 10 * t * Math.cos(n * 5.5);
            const drop = (.85 + 2.6 * Math.sin(n * 3.98) ** 2) * wet;
            ellipse(px, py, drop * 1.2, drop, i % 2 ? '#0b2228bb' : '#17393894');
            ellipse(px + v * 8, py - v * 6, drop * .42, drop * .41, n % 6 ? '#0d2429d1' : rim);
          }
        }
      }
    }
    c.restore();
  }

  // Lay down the ink skeleton in the same local coordinates as the live
  // feathers. A short pressure stroke precedes each patch of colour.
  function risingPlumes(b) {
    const u = b.emerge;
    if (u <= .18 || u >= 1 || softMotion) return;
    c.save();
    if (!b.crane) c.rotate(b.angle);
    c.scale(b.size, b.size);
    c.globalAlpha *= ease((u - .18) / .24) * (1 - ease((u - .6) / .4));
    function write(cx, cy, ex, ey, w, start, tint) {
      const t = ease((u - start) / .39);
      if (!t) return;
      const x = t * (2 * (1 - t) * cx + t * ex);
      const y = t * (2 * (1 - t) * cy + t * ey);
      const ox = t * cx, oy = t * cy;
      blade(0, 0, ox, oy, x, y, w * 1.65, '#133a3ead');
      blade(0, 0, ox, oy, x, y, w, '#0b1c28');
      blade(0, 0, ox - 2, oy - 2, x, y, w * .22, tint);
      for (let j = 0; j < 5; j++) {
        const a = .4 + j * .147, k = Math.sin(j * 7.7 + start * 25);
        const px = a * (2 * (1 - a) * ox + a * x), py = a * (2 * (1 - a) * oy + a * y);
        const r = 1.3 + k * k * 3.4;
        ellipse(px + k * 6, py - 4 * k, r, r * .8, '#10252fc2');
        ellipse(px - 8 * k, py + 11 * k, r * .34, r * .4, j % 3 ? ink : tint);
      }
    }
    const tone = b.crane ? '#edc081' : jade;
    if (b.crane) {
      // The brush sweeping along the nape leads the red crown.
      write(35, -43, 69, -40 - 6 * b.lift, 15, .31, white);
      write(-44, 2, -89, 29, 21, .22, tone);
      craneWing(b, 1, write);
      craneWing(b, -1, write);
    } else {
      for (const s of [-1, 1]) {
        const { tx, ty } = swallowTip(b, s);
        write(-51, 6 * s, s < 0 ? -84 : -80, s * b.tail + b.sway, 14, .2, tone);
        write(7 - 23 * b.fold, -36 * s, tx, ty * s, 25, .27 + .025 * s, white);
        write(-11, -34 * s, tx * .9, ty * .8 * s, 11, .33, tone);
      }
      write(24, -10, 39, -3, 19, .29, white);
    }
    c.restore();
  }

  function craneSpirit(p, a, front) {
    const b = cranePose(p, a);
    if (!b) return;
    c.save();
    c.translate(b.x, -b.z);
    shoulderInk(p, b, front);
    if (front) { c.restore(); return; }
    risingPlumes(b);
    if (!b.opacity) { c.restore(); return; }
    c.globalAlpha *= b.opacity;
    if (!softMotion) {
      const x = -b.x - 6 * b.yaw, y = b.z - p.z - 61;
      blade(x, y, -28 * b.tail, 12, -6, -7, 24 * b.rise, '#103538d2');
      blade(x, y, -18 * b.tail, 19, -5, -4, 6 * b.rise, '#afe5cd');
      const w = b.rise * (1 - b.settle);
      if (w > 0 && Math.abs(b.tail) > .01) {
        c.save(); c.scale(.83 * w * b.tail, .58 * w);
        c.globalAlpha *= .60 * Math.abs(b.tail);
        craneWash(a.t, b.lift); c.restore();
      }
    }
    paintCrane(b);
    c.restore();
  }

  // The downbeat releases a few long feathers instead of a second wing.
  function featherWake(q) {
    c.translate(-24 - q * 64, -q * 19);
    for (let i = 0; i < 3; i++) {
      const x = -i * (11 + q * 27), y = (i - 1) * (7 + q * 29) + q * q * 24;
      blade(x, y, x - 13, y - 10, x - 35, y - 4, 8, '#113632d4');
      blade(x, y, x - 13, y - 10, x - 33, y - 5, 6, i === 1 ? jade : white);
      blade(x + 4, y + 2, x - 12, y - 7, x - 26, y - 6, 1, '#a47949');
    }
  }
  // Outer tips, initial lift and brush pressure. Each stroke parts at the sole.
  const heelJets = [[33, 54, 6, 12], [-24, 43, 14, 8], [45, 28, -3, 8],
    [-45, 9, -11, 6], [11, 56, 12, 4], [-17, 61, 32, 4]];
  const stepJets = [[78, -13, -15, 11], [-61, -9, -20, 8], [60, 14, -2, 7],
    [-48, 7, 9, 6], [58, -37, -27, 4], [-24, -23, -10, 4]];
  function contactInk(m, front) {
    const dive = m.type === 'heel', jets = dive ? heelJets : stepJets;
    const q = saturate(m.time / m.life);
    const reach = softMotion ? .42 : 1 - .57 * (1 - q) ** 3;
    const drain = softMotion ? 0 : q * q;
    const edge = dive ? '#a4f3de' : '#ffd384';
    c.save();
    place(m.x, m.y, m.z, m.d);
    c.scale(m.scale, m.scale);
    c.globalAlpha *= ((1 - q) * (1 + .26 * q)) * (softMotion ? .48 : 1);
    // Keep low hits above the pavement. On a grounded contact the
    // sideways tips can still part before the landing ink takes over.
    const floor = Math.max(0, m.z / m.scale);
    const fall = Math.min(floor, drain * (dive ? 9 : 26));
    if (!front) {
      ellipse(0, 3, 10 + 16 * reach, 5 + 6 * reach, '#173f40a6');
      ellipse(0, 1, 8 + 11 * reach, 3 + 4 * reach, dive ? '#74d9bd92' : '#f1bb6b91');
    }
    for (let i = 0; i < jets.length; i++) {
      const [dx, dy, bend, pressure] = jets[i], side = Math.sign(dx);
      const x = dx * reach, y = Math.min(floor, dy * reach + fall);
      const cx = x * (dive ? .24 : .54), cy = Math.min(floor, bend * reach + fall);
      const start = softMotion ? 0 : q * .83;
      const sx = side * 2 + x * start, sy = Math.min(floor, 1 + y * start);
      const w = pressure * (1 - q * .81);
      const midX = cx + start * (x - cx), midY = cy + start * (y - cy);
      if (!front) {
        blade(sx, sy, midX, midY, x, y, w * 1.94, '#0f3437a6');
        continue;
      }
      // The wet centre thins into a split nib. Leave gaps around the
      // shoe so the contact remains readable throughout the hit stop.
      blade(sx, sy, midX, midY, x, y, w, '#102f34');
      blade(sx, sy - 1, midX, midY - 2, x, y, w * .31, i < 2 ? white : edge);
      if (i < 4) {
        const shift = side * w * .52;
        blade(sx + shift, sy + 2, midX + shift, midY + 1, x * .91, y, w * .31, '#226b69ae');
      }
      if (softMotion) continue;
      const u = reach + .075 + .16 * q;
      const px = dx * u, py = Math.min(floor, dy * u + fall);
      blade(x * .93, y, px - side * 3, py - 3, px, py, w * .36, i % 3 ? ink : edge);
      for (let j = 0; j < 3; j++) {
        const seed = i * 7 + j * 13;
        const r = (j ? .65 + (seed % 4) * .32 : 1.9 + (i % 3) * .44) * (1 - .63 * drain);
        const bx = px + side * (3 + seed % 9 + j * 4) * reach;
        const by = Math.min(floor, py + (seed % 19 - 9) * reach + (4 + i * 2) * drain);
        c.beginPath(); c.arc(bx, by, r, 0, Math.PI * 2);
        c.fillStyle = j === 1 ? edge : '#13363b'; c.fill();
      }
    }
    c.restore();
  }
  function accent(m) {
    const q = saturate(m.time / m.life);
    const dist = 1 - (1 - q) ** 3;
    c.save();
    place(m.x, m.y, m.z, m.d);
    c.scale(m.scale, m.scale);
    c.globalAlpha *= (1 - q * q) * (softMotion ? .42 : 1);
    if (m.type === 'press') {
      const radius = 23 + dist * 39;
      blade(-radius, 0, -14, 14, radius, 0, 4, '#24423ca9');
      blade(-radius + 7, 0, -9, 10, radius - 5, 0, 2.6, white);
      blade(-radius * .72, -2, 17, -11, radius, -2, 2.8, jade);
    } else if (m.type === 'feathers') {
      if (!softMotion) featherWake(q);
    } else if (m.type === 'brake') {
      const d = 13 + 36 * dist;
      blade(-20, -8, 14, 14 + q * 9, d, -12, 4, ink);
      blade(-20, -8, 13, 16 + q * 9, d, -12, 3.5, white);
      blade(-19, -6, 13, 26 + q * 5, d + 6, -7, 1.7, jade);
    }
    if (!softMotion) {
      for (let i = 0; i < 10; i++) {
        const u = (i * .618 + .15) % 1;
        const x = (u - .5) * 89 * dist - (m.type === 'feathers' ? dist * 72 : 0);
        const y = -(9 + (i * 13 % 34)) * dist + q * q * 19;
        blade(x, y, x + 2, y + 1, x + 1.5 + (i % 4) * 1.7, y + 3, 1.1 + u, i % 3 ? white : ink);
      }
    }
    c.restore();
  }
  function draw(p, a, front) {
    if (!a || p.stun > 0) return;
    if (front) {
      if (a.crane && a.t < .247) {
        c.save(); place(p.x, p.y, 0, a.dir);
        craneSpirit(p, a, true);
        c.restore();
      }
      return;
    }
    const braking = a.perched || a.vertical;
    if (!braking && !a.crane) return;
    c.save();
    place(p.x, p.y, 0, a.dir);
    const w = braking ? 32 : 20;
    blade(-w, 0, -5, 12, w, 0, 4, ink);
    blade(-w, 0, -5, 9, w, 0, 2, white);
    if (a.crane) craneSpirit(p, a, false);
    if (!softMotion && p.z > 36 && a.crane && a.phase !== 'fold') {
      // The trailing vermilion follows the distance from the apex.
      c.translate(0, -p.z - 81);
      const bend = clamp(p.vz * .039, -16, 16);
      blade(-10, 0, -53, 12 + bend, -77, bend - 7, 4.7, '#882b23b1');
      blade(-14, 1, -52, 16 + bend, -73, bend - 2, 1.7, '#f3a372ba');
    }
    c.restore();
  }
  // Take a single imprint in landing space. All later strokes belong
  // to the street, even if the player immediately turns or moves away.
  function landingFeathers(b, scale) {
    const tracks = [];
    function quill(x, y, side, length, width, delay, light) {
      // Vanes land in order. Even the longest streamer finishes before
      // the wash dries. Distances are local to the original direction.
      const end = side * length * scale;
      tracks.push({ x, y, side, end, width, delay, light });
    }
    if (b.crane) {
      // At ground contact tuck is 1. The two folded wings overlap aft.
      // Let the shorter inner feathers brush down first, then the train.
      const aft = b.tail > 0 ? -1 : 1;
      for (let i = 0; i < 7; i++) {
        const t = i / 7, s = i % 2 ? -1 : 1;
        const x = -b.tail * (73 - 36 * t) + 10 * s;
        const y = 8 + 7 * t + 14 * Math.sin(t * Math.PI);
        quill(b.x + b.size * x, -b.z + b.size * y, aft,
          128 - 60 * t + s * 6, 18 - 6 * t, .135 - .12 * t, i % 2 === 0);
      }
      const end = craneTrain(b);
      quill(b.x - 69 * b.tail * b.size, -b.z + (end + 8) * b.size, aft, 148, 9, .18, false);
      // The white nape rolls around the heel, in the opposite direction.
      const neck = b.x + 65 * b.head * b.size;
      quill(neck, -b.z - (24 + end) * b.size, -aft, 94, 19, .035, true);
      quill(neck + 32 * b.head * b.size, -b.z - (32 + end) * b.size, -aft, 113, 9, .082, false);
    } else {
      // Carry the actual projected wrist, tip, fork and dry ink streamers
      // into the ground. The beak remains at the foot of the column.
      const cos = b.size * Math.cos(b.angle), sin = b.size * Math.sin(b.angle);
      function fromWing(x, y, side, reach, width, delay, light) {
        quill(b.x - heel + x * cos - y * sin, -b.z + x * sin + y * cos,
          side, reach, width, delay, light);
      }
      for (const s of [-1, 1]) {
        const { tx, ty } = swallowTip(b, s);
        for (let j = 0; j < 3; j++) {
          const t = j / 4;
          fromWing(mix(tx, -18, t), s * mix(ty, -8, t), -s, 104 - 22 * j, 17 - j * 2, .07 - .03 * j, !j);
        }
        const y = s * b.tail + b.sway;
        fromWing(s < 0 ? -84 : -80, y, -s, 119 + 8 * s, 9, .116, true);
        fromWing(-120, y * 1.35, -s, 136 + 11 * s, 12, .164, false);
      }
    }
    return tracks;
  }

  function settleBird(b, q, front) {
    if (q >= .26 || (front && b.crane)) return;
    const sink = ease(q / .26);
    c.save();
    c.globalAlpha *= (1 - sink) * (front ? .54 : 1);
    // Let the breast pass below the paper. Keep the silhouette at its
    // real proportions while the loose ends continue their own descent.
    c.beginPath(); c.rect(-220, -240, 440, 245); c.clip();
    if (b.crane) {
      c.globalAlpha *= b.opacity;
      c.translate(b.x - 12 * b.yaw * sink, -b.z + 40 * sink);
      paintCrane(b);
    } else {
      c.translate(b.x - heel + 5 * sink, -b.z + 38 * sink);
      inkSwallow(b);
    }
    c.restore();
  }

  function bleedFeathers(m, q) {
    const b = m.bird;
    const root = ease(q / .226);
    const x0 = (b.x - (b.crane ? 0 : heel)) * (1 - root);
    const y0 = -b.z * (1 - root) + 3 * root;
    const transfer = ease(q / .167) * (1 - ease((q - .43) / .52));
    if (transfer <= 0) return;
    for (let i = 0; i < m.feathers.length; i++) {
      const f = m.feathers[i], s = f.side;
      // The shaft bends before the tip gives way. The brush fans out as
      // it touches the ground, leaving a thinning streak on the stones.
      const t = saturate((q - f.delay) / .36);
      const sweep = ease(t * (1.22 - .22 * t));
      const down = t * (.37 + .63 * t);
      const wick = ease((q - f.delay - .30) / .28);
      const x = mix(f.x, f.end, sweep) + s * 11 * wick;
      const y = mix(f.y, 3 * Math.sin(i * 7), down);
      const curl = Math.sin(Math.PI * t);
      const cx = mix(x0, x, .42) - s * (11 + 12 * t) * (1 - wick);
      const cy = mix(y0, y, .24) + (10 + i % 4) * curl + 3 * root;
      const pressure = f.width * (.57 + .66 * curl + .29 * down);
      const soak = ease((t - .32) / .68);
      const tint = b.crane ? '#f5e6bf' : '#93dccc';
      c.save();
      c.globalAlpha *= transfer * (.55 + .45 * ease(t * 3 + .24));
      blade(x0, y0, cx, cy, x, y, pressure * (1.6 + .77 * soak), '#11303873');
      blade(x0, y0, cx, cy, x, y, pressure, i % 3 ? '#0c1d28' : '#14363c');
      // Let the pigment fray along the same quadratic arc as the shaft.
      // Fibres darken before the pale central vein bleeds into the wash.
      for (let j = 0; j < 8; j++) {
        const k = i * 8 + j, u = .35 + .61 * Math.sin(k * 12.31) ** 2;
        const v = 1 - u;
        const px = v * v * x0 + 2 * u * v * cx + u * u * x;
        const py = v * v * y0 + 2 * u * v * cy + u * u * y;
        const r = (.93 + 3.28 * Math.sin(k * 4.13 + i) ** 2) * (.35 * curl + soak);
        const jx = r * 2.9 * Math.sin(k * 18.1), jy = r * 2.44 * Math.cos(k * 5.37);
        ellipse(px + jx, py + jy, r * 1.25, r, j % 3 ? '#0a202aba' : '#1230399b');
        ellipse(px + 1.8 * jx, py + 1.7 * jy, r * .38, r * .3, '#0a1c24c4');
      }
      c.globalAlpha *= 1 - .89 * soak;
      if (f.light) {
        blade(x0, y0, cx, cy - 3, x, y, pressure * (b.crane ? .88 : .36), tint);
        blade(x0 + s * 4, y0, cx, cy - 6, x, y, 1.65, white);
        blade(x0, y0, cx, cy + 2, x - 5 * s, y + 1, 2.4, b.crane ? '#d2a054' : '#488e86');
      } else {
        blade(x0, y0, cx, cy - 4, x, y, 1.5, b.crane ? '#ce9d5a' : jade);
      }
      c.restore();
      // Individual droplets lift from each tip's contact point, never
      // from a common burst. Their arcs and landing spots survive pauses.
      const age = q - f.delay - .34;
      if (age <= 0) continue;
      c.save();
      c.globalAlpha *= transfer;
      for (let j = 0; j < 4; j++) {
        const n = i * 4 + j;
        const u = saturate(age / (.22 + .15 * Math.cos(3.4 * n + i) ** 2));
        const rise = 4 * u * (1 - u);
        const dx = (5 + 30 * Math.sin(5.23 * i + j) ** 2) * s;
        const dy = (7 + 34 * Math.sin(1.7 * n + s) ** 2) * m.scale;
        const r = (.87 + 2.31 * Math.cos(n * 1.7) ** 2) * ease(u * 7) * (1 - .44 * wick);
        const px = f.end + u * dx, py = 2 - dy * rise + 4 * Math.cos(n * 2.1);
        ellipse(px, py, r * (1.55 - .5 * rise), r, j ? '#0c2129' : tint);
        if (j === 2) ellipse(px + s * 5, py + 4, r * .55, r * .4, '#091921');
      }
      c.restore();
    }
  }

  function scatterInk(m, front) {
    const q = saturate(m.time / m.life);
    const swell = 1 - (1 - saturate(q / .49)) ** 2;
    const reach = 25 + 90 * swell;
    const dry = 1 - ease((q - .46) / .54);
    const wet = .18 + .82 * ease(q / .255);
    c.save();
    place(m.x, m.y, 0, m.d);
    if (!front) {
      c.save();
      c.globalAlpha *= wet * dry * (softMotion ? .6 : .88);
      c.scale(m.scale * (softMotion ? .73 : 1), m.scale);
      c.save();
      c.scale(reach, 6 + 13 * swell);
      const wash = c.createRadialGradient(0, 0, .08, 0, 0, 1.15);
      wash.addColorStop(0, '#081720eb');
      wash.addColorStop(.68, '#10252dd9');
      wash.addColorStop(1, '#1a313500');
      rect(-1.16, -1.16, 2.32, 2.32, wash);
      c.restore();
      ellipse(0, 0, reach * .91, 4 + 6 * swell, '#0f262c9c');
      for (let i = 0; i < 21; i++) {
        const f = Math.sin(i * 12.31);
        ellipse(reach * f * .78, 4 * Math.cos(i * 4.7), (12 + 11 * Math.sin(i * 2.4)) * swell,
          3 + 2.5 * Math.cos(i * 3.27), i % 3 ? '#081923de' : '#153c42ab');
      }
      c.restore();
    }
    if (m.bird) settleBird(m.bird, q, front);
    if (!softMotion && !front && m.feathers) bleedFeathers(m, q);
    if (front) {
      // Only a narrow meniscus crosses the boots.
      c.globalAlpha *= dry * wet * (1 - .76 * ease((q - .24) / .43)) * (softMotion ? .5 : .84);
      for (const s of [-1, 1]) {
        const r = reach * m.scale * (s < 0 ? .79 : .85);
        blade(-4 * s, 4, s * r * .46, 8, s * r, -5, 6 + 4 * swell, '#0a2429ed');
        blade(3 * s, 6, s * r * .56, 6, s * r, -4, 2.7, jade);
        blade(7 * s, 7, s * r * .35, 8, s * r * .8, 3, 1.25, white);
      }
    }
    c.restore();
  }

  function paint(front) {
    if (!front && !softMotion) {
      paintFlight();
      for (const t of threads) silk(t);
    }
    for (const m of plumes) {
      if (m.type === 'spill') scatterInk(m, front);
      else if (m.type === 'step' || m.type === 'heel') contactInk(m, front);
      else if (!front) accent(m);
    }
    const b = swallowPose(player);
    if (!b) return;
    c.save(); place(player.x, player.y, b.z, b.dir);
    c.translate(b.x, 0);
    shoulderInk(player, b, front);
    if (front && b.turn <= .45) { c.restore(); return; }
    if (!front) risingPlumes(b);
    if (!b.opacity) { c.restore(); return; }
    if (front) {
      // A translucent pass over the leg lets the black head and the
      // boot read as a single stroke, without obscuring the fighter.
      c.globalAlpha *= saturate((b.turn - .45) / .55) * (.79 - .25 * b.fall);
    } else if (!softMotion && b.turn < .8) {
      c.save();
      c.globalAlpha *= b.opacity * (1 - ease((b.turn - .3) / .5));
      const x = -b.x - 6, y = b.z - player.z - 64;
      blade(x, y, -10, 31, -27, 1, 21, '#112729bd');
      blade(x, y, -14, 33, -25, -5, 6, '#77c9b8cb');
      blade(x, y - 3, -19, 34, -26, 4, 2.4, white);
      c.restore();
    }
    inkSwallow(b);
    c.restore();
  }
  return { start, step, key, tick, pose, draw, paint, action, move, gripPose, recordFlight };
}
