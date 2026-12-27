// 晒衣巷 · 围攻脚步与纸影受击。亮招后交回原引擎与 alleyFeet。
const alleySquad = (() => {
  const ordinary = f => !f.boss && f.rank !== 'elite' && !f.spar && !f.schoolDummy &&
    (f.kind === 'paper' || f.kind === 'stick' || f.kind === 'shade');
  const alive = f => f.hp > 0 && !f.dying && !f.gone;
  const mobile = f => alive(f) && !f.held && !f.flight && !f.embed && !(f.returnLane > 0) &&
    f.z === 0 && f.stun <= 0 && f.knock <= 0;
  // Same start distances as enemy(), minus a few units to leave room for a planted foot.
  const reach = f => f.kind === 'shade' ? 153 : f.kind === 'stick' ? 92 : 54;
  // Keep the planted pose visible even on the front edge of the perspective floor.
  const walkEdge = 48;
  const room = (p, side) => (side < 0 ? p.x : scene.width - p.x) - walkEdge;
  const laneRoom = (p, lane) => lane < 0 ? p.y - scene.min : 502 - p.y;
  const wideLane = p => laneRoom(p, -1) > laneRoom(p, 1) ? -1 : 1;
  let memory, point, committed, arc, lease, next, regroup, flankAfter, giveWay, ropeCut;

  function reset() {
    memory = new WeakMap();
    ropeCut = false;
    point = committed = arc = null;
    lease = next = regroup = flankAfter = giveWay = 0;
  }
  reset();

  function plans(f) {
    if (!memory.has(f)) memory.set(f, {
      side: 0, lane: 0, planted: 0, rest: 0, last: -10, pending: null, flank: 0
    });
    return memory.get(f);
  }

  // A missed swing peels out sideways. Breaking a wind-up opens a longer gap,
  // but repeated hits on someone already staggered cannot extend the gap.
  function yieldPoint(f, pause) {
    const m = plans(f);
    m.rest = live + .66;
    m.last = live;
    m.planted = 0;
    m.lane = wideLane(player);
    if (arc && laneRoom(player, -arc.lane) > 48) m.lane = -arc.lane;
    point = committed = null;
    next = Math.max(next, live + pause);
  }
  function scatter(f, delay) {
    yieldPoint(f, delay);
    flankAfter = live + .82;
    regroup = live + .33;
  }
  function before(f, a) {
    if (ordinary(f)) plans(f).pending = a && f.a && !f.a.did && !f.a.read ? f.a : null;
  }
  function after(f, a, loss) {
    if (!ordinary(f) || !(loss > 0)) return;
    const m = plans(f), wind = m.pending;
    m.pending = null;
    m.planted = 0;
    if (wind && f.a !== wind) {
      scatter(f, .62);
      alley09.breakAt(f, '截住起手');
    } else if (f === point && !f.a) {
      yieldPoint(f, .17);
    } else if (arc?.f === f && !mobile(f)) {
      arc = null;
      flankAfter = live + .82;
    }
  }

  // Read the outcome on the original contact frame. A miss cannot turn
  // into a homing follow-up, and a hit or an interrupted swing never retreats.
  function watchPunch(f, m) {
    if (f.kind !== 'paper') return;
    if (f.a) {
      if (m.swing !== f.a) {
        m.swing = f.a;
        m.prior = alley09.lastHit;
        m.step = null;
      }
    } else if (m.swing) {
      const a = m.swing;
      m.swing = null;
      if (!a.did || a.t < a.dur || m.prior !== alley09.lastHit || !mobile(f)) return;
      const side = sign(f.x - player.x) || -f.dir;
      const lane = laneRoom(f, -m.lane) > 40 ? -m.lane : m.lane;
      m.step = { at:live, x:f.x + side * 57, y:f.y + lane * 27 };
      if (!softMotion) dust(f.x, f.y, -side, '#b79a71', 4);
      cue23('step', .17, .81);
    }
  }

  // A landing or rope break splits the neighbours. A loaded rack is still
  // holding the weight: its shock belongs to the cut, not the catch.
  // Never touch the captive or anyone already showing a committed attack.
  function scatterAt(victim, cut) {
    const x = cut ? streetRack.x : victim.x;
    const y = cut ? streetRack.y : victim.y;
    let count = 0;
    for (const f of foes) {
      if (f === victim || !ordinary(f) || !mobile(f) || f.a ||
          abs(f.x - x) > (cut ? 440 : 330) || abs(f.y - y) > 165) continue;
      const m = plans(f);
      const side = sign(f.x - x) || -f.dir;
      const lane = laneRoom(f, side) > 46 ? side : -side;
      m.shock = { at:live, until:live + (cut ? .86 : .61), cut, side,
        x:f.x + side * (cut ? 72 : 47), y:f.y + lane * (cut ? 49 : 34) };
      m.planted = 0;
      m.step = null;
      if (arc?.f === f) arc = null;
      if (point === f) point = null;
      count++;
    }
    if (count) {
      flankAfter = live + .76;
      cue23('cloth', .22, cut ? .72 : .94);
    }
  }

  function observe() {
    for (const f of foes) {
      if (f.boss) continue;
      const m = plans(f);
      watchPunch(f, m);
      if (m.throw && !f.flight && (f.knock > 0 || f.embed || f.dying)) {
        if (!(f.embed && f.crater?.streetRack)) scatterAt(f, false);
        if (ordinary(f) && !f.embed) m.hit = {at:live, d:m.throw.d, heavy:true, kind:'slam'};
      }
      m.throw = f.flight;
      if (f.held || f.flight || f.embed) m.hit = null;
      if (!mobile(f)) {
        m.shock = m.step = null;
        m.planted = 0;
      }
    }
    const cut = !!streetScenery.state?.cut;
    if (cut && !ropeCut) scatterAt(null, true);
    ropeCut = cut;
  }

  function react(f, a, d, loss) {
    if (!ordinary(f) || !(loss > 0) || f.held || f.flight || f.embed || f.exit21) return;
    const m = plans(f);
    m.step = m.shock = null;
    m.hit = {at:live, d:sign(d) || f.recoil || -f.dir, heavy:f.knock > 0 || loss >= 24,
      kind:a?.kind, low:a?.leg || a?.kind === 'sweepkick'};
  }

  // One fixed route per crossing. Keep the outside lane until the rear foot
  // is clear. If the player cuts it off, abort instead of snapping across.
  function planArc(group, p, chief) {
    if (arc) {
      const { f, side, lane, until } = arc;
      if (!group.includes(f) || f.a || live >= until || room(p, side) < 96 ||
          (f.x - p.x) * side >= 68 || laneRoom(p, lane) < 44) {
        if (group.includes(f) && (f.x - p.x) * side >= 68) plans(f).flank = live + 1.15;
        arc = null;
        flankAfter = live + .84;
      }
    }
    if (arc || live < flankAfter || group.length < 2) return;
    const f = group.find(g => g.kind === 'shade' && !g.a && g !== point && plans(g).rest <= live);
    if (!f) return;
    const side = -plans(f).side;
    if (room(p, side) < 124 || group.some(g => g !== f && plans(g).side === side) ||
        (chief && (chief.x - p.x) * side > 0)) return;
    const startLane = sign(f.y - p.y);
    const lane = startLane && laneRoom(p, startLane) >= 55 ? startLane : wideLane(p);
    arc = { f, side, lane, until: live + Math.min(5.2, 2.45 + abs(f.x - p.x) / 118) };
  }

  // Give the nearest ready fighter a short commitment. A new arrival may
  // take over a long pursuit, but one sidestep will not reshuffle the queue.
  function choose(group, p, chief) {
    const score = f => {
      const m = plans(f);
      const travel = Math.hypot(Math.max(0, abs(f.x - p.x) - reach(f)), 1.18 * abs(f.y - p.y));
      const spent = Math.max(0, 3.65 - (live - m.last));
      const approach = Math.max(travel, Math.max(f.cd, m.rest - live, 0) * 90);
      const screened = chief && (chief.x - p.x) * m.side > 0 && abs(chief.x - p.x) < 165;
      const role = m.flank > live ? -36 : f.kind === 'shade' ? 47 : f.kind === 'stick' ? 23 : 0;
      return approach + (screened ? 46 : 0) + spent * 38 + role;
    };
    let best = null;
    for (const f of group) {
      if (f === arc?.f) continue;
      if (!best || score(f) < score(best)) best = f;
    }
    if (point && best && score(point) < score(best) + (live < lease ? 145 : 8)) return;
    if (point !== best) {
      point = best;
      lease = live + .74;
    }
  }

  function chiefBusy(chief, p) {
    if (!chief) return false;
    return chief.a || chief.reply || chief.cover > live || chief.roll || chief.opening > live ||
      (mobile(chief) && chief.cd < .09 && live >= streetBattle.state.nextTell &&
       abs(chief.x - p.x) < 147 && abs(chief.y - p.y) < 21);
  }

  function tick() {
    const p = player, grip = adventureGrip.grip;
    observe();
    const group = foes.filter(f => ordinary(f) && mobile(f));
    const ready = group.filter(f => {
      const m = plans(f);
      return !(live < m.shock?.until || live < m.step?.at + .42);
    });
    if (!group.length) {
      if (point) scatter(point, .36);
      arc = null;
      return;
    }
    const chief = foes.find(f => alive(f) && f.rank === 'elite');
    if (committed && !committed.a) yieldPoint(committed, .12);
    if (point && !ready.includes(point)) scatter(point, .38);
    for (const f of group) {
      const m = plans(f);
      if (!m.side || abs(f.x - p.x) > 16) m.side = sign(f.x - p.x) || -f.dir;
      if (!m.lane || laneRoom(p, m.lane) < 28) m.lane = wideLane(p);
      if (f.a) point = committed = f;
    }
    if (chiefBusy(chief, p)) giveWay = live + .10;
    if (chief && committed) reserveTell();
    if (arc && !foes.some(f => f !== arc.f && ordinary(f) && alive(f))) arc = null;
    planArc(ready, p, chief);
    if (!committed) {
      if (live < giveWay || live < regroup) point = null;
      else if (grip && ready.some(f => f.kind === 'stick')) point = ready.find(f => f.kind === 'stick');
      else choose(ready, p, chief);
    }
    for (const f of group) {
      const m = plans(f);
      m.frame = live;
      if (f !== point || f.a) m.planted = 0;
      if (f.a) continue;
      m.covering = false;
      if (live < m.shock?.until) {
        const s = m.shock;
        m.x = s.x; m.y = s.y;
        m.speed = live - s.at < .25 ? 184 : 82;
      } else if (live < m.step?.at + .42) {
        m.x = m.step.x; m.y = m.step.y;
        m.speed = live - m.step.at < .29 ? 178 : 77;
      } else if (room(p, m.side) < 25) {
        // If a dash swaps sides at the wall, step out in depth first.
        m.x = abs(f.y - p.y) < 40 ? f.x : p.x - m.side * 70;
        m.y = p.y + wideLane(p) * 58;
        m.speed = 104;
      } else if (f === arc?.f) {
        const { side, lane } = arc;
        const crossed = (f.x - p.x) * side;
        const clear = (f.y - p.y) * lane >= 40;
        // If the player cuts across, hold horizontal position until clear.
        m.x = p.x + side * (clear || crossed > 48 ? 108 : Math.max(crossed, -126));
        // Cut inward on the first step, then sweep around the far shoulder.
        m.y = p.y + lane * (crossed < -202 ? 9 : 57);
        m.speed = 164;
      } else if (f.kind === 'stick' && live >= giveWay && live >= regroup &&
          ((grip && grip.age < .77) || (point?.kind === 'paper' && point.a && point.a.t > .18))) {
        const lane = arc && laneRoom(p, -arc.lane) > 41 ? -arc.lane : m.lane;
        m.covering = true;
        m.x = p.x + m.side * (grip ? 105 : 127);
        m.y = p.y + lane * 46;
        m.speed = 125;
      } else if (live < m.step?.at + 1.30 && live >= giveWay && live >= regroup) {
        // Re-enter on the outside of the pole, leaving its painted line clear.
        m.x = p.x + m.side * (f === point ? 47 : 63);
        m.y = p.y + (f === point ? 0 : m.lane * 39);
        m.speed = 137;
      } else if (f === point) {
        const pole = f.kind === 'stick', shade = f.kind === 'shade';
        const near = shade ? 67 : pole ? 59 : 36;
        const waiting = pole && f.cd > .18;
        const target = waiting ? 134 : clamp(abs(f.x - p.x), near, m.flank > live ? 76 : reach(f) - 7);
        m.x = p.x + m.side * target;
        m.y = p.y + (waiting ? m.lane * 14 : 0);
        m.speed = m.flank > live ? 161 : shade ? 122 : 106;
      } else {
        const out = live < regroup || m.rest > live;
        const far = f.kind === 'shade';
        const same = point && plans(point).side === m.side;
        let space = far ? 188 : f.kind === 'stick' ? 145 : 103;
        if (same) space = Math.max(space, abs(point.x - p.x) + 60);
        // When the runner is already behind the player the pole can cover
        // the front at its own tip, ready to take the next turn.
        else if (point?.kind === 'shade' && f.kind === 'stick') space = 109;
        if (live < giveWay) {
          const crowded = group.some(g => g !== f && plans(g).side === m.side);
          space = far ? (crowded ? 176 : 133) : reach(f) + 60;
        }
        else if (m.flank > live) space = 148;
        if (out) space += 35;
        const lane = arc && m.rest <= live && laneRoom(p, -arc.lane) > 32 ? -arc.lane : m.lane;
        const peel = m.rest > live && abs(f.y - p.y) < 34;
        m.x = peel ? f.x + m.side * 13 : p.x + m.side * space;
        m.y = p.y + lane * (out ? 55 : live < giveWay ? 44 : far ? 42 : 16);
        m.speed = out ? 120 : abs(f.x - p.x) > 168 ? 117 : 83;
        // Steer only the waiting partner out of an occupied shoulder. No
        // physical push, and no rerouting a hit, a throw or a wind-up.
        const near = foes.find(g => g !== f && mobile(g) && (g === point || g === chief || g.id < f.id) &&
          abs(g.x - f.x) < 52 && abs(g.y - f.y) < 42);
        if (near) {
          const away = sign(f.y - near.y) || lane;
          const free = laneRoom(near, away) > 33 ? away : -away;
          if ((m.y - near.y) * free < 37) m.y = near.y + free * 37;
        }
      }
    }
  }

  // A short reservation, renewed only while the host actually runs the swing.
  // Never shorten the teacher's lock or replicate a move's timing table.
  function reserveTell() {
    streetBattle.state.nextTell = Math.max(streetBattle.state.nextTell, live + .065);
  }

  function grunt(f, p, dt) {
    if (!ordinary(f) || f.a) return false;
    const m = plans(f);
    // Physics may just have released a stun/landing in this very enemy() call.
    if (!mobile(f) || m.frame !== live) return true;
    // The line falters before it scatters. The player can still drive the
    // front body into a real second target during this short hesitation.
    if (live < regroup - .11 && f !== arc?.f && !(live < m.shock?.until)) return true;
    const dx = p.x - f.x, dy = p.y - f.y;
    // Use the same centre dead zone for steering and facing. A close pass
    // must not flip the pose twice before the runner has actually crossed.
    if (f.dir !== -m.side) m.planted = 0;
    f.dir = -m.side;
    // Native shoulder separation can move a rescuer a few units while
    // planting. Enter farther inside his reach before granting the turn.
    const rescuing = f.kind === 'stick' && adventureGrip.grip;
    const range = m.flank > live ? 91 : reach(f) - (rescuing && !m.planted ? 5 : 0);
    const screen = proj(f.x, f.y);
    // Leave room for the first grip sequence and free throws. Aiming at
    // the rope lets an escort close in and risk the player's follow-up.
    // Standing still with a captive eventually gives the pole a rescue turn.
    if (f === point && !(adventureGrip.grip?.age < 1.04) && !foes.some(g => g.flight && !g.flight.streetRack) &&
        room(p, m.side) >= 25 && screen >= 20 && screen <= 940 &&
        abs(dx) <= range && abs(dx) >= 19 && abs(dy) <= (rescuing && m.planted ? 17 : 13) &&
        f.cd <= 0 && live >= next && live >= m.rest && p.hp > 0 && p.stun <= 0 &&
        !foes.some(g => g.a && alive(g)) && live >= streetBattle.state.nextTell) {
      m.planted += dt;
      if (m.planted >= (m.flank > live ? .05 : .12)) {
        // Reserve the shared tell slot for the committed attack, so an elite
        // later in this same enemy loop cannot start an overlapping form.
        if (foes.some(g => g.rank === 'elite' && alive(g))) reserveTell();
        m.planted = 0;
        return false;
      }
      return true;
    }
    m.planted = 0;
    const x = clamp(m.x, walkEdge, scene.width - walkEdge) - f.x;
    const y = clamp(m.y, scene.min + 3, 499) - f.y;
    const length = Math.hypot(x, y / .81);
    if (length > 3) {
      const scale = Math.min(1, dt * m.speed / length);
      f.x += x * scale;
      f.y += y * scale;
      f.walk += dt * m.speed * .105;
      f.walking = true;
    }
    return true;
  }
  // All registrations are local to the feet, after camera/depth transforms.
  // Leave the paired drawings, airborne throw and wall exits to adventureGrip.
  function pose(f) {
    if (!ordinary(f) || !alive(f) || f.held || f.flight || f.embed || f.exit21 ||
        f.returnLane > 0 || f.a || f.cargo) return false;
    const m = memory.get(f);
    if (!m) return false;
    // The impact freeze may precede the next planning tick by several frames.
    const hit = m.throw && f.knock > 0 ? {at:live, d:m.throw.d, heavy:true, kind:'slam'} : m.hit;
    if (hit && live - hit.at < .64 && (f.stun > 0 || f.knock > 0 || f.z > 0)) {
      drawBlow(f, hit);
      return true;
    }
    if (!mobile(f) || f.reacting) return false;
    const startled = live < m.shock?.until;
    const retreat = live < m.step?.at + .42;
    const rush = f.walking && live < m.step?.at + 1.30;
    const runner = f.walking && (f === arc?.f || live < m.flank);
    if (!startled && !retreat && !rush && !runner && !m.covering) return false;
    const row = rowA2(f), scale = sizeA2(f);
    const foot = Math.sin(f.walk);
    const d = runner && f === arc?.f ? arc.side : f.dir;
    c.save();
    c.scale(d, 1);
    if (startled) {
      const t = live - m.shock.at;
      if (t < .19) {
        if (!softMotion) c.rotate(.13 * m.shock.side * d * Math.sin(t * 16));
        stamp('masks', row * 4 + 3, scale * .96, 1, 7);
      } else stamp('duel', row * 4, scale, 1, 7);
    } else if (retreat) {
      const t = (live - m.step.at) / .42;
      if (!softMotion) c.rotate(-.11 * Math.sin(t * Math.PI));
      stamp(t < .55 ? 'masks' : 'duel', 0, scale, 1, 7);
    } else if (m.covering) {
      if (!softMotion) c.rotate(-.045 * foot);
      stamp('duel', 4, scale, 1, 7);
    } else {
      if (!softMotion) c.translate(0, -3 * abs(foot));
      stamp(foot > 0 ? 'duel' : 'masks', row * 4 + 1, scale, 1, 7);
    }
    c.restore();
    return true;
  }

  function drawBlow(f, hit) {
    const row = rowA2(f), scale = sizeA2(f), d = hit.d;
    const age = live - hit.at;
    const q = clamp(age / .25, 0, 1);
    const bend = softMotion ? 0 : Math.sin(Math.PI * Math.sqrt(q));
    const kind = f.reacting?.kind || hit.kind;
    c.save();
    c.translate(0, -f.z);
    if (f.knock > 0 && f.z < 1 && f.vz <= 0) {
      // The ground contact is the actual physical landing, including bounces.
      c.translate(0, softMotion ? 0 : -Math.max(0, f.landed) * 28);
      stamp('duel', row * 4 + 3, scale, -d, 1);
    } else if (f.z > 1 || f.vz > 0) {
      if (kind === 'slam' || (f.knock > 0 && f.vz < -50)) {
        c.scale(d, 1);
        foe22(f, 3, 0, -49, softMotion ? 0 : clamp(-f.vz / 640, -.22, .45));
      } else {
        c.scale(-d, 1);
        c.rotate(-.24 * bend);
        stamp('duel', row * 4 + 2, scale, 1, 7);
      }
    } else if (kind === 'gut' || kind === 'jab2' || (hit.low && !hit.heavy)) {
      c.scale(d, 1);
      foe22(f, 0, 0, 0, -.09 * bend);
    } else {
      c.scale(-d, 1);
      c.rotate(-(hit.heavy ? .32 : .16) * bend);
      stamp('masks', row * 4 + 3, scale * .96, 1, 7);
    }
    c.restore();
  }

  return { reset, tick, grunt, before, after, pose, react };
})();
