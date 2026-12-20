// Headlamps reveal traffic lanes without a separate icon layer.
function paintLight(r) {
  if (r.hit.has(player.id)) return;
  const { d, eta } = approaching(r);
  if (d < 0 || eta > 2.95) return;
  const s = r.d > 0 ? 0 : 960,
    off = proj(r.x + r.d * (r.w * 0.5 - 4), r.y);
  const x = r.d > 0 ? Math.max(s, off) : Math.min(s, off),
    y = sightY(r.y);
  const blue = r.type === 2 && Math.sin(ambient * 9) > 0;
  const a = clamp((3 - eta) * 0.44, 0.11, 0.9) * (r.brake === 'wait' ? 0.28 : 1);
  c.save();
  c.translate(x, y);
  c.scale(r.d, 1);
  c.globalAlpha = a;
  c.globalCompositeOperation = 'lighter';
  const rgb = r.type === 2 ? (blue ? '69,158,240' : '235,77,44') : r.type === 3 ? '247,220,167' : '247,181,99';
  const g = c.createLinearGradient(-4, 0, 232, 0);
  g.addColorStop(0, 'rgba(' + rgb + ',.64)');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  for (let n of [-1, 1]) {
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-4, n * 10 - 6);
    c.lineTo(235, n * 10 - 26);
    c.lineTo(235, n * 10 + 21);
    c.lineTo(-4, n * 10 + 5);
    c.fill();
    ellipse(0, n * 9, 12, 5, 'rgba(' + rgb + ',.95)');
  }
  if (eta < 0.65 && abs(player.y - r.y) <= r.lane)
    ellipse((proj(player.x, player.y) - x) * r.d, player.y - r.y, 62, 11, 'rgba(' + rgb + ',.29)');
  c.restore();
}
function smallStatus(p) {
  if (!(scene.fight || phase === 'test' || phase === 'last' || dojo || db.guidance || p.hp < maxHp() || p.a)) return;
  const quiet = !(
    p.a ||
    chainTime > 0 ||
    foes.some((f) => !f.dying && abs(f.x - p.x) < 326) ||
    p.hp < maxHp() * 0.35
  );
  c.save();
  c.globalAlpha = quiet && !db.guidance ? 0.78 : 1;
  c.translate(13, 14);
  poly(
    [
      [0, 2],
      [203, 2],
      [199, 10],
      [214, 13],
      [197, 28],
      [206, 42],
      [191, 55],
      [5, 55]
    ],
    '#07131ed9'
  );
  rect(3, 3, 47, 50, '#412622');
  rect(3, 3, 3, 50, '#c44e2e');
  c.save();
  c.beginPath();
  c.rect(6, 3, 44, 50);
  c.clip();
  if (images.boxing) c.drawImage(images.boxing, 97, 20, 146, 147, 4, 3, 50, 51);
  c.restore();
  word(24, 49, 'Lv.' + db.level, 11, gold, 'center');
  for (const [i, v, m, col] of [
    [0, p.hp, maxHp(), p.hp / maxHp() < 0.27 ? '#f9502d' : '#ed6350'],
    [1, p.qi, 200, '#6ae0ae'],
    [2, p.sp, 100, '#6bbdea']
  ]) {
    const w = [127, 121, 116][i],
      h = i === 0 ? 9 : 6,
      yy = [9, 26, 40][i];
    meter(62, yy, w, h, dojo && i > 0 ? 1 : v / m, col);
    if (i === 1) {
      rect(62 + w / 2, yy - 1, 2, h + 2, '#0e2125');
      if (v >= 100) {
        rect(62, yy, w / 2, 1, '#fdffb6');
      }
    }
    if (i === 0) word(62 + w / 2, yy + 5, p.hp + ' / ' + m, 10, '#fff7db', 'center');
    if (db.guidance && i !== 0)
      word(157, yy + 3, (i === 1 ? '气 ' : '灵 ') + (dojo ? '∞' : Math.floor(v)), 10, cream, 'right');
  }
  if (db.guidance) {
    rect(3, 57, 196, 21, '#0b1922ca');
    word(10, 68, '金币 ' + db.coins + '　鹤纹币 ' + db.medals + '　点 ' + db.points, 12, gold);
  }
  c.restore();
}
function areaTitle() {
  const elapsed = clock - (scene.arrivedAt || 0);
  if (db.guidance || elapsed < 2.7) {
    c.save();
    if (!db.guidance) c.globalAlpha = clamp((2.7 - elapsed) * 1.7, 0, 1);
    const w = Math.max(112, scene.name.length * 18 + 51);
    rect(480 - w / 2, 15, w, 31, '#131e23cf');
    rect(480 - w / 2, 45, w, 1, '#e9c987');
    word(480, 31, '鄂城  ·  ' + scene.name, 15, gold, 'center');
    c.restore();
  }
  if (db.guidance && !race && !dojo) {
    let goal = objective();
    rect(15, 96, goal.length * 12 + 27, 24, '#0e1c25ce');
    word(24, 108, goal, 12, gold);
  }
  if (db.lesson !== -1 && db.guidance) {
    let [n, , goal] = tapes[db.lesson];
    word(17, 136, '▶ ' + n + '　' + db.practice[db.lesson] + '/' + goal, 13, cream);
  }
}
// A single quiet reward strip for a flurry of simultaneous hits.
let statement = null;
function incomePulse(coins, exp, medals, up) {
  if (!statement || clock - statement.at > 1.08) statement = { at: clock, first: clock, g: 0, e: 0, m: 0, u: 0 };
  statement.g += coins;
  statement.e += exp;
  statement.m += medals;
  statement.u += up;
  statement.at = clock;
}
function moneySprite(n, x, y, size = 16, stretch = 1) {
  if (!images.charms) return;
  const [l, t, r, b] = rects.charms[n];
  c.drawImage(images.charms, l, t, r - l, b - t, x - size * 0.5 * stretch, y - size * 0.5, size * stretch, size);
}
function profit() {
  const s = statement;
  if (!s || db.guidance || dojo || (!scene.fight && zone !== 'tower')) return;
  const t = clock - s.at,
    q = clock - s.first;
  if (t > 2.05) return;
  c.save();
  c.globalAlpha = clamp((2.05 - t) * 2.5, 0, 1);
  const size = softMotion ? 1 : 1 + 0.13 * Math.max(0, 1 - t * 6);
  c.translate(17, 74 + (softMotion ? 0 : Math.round(Math.max(0, 1 - q * 11) * -8)));
  const width = s.m ? 191 : 140;
  rect(0, 0, width, 24, '#061721c9');
  rect(0, 23, width, 2, '#05151f');
  const percent = db.level === maxLevel ? db.carry / 160 : db.xp / expGoal();
  rect(0, 23, width * clamp(percent, 0, 1), 2, '#eeba6b');
  moneySprite(14, 12, 11, 18 * size);
  word(25, 12, '+' + s.g, 12, gold);
  word(64, 12, '经验 +' + s.e, 12, cream);
  if (s.m) {
    moneySprite(15, 146, 11, 19 * size);
    word(158, 12, '+' + s.m, 12, gold);
  }
  if (s.u) {
    rect(0, 28, 147, 21, '#0b1a22dc');
    word(8, 39, '升至 ' + db.level + ' 级　·　修炼 +' + s.u * 3, 12, jade);
  }
  c.restore();
}
function lootFlight(f) {
  if (softMotion) return;
  for (let i = 0; i < (f.boss ? 4 : 1); i++)
    effects.push({
      type: 'loot',
      t: 0,
      life: 0.64 + 0.06 * i,
      x: f.x + (i - 1) * 13,
      y: f.y,
      z: Math.max(12, f.z) + 38,
      i: f.boss && i === 3 ? 15 : 14
    });
}
function drawLoot(e) {
  const q = e.t / e.life,
    phase = clamp((q - 0.42) / 0.58, 0, 1) ** 2;
  const xx = mix(proj(e.x, e.y), proj(player.x, player.y), phase);
  let yy = mix(sightY(e.y) - e.z, sightY(player.y) - 41 - player.z, phase) - Math.sin(q * Math.PI) * 52;
  c.save();
  c.globalAlpha = clamp((1 - q) * 6, 0, 1);
  moneySprite(e.i, xx, yy, 17 + 7 * (e.i === 15), 0.43 + 0.57 * abs(Math.cos(q * 12)));
  c.restore();
}
