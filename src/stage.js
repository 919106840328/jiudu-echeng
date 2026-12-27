// Reopen a neighbourhood show. The wage dispute never depends on the player's wallet.
const playBills = [
  ['挂灯', '给户部巷挂一排手绘灯，演出伙食会为每份煨汤便当多留两口。', 42, 0],
  ['开锣', '换一面裂掉的铜锣。实战换招六连第一次响锣时，额外回 8 气。', 88, 1],
  ['复演', '把旧鹤头缝回竹篾上。习得两格气的地腿绝学「九渡归鹤」。', 144, 2]
];
const showLines = [
  [
    ['曲小灯', '“以前的工钱找欠钱的人要。现在这场是我们自己排的。你想凑一份，就写张灯谜。”'],
    ['沈砚', '“一根面，分两头，一头汉口，一头武昌。”'],
    ['曲小灯', '“长江大桥吧？别往上面拌芝麻酱啊！”']
  ],
  [
    ['陶二响', '“锣是新的，还没个名字。按规矩，出钱最多的取。”'],
    ['沈砚', '“我出得最多？”'],
    ['陶二响', '“卖冰棍的刘奶奶比你多出五毛。她取名叫‘散场别忘了还凳子’。”']
  ],
  [
    ['老许', '“白鹤从前一个人在里头扛，站上去能看好远。可他看不见自己的脚下。”'],
    ['曲小灯', '“后来多了个人站在后面。领头的看天，后面那个看路。说好啦，这次我先走后头。”'],
    ['沈砚', '“我还以为腾云驾雾，原来有个人在背后托着。”'],
    ['曲小灯', '“沈师傅，托腰可以，别踩我脚啊！”']
  ]
];
function playhousePage(msg = '') {
  panel = 'house';
  modal(
    '户部巷 · 九人一台戏',
    '<div class="spread"><p class="info">翻修新戏台　' +
      db.showLevel +
      ' / 3　·　工友们自己做东</p><b>元宝 ' +
      db.coins +
      '　元宝 ' +
      db.medals +
      '</b></div>' +
      '<p class="note">这是一场新的街坊演出。每项只出一次钱，旧工钱由承包方另行结清。主线不要求筹款。</p>' +
      '<div class="grid one">' +
      playBills
        .map(([name, desc, g, m], i) =>
          card(
            ['上', '中', '下'][i] + '折 · ' + name,
            desc,
            i < db.showLevel
              ? btn('重听', 'stageTalk:' + i)
              : i === db.showLevel
                ? btn(priceLabel(g, m) + ' · 出一份', 'prepare:' + i, 'primary')
                : '<span class="note">' + priceLabel(g, m) + '</span>',
            i === db.showLevel,
            i === 2 ? 8 : 34 + i
          )
        )
        .join('') +
      '</div>' +
      (msg ? '<p class="gold">' + msg + '</p>' : '') +
      '<div class="row">' +
      btn('看收支', 'till') +
      (db.showLevel === 3 ? btn('看一次复演', 'curtain', 'primary') : '') +
      btn('回街上', 'back') +
      '</div>'
  );
}
function stageConversation(i) {
  const id = 'house' + i;
  story[id] = showLines[i];
  talk(id, () => {
    resume();
    if (i === 2) {
      beginParade();
      const variant = adventureGrip?.arts?.enabled(db.inner, 1);
      const name = variant ? schoolArtBook[db.inner].super : '九渡归鹤';
      note(name + '　·　两格气 L＋K　·　H 后按 V 换式', 4);
    } else note(i ? '铜锣就位，实战换招六连额外回灵。' : '街灯挂好了，煨汤便当多两次回复。', 3);
  });
}
function festivalAction(v, i) {
  if (zone !== 'foodlane' || !db.scores.includes('stage')) return false;
  if (v === 'house') {
    playhousePage();
    return true;
  }
  if (v === 'prepare' && panel === 'house' && i === db.showLevel && playBills[i]) {
    const [name, desc, g, m] = playBills[i];
    if (!canAfford(g, m)) {
      playhousePage(shortfall(g, m));
      return true;
    }
    panel = 'invest';
    modal(
      '出一份 · ' + name,
      '<p class="info">' +
        desc +
        '</p><div class="readout">本次投入 ' +
        priceLabel(g, m) +
        '　·　余下 ' +
        (db.coins - g) +
        ' 元宝、' +
        (db.medals - m) +
        ' 元宝</div>' +
        '<div class="row">' +
        btn('现在出资', 'donate:' + i, 'primary') +
        btn('再想想', 'house') +
        '</div>',
      'house'
    );
    return true;
  }
  if (v === 'donate' && panel === 'invest' && i === db.showLevel && playBills[i]) {
    const [name, , g, m] = playBills[i];
    if (!charge('戏台 · ' + name, g, m)) {
      playhousePage(shortfall(g, m));
      return true;
    }
    db.showLevel++;
    settle('新戏 · ' + name, 0, 20 * (i + 1), 0, true);
    if (i === 2) {
      grant('craneKick');
      player.qi = 200;
    }
    write();
    stageConversation(i);
    return true;
  }
  if (v === 'stageTalk' && i >= 0 && i < db.showLevel) {
    stageConversation(i);
    return true;
  }
  if (v === 'curtain' && db.showLevel === 3) {
    resume();
    beginParade();
    return true;
  }
  return false;
}
function beginParade() {
  scene.playAt = clock;
  player.guard = Math.max(player.guard, 4.6);
  // A brief protected encore, with a clock in the local scene. Movement and exits stay live.
  const steps = [293.66, 440, 523.25, 493.88, 440, 329.63, 293.66, 329.63, 440, 587.33];
  steps.forEach((hz, i) => {
    pluck(hz, i * 0.29);
    if (i % 3 === 0) tone(102, 0.34, 'sine', 0.18, 41, i * 0.29);
  });
}
rects.wing = [
  [75, 202, 514, 531],
  [656, 4, 1198, 534],
  [19, 633, 623, 1212],
  [663, 683, 1254, 1228]
];
function wingStamp(q, x, y, d, scale, alpha = 1) {
  c.save();
  c.translate(x, y);
  c.globalAlpha *= alpha;
  let n = q < 0.17 ? 0 : q < 0.36 ? 1 : q < 0.6 ? 2 : q < 0.88 ? 3 : 1;
  stamp('wing', n, scale, d, [152, 214, 248, 295][n]);
  c.restore();
}
function stageScenery() {
  const level = db.showLevel;
  if (zone !== 'foodlane' || !level) return;
  const start = clock - scene.playAt;
  c.save();
  // A string of lanterns anchored in the image plane, independent of the foreground roadway.
  const curve = (i) => sightY(34 + Math.sin((i * Math.PI) / 10) * 48);
  for (let i = 0; i <= 10; i++) {
    const x = proj(32 + i * 115, 245),
      y = curve(i);
    if (i < 10) line(x, y, proj(147 + i * 115, 245), curve(i + 1), '#302127', 2);
    if (x < -40 || x > 1000) continue;
    const length = i % 2 ? 17 : 30;
    line(x, y, x, y + length, '#281b18', 1.6);
    c.save();
    c.translate(x, y + length);
    c.rotate(softMotion ? 0 : Math.sin(ambient * 1.7 + i) * 0.08);
    pool(0, 7, 28, '#f68629');
    ellipse(0, 11, 9, 13, i % 2 ? '#cd4b20' : '#e37523');
    rect(-6, -4, 12, 3, '#662410');
    rect(-6, 22, 12, 3, '#6f2e20');
    rect(-1, 24, 2, 9, '#ffa83b');
    for (let n of [-4, 0, 4]) rect(n, 2, 1.1, 18, '#ffce75');
    c.restore();
  }
  if (level >= 2) {
    const x = proj(1076, 323),
      y = sightY(320);
    for (let i of [-1, 1]) {
      rect(x + i * 25 - 2, y - 68, 5, 70, '#5a2c18');
      rect(x + i * 25 - 1, y - 68, 1, 68, '#c68944');
    }
    rect(x - 32, y - 67, 64, 5, '#6c321b');
    rect(x - 32, y - 68, 64, 1, '#f9ae54');
    for (let k of [-7, 7]) line(x + k, y - 64, x + k, y - 50, '#b53318');
    for (const [size, color] of [
      [19, '#442317'],
      [17, '#cd9041'],
      [15, '#855224'],
      [13, '#deb763'],
      [4, '#774818']
    ])
      ellipse(x, y - 34, size, size, color);
  }
  if (level === 3 && start >= 0 && start < 4.6 && player.a?.kind !== 'craneKick' && !player.a?.ultimate) {
    const t = start / 4.6;
    wingStamp((t * 4) % 1, -115 + t * 1170, 227 - 99 * Math.sin(Math.PI * t), 1, 0.389, 0.97);
    for (let i = 0; i < 47; i++) {
      let a = (i * 0.716 + t * 1.63) % 1,
        y = 52 + 361 * a,
        x = (67 * i + Math.sin(t * 11 + i) * 21 + 80 * t) % 964;
      rect(x, y, 4, 2, i % 2 ? '#fff1b6' : '#ed9752');
    }
  }
  c.restore();
}
function craneStep(p, a, dt) {
  const l = a.t * a.rate;
  if (l < 0.398) {
    p.guard = Math.max(p.guard, 0.1);
    p.x += a.dir * dt * (l > 0.22 ? 158 : 84) * a.rate;
  }
  if (l >= 0.1 && !a.cue) {
    a.cue = true;
    pluck(440);
    dust(p.x, p.y, p.dir, '#ffeac0', 11);
  }
  if (l >= 0.292 && !a.beat2) {
    a.beat2 = true;
    a.hit.clear();
    a.base = 27;
    a.reach = 221;
    a.width = 81;
    pluck(587.33);
    dust(p.x, p.y, p.dir, '#ffde93');
  }
  if (l >= 0.488 && !a.again) {
    a.again = true;
    a.hit.clear();
    a.base = 56;
    a.reach = 280;
    a.width = 88;
    attackSound(a, true);
    pluck(880);
    tone(95, 0.33, 'triangle', 0.29, 30);
    dust(p.x, p.y, p.dir, '#f0c96d', 17);
    effects.push({ type: 'crest', t: 0, life: 0.312, x: p.x, y: p.y, z: p.z + 51, d: a.dir, elem: 'water' });
  }
}
function craneAura(f, a) {
  const u = a.t * a.rate,
    q = clamp((u - 0.03) / 0.714, 0, 1);
  if (f !== player || a.kind !== 'craneKick') return;
  c.save();
  c.scale(f.dir, 1);
  const x = -64 + q * 408,
    y = -89 - 68 * Math.sin(q * Math.PI) - Math.max(0, q - 0.67) * 264;
  c.globalAlpha = clamp(Math.min(q, 1 - q) * 6, 0, 1);
  pool(x, y, 97, '#aa7241');
  for (let i = 0; i < 13; i++) {
    const t = (i * 1.451 + q * 4) % 1,
      w = 67 * Math.sin(i * 2.07 + q * 1.2);
    line(x - 22 - t * 89, y + w, x - 35 - t * 141, y + w + 13 * t, i % 2 ? '#ffdb809e' : '#cdfdf67c', 2);
  }
  wingStamp(q, x, y, 1, 0.497, 0.89);
  if (u < 0.59) {
    const v = u < 0.292 ? u / 0.292 : u < 0.488 ? (u - 0.292) / 0.196 : (u - 0.488) / 0.195;
    const rad = a.reach * 0.66;
    for (let n = 0; n < 3; n++)
      ribbon(0, -32, rad + n * 7, v * 5.21 + n * 0.31, 2.58, 9 - n * 2, 0.38, n ? '#fff3b6' : '#6cc9be');
  }
  c.restore();
}
