// Two neighbourhood games. Board state is private to a sitting. Only the result is saved.
const stations = [
  ['掸面', '抖开，别叫面粘到一块。'],
  ['焯水', '一滚就捞，外软里头弹。'],
  ['淋油', '顺着碗壁来，香味才留得住。'],
  ['拌酱', '腕子一翻，把底下的酱带上来。'],
  ['撒葱', '最后这一下，手要松。']
];
const prints = [
  ['散场前七分钟', 'negative', '上方是屋檐和飞鸟。红带子从椅背落到画外。'],
  ['江汉关的黄昏', 'pier', '从天际线和地砖下手，再找钟楼的影子。'],
  ['雨里的桥埠', 'wharf', '顺着桥梁和岸线，拼好江边的旧仓库。'],
  ['月下的鹤楼', 'tower', '从檐角、灯笼和台阶上找线索。']
];
const isWorkshop = () => mini && (mini.kind === 'wok' || mini.kind === 'film');
function workshopGuide(kind) {
  const cook = kind === 'wok',
    w = db.playhouse;
  panel = 'workshop';
  if (cook) {
    modal(
      '周记 · 一筷定乾坤',
      '<p class="info">周姨抄起一把竹筷，手腕一抖，面条在半空翻了个跟头。“手劲不小，敢不敢拌碗面试试？”</p>' +
        card(
          '过早五式　·　最佳 ' + w.wok + ' / 10',
          '竹筷扫到绿色时按 J、空格或点碗。绿区 1 分，正中金线 2 分，错过整轮就算失手。五道工序拿到 6 分出师。',
          '',
          false,
          0
        ) +
        '<p class="note">初次合格得 16 元宝、32 经验、热干面一碗，永久学会「添头」——生命类小吃额外恢复 5 点。首次满分另有 16 元宝。重做合格也有工钱，菜单暂停不扣时间。</p>' +
        '<div class="row bar">' +
        btn('接过竹筷', 'kitchen', 'primary') +
        btn('慢一点 · 同奖励', 'kitchen:slow') +
        btn('看菜单', 'counter') +
        '</div>',
      'back',
      '离开'
    );
  } else {
    modal(
      '南光照相馆 · 九格底片',
      '<p class="info">邱师傅拿来一沓被裁开的样片。“师傅洗相，徒弟拼。什么？你不是徒弟？那算临时工，有工钱。”</p>' +
        '<div class="row">' +
        btn(db.reunited && !flag('negative') ? '主线 · 取回底片' : '和邱师傅说话', 'askPhotographer', 'primary') +
        btn('印鄂城侠报', 'pressShop') +
        (w.film[0] ? btn('重看第一卷', 'photoAlbum') : '') +
        '</div><div class="grid">' +
        prints
          .map(([title, , hint], i) => {
            let best = w.film[i];
            return card(
              '卷 ' + (i + 1) + '　' + title,
              !i || w.film[0] ? hint : '先复原第一卷，邱师傅才放心把它交给你。',
              !i || w.film[0]
                ? btn(best ? '最佳 ' + best + ' 步' : '拼图', 'develop:' + i, best ? '' : 'primary')
                : '',
              !!best
            );
          })
          .join('') +
        '</div><p class="note">点两格交换，或 WASD 移动，J 选定，再按 J 交换。不限时。拼齐四卷可领 24 元宝、20 经验。第一卷首次复原得 22 元宝、40 经验和饰品「定影镜」。每卷第一次 8 步内完成，另得 16 元宝。</p>' +
        '<div class="note">拼图是照相馆的临时工，取主线底片只要和邱师傅说话。</div>',
      'back',
      '离开'
    );
  }
}
function workshopStart(kind, id = 0) {
  if (kind === 'film' && (!prints[id] || (id && !db.playhouse.film[0]))) return;
  const film = kind === 'film',
    m = (mini = {
      kind,
      id,
      elapsed: 0,
      last: performance.now(),
      selected: -1,
      cursor: 0,
      tiles: Array.from({ length: 9 }, (_, i) => i),
      turns: 0,
      mark: -1,
      until: 0,
      done: 0,
      phase: 0,
      hits: 0,
      grades: [],
      slow: id === 'slow',
      targets: [0.56, 0.37, 0.68, 0.41, 0.57].map((v) => v + rand(-0.061, 0.061))
    });
  // Sattolo's algorithm creates a single 9-cycle. It always takes exactly 8 optimal swaps.
  if (film)
    for (let i = 8; i > 0; i--) {
      const j = Math.floor(Math.random() * i);
      [m.tiles[i], m.tiles[j]] = [m.tiles[j], m.tiles[i]];
    }
  show('mini', '', '');
}
function workshopAction(v, i, s) {
  if (v === 'wok' && zone === 'noodle') workshopGuide('wok');
  else if (v === 'kitchen' && zone === 'noodle') workshopStart('wok', s === 'slow' ? 'slow' : 0);
  else if (v === 'counter' && zone === 'noodle') inventory('food');
  else if (v === 'film' && zone === 'red') workshopGuide('film');
  else if (v === 'develop' && zone === 'red') workshopStart('film', i);
  else if (v === 'askPhotographer' && zone === 'red') photographer();
  else if (v === 'photoAlbum' && db.playhouse.film[0]) {
    panel = 'album';
    modal(
      '散场前七分钟',
      '<div class="album"><img alt="散场前，江边的白鹤、橘猫和空椅" src="' +
        ASSETS.negative +
        '"><div><p>江风把两截红布接成了一条。</p><p>邱师傅翻过照片。背后有一行蓝圆珠笔的小字。</p><p class="gold">“人都让你拍进去了，你坐哪儿呢？”</p><p>有只小小的猫爪印，偏巧就按在那个问号上。</p>' +
        btn('收起相片', 'back', 'primary') +
        '</div></div>'
    );
  } else return false;
  return true;
}
function wokProgress(m) {
  const i = Math.min(m.grades.length, 4),
    duration = (1.48 - i * 0.106) * (m.slow ? 1.63 : 1);
  const phase = (m.elapsed - m.phase) / duration;
  return {
    i,
    cursor: 1 - abs(1 - clamp(phase, 0, 2)),
    over: phase > 2,
    target: m.targets[i],
    green: 0.163 - i * 0.011,
    core: 0.059 - i * 0.0045
  };
}
function gradeBowl(m, timeout = false) {
  if (m.elapsed < m.phase || m.done) return;
  const r = wokProgress(m),
    delta = abs(r.cursor - r.target);
  const grade = timeout || delta > r.green ? 0 : delta < r.core ? 2 : 1;
  m.hits += grade;
  m.grades.push(grade);
  m.mark = grade;
  m.final = r;
  m.phase = m.elapsed + 0.62;
  if (m.grades.length === 5) m.done = m.elapsed + 0.86;
  tone([181, 442, 584][grade], 0.27, 'triangle', 0.21, [120, 660, 912][grade]);
  if (grade === 2) tone(880, 0.22, 'sine', 0.1, 1046, 0.096);
}
function selectTile(m, q) {
  if (m.done || q < 0 || q >= 9) return;
  m.cursor = q;
  if (m.selected < 0) {
    m.selected = q;
    tone(415, 0.12, 'triangle');
    return;
  }
  if (q === m.selected) {
    m.selected = -1;
    return;
  }
  const a = m.selected;
  m.selected = -1;
  [m.tiles[q], m.tiles[a]] = [m.tiles[a], m.tiles[q]];
  m.turns++;
  m.mark = a;
  m.until = m.elapsed + 0.32;
  if (m.tiles.every((n, i) => n === i)) {
    m.done = m.elapsed + 1.4;
    chime();
  } else tone(m.tiles[q] === q || m.tiles[a] === a ? 610 : 320, 0.21, 'triangle', 0.13, 551);
}
function workshopUpdate(m) {
  if (m.done) {
    if (m.done <= m.elapsed) workshopEnd(m);
    return;
  }
  if (m.kind === 'wok' && wokProgress(m).over) gradeBowl(m, true);
}
function workshopPress(k, x, y) {
  if (mode !== 'mini' || !isWorkshop()) return;
  const m = mini;
  miniTick(performance.now());
  if (mode !== 'mini' || !m || m.done) return;
  const ok = k === 'KeyJ' || k === 'Space' || k === 'Enter';
  if (m.kind === 'wok') {
    if (ok || k === 'touch') gradeBowl(m);
    return;
  }
  const q = m.cursor;
  if (k === 'touch') {
    const col = Math.floor((x - 65) / 148),
      row = Math.floor((y - 53) / 148);
    if (col >= 0 && col < 3 && row >= 0 && row < 3) selectTile(m, row * 3 + col);
  } else if (ok) selectTile(m, q);
  else if (['ArrowUp', 'KeyW'].includes(k)) m.cursor = (q + 6) % 9;
  else if (['ArrowDown', 'KeyS'].includes(k)) m.cursor = (q + 3) % 9;
  else if (['ArrowLeft', 'KeyA'].includes(k)) m.cursor = q % 3 ? q - 1 : q + 2;
  else if (['ArrowRight', 'KeyD'].includes(k)) m.cursor = q % 3 === 2 ? q - 2 : q + 1;
  else if (k === 'KeyK') m.selected = -1;
}
function workshopEnd(m) {
  const cook = m.kind === 'wok',
    w = db.playhouse,
    good = cook ? m.hits >= 6 : true;
  const first = good && !(cook ? flag('sauce') : w.film[m.id]);
  const title = cook ? '一筷定乾坤' : prints[m.id][0];
  const perfect = good && (cook ? m.hits === 10 : m.turns <= 8);
  const goldAward = perfect && !flag('clean' + (cook ? 'W' : m.id));
  const pay = first ? (cook ? 16 : m.id === 0 ? 22 : 12) : good ? (perfect ? 7 : 4) : 0;
  const study = first ? (cook ? 32 : m.id === 0 ? 40 : 24) : good ? 4 : 0;
  let detail = '',
    receipt = '';
  if (cook) {
    w.wok = Math.max(w.wok, m.hits);
    if (first) {
      mark('sauce');
      db.food[0]++;
      detail = '学会「添头」 · 所有生命类食物额外恢复 5 点，热干面 ×1。';
    }
    receipt = m.hits + ' / 10 分　·　最佳 ' + w.wok + ' 分';
  } else {
    w.film[m.id] = Math.min(m.turns, w.film[m.id] || 1e6);
    if (first && w.film.every(Boolean))
      detail = '四卷都修好了！去鄂城志的街坊委托，领取「一卷四景」的 24 元宝和 20 经验。';
    if (first && !m.id) {
      own(lensID);
      detail = '获得饰品「定影镜」。佩戴后，连击判定多留半秒。红带子旁边那把空椅，原来在等拍照的人。';
    }
    receipt = m.turns + ' 步　·　最佳 ' + w.film[m.id] + ' 步';
  }
  if (goldAward) mark('clean' + (cook ? 'W' : m.id));
  if (good) {
    w.sessions++;
    receipt += '　／　' + settle(title, pay, study, +goldAward, true);
    chime();
  } else detail = '绿区有 1 分，金线有 2 分。看准了再下筷，也能换成慢档练手。';
  write();
  panel = 'workDone';
  const say = cook
    ? !good
      ? '“没熟的我来回锅。别慌，咱们不扣工钱。”'
      : perfect
        ? '“你这手腕，改天帮我翻一锅豆皮吧。”'
        : '“原来这招叫回环拳，我一直叫它拌匀了。”'
    : !m.id
      ? '邱师傅把照片夹到晾衣绳上。“一张好照片，得容得下一把空椅子。”'
      : '邱师傅把一只信封往你手里一塞。“寄给照片里的人。地址嘛，他们认得回家的路。”';
  modal(
    title + '　·　' + (perfect ? '甲等' : good ? '完工' : '再试一碗'),
    '<div class="readout">' +
      receipt +
      '</div><p class="info">' +
      say +
      '</p>' +
      (detail ? '<p class="gold">' + detail + '</p>' : '') +
      '<div class="row bar">' +
      btn('再来一次', cook ? 'kitchen' + (m.slow ? ':slow' : '') : 'develop:' + m.id, 'primary') +
      btn(cook ? '回灶台' : '换底片', m.kind) +
      (!cook ? btn('看照片', 'photoAlbum') : btn('看菜单', 'counter')) +
      btn('回去', 'back') +
      '</div>'
  );
}
function workshopDraw(m) {
  if (m.kind === 'film') return drawFilm(m);
  const holding = m.elapsed < m.phase || m.done,
    r = holding ? m.final : wokProgress(m);
  c.imageSmoothingEnabled = false;
  c.drawImage(images.sesame, 0, 0, 960, 540);
  for (let j = 0; j < 5; j++) {
    const q = (m.elapsed * 0.39 + j * 0.17) % 1;
    c.save();
    c.globalAlpha = 0.21 * Math.sin(q * Math.PI);
    for (let i = 0; i < 10; i++)
      rect(172 + j * 18 + Math.sin(i * 0.39 + q * 9 + j) * 8, 292 - q * 133 - i * 3, 3, 3, '#fffce2');
    c.restore();
  }
  let mid = 708;
  rect(505, 48, 404, 448, '#1e110de3');
  for (let y of [48, 494]) {
    rect(505, y, 404, 2, '#c58a45');
    rect(512, y + (y === 48 ? 6 : -6), 390, 1, '#955525');
  }
  word(mid, 91, '一 筷 定 乾 坤', 27, gold, 'center');
  word(
    mid,
    127,
    '周记 · 过早五式　／　' + (m.slow ? '慢档' : '常速') + '　／　' + m.hits + ' 分',
    15,
    '#f8e5be',
    'center'
  );
  for (let i = 0; i < 5; i++) {
    const x = 562 + i * 73,
      score = m.grades[i],
      on = r.i === i;
    rect(x - 27, 158, 54, 58, on ? '#974123' : '#462d1d');
    rect(x - 27, 158, 54, 2, on ? gold : '#875031');
    word(x, 177, stations[i][0], 16, on ? cream : '#f6d6a5', 'center');
    word(
      x,
      201,
      score == null ? '·' : ['失手', '一分', '二分'][score],
      12,
      score === 2 ? gold : score ? jade : '#d9a594',
      'center'
    );
  }
  word(mid, 251, stations[r.i][1], 17, cream, 'center');
  const left = 545,
    w = 325,
    y = 300;
  rect(left, y, w, 17, '#67432d');
  rect(left + w * (r.target - r.green), y, w * r.green * 2, 17, '#298367');
  rect(left + w * (r.target - r.core), y, w * r.core * 2, 17, '#f2ac39');
  for (let i = 0; i <= 20; i++) rect(left + (i * w) / 20, y + 19, 1, i % 5 === 0 ? 9 : 4, '#b0875c');
  const x = left + r.cursor * w;
  rect(x - 4, y - 18, 9, 46, '#3b1609');
  rect(x - 2, y - 20, 5, 48, '#fff1c0');
  rect(x - 2, y - 20, 5, 9, '#d45733');
  word(
    mid,
    362,
    holding ? ['再稳一点', '恰到好处　＋1', '正中火候　＋2'][m.mark] : '绿区得 1 分　·　金线得 2 分',
    18,
    holding ? jade : gold,
    'center'
  );
  rect(565, 395, 287, 51, '#8b2d16');
  rect(566, 395, 285, 2, '#e58b50');
  word(mid, 420, touchHints ? '点一下，定火候' : 'J　／　空格　／　点一下', 18, cream, 'center');
  word(mid, 469, '每轮往返一次　·　六分出师', 13, '#f1cf9c', 'center');
}
function drawFilm(m) {
  const [title, name, hint] = prints[m.id],
    im = images[name],
    w = Math.min(im.width, im.height),
    srcX = (im.width - w) / 2,
    srcY = (im.height - w) / 2;
  c.imageSmoothingEnabled = true;
  rect(0, 0, 960, 540, '#0a1014eb');
  rect(52, 40, 470, 473, '#d8b87f');
  rect(56, 44, 462, 465, '#ede3bf');
  for (let i = 0; i < 9; i++) {
    let x = 65 + (i % 3) * 148,
      y = 53 + Math.floor(i / 3) * 148,
      s = m.tiles[i],
      q = m.done ? 0 : 2;
    c.drawImage(
      im,
      srcX + ((s % 3) * w) / 3,
      srcY + (Math.floor(s / 3) * w) / 3,
      w / 3,
      w / 3,
      x + q,
      y + q,
      148 - 2 * q,
      148 - 2 * q
    );
    if (!m.done && (m.cursor === i || m.selected === i || (m.until > m.elapsed && m.mark === i))) {
      c.strokeStyle = m.selected === i ? jade : m.cursor === i ? '#ffe077' : '#f6eac1';
      c.lineWidth = 4;
      c.strokeRect(x + 3, y + 3, 142, 142);
      if (m.selected === i) {
        rect(x + 5, y + 5, 39, 24, '#0c3431');
        word(x + 24, y + 17, '选', 14, jade, 'center');
      }
    }
  }
  const mid = 730;
  word(mid, 73, title, 24, gold, 'center');
  word(mid, 107, '南光照相馆　·　卷 ' + (m.id + 1) + '　／　' + m.turns + ' 步', 14, cream, 'center');
  c.save();
  c.translate(mid, 224);
  c.rotate(0.027);
  rect(-93, -93, 186, 192, '#f8ebc9');
  c.drawImage(im, srcX, srcY, w, w, -86, -86, 172, 172);
  c.restore();
  word(mid, 351, '已对齐 ' + m.tiles.filter((n, i) => n === i).length + ' / 9 格', 16, jade, 'center');
  let lines = hint.split('。').filter(Boolean);
  lines.forEach((line, i) => word(mid, 383 + i * 22, line, 14, cream, 'center'));
  word(mid, 452, '点两格交换　·　不限时', 16, gold, 'center');
  word(mid, 480, touchHints ? '再点选中的格子可以取消' : 'WASD 选格　J 拿放　K 取消', 14, cream, 'center');
}
