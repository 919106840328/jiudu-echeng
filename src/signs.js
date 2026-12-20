// Signs occupy world space. Only the background invites travel, with no floating hotspots.
const shopSigns = {
  street: [null, ['晒衣巷', 189, -61, 'vertical'], null],
  alley: [['恒生印铺', 189, 0, 'wood'], ['黎黄陂路', 226, 0, 'enamel'], ['过早街', 161, 0, 'enamel'], null, null],
  red: [null, ['晒衣巷', 124, 0, 'lintel'], ['旧唱片', 212, 0, 'wood']],
  pier: [['存票处', 223, 0, 'wood'], ['琴台线', 255, 0, 'bus'], null, ['汉阳渡', 219, 0, 'post']],
  wharf: [
    ['石记货仓', 188, 0, 'wood'],
    ['听船处', 258, 0, 'post'],
    ['江汉关', 227, 0, 'post'],
    ['古琴台', 215, 0, 'post']
  ],
  qin: [['江汉关', 229, 0, 'post'], null, ['听江', 246, 37, 'wood']],
  market: [null, ['户部巷', 183, 0, 'vertical'], ['黄鹤楼', 229, 59, 'post'], null],
  foodlane: [
    ['福记蒸笼', 177, 0, 'wood'],
    ['司门口', 165, 0, 'lintel'],
    ['汉阳渡', 215, 0, 'vertical'],
    ['戏台', 170, 0, 'wood']
  ],
  tower: [['司门口', 235, 0, 'post'], null, null, ['夜擂', 231, 0, 'post']],
  noodle: [['出口', 222, 0, 'enamel'], null, null],
  comic: [['出口', 211, 0, 'enamel'], null, null, ['二楼影厅', 162, 0, 'wood']],
  soup: [null, null, ['出口', 207, 0, 'enamel']],
  video: [['下楼', 229, 0, 'enamel'], null, null]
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
  const props = shopSigns[zone];
  for (let d of doors) {
    let x = proj(d.x, d.y),
      y = sightY(d.y);
    if (x < -120 || x > 1080) continue;
    const plate = props?.[d.index];
    if (plate) {
      let [str, y0, dx, k] = plate;
      placard(x + dx, sightY(y0), str, k, y - 8);
    }
    signProps(d, x, y);
  }
  if (zone === 'red') issueMark();
  // Worn paint on the road, in perspective at the foot of the crossing.
  const out = foreground[zone];
  if (!out) return;
  let x = proj(scene.width * out[0], 510),
    y = sightY(516);
  c.save();
  c.translate(x, y);
  c.transform(1.06, 0, 0.09, 0.61, 0, 0);
  c.globalAlpha = 0.61;
  c.font = 'bold 20px "Microsoft YaHei",sans-serif';
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.fillStyle = '#f1deae';
  c.fillText('往 ' + world[out[1]].name, 0, 1);
  for (let k of [-1, 1]) for (let j = 0; j < 2; j++) rect(k * (58 + j * 12) - 3, -13, 6, 27, '#ddcc9d');
  c.restore();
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
