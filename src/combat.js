function gain(n) {
  let p = player;
  if (Math.floor(p.qi / 100) < Math.floor(Math.min(200, p.qi + n) / 100)) {
    tone(990, 0.32);
    note('气满一格 · 按住 L 再按拳或腿', 1.65);
  }
  p.qi = Math.min(200, p.qi + n);
}
function reward(a) {
  if (!a || a.given || a.falls.size < 3) return;
  a.given = true;
  let n = a.falls.size,
    k = n >= 5 ? 2 : 1,
    coins = 10 * Math.min(3, n - 2);
  settle('一招' + n + '倒', 0, 8 + 2 * n, 0);
  db.record = Math.max(db.record, n);
  spawnFoodDrop(player.x - 18, player.y, n === 3 ? 1 : 0, k);
  spawnFoodDrop(player.x + 18, player.y, 2, k);
  spawnYuanbao(player.x, player.y - 8, coins + SEAL_YUAN, 3);
  chime();
  freeze = Math.max(0.095, freeze);
  burst(player.x, player.y - 70, '#ffd56c', 32, 220);
  note(
    (rewardBanner === 'short' ? '连倒！' : '一招 ' + n + ' 倒！') +
      '  ' +
      (n === 3 ? '面窝' : '热干面') +
      ' + 冰豆浆 ×' +
      k +
      ' 掉在地上',
    3.8
  );
  write();
}
function xp(f) {
  heroDefeat(f);
}
function kill(f, byTraffic = false) {
  if (f.kind === 'crane') effects = effects.filter(e => e.type !== 'feather');
  f.dying = f.boss ? 0.96 : 0.72;
  f.a = null;
  dead++;
  // Keep knockout physics alive past the contact frame. Never count a landing as a second hit.
  if (f.z < 1 && f.vz < 18) {
    f.vz = f.boss ? 156 : 194;
    f.z = 0.1;
  }
  if (abs(f.vx) < 100) f.vx = (f.recoil || sign(f.x - player.x) || player.dir) * (f.boss ? 118 : 220);
  f.knock = f.dying;
  f.lastBody = true;
  burst(f.x, f.y - 43, '#ffecb7', 18);
  if(wards08.training())return;
  wards08.downed(f,byTraffic);
  if (!byTraffic && !journey93.active) xp(f);
  if (isTower()) {
    tKills++;
    if (f.kind === 'crane') {
      db.feather = true;
      own(4);
      phase = 'quiet';
      pending = 'heaven';
    }
  } else if (f.kind === 'cutter') {
    db.victory = true;
    phase = 'street';
    pending = 'win';
  } else if (!byTraffic) {
    db.streetKills++;
    db.storyKill++;
    if (db.storyKill % 3 === 0) givePage();
  }
  write();
}
function hurtF(f, dmg, a, force, up = 0, kd = false, dx = player.dir) {
  if (a && live < f.patrolSafe) return;
  if (adventureGrip) {
    if (f.embed && !f.dying && a?.kind === 'beam') return smashA2(f, a);
    if (f.held || f.flight || f.embed) return;
    f.exit21 = null;
    if (rowA2(f) != null && !f.spar) bruise21(f, a, dx, kd);
  }
  const beat = a?.lastBeat;
  applyDamage(f, dmg, a, force, up, kd, dx);
  if (!a?.schoolArt && !a?.fist10 && adventureGrip && a?.lastBeat !== beat) hitSound23(a);
}
function applyDamage(f, dmg, a, force, up = 0, kd = false, dx = player.dir) {
  if (f.dying || f.hp <= 0) return;
  const airHit = f.z > 8 || up > 300;
  if (a) {
    dmg = Math.round(dmg * traitDamage(a));
    if (dmg > 0 && !f.spar && !f.schoolDummy && !dojo) onMasterHit(a, f, Math.min(dmg, f.hp));
    windImpact(f, a, dx);
  }
  if (a) impact(f, a, dx, airHit);
  if (f.spar) {
    f.hp = f.max;
    dojoHit(a, dmg);
  }
  if (f.cargo && dmg > 0) streetCargo.drop(f);
  f.hp = Math.max(0, f.hp - dmg);
  if (a) trafficPatrol.contact(f,player);
  f.glow = 0.105;
  let armor = f.boss && f.a;
  f.recoil = dx;
  if (!armor) {
    f.a = null;
    f.stun = f.boss ? 0.105 : kd ? 0.57 : 0.27;
    f.vx = dx * force * (f.boss ? 0.15 : 1);
    f.cd = Math.max(f.cd, 0.33);
    if (!f.boss && up) {
      f.vz = up;
      f.z += 0.1;
    }
    if (kd && !f.boss) {
      f.knock = 0.5;
      f.fallSound = true;
      f.wallKick = !!a && force >= 350;
      f.fallDir = dx;
    }
  }
  if (streetStall.active) streetStall.hit(f, a, force, up, kd, dx);
  if (!a?.schoolArt) {
    hitFigures(f, a, dmg);
    if (!a?.fist10) {
      burst(f.x, f.y - 47 - f.z, a?.qi ? '#ffce78' : '#fff1c1', 10);
      tone(a?.qi ? 154 : 128, 0.15, 'triangle', 0.38, 34);
      tone(460, 0.075, 'sawtooth', 0.09, 80);
    }
  }
  if (a) {
    chain = chainTime > 0 ? chain + 1 : 1;
    chainTime = linkTime();
    if (!dojo && !f.schoolDummy) adventureGrip?.street?.hit();
    onChainHit(a, f);
    if (!a.schoolArt && !a.fist10) {
      shake = Math.max(shake, a.qi ? 5 : 2);
      freeze = Math.max(freeze, a.qi ? 0.065 : 0.03);
    }
    if (airHit && a.normal && !f.boss) {
      a.linked = true;
      if (a.kind === 'airJ' || a.kind === 'airK') {
        player.airUsed = player.airCount >= 3;
        player.vz = player.airCount < 3 ? (db.inner === 1 ? 139 : 112) : Math.min(player.vz, -54);
        labels = labels.filter((l) => !String(l.s).startsWith('追空 ×'));
        flash(
          f.x + player.dir * 42,
          f.y - f.z - 132,
          player.airCount >= 3 ? '落雁' : '追空 ×' + player.airCount,
          jade,
          14
        );
      }
    }
    if (!a.paid && a.normal) {
      a.paid = true;
      if (!dojo)
        gain(Math.round((a.leg ? 16 : 12) * (1 + 0.05 * tune(4))) + (!a.leg && has(7) ? 5 + markRank(7) * 2 : 0));
      if (!dojo) gain(9);
    }
    if (!f.hp || (kd && !f.boss)) a.falls.add(f.id);
    // A wave can reach a third body after the casting animation has ended.
    if (a.schoolArt && a !== player.a) adventureGrip.arts.settle(a);
  }
  if (!f.hp) {
    if (a) {
      f.recoil = dx;
      f.wallKick = force >= 350;
      f.fallDir = dx;
    }
    kill(f, !a);
  }
}
// Single-attack totals replace old ticks over the same target. Detailed mode preserves each number.
function hitFigures(f, a, dmg) {
  let total = dmg;
  const prior = !db.guidance && a && labels.find((l) => l.target === f.id && l.source === a);
  if (prior) {
    total += prior.sum;
    labels.splice(labels.indexOf(prior), 1);
  }
  const body = f.boss ? 149 : 105;
  flash(f.x + rand(-6, 6), f.y - f.z - body, '−' + total, a?.qi ? '#ffda82' : '#fff4cd', a?.qi ? 19 : 15);
  Object.assign(labels.at(-1), { target: f.id, source: a, sum: total });
}
function hurtP(raw, from, car = false, tier = 0) {
  let p = player;
  if (p.hp <= 0 || p.guard > 0 || (!car && trafficLife.blocked())) return;
  if (p.a?.kind === 'parry' && !car && p.a.t < 0.51) {
    attack('riposte');
    p.guard = 0.55;
    gain(22);
    note('听劲 · 借力反击  +22 气', 1.2);
    chime();
    return;
  }
  if (streetStall.active && furniture71.injury(p, from, car)) return;
  let dmg = Math.min(p.hp, Math.max(1, Math.round(raw * [1, 1.1, 1.22][tier] * (1 - 0.03 * tune(3)))));
  p.hp -= dmg;
  if (p.cargo) streetCargo.drop(p);
  if (!car) trafficPatrol.contact(p,trafficLife.source);
  adventureGrip?.injury(car, from);
  p.wind = null;
  if (race) {
    race.t += 1.5;
    flash(p.x, p.y - 143, '面凉了些　+1.5 秒', gold, 14);
  }
  gain(Math.min(20, dmg * 2) + (has(lensID + 1) ? (p.hp < maxHp() / 2 ? 10 : 5) : 0));
  p.guard = has(2) ? 1.35 + 0.15 * markRank(2) : 0.75;
  p.stun = 0.21;
  p.glow = 0.13;
  p.vx = sign(p.x - from || 1) * 210;
  if (p.a && !p.a.ranged && p.a.kind !== 'wave') reward(p.a);
  p.a = null;
  p.combo = 0;
  chainTime = 0;
  shake = 5;
  kickCam(sign(p.x - from) || 1, 4, 0.11);
  noiseLayer(0.12, 725, 0.19);
  tone(161, 0.21, 'sawtooth', 0.18, 49);
  flash(p.x, p.y - 106, '−' + dmg, '#ff907a', 21);
  burst(p.x, p.y - 44, '#ff7755');
  if (!p.hp) {
    pending = null;
    lose();
  }
}
function act(k, buffered = false) {
  let p = player;
  if (mode !== 'play' || !p.hp || p.stun > 0) return false;
  let a = p.a,
    air = p.z > 0 && !p.stand;
  if (p.qiHold && ['KeyJ', 'KeyK'].includes(k) && (!a || a.kind === 'parry' || p.qiHold.charge)) {
    if (a?.kind === 'parry') p.a = a = null;
    if (p.qiHold.charge) endQiHold(p);
  }
  const counter = hasWind(p) && ['KeyJ', 'KeyK'].includes(k) && !(buffered || down.KeyL || heldQi || p.qiHold);
  if (counter && (!a || (a.evasion && a.t >= 0.14)) && windFollow(p, k)) return true;
  const hitCancel =
    a?.hit.size &&
    ((a.kind === 'forge' && a.t * a.rate >= 0.229 && air && ['KeyJ', 'KeyK'].includes(k)) ||
      (a.kind === 'twist' && a.t * a.rate >= 0.23 && k === 'Space') ||
      (a.kind === 'launch' && k === 'Space' && a.t >= a.wind + 0.018));
  let can = hitCancel || (a && a.normal && (a.t >= a.wind + 0.046 || (a.hit.size && a.t >= a.wind + 0.022)));
  if (a && !can && !(a.kind === 'forge' && a.hit.size && a.t * a.rate > 0.205 && air && ['KeyJ', 'KeyK'].includes(k)))
    return false;
  if(a?.fist10&&!hitCancel&&!buffered&&!down.KeyL&&['KeyJ','KeyK'].includes(k)&&a.t<a.wind+(a.fist10.n===2?.106:a.fist10.sounded?.057:.071))return false;
  if (p.wind) p.wind = null;
  if (a?.kind === 'forge') reward(a);
  if (can && a) reward(a);
  if (k === 'Space') {
    if (a?.kind === 'twist' && hitCancel && p.z < 30) {
      air = false;
      p.z = 0;
    }
    if (air) return true;
    p.stand = null;
    dust(p.x, p.y, p.dir, '#eec28b', 6);
    p.vz = jumpSpeed();
    if (dojo && dojo.stage === 3 && foes[0]?.z > 0) dojo.stage = 4;
    p.airCount = 0;
    p.airStep = false;
    p.z += 0.1;
    p.a = null;
    p.airUsed = false;
    tone(220, 0.15, 'triangle', 0.1, 540);
    return true;
  }
  if (k === 'KeyL') return startQiKey();
  if (k === 'KeyI' || k === 'KeyU') return true;
  if (air && p.airUsed) return true;
  let leg = k === 'KeyK',
    use = buffered || down.KeyL || heldQi || !!p.qiHold;
  if (air) {
    p.airUsed = true;
    p.airCount = (p.airCount || 0) + 1;
  }
  const s = leg ? 3 : 2;
  const need = moveKeys[s][equippedIndex(s)] === 'craneKick' ? 200 : 100;
  if (use && !air && (dojo || p.qi >= need)) {
    let n = equippedIndex(s);
    if (!dojo) p.qi -= qiBill() + need - 100;
    const kind = moveKeys[s][n];
    if (!adventureGrip?.arts?.start(p,kind)) attack(kind);
    p.combo = 0;
    endQiHold(p);
  } else {
    if (use && !air) note(need === 200 ? '九渡归鹤需要两格气　·　这次用普通腿法' : '气不足 100，改用普通拳脚', 1.15);
    if (clock - p.last > 0.72) p.combo = 0;
    let name = air
      ? leg
        ? 'airK'
        : 'airJ'
      : leg
        ? p.combo === 2
          ? 'launch'
          : 'kick'
        : p.combo === 1
          ? 'jab2'
          : 'jab';
    const third = name === 'jab' && p.combo === 2 && adventureGrip?.school?.enabled();
    if (third) name = 'hammer';
    p.combo = name === 'jab' ? 1 : name === 'jab2' ? 2 : 0;
    p.last = clock;
    if (name === 'jab' && equippedIndex(0) === 1) name = 'hammer';
    if (name === 'kick' && equippedIndex(1) === 1) name = 'backheel';
    attack(name);
    if (third) p.a.heavyA = true;
  forms10.take(p,p.a,a);
  }
  return true;
}
const holdSkillCd = { dodge: 0.8, parry: 1.15, grab: 0.82, blink: 0.52, still: 1.45, mirror: 1.6 };
const shotCd = { orb: 0.37, beam: 0.76, triple: 0.69, sun: 0.49, chord: 0.79, sixRay: 0.92, returning: 0.71 };
function startQiKey(override) {
  let p = player;
  if (mode !== 'play' || !p.hp || p.stun > 0) return false;
  const air = p.z > 0 && !p.stand;
  if (air) {
    if (p.airUsed) return true;
    const n = equippedIndex(4),
      kind = moveKeys[4][n],
      need = 100;
    if (!dojo && p.qi < need) {
      note('气不足 100，空中改用普通拳脚', 1.15);
      return true;
    }
    if (!dojo) p.qi -= qiBill();
    p.airUsed = true;
    attack(kind);
    return true;
  }
  const kind = override || moveKeys[5][equippedIndex(5)];
  if (p.qiHold) return true;
  if (qiCost[kind]) {
    if (p.ranged > 0) return true;
    if (!dojo && p.qi < (adventureGrip?.school?.cost(kind) ?? qiCost[kind])) {
      note('气不足 · 普通近战命中会回气，等待也会恢复', 1.35);
      return true;
    }
    p.qiHold = { t: 0, charge: true, kind };
    return true;
  }
  if (kind === 'parry') {
    if (p.skill > 0) return true;
    p.skill = holdSkillCd.parry;
    lastSpecial = books[5][2][equippedIndex(5)][0];
    p.qiHold = { t: 0, parry: true };
    attack('parry');
    return true;
  }
  if (p.skill > 0 || (kind === 'blink' && air && p.airStep)) return true;
  p.skill = holdSkillCd[kind] || 0.8;
  lastSpecial = books[5][2][equippedIndex(5)][0];
  if (kind === 'blink' && p.z > 0 && !p.stand) {
    p.vz = 231;
    p.airStep = true;
    p.airUsed = false;
  }
  attack(kind);
  return true;
}
function fireCharge(p) {
  const kind = p.qiHold?.kind;
  const held = p.qiHold?.t || 0;
  const elapsed = p.qiHold?.since != null ? performance.now() - p.qiHold.since : null;
  endQiHold(p);
  if (!kind) return;
  if (!dojo && p.qi < (adventureGrip?.school?.cost(kind) ?? qiCost[kind])) {
    note('气不足，这一发没有打出去', 1.2);
    return;
  }
  if (!dojo) p.qi -= adventureGrip?.school?.cost(kind) ?? qiCost[kind];
  p.ranged = shotCd[kind] || 0.37;
  attack(kind);
  if (player.a) player.a.base = Math.round(player.a.base * (1 + Math.min(1.2, Math.max(0, held - 0.12)) * 0.45));
  if (elapsed != null) adventureGrip.school.charge(p, elapsed);
  tone(650, 0.32, 'triangle', 0.19, 125);
}
function endQiHold(p = player) {
  if (!p) return;
  if (p.a?.kind === 'parry') p.a = null;
  p.qiHold = null;
  heldQi = false;
  $('tL')?.classList.remove('active');
}
function tickQiHold(p, dt) {
  adventureGrip?.hold(p);
  if (!p?.qiHold) return;
  if (!dojo && p.qiHold.since == null) p.qi = Math.max(0, p.qi - QI_DRAIN * dt);
  p.qiHold.t += dt;
  const holding = !!(down.KeyL || heldQi);
  if (p.qi <= 0 && !dojo) {
    if (p.qiHold.charge) note('气不够，蓄力散了', 1.1);
    endQiHold(p);
    return;
  }
  if (p.qiHold.charge) {
    if (!holding) fireCharge(p);
    return;
  }
  if (p.qiHold.parry) {
    if (p.a?.kind === 'parry') p.a.dur = Math.max(p.a.dur, p.a.t + 0.08);
    if (!holding || p.qiHold.t >= QI_HOLD) endQiHold(p);
  }
}
const data = {
  staff: [0.11, 0.61, 143, 45, 24],
  twin: [0.055, 0.52, 126, 58, 24],
  blink: [0, 0.212, 0, 0, 0],
  chord: [0.1, 0.47, 0, 45, 12],
  elbow: [0.065, 0.36, 75, 38, 39],
  shoulder: [0.12, 0.53, 107, 58, 48],
  rider: [0.045, 0.49, 117, 50, 30],
  hammer: [0.09, 0.33, 93, 31, 16],
  round: [0.1, 0.32, 77, 39, 14],
  backheel: [0.125, 0.39, 98, 39, 17],
  sweepkick: [0.17, 0.5, 109, 35, 14],
  orb: [0.065, 0.29, 0, 28, 18],
  beam: [0.14, 0.49, 0, 52, 35],
  triple: [0.11, 0.4, 0, 23, 15],
  jab: [0.065, 0.255, 71, 26, 10],
  jab2: [0.077, 0.265, 81, 27, 12],
  kick: [0.103, 0.332, 99, 29, 16],
  launch: [0.089, 0.37, 97, 32, 14],
  airJ: [0.055, 0.265, 81, 28, 13],
  airK: [0.062, 0.313, 105, 34, 17],
  drive: [0.095, 0.44, 113, 42, 39],
  wave: [0.135, 0.49, 0, 43, 33],
  spin: [0.102, 0.52, 127, 59, 32],
  twist: [0.14, 0.47, 110, 76, 27],
  slam: [0.1, 0.55, 117, 60, 44],
  meteor: [0.08, 0.54, 145, 54, 38],
  fly: [0.038, 0.43, 108, 39, 34],
  wheel: [0.06, 0.51, 126, 69, 32],
  dodge: [0, 0.295, 0, 0, 0],
  parry: [0, 0.64, 0, 0, 0],
  riposte: [0.02, 0.37, 122, 61, 38],
  grab: [0.065, 0.55, 73, 30, 27]
};
const legSet = ['twin', 'rider', 'backheel', 'sweepkick', 'kick', 'launch', 'airK', 'spin', 'twist', 'fly', 'wheel'],
  normals = ['hammer', 'backheel', 'jab', 'jab2', 'kick', 'launch', 'airJ', 'airK'],
  sweep = ['round', 'backheel', 'spin', 'twist', 'wheel', 'slam', 'meteor', 'riposte'];
