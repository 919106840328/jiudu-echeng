'use strict';
// 南光照相馆. A press plate is optional, purchased once, and never changes combat stats.
const editions = [
  [
    '过早一拳',
    'street',
    '拼好第一卷底片',
    0,
    0,
    '#862e1e',
    '#ffc16a',
    '过早街',
    '先吃一碗面。打抱不平，等碗放稳了再讲。'
  ],
  [
    '借风过江',
    'wharf',
    '实战换招六连，或一招三倒',
    76,
    1,
    '#204a5b',
    '#a7dfef',
    '汉阳桥埠',
    '借人一把力，替人挡一阵风。'
  ],
  [
    '月湖听弦',
    'qin',
    '在古琴台合奏《高山流水》',
    96,
    2,
    '#125049',
    '#abecd3',
    '古琴台',
    '这一声空拍，是留给对面的人。'
  ],
  [
    '白鹤归街',
    'foodlane',
    '户部巷戏台完成第三折',
    168,
    4,
    '#7b2a28',
    '#ffd688',
    '户部巷',
    '白鹤落在街心，抬它的人都上了台。'
  ]
];
const canPlate = (i) =>
  [db.playhouse.film[0] > 0, db.combos > 0 || db.record >= 3, flag('fullWin'), db.showLevel >= 3][i];
const plateOwned = (i) => flag('edition' + i);
const plateKey = (m) => m.s * 16 + m.i;
const plateMove = (code) => Object.entries(motionData).find(([, m]) => plateKey(m) === code);
const pressMoves = () => Object.entries(motionData).filter(([, m]) => known(m.s, m.i));
let plateDraft = null,
  plateCache = null;
