// Name scenery by target, not by door index: the same street grid that
// controls travel supplies the labels for every actual crossing.
const shopSigns = {
  print: ['恒生印铺', 189, 0, 'wood'], disc: ['旧唱片', 212, 0, 'wood'],
  ticket: ['存票处', 223, 0, 'wood'], staff: ['石记货仓', 188, 0, 'wood'],
  boat: ['听船处', 258, 0, 'post'], strings: ['听江', 246, 37, 'wood'],
  steam: ['福记蒸笼', 177, 0, 'wood'], stage: ['戏台', 170, 0, 'wood'],
  seal: ['夜擂', 231, 0, 'post'], video: ['二楼影厅', 162, 0, 'wood']
};
function placeLabels() {
  const nodes = $('sceneBtns').children;
  if (mode !== 'play' || nodes.length < doors.length) return;
  for (const d of doors) {
    const el = nodes[d.index],
      x = proj(d.x, d.y),
      y = sightY(d.y);
    const isGate = !!world[d.target],
      w = isGate ? doorSpan(d) * 1.8 : 88,
      h = isGate ? 174 : d.npc != null ? 116 : 121;
    el.style.left = x / 9.6 + '%';
    el.style.top = (y - h * 0.47) / 5.4 + '%';
    el.style.width = w / 9.6 + '%';
    el.style.height = h / 5.4 + '%';
    el.hidden = !!(lake && d.npc != null) || x < -w / 2 || x > 960 + w / 2;
  }
}
function placard(x, y, name, kind, foot) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  const vertical = kind === 'vertical',
    post = kind === 'post' || kind === 'bus',
    road = kind === 'enamel' || kind === 'bus',
    arch = kind === 'lintel';
  const fs = vertical || arch ? 15 : 13,
    w = vertical ? 23 : name.length * fs + 19,
    h = vertical ? name.length * fs + 17 : arch ? 25 : 22;
  const ink = road ? '#dae8db' : '#fed78e',
    edge = road ? '#a7d1cb' : '#b87d46';
  if (post) {
    rect(-2, 0, 6, foot - y, '#322222');
    rect(-1, 0, 2, foot - y, '#927454');
    rect(-7, foot - y - 4, 15, 4, '#35231e');
  }
  if (arch) {
    for (let k of [-1, 1]) {
      rect(k * 22, -59, 3, 47, '#361f1a');
      rect(k * 22, -59, 1, 46, '#be894e');
    }
  }
  if (vertical) {
    rect(-18, -h / 2 - 5, 39, 4, '#3d231e');
    rect(-7, -h / 2 - 3, 2, 4, edge);
    rect(6, -h / 2 - 3, 2, 4, edge);
  }
  rect(-w / 2 - 2, -h / 2 - 1, w + 6, h + 6, '#20120fb5');
  rect(-w / 2 - 1, -h / 2 - 2, w + 2, h + 4, '#2c211e');
  rect(-w / 2, -h / 2, w, h, edge);
  rect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, road ? '#16444b' : vertical ? '#762617' : arch ? '#252825' : '#452b21');
  for (let d of [-1, 1]) {
    rect(d * (w / 2 - 4) - 1, -h / 2 + 3, 2, 2, edge);
    rect(d * (w / 2 - 4) - 1, h / 2 - 5, 2, 2, edge);
  }
  c.font = 'bold ' + fs + 'px ' + (road ? '"Microsoft YaHei"' : '"KaiTi","STKaiti"') + ',serif';
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.fillStyle = ink;
  if (vertical) Array.from(name).forEach((ch, i) => c.fillText(ch, 0, 1 + (i - (name.length - 1) / 2) * fs));
  else c.fillText(name, 0, 1);
  c.restore();
}
function signProps(d, x, y) {
  if (d.target === 'soupStory') {
    c.save();
    c.translate(x, y - 5);
    rect(-19, -39, 6, 39, '#4a2d25');
    rect(12, -39, 6, 39, '#4a2d25');
    rect(-25, -41, 50, 7, '#9c5d36');
    rect(-17, -57, 34, 16, '#182135');
    rect(-13, -54, 25, 3, '#d9b252');
    ellipse(-10, -46, 3, 3, '#929e8e');
    ellipse(9, -46, 3, 3, '#929e8e');
    line(9, -55, 21, -79, '#aba28e', 1.5);
    c.restore();
  } else if (d.target === 'post') {
    shadow(x, y, 24, 5);
    c.save();
    c.translate(x, y);
    rect(-8, -75, 16, 74, '#59311d');
    rect(-5, -72, 7, 71, '#ac6635');
    rect(-5, -72, 2, 71, '#f3bb66');
    rect(-8, -58, 16, 4, '#ab3724');
    rect(-8, -32, 16, 3, '#65271d');
    for (const [v, m] of [
      [-1, -53],
      [1, -42],
      [-1, -18]
    ]) {
      line(2, m, 23 * v, m - 8, '#492417', 7);
      line(2, m - 1, 23 * v, m - 9, '#ce8445', 4);
    }
    rect(-15, -4, 30, 5, '#442621');
    c.restore();
  } else if (d.target === 'tiles') {
    for (let i = 0; i < 4; i++) {
      let a = x - 25 + i * 16;
      line(a, y, a + 6, y - 10, i === 1 ? '#f4df95' : '#273b45', 13);
      line(a - 5, y + 2, a + 6, y + 2, '#9d753d', 2);
    }
  } else if (d.target === 'photo') {
    rect(x - 14, y - 46, 41, 45, '#512c1b');
    rect(x - 11, y - 43, 35, 38, '#edcf8b');
    rect(x - 9, y - 40, 31, 25, '#846652');
    for (let i = 0; i < 5; i++) {
      let k = i * 6 + x - 7;
      rect(k, y - 30 + (i % 2) * 3, 4, 13, i % 2 ? '#d4b488' : '#403a39');
      rect(k, y - 33 + (i % 2) * 3, 4, 4, '#edc69b');
    }
    rect(x - 10, y - 10, 26, 1, '#6b3924');
  } else if (['reel', 'ticket', 'ledger', 'bell'].includes(d.target)) {
    c.save();
    c.translate(x, y - 2);
    if (d.target === 'bell') {
      line(0, -125, 0, -89, '#cd4531', 2);
      ellipse(0, -87, 7, 7, gold);
      rect(-6, -84, 12, 2, '#7e4724');
      line(0, -82, 1, -70, '#bc3721', 3);
    } else {
      rect(-14, -36, 5, 35, '#60311f');
      rect(9, -36, 5, 35, '#60311f');
      rect(-21, -38, 42, 8, '#613627');
      rect(-21, -39, 42, 3, '#b36d36');
      if (d.target === 'reel') {
        rect(-13, -51, 26, 12, '#151821');
        rect(-10, -49, 20, 7, '#b29569');
        for (let k of [-6, 6]) ellipse(k, -46, 3, 3, '#302728');
      } else {
        rect(-13, -53, 27, 14, '#eee1b4');
        rect(-12, -53, 3, 14, '#8f3d33');
        for (let k = 0; k < 4; k++) rect(-5 + k * 4, -51, 1, 9, '#693734');
      }
    }
    c.restore();
  }
}
function signs() {
  for (const d of doors) {
    const x = proj(d.x, d.y), y = sightY(d.y);
    if (x < -120 || x > 1080) continue;
    const plate = d.target==='print'&&flag('shopReopened')?null:shopSigns[d.target];
    if (plate) {
      const [str, y0, dx, kind] = plate;
      placard(x + dx, sightY(y0), str, kind, y - 8);
    }
    if (districts.includes(d.target)) {
      placard(x, sightY(scene.min - 133), '↑ ' + world[d.target].name, 'enamel', y - 8);
    }
    signProps(d, x, y);
  }
  wards08.drawSigns();
  if (zone === 'red') issueMark();
  if (wards08.training()||schoolPracticing()) return;
  // The near edge is the way back. Never paint a way through a dead end.
  for (const step of streetPaths[zone]) {
    if (step.key === 'W') continue;
    const front = step.key === 'S';
    const fromLeft = step.key === 'A';
    const at = front ? scene.width * (step.x ?? .5) : fromLeft ? 80 : scene.width - 80;
    const name = world[step.to].name;
    const label = front ? '↓ ' + name : fromLeft ? '← ' + name : name + ' →';
    c.save();
    const atFeet = front && Math.abs(at-player.x)<76 && player.y>438;
    const labelX = proj(at,498) + (atFeet ? (player.x>=at ? -97 : 97) : 0);
    c.translate(labelX, sightY(front ? 477 : 465));
    c.transform(1, 0, .08, .79, 0, 0);
    c.font = 'bold 18px "KaiTi","STKaiti",serif';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.strokeStyle = '#382617bc';
    c.lineWidth = 3;
    c.strokeText(label, 0, 0);
    c.fillStyle = '#f7e5b6';
    c.fillText(label, 0, 0);
    c.restore();
  }
}
function drawCover() {
  c.imageSmoothingEnabled = true;
  c.drawImage(images.cover, 0, 0, 960, 540);
  for (let i = 0; i < 48; i++) {
    const q = (ambient * (0.06 + (i % 5) * 0.011) + i * 0.7171) % 1;
    c.globalAlpha = 0.88 * Math.sin(q * Math.PI);
    rect(
      ((i * 167.7 + q * 85 + 8 * Math.sin(q * 11 + i)) % 1000) - 20,
      545 - q * (183 + (i % 8) * 51),
      i % 3 === 0 ? 2.8 : 1.7,
      i % 3 === 1 ? 2 : 1,
      i % 2 ? '#ffba4c' : '#fff2b0'
    );
  }
  c.globalAlpha = 1;
}