function attack(kind) {
  let p = player,
    [wind, dur, reach, width, base] = data[kind],
    leg = legSet.includes(kind),
    normal = normals.includes(kind),
    ranged = rangedKeys.includes(kind),
    qi =
      !ranged &&
      !normal &&
      !['blink', 'dodge', 'parry', 'riposte', 'grab', 'still', 'mirror'].includes(kind),
    rate = normal || qi ? (adventureGrip?.school?.enabled() ? Math.min(speed(), 1.24) : speed()) : 1;
  if (kind === 'airJ' || kind === 'airK') {
    const prey = foes.find(
      (f) => !f.boss && !f.dying && f.z > 2 && abs(f.y - p.y) < 36 && (f.x - p.x) * p.dir >= 0 && abs(f.x - p.x) < 121
    );
    if (prey) {
      p.x += p.dir * clamp(abs(prey.x - p.x) - 48, 0, 24);
      p.y += clamp(prey.y - p.y, -9, 9);
    }
  }
  if (kind === 'thunder') base += Math.round(p.z * 0.19);
  if (kind === 'rider') base += Math.round(p.z * 0.43);
  p.a = {
    kind,
    ranged,
    wind: wind / rate,
    dur: dur / rate,
    t: 0,
    reach,
    width,
    base,
    normal,
    qi,
    leg,
    hit: new Set(),
    falls: new Set(),
    dir: p.dir,
    paid: false,
    rate
  };
  if (normal && !dojo && !lake) {
    db.traces.push(kind);
    if (db.traces.length > 3) db.traces.shift();
  }
  if (kind === 'mirror') {
    const k = db.traces.at(-1) || 'jab';
    p.a.leg = legSet.includes(k);
    p.a.origin = { x: p.x, y: p.y, d: p.dir, k };
    p.guard = Math.max(0.245, p.guard);
    skillSeal('照影回身', kind);
    pluck(329.63);
  }
  attackSound(p.a);
  if (kind === 'dodge' || kind === 'blink') readWind(p, p.a);
  if (kind === 'blink') {
    p.guard = Math.max(p.guard, 0.29);
    tone(219, 0.23, 'triangle', 0.16, 886);
  }
  if (kind === 'dodge') {
    p.guard = Math.max(p.guard, 0.31);
    tone(380, 0.23, 'triangle', 0.13, 65);
  }
  if (qi) {
    tone(115, 0.3, 'sawtooth', 0.12, 610);
    p.guard = Math.max(p.guard, 0.21);
    let s = moveKeys.findIndex((keys) => keys.includes(kind));
    skillSeal(books[s][2][moveKeys[s].indexOf(kind)][0], kind);
  } else if (['still', 'sixRay', 'sun'].includes(kind)) {
    let s = moveKeys.findIndex((keys) => keys.includes(kind));
    skillSeal(books[s][2][moveKeys[s].indexOf(kind)][0], kind);
  }
}