function printScene(surface, id, code, assets = images) {
  const [title, bg, , , , red, accent, spot, motto] = editions[id],
    ctx = surface.getContext('2d'),
    im = assets[bg];
  const [k, m] = plateMove(code) || plateMove(33);
  const W = 1080,
    H = 1500,
    cream = '#f9edce',
    ink = '#17222b';
  const inkline = (x, y, x1, y1, col, t = 2) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = t;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };
  function box(x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }
  function stroke(x, y, w, h, col, t = 1) {
    ctx.strokeStyle = col;
    ctx.lineWidth = t;
    ctx.strokeRect(x, y, w, h);
  }
  function print(text, x, y, px, col, align = 'left', brush = false, bold = true, max) {
    ctx.fillStyle = col;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.font =
      (bold ? 'bold ' : '') +
      px +
      'px ' +
      (brush ? '"KaiTi","STKaiti","Songti SC",serif' : '"Microsoft YaHei","PingFang SC",sans-serif');
    if (max) ctx.fillText(text, x, y, max);
    else ctx.fillText(text, x, y);
  }
  function fig(name, n, cx, cy, maxW, maxH, flip = 1) {
    const [x0, y0, x1, y1] = rects[name][n],
      w = x1 - x0,
      h = y1 - y0,
      scale = Math.min(maxW / w, maxH / h);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flip, 1);
    ctx.drawImage(assets[name], x0, y0, w, h, (-w * scale) / 2, (-h * scale) / 2, w * scale, h * scale);
    ctx.restore();
  }
  ctx.save();
  ctx.scale(surface.width / W, surface.height / H);
  box(0, 0, W, H, cream);
  stroke(23, 23, 1034, 1454, red, 4);
  stroke(31, 31, 1018, 1438, red, 1.5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(47, 47, 986, 1406);
  ctx.clip();
  const r = 986 / 988,
    sx = Math.min(im.width - im.height * r, [0.12, 0.1, 0.3, 0.2][id] * im.width);
  ctx.drawImage(im, sx, 0, r * im.height, im.height, 47, 180, 986, 988);
  const grad = ctx.createLinearGradient(0, 170, 0, 1180);
  grad.addColorStop(0, '#0e17254d');
  grad.addColorStop(0.47, '#0e172500');
  grad.addColorStop(0.76, '#0c1b284d');
  grad.addColorStop(1, '#08151ffe');
  box(47, 178, 987, 992, grad);
  const shade = ctx.createLinearGradient(28, 500, 910, 500);
  shade.addColorStop(0, '#0b1929ce');
  shade.addColorStop(0.51, '#0c1c291a');
  shade.addColorStop(1, '#10233718');
  box(47, 178, 987, 991, shade);
  ctx.save();
  ctx.fillStyle = accent + '70';
  ctx.beginPath();
  ctx.arc(703, 574, 290, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = cream + 'd3';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(703, 574, 302, -1.65, 0.88);
  ctx.stroke();
  for (let i = 0; i < 27; i++) {
    const d = i * 2.4,
      y = 531 + Math.sin(d) * 338,
      x = 701 + Math.cos(d) * 328;
    inkline(x, y, x - 20 + 8 * Math.sin(i), y + 12, accent + (i % 2 ? 'df' : '94'), i % 3 === 0 ? 8 : 3);
  }
  ctx.restore();
  if (id === 3) {
    ctx.save();
    ctx.shadowColor = '#5a3317';
    ctx.shadowBlur = 14;
    fig('wing', 1, 691, 486, 707, 498);
    ctx.restore();
  }
  const shot = m.frames.findIndex((row) => row[4] > 0),
    key =
      {
        forge: 11,
        craneKick: 9,
        mirror: 8,
        dodge: 7,
        blink: 7,
        parry: 11,
        staff: 10,
        grab: 11,
        round: 16,
        hammer: 9,
        gate: 13,
        swallow: 10,
        beam: 11,
        wave: 11,
        returning: 11,
        orb: 9,
        sun: 9,
        sixRay: 10,
        triple: 10,
        chord: 10
      }[k] ?? Math.max(shot, 8);
  const [sheet, n, , , , , flip] = m.frames[key][0];
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.lineCap = 'round';
  for (let j = 0; j < 6; j++) {
    ctx.lineWidth = j === 0 ? 23 : 3 + j;
    ctx.globalAlpha = j === 0 ? 0.77 : 0.64;
    ctx.beginPath();
    ctx.moveTo(943 - 4 * j, 562 + j * 15);
    ctx.bezierCurveTo(1185 - j * 30, 978, 562 + j * 80, 994, 296 + 20 * j, 771 + 8 * j);
    ctx.stroke();
  }
  ctx.restore();
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.shadowColor = '#0a1b25c7';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = 14;
  fig(sheet, n, id === 3 ? 637 : 658, id === 3 ? 741 : 690, 716, id === 3 ? 518 : 630, flip);
  ctx.restore();
  ctx.save();
  ctx.shadowColor = '#111820';
  ctx.shadowOffsetY = 5;
  ctx.shadowBlur = 7;
  [...title].forEach((letter, i) =>
    print(letter, 173 + i * 3, 334 + 161 * i, 162, i === 0 ? accent : cream, 'center', true)
  );
  ctx.restore();
  ctx.save();
  ctx.translate(101, 940);
  ctx.rotate(-0.067);
  box(0, 0, 122, 67, red);
  stroke(4, 4, 114, 59, cream, 2);
  print('沈砚', 61, 35, 45, cream, 'center', true);
  ctx.restore();
  print(motto, 90, 1081, 37, cream, 'left', true, true, 896);
  inkline(89, 1136, 991, 1136, accent, 3);
  box(47, 47, 986, 145, red);
  print('鄂 城 侠 报', 77, 123, 95, cream, 'left', true, true, 535);
  inkline(655, 71, 655, 170, cream, 2);
  print('拳 过 九 渡　 / 　鄂 城 篇', 687, 96, 25, cream, 'left', false, true, 305);
  print('第 〇 ' + ['一', '二', '三', '四'][id] + ' 号　 ·　' + spot, 687, 146, 31, cream, 'left', true, true, 303);
  box(47, 1158, 986, 296, cream);
  print('封面武学', 76, 1222, 34, red);
  print(m.name, 261, 1222, 56, ink, 'left', true, true, 565);
  print('Lv.' + db.level, 993, 1222, 49, red, 'right');
  inkline(75, 1270, 1003, 1270, ink, 2);
  const list = [
    ['拳 脚 连 击', db.topChain],
    ['一 招 放 倒', db.record],
    ['武 学 在 身', pressMoves().length + ' / 40'],
    ['吃 遍 鄂 城', db.tasted.length + ' / 6']
  ];
  list.forEach(([n, v], i) => {
    let x = 191 + 231 * i;
    print(n, x, 1311, 24, red, 'center');
    print(String(v), x, 1366, 50, ink, 'center', true);
    if (i < 3) inkline(x + 115, 1296, x + 115, 1380, red + '6d');
  });
  inkline(76, 1408, 1003, 1408, red, 1);
  print('南 光 照 相 馆　　·　　黎 黄 陂 路', 540, 1433, 22, red, 'center');
  ctx.restore();
  ctx.restore();
}
function issueMark() {
  if (db.issue < 0 || zone !== 'red' || !plateOwned(db.issue)) return;
  const key =
    db.issue +
    '/' +
    db.coverArt +
    '/' +
    db.level +
    '/' +
    db.topChain +
    '/' +
    db.record +
    '/' +
    db.known.length +
    '/' +
    db.tasted.length;
  if (plateCache?.key !== key) {
    const el = document.createElement('canvas');
    el.width = 270;
    el.height = 375;
    printScene(el, db.issue, db.coverArt);
    plateCache = { key, el };
  }
  const x = proj(366, 319),
    y = sightY(292);
  if (x < -90 || x > 1040) return;
  c.save();
  c.translate(x, y);
  ellipse(3, -1, 41, 5, '#1a0d067d');
  for (const a of [-1, 1]) {
    line(a * 19, -68, a * 29, 0, '#522d1a', 6);
    line(a * 19 - 1, -67, a * 29 - 1, -1, '#d28740', 1.7);
  }
  c.transform(1, 0, -0.04, 1, 0, 0);
  rect(-36, -111, 72, 96, '#65341c');
  rect(-34, -109, 68, 92, '#bb7636');
  c.drawImage(plateCache.el, -32, -107, 64, 88.888);
  rect(-40, -19, 80, 4, '#844121');
  rect(-40, -19, 80, 1, '#e6b673');
  c.restore();
}
function openPress(id, pose = 5, confirm = false, receipt = '') {
  const list = pressMoves();
  if (!editions[id] || !list.some(([, m]) => plateKey(m) === pose)) return;
  panel = 'press';
  plateDraft = { id, pose, confirm };
  const [name, , task, g, m, , , spot, motto] = editions[id],
    got = plateOwned(id),
    claim = canPlate(id),
    value = priceLabel(g, m);
  const line = got
    ? '已有底版，改动作、再印和换展都免费。'
    : claim
      ? g
        ? '这套底版 ' + value + '，每套只付一次。'
        : '邱师傅请你印第一张。'
      : '先' + task + '。' + (g ? '制版费 ' + value + '。' : '完成后第一张免费。');
  let controls = '';
  if (got) {
    const up = db.issue === id && db.coverArt === pose;
    controls =
      btn(up ? '从门口撤下' : '挂到店门口', 'pressHang', up ? '' : 'primary') +
      btn('保存 PNG', 'pressSave', 'primary');
  } else if (claim) {
    if (confirm && canAfford(g, m)) controls = btn('再想想', 'pressNo') + btn('付 ' + value, 'pressPay', 'primary');
    else if (!canAfford(g, m)) controls = '<span class="gold">' + shortfall(g, m) + '</span>';
    else controls = btn(g ? '请师傅制版' : '收下赠刊', g ? 'pressAsk' : 'pressPay', 'primary');
  }
  const tips = confirm ? '制版后还剩 ' + (db.coins - g) + ' 金、' + (db.medals - m) + ' 鹤纹币。' : receipt || motto;
  let ui = `<section class="pressbook"><canvas width="1080" height="1500" id="proof" aria-label="${name}封面样张"></canvas>
    <div class="presscopy"><div class="editionlist">${editions.map(([t], j) => btn((plateOwned(j) ? '已印 · ' : '') + t, 'pressNo:' + j, id === j ? 'chosen' : '')).join('')}</div>
    <p class="mint">沈砚　·　${spot}　／　${plateMove(pose)[1].name}</p>
    <div class="row">${btn('上一招', 'pressBefore')}${btn('下一招', 'pressAfter')}${btn('看大图', 'pressZoom')}</div>
    <div class="printquote">${tips}</div>
    <div class="note">在手 ${db.coins} 金、${db.medals} 鹤纹币。${line}</div>
    <div class="row">${controls}</div>
    <div class="note" id="noticePress">仅供留念，制版后自动展出。存图只有本机下载，数字取当前成绩。</div></div></section>`;
  modal('南光照相馆 · 鄂城侠报', ui, 'pressClose', '回照相馆');
  printScene($('proof'), id, pose);
}
function issueEdition(id, pose, confirm) {
  if (
    zone !== 'red' ||
    !editions[id] ||
    !canPlate(id) ||
    plateOwned(id) ||
    !pressMoves().some(([, m]) => plateKey(m) === pose)
  )
    return false;
  const [name, , , g, m] = editions[id];
  if ((g || m) && (!confirm || !charge('侠报 · ' + name, g, m))) return false;
  mark('edition' + id);
  db.issue = id;
  db.coverArt = pose;
  write();
  return true;
}
const pressSheets = {};
async function proofForDownload(id, pose) {
  if (typeof printFallback === 'undefined' || location.protocol !== 'file:') return $('proof');
  const m = plateMove(pose)[1],
    needed = new Set([editions[id][1], ...m.frames.map((row) => row[0][0])]);
  if (id === 3) needed.add('wing');
  await Promise.all(
    [...needed].map(async (k) => {
      if (!pressSheets[k]) {
        pressSheets[k] = new Image();
        pressSheets[k].src = printFallback[k];
      }
      await pressSheets[k].decode();
    })
  );
  const copy = document.createElement('canvas');
  copy.width = 1080;
  copy.height = 1500;
  printScene(copy, id, pose, pressSheets);
  return copy;
}
async function downloadPlate() {
  const { id, pose } = plateDraft;
  if (!plateOwned(id) || !pressMoves().some(([, m]) => plateKey(m) === pose)) return;
  let note = $('noticePress');
  const fail = () => {
    if (note) note.textContent = '当前浏览器限制直接保存。请打开单文件版，或选看大图后另存。';
  };
  try {
    const proof = await proofForDownload(id, pose);
    proof.toBlob((blob) => {
      if (!blob) return fail();
      const link = document.createElement('a'),
        url = URL.createObjectURL(blob);
      link.href = url;
      link.download = '鄂城侠报-' + editions[id][0] + '-' + plateMove(pose)[1].name + '.png';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 33000);
      if (note) note.textContent = '已请求保存 1080 × 1500 封面。若浏览器未下载，可点看大图后另存。';
    }, 'image/png');
  } catch {
    fail();
  }
}
function pressAction(v, i) {
  if (mode !== 'menu' || zone !== 'red') return false;
  if (v === 'pressShop' && panel === 'workshop') {
    openPress(db.issue < 0 ? 0 : db.issue, db.coverArt);
    return true;
  }
  if (!plateDraft || !['press', 'proofZoom'].includes(panel)) return false;
  const { id, pose, confirm } = plateDraft;
  if (v === 'pressClose' || v === 'back') {
    if (panel === 'proofZoom' || confirm) openPress(id, pose);
    else {
      plateDraft = null;
      workshopGuide('film');
    }
    return true;
  }
  if (v === 'pressNo') openPress(editions[i] ? i : id, pose);
  else if (v === 'pressAsk' && !plateOwned(id) && canPlate(id)) openPress(id, pose, true);
  else if (v === 'pressBefore' || v === 'pressAfter') {
    const list = pressMoves(),
      j = list.findIndex(([, m]) => plateKey(m) === pose);
    openPress(id, plateKey(list[(j + (v === 'pressAfter' ? 1 : -1) + list.length) % list.length][1]));
  } else if (v === 'pressHang' && plateOwned(id)) {
    if (db.issue === id && db.coverArt === pose) {
      db.issue = -1;
      db.coverArt = 33;
    } else {
      db.issue = id;
      db.coverArt = pose;
    }
    write();
    openPress(id, pose, false, db.issue === id ? '画报就放在照相馆门口，出门看看。' : '画架收进屋了，需要时再来。');
  } else if (v === 'pressPay') {
    let paid = issueEdition(id, pose, confirm);
    if (paid) chime();
    openPress(id, pose, false, paid ? '留一张给你，一张摆在店外头。' : '本次没有扣款。');
  } else if (v === 'pressSave') downloadPlate();
  else if (v === 'pressZoom') {
    panel = 'proofZoom';
    modal(
      '鄂城侠报 · ' + editions[id][0],
      '<canvas id="proof" width="1080" height="1500" class="largeprint"></canvas>' +
        (plateOwned(id) ? btn('保存 PNG', 'pressSave', 'primary') : '') +
        '<p id="noticePress" class="note">按 K 或返回收起大图。</p>',
      'pressClose',
      '看小样'
    );
    printScene($('proof'), id, pose);
  } else return false;
  return true;
}
