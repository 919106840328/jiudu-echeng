// All particles and ribbons are drawn at runtime. No prerecorded audio or web fonts.
let softMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let pulse = null,
  sealText = null,
  sample,
  noiseOwner;
function kickCam(direction, n, len) {
  if (!pulse || clock - pulse.at > 0.039 || n >= pulse.n) pulse = { at: clock, n, len, direction };
}
function camImpulse() {
  if (!softMotion && shake > 0) {
    const q = pulse ? (clock - pulse.at) / pulse.len : 2;
    const k = q <= 1 ? pulse.n * (1 - q) ** 2 * Math.cos(q * 9) : 0;
    c.translate(
      Math.round((pulse?.direction || 0) * k + Math.sin(clock * 148) * shake * 0.5),
      Math.round(-abs(k) * 0.41 + Math.cos(clock * 163) * shake * 0.35)
    );
  }
}
function skillSeal(label, k) {
  sealText = { label, k, at: clock };
}
function drawSeal() {
  if (!sealText) return;
  const q = (clock - sealText.at) / 0.87;
  if (q >= 1) {
    sealText = null;
    return;
  }
  const elem = school(sealText.k),
    toneColor = elem === 'fire' ? '#ff9a44' : elem === 'bolt' ? '#80ecff' : gold;
  const sz = sealText.label.length * 22 + 45;
  c.save();
  c.globalAlpha = clamp((1 - q) * 4, 0, 1);
  c.translate(940 + (softMotion ? 0 : 42 * Math.max(0, 1 - q * 12)), 151);
  c.transform(1, -0.035, -0.125, 1, 0, 0);
  rect(-sz, -15, sz, 34, '#101722dc');
  for (let i = 0; i < 7; i++) rect(-sz - 24 + i * 4, -14 + i * 4, 39, 3.8, '#101722bb');
  rect(-sz, 19, sz, 1, toneColor);
  rect(-6, -18, 5, 39, elem === 'fire' ? '#d94222' : '#248caa');
  c.fillStyle = cream;
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.font = 'bold 23px "KaiTi","STKaiti","Microsoft YaHei",serif';
  c.fillText(sealText.label, -17, 2);
  c.restore();
}
function noiseLayer(len, cut, amp, delay = 0, kind = 'lowpass') {
  if (!sound || !ac?.createBuffer) return;
  if (!sample || noiseOwner !== ac) {
    sample = ac.createBuffer(1, Math.ceil(ac.sampleRate * 0.55), ac.sampleRate);
    noiseOwner = ac;
    let data = sample.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    level = ac.createGain(),
    t = ac.currentTime + delay;
  src.buffer = sample;
  f.type = kind;
  f.frequency.setValueAtTime(cut, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(44, cut * 0.18), t + len);
  level.gain.setValueAtTime(0.0001, t);
  level.gain.exponentialRampToValueAtTime(amp, t + 0.003);
  level.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(f);
  f.connect(level);
  level.connect(bus);
  src.start(t);
  src.stop(t + len + 0.01);
}
function attackSound(a, second = false) {
  const k = a.kind,
    e = school(k);
  if (a.normal) {
    noiseLayer(a.leg ? 0.14 : 0.078, a.leg ? 1855 : 2800, a.leg ? 0.096 : 0.077, 0, 'bandpass');
    return;
  }
  if (k === 'dodge' || k === 'blink') {
    noiseLayer(0.22, 3010, 0.085);
    return;
  }
  let delay = second ? 0 : a.wind * 0.6;
  if (e === 'fire') {
    noiseLayer(0.36, 1350, 0.21, delay);
    tone(170, 0.31, 'triangle', 0.17, 42, delay);
    for (let i = 0; i < 4; i++) noiseLayer(0.042, 3200, 0.081, delay + i * 0.046, 'bandpass');
  } else if (e === 'bolt') {
    tone(1240, 0.092, 'sine', 0.091, 322, delay);
    noiseLayer(0.16, 3750, 0.17, delay);
    for (let i = 0; i < 3; i++) {
      const z = delay + 0.027 + i * 0.039;
      tone(300 + i * 94, 0.046, 'square', 0.024, 77, z);
      noiseLayer(0.04, 4720, 0.1, z);
    }
    if (k === 'sixRay') tone(1750, 0.24, 'sine', 0.082, 890, delay + 0.129);
  } else if (k !== 'chord') noiseLayer(0.18, 1620, 0.136, delay, 'bandpass');
}
function strikeFeedback(f, a, d, air) {
  const e = school(a.kind),
    heavy = a.qi || a.kind === 'riposte' || a.kind === 'launch' || a.kind === 'beam' || a.kind === 'sweepkick';
  const force = heavy ? 6.2 : air ? 3.8 : a.leg ? 3 : 2.2;
  // A multi-target strike gets a single bass attack and stop, even when five enemies are hit.
  if (a.lastBeat == null || clock - a.lastBeat > 0.071) {
    a.lastBeat = clock;
    kickCam(d, force, heavy ? 0.197 : 0.136);
    freeze = Math.max(freeze, heavy ? (a.kind === 'launch' ? 0.052 : 0.071) : a.leg ? 0.041 : 0.032);
    noiseLayer(heavy ? 0.19 : 0.104, heavy ? 834 : a.leg ? 1510 : 2360, heavy ? 0.32 : 0.174);
    tone(heavy ? 114 : a.leg ? 143 : 182, heavy ? 0.22 : 0.095, 'sine', heavy ? 0.36 : 0.21, 35);
    if (e === 'bolt') noiseLayer(0.065, 4230, 0.137, 0.02);
    if (e === 'fire') noiseLayer(0.31, 736, 0.135, 0.034);
  }
  if (e === 'fire' || e === 'bolt' || heavy) {
    effects.push({ type: 'strike', elem: e, t: 0, life: 0.234, x: f.x, y: f.y, z: f.z + 55, d });
    const p = e === 'bolt' ? '#96e6ff' : e === 'fire' ? '#ff963c' : '#ffd678';
    burst(f.x, f.y - f.z - 59, p, 12, 271);
  }
}
const palette = {
  fire: ['#fa4116', '#ff9621', '#ffed87', '#fffad9'],
  bolt: ['#2757ef', '#25c9ff', '#9ffaff', '#fffef3'],
  iron: ['#b65823', '#e9a943', '#fff5ab', '#fffdef'],
  water: ['#128d9d', '#46fbd0', '#beffe4', '#fffdec']
};
function poly(a, col) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(Math.round(a[0]), Math.round(a[1]));
  for (let i = 2; i < a.length; i += 2) c.lineTo(Math.round(a[i]), Math.round(a[i + 1]));
  c.closePath();
  c.fill();
}
function pool(x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  if (!g) return;
  g.addColorStop(0, col + '98');
  g.addColorStop(0.5, col + '53');
  g.addColorStop(1, col + '00');
  ellipse(x, y, r, r, g);
}
// A tapered, rotating brush. Short secondary sweeps show the direction without hiding the feet.
function ribbon(x, y, r, travel, arc, size, aspect, col, rev = 1) {
  let pts = [];
  for (let i = 0; i < 22; i++) {
    const q = i / 21,
      a = travel + arc * (q - 1) * rev,
      rad = r * (0.79 + 0.21 * q);
    const ct = Math.cos(a),
      st = Math.sin(a);
    pts.push(x + ct * rad, y + st * rad * aspect);
  }
  for (let i = 21; i >= 0; i--) {
    const q = i / 21,
      a = travel + arc * (q - 1) * rev,
      rad = r * (0.79 + 0.21 * q) - size * Math.sin(q * Math.PI) ** 0.69;
    pts.push(x + Math.cos(a) * rad, y + Math.sin(a) * rad * aspect);
  }
  poly(pts, col);
}
function arcVolt(x1, y1, x2, y2, t, seed = 1, n = 9, size = 7, branches = true) {
  const points = [[x1, y1]],
    dx = x2 - x1,
    dy = y2 - y1,
    L = Math.max(1, Math.hypot(dx, dy));
  for (let i = 1; i < n; i++) {
    const q = i / n,
      bend =
        (Math.sin(seed * 2.13 + i * 41.43 + Math.floor(t * 29) * 3.2) + Math.cos(i * 12.53 + seed * 15.55)) *
        size *
        (i % 2 ? 1 : 0.56);
    points.push([Math.round(x1 + dx * q - (dy / L) * bend), Math.round(y1 + dy * q + (dx / L) * bend)]);
  }
  points.push([x2, y2]);
  for (let [width, col] of [
    [8, '#356aff46'],
    [3.5, '#32c3ff'],
    [1.45, '#f1ffff']
  ]) {
    c.lineJoin = 'miter';
    c.beginPath();
    c.moveTo(x1, y1);
    for (const [x, y] of points) c.lineTo(x, y);
    c.lineWidth = width;
    c.strokeStyle = col;
    c.stroke();
  }
  if (branches && n >= 7) {
    for (const i of [3, n - 2]) {
      const [x, y] = points[i],
        d = i === 3 ? -1 : 1;
      arcVolt(x, y, x + dx * 0.16 + (dy / L) * d * 18, y + dy * 0.16 - (dx / L) * d * 18, t, seed + i, 4, 3, false);
    }
  }
}
const fxBoxes = [
  [137, 159, 190, 270],
  [503, 68, 349, 365],
  [872, 0, 459, 438],
  [1361, 0, 413, 434],
  [0, 515, 445, 304],
  [448, 446, 430, 417],
  [885, 444, 449, 443],
  [1334, 445, 440, 442]
];
function celFx(frame, x, y, w, h, angle = 0, alpha = 1) {
  const sprite = images.embers;
  if (!sprite) return;
  const [sx, sy, sw, sh] = fxBoxes[frame];
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.globalAlpha *= alpha;
  c.drawImage(sprite, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  c.restore();
}
function flames(x, y, w, h, t, flip = 1) {
  c.save();
  c.translate(x, y);
  c.scale(flip, 1);
  for (let i = 0; i < 9; i++) {
    let u = (i + 0.5) / 9,
      z = u * w - w / 2,
      v = (t * 2.7 + 0.773 * i) % 1,
      H =
        h * (0.57 + 0.39 * Math.sin(3.15 * u) + 0.23 * Math.sin(i * 24 + Math.floor(t * 30) * 0.7)) * (1 - v * 0.44);
    let side = -0.24 * H + Math.sin(i + 3.3) * 0.33 * H;
    for (const [m, col] of [
      [1, '#ef3218dd'],
      [0.7, '#ff871c'],
      [0.42, '#ffeb74']
    ]) {
      const a = H * m,
        b = w * 0.112 * m;
      poly(
        [
          z - b,
          0,
          z - b * 0.84,
          -a * 0.3,
          z + side * 0.18 - b,
          -a * 0.65,
          z + side * 0.37,
          -a * 0.55,
          z + side,
          -a,
          z + side * 0.68 + b * 0.76,
          -a * 0.46,
          z + b,
          -a * 0.62,
          z + b * 0.8,
          0
        ],
        col
      );
    }
    rect(z + side - 6 * v, -H - 21 * v, 3, 3, '#ffe990');
  }
  c.restore();
}
function styleAttack(f, a) {
  const k = a.kind,
    e = school(k),
    pal = palette[e],
    t = a.t * a.rate;
  if (
    (a.normal && k !== 'launch') ||
    k === 'parry' ||
    k === 'staff' ||
    k === 'grab' ||
    k === 'dodge' ||
    k === 'blink' ||
    k === 'chord'
  )
    return false;
  const ms = (a.t - a.wind) * a.rate,
    u = a.again ? t - (k === 'storm' ? 0.253 : k === 'wheelFire' ? 0.259 : 0.23) : ms;
  c.save();
  c.translate(0, -f.z);
  c.scale(f.dir, 1);
  if (ms < 0) {
    const charge = 1 + (a.t / a.wind) * 0.7;
    if (k !== 'launch') {
      pool(k === 'forge' ? 22 : 11, -59, 19 * charge, pal[1]);
      for (let i = 0; i < 7; i++) {
        let angle = (i * TAU) / 7 + t * 11;
        const h = 21 + (i % 3) * 4;
        rect(9 + Math.cos(angle) * h, -61 + Math.sin(angle) * h, 3, 3, pal[2]);
      }
    }
    c.restore();
    return true;
  }
  if (['slam', 'meteor', 'thunder'].includes(k)) {
    if (f.z > 0) {
      if (e === 'bolt') {
        arcVolt(-22, -106, 35, -13, t, 4, 7, 6);
        arcVolt(21, -134, 34, -12, t, 1, 9, 7);
      } else {
        c.save();
        c.rotate(-0.43);
        flames(18, -49, 38, 99, t);
        c.restore();
      }
    } else {
      const q = clamp((a.t - (a.groundTime ?? a.t)) / 0.33, 0, 1);
      c.globalAlpha = 1 - q;
      for (let n of [-1, 1])
        ribbon(0, -5, a.reach * (0.58 + q * 0.6), q * 3 + Math.PI * n * 0.5, 3.5, 13, 0.21, pal[2]);
      if (k === 'thunder' && q < 0.68) {
        arcVolt(45, -330, 18, -2, t, 2, 18, 17);
        arcVolt(3, -190, -23, -4, t, 7, 14, 9);
      }
    }
    c.restore();
    return true;
  }
  let q = clamp(u / (a.ranged ? 0.185 : a.normal ? 0.167 : 0.269), 0, 1);
  c.globalAlpha = clamp((1 - q) * 1.9, 0, 1);
  if (k === 'forge' || k === 'launch') {
    const v = k === 'forge',
      r = v ? 122 : 93,
      front = 0.45 - q * 3.04;
    if (v) {
      pool(62, -74, 58, pal[0]);
      const frame = q < 0.093 ? 0 : q < 0.3 ? 1 : q < 0.72 ? 2 : 3;
      if (frame === 0) celFx(0, 63, -38, 50, 80, -0.08);
      if (frame === 1) celFx(1, 77, -71, 114, 139, -0.07);
      if (frame === 2) celFx(2, 62, -82, 142, 172, -0.04 - 0.23 * q);
      if (frame === 3) celFx(3, 60, -96, 158, 185, -0.2);
      for (let i = 0; i < 3; i++)
        ribbon(4, -67, 113 + i * 6, front - 0.56 + i * 0.18, 1.15 + i * 0.11, 4 - i * 0.6, 0.87, pal[i + 1], -1);
      c.restore();
      return true;
    }
    for (let j = 0; j < 3; j++)
      ribbon(-5, -53, r - j * 6, front + 0.04 * j, 2.1 - j * 0.09, 20 - j * 6, 0.95, pal[j], -1);
    ribbon(-6, -54, r + 5, front + 0.21, 1.52, 3, 0.98, cream, -1);
  } else if (['spin', 'twist', 'wheel', 'wheelFire', 'swallow'].includes(k)) {
    const v = k === 'twist' ? q * 51 : 0,
      r = a.reach * (0.76 + q * 0.27);
    for (let j = 0; j < 3; j++) {
      const b = (TAU * j) / 3 + q * 5.7;
      for (let n = 0; n < 2; n++)
        ribbon(0, -36 - v + j * 3, r - n * 7, b - n * 0.08, 2.13, 16 - n * 9, 0.33, pal[n + 1]);
      const xx = Math.cos(b) * r,
        yy = -36 - v + Math.sin(b) * r * 0.33;
      if (e === 'bolt') arcVolt(xx, yy, xx * 0.49, -65 + Math.sin(b - 0.8) * 39, t, 3 + j, 7, 6, false);
      else if (e === 'fire') flames(xx, yy, 35, 43, t + j);
    }
    if (e === 'bolt') {
      arcVolt(-r + 8, -29 - v, 41, -62 - v, t, 5, 12, 6);
      celFx(6, 37, -41 - v, r * 1.25, 84, 0.18 + q, 0.84);
    } else if (e === 'fire') celFx(2, 41, -24 - v, r * 1.21, 67, 0.18 + q, 0.85);
  } else if (['point', 'still', 'sun', 'sixRay'].includes(k)) {
    const x = k === 'point' ? 102 : 76;
    pool(x, -70, 41, pal[1]);
    poly([24, -69, x + 25 + q * 26, -76, x + 7, -70, x + 15, -66], pal[2]);
    line(49, -70, x + 28, -72, pal[3], 2.2);
    for (let j = 0; j < 2; j++) ellipse(x + 16 * q * j, -70, 3 + 5 * q, 7 + q * 24, pal[1 + j], false, 2.1 - j * 0.5);
    if (e === 'bolt') arcVolt(31, -66, x + 40, -71, t, 6, 8, 5, false);
  } else if (a.ranged || k === 'wave') {
    pool(49, -61, 38, pal[1]);
    ellipse(52, -62, 7 + 8 * q, 13 + 9 * q, pal[2], false, 3);
  } else {
    const leg = a.leg,
      reach = a.reach || 110,
      cy = leg ? -39 : -59;
    const x = k === 'shoulder' ? 49 : leg ? 69 : 65;
    pool(x, cy, 52, pal[0]);
    if (e === 'fire') {
      celFx(4, 48, cy, 123, 53, k === 'rider' ? 0.48 : 0, 0.87);
      ribbon(26, cy, reach * 0.77, q * 2.42 - 0.27, 2.22, 14, 0.76, pal[1]);
      ribbon(26, cy, reach * 0.83, q * 2.42 - 0.25, 1.83, 6, 0.79, pal[2]);
    } else if (e === 'bolt') {
      arcVolt(-34, cy - 8, x + 29, cy, t, 1, 11, 9);
      arcVolt(-10, cy + 28, x + 22, cy - 5, t, 5, 9, 8);
      ribbon(10, cy + 1, reach * 0.83, q * 1.54 + 0.61, 1.97, 10, 0.65, pal[2]);
    } else ribbon(5, cy, reach * 0.84, q * 1.63 + 0.7, 2, 13, 1, pal[1]);
    for (let j = -1; j <= 1; j++) {
      const b = cy + j * 12;
      poly([-50 - j * 12 - 75 * q, b + 2 * j, x + 4, b - 2, x + 18, b, x + 4, b + 2], pal[2] + 'cc');
    }
  }
  c.restore();
  return true;
}
function elementFx(e, t) {
  c.translate(0, -e.z);
  c.scale(e.d, 1);
  const p = palette[e.elem] || palette.iron;
  if (e.type === 'eruption') {
    pool(0, 0, 99, p[1]);
    if (e.elem === 'fire') celFx(5, 0, -37, 135 + 55 * t, 101 * (1 - 0.26 * t), 0, 0.92);
    else {
      for (let s of [-1, 1]) {
        arcVolt(0, 0, s * 145 * (0.68 + 0.38 * t), -9, t * 0.39, 4 + s, 11, 8);
        arcVolt(0, -97, 65 * s, -1, t * 0.37, 8 + s, 9, 12);
      }
    }
    return;
  }
  if (e.type === 'crest') {
    ribbon(0, 0, 90, 0.5 + t * 3, 2.9, 13, 0.76, p[1]);
    return;
  }
  pool(0, 0, 49, p[0]);
  if (e.elem === 'bolt') {
    celFx(7, 0, 0, 78, 78, 0.21 + 0.51 * t, 0.74);
    for (let j = 0; j < 3; j++) {
      const a = j * 2 + t * 1.7;
      arcVolt(0, 0, Math.cos(a) * 78, Math.sin(a) * 56, t * 0.23, j + 3, 7, 7, false);
    }
  } else if (e.elem === 'fire') celFx(5, 9, -1, 55, 60, 0.21, 0.81);
  for (let i = 0; i < 11; i++) {
    const dy = Math.sin(i * 11 + e.x),
      dx = Math.cos(i * 11 + e.x),
      length = (0.46 + t) * (i % 2 ? 68 : 44);
    const x = dx * length,
      y = dy * length;
    poly([x * 0.42, y * 0.42, x + 5, y - 1, x + 13 * dx, y + 13 * dy, x - 2, y + 3], p[1 + (i % 3)]);
  }
}
function fingerShot(sh) {
  const hot = sh.a.kind === 'sun',
    p = palette[hot ? 'fire' : 'bolt'];
  c.rotate(sh.slope);
  pool(0, 0, hot ? 31 : 22, p[1]);
  if (hot) {
    celFx(4, -26, 0, 111, 36);
  } else {
    arcVolt(-83, 0, 7, 0, ambient, sh.echo, 7, 3, false);
    ellipse(-46, 0, 2.5, 10, p[1], false, 1.5);
  }
  poly([-78, 0, -19, -5, 10, -3, 32, 0, 10, 3, -19, 5], p[1]);
  poly([-55, 0, 6, -2, 32, 0, 6, 2], cream);
}