function combat(p, a, dt) {
  if (adventureGrip && (a.kind === 'grab' || a.step)) return combatGrip(p, a, dt);
  let k = a.kind,
    t = (a.t += dt),
    d = a.dir;
  if (k === 'mirror') return castMirror(p, a, dt);
  if (k === 'craneKick') craneStep(p, a, dt);
  powerMove(p, a, dt);
  trainedMotion(p, a, dt);
  if (a.evasion) windStep(p, a);
  else if (k === 'blink') {
    p.x += d * 826 * dt;
    trail(p, '#68eed6');
  }
  if (k === 'twin') {
    if (t < 0.29 / a.rate) p.vz = 0;
    let step = t < 0.28 / a.rate ? 377 : 186;
    if (a.caught && !a.again) step = clamp(((a.caught.x - p.x) * d - 42) * 9, 0, 338);
    p.x += d * dt * step * a.rate;
    trail(p, '#ffd779');
  }
  if (k === 'staff' && !a.caught && t >= a.wind && t < 0.21 / a.rate) p.x += d * dt * 231 * a.rate;
  if ((k === 'staff' || k === 'twin') && t >= (k === 'staff' ? 0.315 : 0.23) / a.rate && !a.again) {
    a.again = true;
    a.hit.clear();
    a.base += 6;
    if (k === 'staff') {
      a.reach = 153;
      tone(220, 0.22, 'sawtooth', 0.095, 51);
      burst(p.x + 112 * d, p.y - 21, '#ffcf82', 15, 200);
    }
  }
  if (
    (k === 'blink' || k === 'dodge' || k === 'twin' || k === 'rider' || k === 'shoulder' || k === 'drive') &&
    (!a.ghost || t - a.ghost > 0.042)
  ) {
    a.ghost = t;
    effects.push({ type: 'ghost', t: 0, life: 0.145, x: p.x, y: p.y, z: p.z, pose: pose(p), d });
  }
  if (k === 'dodge' && !a.evasion) {
    p.x += d * 495 * dt;
    trail(p, '#8fdcdd');
  }
  if ((k === 'slam' || k === 'meteor') && p.z > 0) {
    p.vz = -640;
    if (k === 'meteor' && t >= a.wind) p.x += d * 600 * dt;
  }
  if (k === 'shoulder' && t >= a.wind && t < 0.36 / a.rate) p.x += d * 535 * dt * a.rate;
  if (k === 'hammer' && t >= a.wind && t < 0.18) p.x += d * 146 * dt;
  if (k === 'rider') {
    p.vz = -390;
    if (t >= a.wind) p.x += d * 480 * dt;
    trail(p, '#ffb74a');
  }
  if (k === 'fly') {
    p.vz = -250;
    if (t >= a.wind) p.x += d * 410 * dt;
  }
  if (k === 'wheel' && t < 0.27) {
    p.vz = 0;
    p.z = Math.max(p.z, 28);
  }
  if (k === 'drive' && t >= a.wind && t < 0.3 / a.rate) p.x += d * 430 * dt * a.rate;
  if (k === 'twist' && t > 0.13 && t < 0.26) p.z += 125 * dt;
  let active = t >= a.wind && t < a.wind + (a.qi ? 0.255 : 0.109) / a.rate;
  if (['staff', 'twin', 'storm', 'wheelFire', 'gate', 'swallow'].includes(k))
    active = t >= a.wind && t < 0.444 / a.rate;
  if (k === 'craneKick') active = t >= a.wind && t < 0.598 / a.rate;
  if (k === 'slam' || k === 'meteor' || k === 'thunder') active = t >= a.wind && p.z <= 0 && t < a.dur - 0.05;
  if (active && a.base > 0) {
    if (k === 'wave' || a.ranged) {
      if (!a.sent) {
        a.sent = true;
        launchShots(p, a, d);
      }
    } else {
      if (a.qi || k === 'riposte')
        trail(p, school(k) === 'fire' ? '#ffb637' : school(k) === 'bolt' ? '#73daf5' : '#8beaca');
      checkRider(p.x, p.y, p.z, d, a.reach, a.width, sweep.includes(k), a);
      for (let f of foes) {
        if (f.dying || a.hit.has(f.id) || abs(f.y - p.y) > a.width) continue;
        if ((k === 'point' || k === 'still') && a.hit.size) break;
        let diff = f.x - p.x;
        if (
          abs(diff) > a.reach ||
          (!sweep.includes(k) &&
            diff * d < (k === 'rider' || k === 'fly' || k === 'twin' || k === 'staff' ? -32 : -14))
        )
          continue;
        if (!a.qi && abs(f.z - p.z) > (k === 'airJ' ? 101 : 76) && k !== 'airK') continue;
        let launch = k === 'launch' || k === 'twist' || k === 'forge',
          airLink = (k === 'airJ' || k === 'airK') && f.z > 0 && p.airCount < 3;
        let double = ['twin', 'staff', 'storm', 'wheelFire', 'gate', 'swallow', 'craneKick'].includes(k) && !a.again;
        if (double && !a.caught) a.caught = f;
        let kd =
          (!double && a.qi && k !== 'point') || k === 'riposte' || k === 'sweepkick' || (k === 'airK' && !airLink);
        a.hit.add(f.id);
        hurtF(
          f,
          Math.round((a.base + (k === 'elbow' && abs(diff) <= 50 ? 27 : 0)) * (1 + 0.06 * tune(a.leg ? 1 : 0))),
          a,
          k === 'craneKick' && a.again
            ? 655
            : k === 'gate' && a.again
              ? 835
              : k === 'swallow' && a.again
                ? 495
                : k === 'drive'
                  ? 730
                  : k === 'forge'
                    ? 88
                    : double || airLink
                      ? 30
                      : kd
                        ? 370
                        : launch
                          ? 45
                          : 61,
          k === 'craneKick' && a.again
            ? 307
            : k === 'forge'
              ? 492
              : launch
                ? 467
                : airLink
                  ? 199
                  : double
                    ? 132
                    : kd
                      ? 160
                      : 0,
          kd,
          sweep.includes(k) ? sign(diff) || d : d
        );
        if (!f.dying && (k === 'point' || k === 'still')) tapMeridian(f, k);
      }
    }
  }
  if (t >= a.dur) {
    forms10.end(p,a);
  if (k !== 'wave' && !a.ranged) reward(a);
    p.a = null;
  }
}
function trail(p, color) {
  bits.push({
    x: p.x + rand(-19, 19),
    y: p.y - p.z - rand(6, 74),
    vx: -p.dir * 55,
    vy: rand(-66, 12),
    color,
    t: 0.17,
    size: rand(2, 7)
  });
}
function physics(f, dt) {
  let x = f.x;
  f.landed -= dt;
  f.stun -= dt;
  f.glow -= dt;
  f.guard -= dt;
  f.knock -= dt;
  f.cd -= dt;
  f.skill -= dt;
  f.walking = false;
  f.x += f.vx * dt;
  f.vx *= Math.exp(-7 * dt);
  if (f.stand && (!streetCargo.loose(f.stand) || !has(1) || abs(f.x - f.stand.x) > 26 || abs(f.y - f.stand.y) > 18)) {
    f.stand = null;
    f.vz = 0;
  }
  if (f.stand) {
    f.z = 34;
    return;
  }
  if (f.z > 0 || f.vz) {
    let prev = f.z;
    f.vz -= 1260 * dt;
    f.z += f.vz * dt;
    if (f === player && has(1) && prev >= 34 && f.z <= 34 && f.vz < 0 && !isTower()) {
      for (let box of boxes)
        if (streetCargo.loose(box) && abs(f.x - box.x) < 28 && abs(f.y - box.y) < 20) {
          f.stand = box;
          f.z = 34;
          f.vz = 0;
          f.airUsed = false;
          gain(10);
          note('踏云屐 · 借力  +10 气，可再跳', 1.1);
          break;
        }
    }
    if (f.z <= 0) {
      if (f !== player && (f.fallSound || f.lastBody) && f.vz < -112) {
        const heavy = f.lastBody || f.boss;
        dust(f.x, f.y, f.fallDir || -f.dir, '#cfaa7a', heavy ? 13 : 8);
        if (!dojo && (!lastGround || clock - lastGround > 0.084)) {
          tone(heavy ? 112 : 135, 0.16, 'triangle', heavy ? 0.23 : 0.14, 42);
          noiseLayer(0.121, 562, 0.117);
          if (heavy) kickCam(f.fallDir || 1, 2, 0.083);
          lastGround = clock;
        }
        f.fallSound = f.lastBody = false;
        if (f.dying > 0.16) {
          f.z = 0.1;
          f.vz = clamp(-f.vz * 0.19, 37, 90);
          f.vx *= 0.5;
          return;
        }
      }
      f.z = f.vz = 0;
      f.airUsed = false;
      f.airStep = false;
      f.airCount = 0;
      f.landed = 0.084;
      if (f === player) {
        dust(f.x, f.y, f.dir, '#d8be99', 5);
      }
    }
  }
}
let lastGround = 0;
function enemy(f, p, dt) {
  if (adventureGrip && captiveTick(f, p, dt)) return;
  if (adventureGrip?.street?.think(f, p, dt)) return;
  physics(f, dt);
  const hitWall = f.x < 26 || f.x > scene.width - 26;
  f.x = clamp(f.x, 26, scene.width - 26);
  f.y = clamp(f.y, scene.min, 502);
  if (hitWall && f.wallKick) {
    f.wallKick = false;
    const dir = f.x > scene.width * 0.5 ? -1 : 1;
    f.vx = dir * Math.max(112, abs(f.vx) * 0.42);
    f.stun = Math.max(f.stun, 0.345);
    f.vz = 199;
    f.z = Math.max(0.1, f.z);
    f.fallSound = true;
    freeze = Math.max(freeze, 0.048);
    kickCam(-dir, 4, 0.122);
    shake = Math.max(shake, 3.3);
    tone(82, 0.173, 'triangle', 0.24, 40);
    noiseLayer(0.082, 882, 0.16);
    burst(f.x, f.y - f.z - 46, '#ffda84', 14, 212);
    effects.push({ type: 'ring', t: 0, life: 0.21, x: f.x, y: f.y, z: f.z + 54, color: '#ffc562' });
  }
  if (f.stun <= 0 && f.z === 0) f.wallKick = false;
  if (f.dying) {
    f.dying -= dt;
    if (f.dying <= 0) f.gone = true;
    return;
  }
  if ((f.schoolDummy && !f.artSpar) || f.spar || f.stun > 0 || f.z > 0) return;
  if (native94.enemy() && !f.boss && f.rank!=='elite' && alleySquad.grunt?.(f,p,dt)) return;
  let dx = p.x - f.x,
    dy = p.y - f.y;
  let pole = f.kind === 'stick',
    bird = f.kind === 'shade',
    range = f.boss ? 112 : pole ? 98 : bird ? 168 : 62;
  if (f.a) {
    let a = f.a;
    a.t += dt;
    if(a.feet09){alleyFeet.advance(f,a);dx=p.x-f.x;dy=p.y-f.y;}
    if (a.long && a.did && !a.fan && a.t < a.wind + 0.32) {
      f.x = clamp(f.x + f.dir * dt * 730, 33, scene.width - 33);
      if (!a.connected && abs(p.x - f.x) < 75 && abs(dy) < 34 && p.z < 67) {
        hurtP(18, f.x, false, f.streetTier);
        a.connected = true;
      }
      if (!a.streak || a.t - a.streak > 0.052) {
        effects.push({ type: 'ghost', pose: pose(f), x: f.x, y: f.y, z: 0, d: f.dir, t: 0, life: 0.164 });
        a.streak = a.t;
      }
    }
    if (a.t >= a.wind && !a.did) {
      a.did = true;
      if (adventureGrip) cue23('swing', 0.14, pole ? 0.87 : 1.25);
      tone(179, 0.12, 'triangle', 0.11, 65);
      if (a.long) {
        if (a.fan) {
          for (let slope of [-0.24, 0, 0.24])
            effects.push({
              type: 'feather',
              tier: f.streetTier,
              t: 0,
              life: 1.42,
              x: f.x + f.dir * 21,
              y: f.y,
              z: 55,
              d: f.dir,
              slope
            });
          tone(850, 0.32, 'triangle', 0.16, 343);
          burst(f.x, f.y - 50, '#d7fff4', 14);
        } else {
          tone(153, 0.35, 'sawtooth', 0.135, 51);
          burst(f.x, f.y - 4, '#ffa861', 13, 193);
        }
        return;
      }
      if (bird && !a.ring) {
        if (!a.feet09) f.x = clamp(f.x + f.dir * Math.min(abs(dx) * 0.76, 105), 30, scene.width - 30);
        burst(f.x, f.y - 48, '#b3eeda', 8);
      }
      if (a.ring) {
        shake = 5;
        burst(f.x, f.y - 14, '#ffb86e', 27);
        if (abs(dx) < 156 && abs(dy) < 67 && p.z < 38) hurtP(19, f.x, false, f.streetTier);
      } else {
        if (!a.read && abs(dx) < (a.feet09?.reach??range+14) && abs(dy) < (f.boss ? 40 : 26) && dx * f.dir >= -16 && p.z < 59)
          hurtP(f.boss ? 16 : pole ? 10 : bird ? 9 : 7, f.x, false, f.streetTier);
        if(!a.read)f.x=clamp(f.x+f.dir*11,26,scene.width-26);
      }
    }
    if (a.t > a.dur) {
      f.a = null;
      f.cd = rand(0.64, 1.3);
    }
    return;
  }
  f.dir = sign(dx) || 1;
  if (
    f.boss &&
    f.cd <= 0 &&
    abs(dy) < 48 &&
    abs(dx) > 138 &&
    abs(dx) < (f.kind === 'crane' ? 540 : 343) &&
    clock >= (f.specialAfter || 0)
  ) {
    const fan = f.kind === 'crane';
    f.specialAfter = clock + 5.4;
    f.a = { long: true, fan, wind: fan ? 0.77 : 0.66, t: 0, dur: 1.51, kind: fan ? 'feather' : 'dash' };
    flash(f.x, f.y - 178, fan ? '鹤羽三叠' : '裁纸冲', fan ? '#89eed6' : '#ffbd7d', 15);
    return;
  }
  if (abs(dx) < range - 5 && abs(dy) < 21) {
    if (f.cd <= 0 && foes.filter((g) => g.a && !g.dying).length < 2) {
      let ring = f.boss && f.focus++ % 2 === 1,
        wind = ring ? 0.83 : f.boss ? 0.53 : pole ? 0.65 : bird ? 0.68 : 0.48;
      f.a = { t: 0, wind, dur: wind + (f.boss ? 0.52 : 0.32), ring, kind: ring ? 'spin' : pole ? 'kick' : 'jab' }; if(native94.enemy())alleyFeet.plant(f,p);
    }
  } else {
    let v = (f.boss ? 91 : pole ? 59 : bird ? 66 : 74) + Math.min(live * 0.16, 24);
    let sx = abs(dx) > range - 10 ? sign(dx) : 0,
      sy = abs(dy) > 7 ? sign(dy) : 0;
    f.x += sx * v * dt;
    f.y += sy * v * 0.79 * dt;
    f.walk += dt * 10;
    f.walking = true;
  }
}
function featherStep(dt) {
  for (let e of effects)
    if (e.type === 'feather' && !e.spent) {
      e.x += e.d * dt * 344;
      e.y += e.slope * dt * 344;
      if (abs(e.x - player.x) <= 23 && abs(e.y - player.y) <= 21 && player.z < 59) {
        e.spent = true;
        e.life = 0;
        hurtP(12, e.x, false, e.tier);
        burst(e.x, e.y - 49, '#fffcca', 8);
      }
    }
}
