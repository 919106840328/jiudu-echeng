// Precise evasion. This works on a visible, committed ground strike only.
// No car, ground shock, projectile, hit from a different lane or sleeping dummy can trigger it.
const windWindow = 9 / 60;
function imminentHit(p, f) {
  const a = f.a;
  if (!a || a.did || a.ring || a.long || f.dying || f.stun > 0 || f.z > 0 || f.hp <= 0) return false;
  const delta = a.wind - a.t,
    d = (p.x - f.x) * f.dir;
  const reach = f.boss ? 112 : f.kind === 'stick' ? 98 : f.kind === 'shade' ? 168 : 62;
  return delta > 0 && delta <= windWindow + 1e-8 && d >= -16 && d < reach + 14 && abs(f.y - p.y) < (f.boss ? 40 : 26);
}
function readWind(p, a) {
  if (p.z > 1 || p.stand || p.skill < 0) return;
  const candidate = foes.filter((f) => imminentHit(p, f)).sort((f, g) => f.a.wind - f.a.t - (g.a.wind - g.a.t))[0];
  if (!candidate) return;
  const f = candidate;
  const direction = sign(f.x - p.x) || p.dir;
  let end = f.x + direction * 47;
  if (end > scene.width - 30 || end < 30) end = f.x - direction * 43;
  a.evasion = { id: f.id, x0: p.x, x1: end, y0: p.y, y1: f.y };
  p.wind = { id: f.id, until: clock + 0.74 };
  a.dir = direction;
  p.dir = direction;
  if (!dojo) {
    gain(16);
    gain(10);
    db.precise++;
    write();
  }
  f.a.read = true;
  p.guard = Math.max(p.guard, 0.39);
  freeze = Math.max(freeze, 0.055);
  effects.push({ type: 'ring', x: p.x, y: p.y, z: 41, t: 0, life: 0.26, color: '#90ffe1' });
  dust(p.x, p.y, direction, '#6bfdd6', 8);
  tone(326, 0.26, 'sine', 0.15, 1362);
  tone(769, 0.21, 'triangle', 0.18, 1046, 0.058);
  if (dojo?.lesson === 'wind') {
    dojo.result = '借风！趁衣带发亮，接拳或腿。';
    dojo.windHits++;
    dojo.wait = 1.82;
  } else flash(p.x, p.y - 122, '借风', jade, 16);
}
function windStep(p, a) {
  const w = a.evasion,
    q = clamp(a.t / 0.148, 0, 1),
    x = 1 - (1 - q) ** 2;
  p.x = mix(w.x0, w.x1, x);
  p.y = mix(w.y0, w.y1, x);
  if (q > 0.79) {
    const f = foes.find((f) => f.id === w.id);
    p.dir = sign((f?.x ?? w.x0) - p.x) || -a.dir;
  }
  if (q < 1) trail(p, '#69ffe5');
}
function hasWind(p) {
  return p.wind && p.wind.until > clock && p.z <= 1 && !p.stand && foes.some((f) => f.id === p.wind.id && !f.dying);
}
function windFollow(p, k) {
  const target = foes.find((f) => f.id === p.wind.id && !f.dying),
    leg = k === 'KeyK';
  if (!target || abs(target.x - p.x) > 123 || abs(target.y - p.y) > 44) return false;
  p.wind = null;
  p.dir = sign(target.x - p.x) || p.dir;
  p.combo = leg ? 0 : 1;
  p.last = clock;
  attack(leg ? 'launch' : 'jab');
  const a = p.a;
  a.counter = true;
  a.reach = 130;
  a.width = 46;
  a.base += leg ? 8 : 16;
  a.wind = Math.min(a.wind, 0.054);
  p.guard = Math.max(p.guard, 0.205);
  tone(441, 0.132, 'triangle', 0.12, 161);
  noiseLayer(0.132, 1954, 0.18, 0, 'highpass');
  if (db.guidance) skillSeal(leg ? '借风 · 挑月' : '借风 · 穿心', a.kind);
  return true;
}
function windImpact(f, a, d) {
  if (!a.counter) return;
  freeze = Math.max(freeze, 0.078);
  kickCam(d, 4.4, 0.118);
  effects.push({ type: 'ring', x: f.x, y: f.y, z: f.z + 49, t: 0, life: 0.23, color: '#bef9e9' });
  tone(77, 0.235, 'triangle', 0.31, 26);
  burst(f.x, f.y - f.z - 49, '#7effd5', 19, 241);
  if (dojo?.lesson === 'wind' && !a.graded) {
    a.graded = true;
    dojo.passed++;
    dojo.wait = 1.78;
    dojo.result = a.leg ? '挑月！起跳还能接拳。' : '穿心！顺势再打两下。';
    if (!flag('windClass')) {
      mark('windClass');
      settle('听风一课', 0, 15, 0, true);
      chime();
      write();
      dojo.result += ' 首次学成 +15 经验。';
    }
  }
}
function windGlow(p) {
  if (!hasWind(p)) return;
  const time = p.wind.until - clock;
  c.save();
  c.globalAlpha = clamp(time * 5, 0, 1);
  c.scale(p.dir, 1);
  pool(21, -52, 31, '#2ccaaa');
  for (let i = 0; i < 4; i++)
    ribbon(2, -38, 36 + 3 * i, ambient * 12 + i * 1.57, 1.61, 3, 0.49, i % 2 ? '#fff6c2' : '#7bf7df');
  c.restore();
}
function switchLesson() {
  if (mode !== 'play' || !dojo) return;
  const practice = dojo.lesson !== 'wind';
  if (practice) dojo.savedSpecial = dojo.trial[5];
  dojo.lesson = practice ? 'wind' : 'chain';
  dojo.trial[5] = practice ? moveKeys[5].indexOf('dodge') : dojo.savedSpecial;
  if (!practice && dojo.savedSpecial === undefined) delete dojo.trial[5];
  setPair();
  setupTools();
  tipUntil = 0;
}
function windClass(dt) {
  const d = dojo,
    f = foes[0];
  if (d.lesson !== 'wind' || !f) return;
  d.wait -= dt;
  if (f.a?.practice) {
    f.a.t += dt;
    if (!f.a.did && f.a.t >= f.a.wind) {
      f.a.did = true;
      tone(145, 0.1, 'triangle', 0.135, 48);
      if (!f.a.read)
        d.result =
          player.a?.kind === 'dodge' || player.a?.kind === 'blink'
            ? '闪早了一点。等棍头发亮。'
            : '看棍头。出手前一瞬按特殊。';
    }
    if (f.a.t > f.a.dur) f.a = null;
  }
  if (d.wait <= 0 && !f.a && f.stun <= 0 && f.z === 0 && player.z === 0 && !player.a) {
    let dir = player.x > scene.width - 138 ? -1 : 1;
    const start = player.x + dir * 76;
    f.x = start;
    f.y = player.y;
    f.dir = -dir;
    f.vx = 0;
    player.dir = dir;
    f.a = { practice: true, wind: 0.86, t: 0, dur: 1.23, kind: 'kick' };
    d.result = touchHints ? '棍头一亮点「气」，再点拳或腿。' : '看准棍头。亮起时按住气，随后接 J 或 K。';
    d.wait = 2.13;
  }
}
function drawWindClass() {
  const f = foes[0],
    a = f?.a,
    w = 385;
  rect(238, 78, 484, 84, '#071923e8');
  line(238, 78, 722, 78, '#d8b479');
  word(
    480,
    96,
    '听风　·　闪身 ' + dojo.windHits + ' 次　／　反击 ' + dojo.passed + ' 次　·　练习不掉血',
    14,
    gold,
    'center'
  );
  const q = a?.practice ? Math.min(1, a.t / a.wind) : 0;
  rect(288, 111, w, 7, '#253e44');
  rect(288 + w * (1 - windWindow / 0.86), 111, (w * windWindow) / 0.86, 7, '#bc7931');
  rect(288, 111, w * q, 7, '#66d8bd');
  rect(286 + w * q, 108, 4, 13, '#fff2cf');
  word(480, 140, dojo.result, 14, cream, 'center');
}
