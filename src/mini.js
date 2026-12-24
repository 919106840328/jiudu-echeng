// A pentatonic motif composed for this demo. The four keys are simplified game inputs.
const miniKeys = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'],
  keyLabels = ['D', 'F', 'J', 'K'],
  notesHz = [293.66, 329.63, 440, 493.88];
function pluck(hz, delay = 0) {
  tone(hz, 1.26, 'sine', 0.29, hz * 0.998, delay);
  tone(hz * 2.004, 0.57, 'triangle', 0.073, hz * 2, delay);
  tone(hz * 3, 0.23, 'sine', 0.057, hz * 3, delay);
  tone(hz * 4, 0.081, 'triangle', 0.045, hz * 4, delay);
}
function miniGuide(k) {
  panel = 'gameGuide';
  if (k === 'strings') {
    let ready = db.scores.length >= 3;
    modal(
      '古琴台 · 伯牙与子期',
      '<p class="info">“你来做伯牙，我来当一回子期。”　老许往湖边挪了挪。桌上有四道弦影，音符落到金线时，按 <b>D　F　J　K</b> 或点对应琴弦。听准再按，错按会扣分。</p><div class="grid one">' +
        card(
          '听江 · 练习　' + db.qinBest + ' / 20',
          '二十音里奏准十二音，首次得内息 +1、12 元宝。',
          btn('试琴', 'playMini:strings', 'primary')
        ) +
        card(
          '高山流水 · 合奏　' + db.fullBest + ' / 26',
          '唱片摊、汉阳驳船、户部巷戏台各藏一折谱。集齐后奏准十六音，独得远程秘籍「知音破阵曲」。',
          ready ? btn('合奏', 'playMini:full', 'primary') : btn('找谱 ' + db.scores.length + ' / 3', 'scores')
        ) +
        '</div><div class="row">' +
        btn('看三折散谱', 'scores') +
        btn('自由弹奏', 'playMini:free') +
        '</div>' +
        lakeInvitation() +
        '<p class="bar note">键盘四键与四道触屏琴弦是简化演奏。乐句为本作原创。Esc 可随时停下。</p>'
    );
  } else {
    modal(
      '黄鹤楼 · 踏墨寻鹤',
      '<p class="info">石阶上的墨迹连成一条鹤径。在 <b>16 秒</b>内，沿金框那排踏上写有「鹤」的墨瓦。每步只按对应的 <b>D　F　J　K</b>，或直接点墨瓦。踩到白瓦扣 2 秒。第一步开始计时。</p><p class="info">踏过 14 阶即合格，18 阶为圆满。首次合格轻功 +1、12 元宝。<br>最高　' +
        db.inkBest +
        ' / 18</p>' +
        btn('登阶', 'playMini:tiles', 'primary')
    );
  }
}
function miniStart(kind) {
  if (kind === 'full' && db.scores.length < 3) return scoresPage();
  let seq =
    kind === 'full'
      ? [0, 2, 3, 2, 1, 0, 1, 2, 0, 0, 1, 3, 2, 1, 0, 1, 2, 3, 2, 3, 1, 0, 2, 1, 2, 0]
      : [0, 1, 2, 3, 2, 1, 0, 1, 2, 2, 3, 2, 1, 0, 2, 1, 0, 3, 2, 0];
  let t = 2.05;
  let phrases = [
    ['高山', 293.66],
    ['流水', 329.63],
    ['知音', 440]
  ];
  mini = {
    kind,
    elapsed: 0,
    last: performance.now(),
    start: false,
    hits: 0,
    wrong: 0,
    perfect: 0,
    streak: 0,
    best: 0,
    flash: -1,
    flashT: 0,
    feedback: '',
    tiles: [],
    responses: [],
    notes: seq.map((lane, i) => {
      let n = { lane, time: t, done: false };
      t +=
        (kind === 'full' ? 0.46 : 0.61) +
        (i % 5 === 4 ? 0.35 : 0) +
        (kind === 'full' && (i === 7 || i === 16) ? 1.06 : 0);
      return n;
    })
  };
  if (kind === 'full') {
    for (let [index, n] of [7, 16, 25].entries()) {
      let [name, hz] = phrases[index];
      mini.responses.push({ time: mini.notes[n].time + 0.3, name, hz });
    }
  }
  for (let i = 0; i < 23; i++) {
    const options = [0, 1, 2, 3].filter((v) => mini.tiles[i - 1] !== v);
    mini.tiles.push(pick(options));
  }
  show('mini', '', '');
}
function pauseMini() {
  if (mode !== 'mini') return;
  mini.last = 0;
  panel = 'miniPause';
  modal(
    '稍停片刻',
    '<p class="info">当前节拍已暂停，随时可以继续。</p>' +
      btn('接着来', 'continueMini', 'primary') +
      ' ' +
      btn('离开', 'quitMini')
  );
}
function miniNow(now) {
  const m = mini;
  if (m.last && now > m.last && (m.kind !== 'tiles' || m.start)) m.elapsed += (now - m.last) / 1000;
  m.last = Math.max(m.last || 0, now);
}
function miniTick(now) {
  const m = mini;
  if (!m) return;
  miniNow(now);
  if (isWorkshop()) {
    workshopUpdate(m);
    return;
  }
  if (m.kind === 'free') return;
  if (m.kind === 'tiles') {
    if (m.elapsed >= 16 || m.hits >= 18) miniEnd();
    return;
  }
  for (const n of m.notes) {
    if (n.done || n.time + 0.238 >= m.elapsed) continue;
    n.done = true;
    m.streak = 0;
    m.feedback = '漏音';
    m.flash = -1;
    m.flashT = m.elapsed + 0.24;
  }
  for (const r of m.responses)
    if (!r.played && m.elapsed >= r.time) {
      r.played = true;
      m.reply = r;
      m.replyT = m.elapsed + 0.964;
      // An answering phrase in a different register during each rest.
      [1, 1.5, 2].forEach((p, i) => {
        tone(r.hz * p, 0.59, 'sine', 0.136, r.hz * p * 1.006, 0.171 * i);
        tone(r.hz * p * 2, 0.4, 'sine', 0.042, r.hz * p * 2, 0.171 * i);
      });
    }
  if (m.elapsed >= m.notes.at(-1).time + (m.kind === 'full' ? 1.29 : 0.58)) miniEnd();
}
function miniTap(lane) {
  let m = mini;
  if (mode !== 'mini' || !m || lane < 0 || lane > 3) return;
  miniTick(performance.now());
  if (mode !== 'mini') return;
  m.flash = lane;
  m.flashT = m.elapsed + 0.23;
  if (m.kind === 'tiles') {
    m.start = true;
    if (m.tiles[m.hits] === lane) {
      m.hits++;
      m.streak++;
      m.feedback = '稳　' + m.hits;
      pluck(notesHz[lane]);
      m.best = Math.max(m.best, m.streak);
    } else {
      m.wrong++;
      m.elapsed += 2;
      m.flashT = m.elapsed + 0.35;
      m.streak = 0;
      m.feedback = '失足  −2 秒';
      tone(150, 0.3, 'triangle', 0.17, 60);
    }
    if (m.elapsed >= 16 || m.hits >= 18) miniEnd();
    return;
  }
  pluck(notesHz[lane]);
  if (m.kind === 'free') {
    m.feedback = ['宫', '商', '徵', '羽'][lane];
    return;
  }
  let n = m.notes.find((n) => !n.done && n.lane === lane && abs(n.time - m.elapsed) <= 0.238);
  if (n) {
    n.done = true;
    m.hits++;
    m.streak++;
    m.best = Math.max(m.best, m.streak);
    let perfect = abs(n.time - m.elapsed) < 0.101;
    if (perfect) m.perfect++;
    m.feedback = perfect ? '绝妙' : '合拍';
  } else {
    m.streak = 0;
    m.wrong++;
    m.feedback = '错弦';
  }
}
function miniEnd() {
  const m = mini,
    k = m.kind,
    ink = k === 'tiles',
    full = k === 'full',
    goal = ink ? 14 : full ? 16 : 12,
    total = ink ? 18 : full ? 26 : 20;
  let score = ink ? m.hits : Math.max(0, m.hits - m.wrong),
    field = ink ? 'inkBest' : full ? 'fullBest' : 'qinBest',
    stamp = ink ? 'inkWin' : full ? 'fullWin' : 'qinWin';
  let best = score > db[field],
    pass = score >= goal,
    first = pass && !flag(stamp),
    desc = '';
  db[field] = Math.max(score, db[field]);
  if (first) {
    mark(stamp);
    if (full)
      desc =
        '合奏成功。学会并装备「' + grant('chord') + '」。按 I 打出三道琴波。　' + settle('高山流水', 0, 42, 1, true);
    else {
      desc =
        '初次达成　·　永久 ' + boost(ink ? 5 : 4) + '　／　' + settle(ink ? '踏墨寻鹤' : '琴台听江', 12, 24, 0, true);
    }
    chime();
  } else if (pass && best) {
    desc = '刷新纪录　·　' + settle('艺业精进', 4, 5, 0, true);
    chime();
  } else if (pass) desc = '已达标。刷新纪录还可再获 4 元宝。';
  else
    desc = '还差 ' + (goal - score) + (ink ? ' 阶。先看清金框里哪一格有墨。' : ' 音。等音符落进金线，按一次就松。');
  write();
  panel = 'result';
  modal(
    ink
      ? '鹤影 · ' + (pass ? '登台' : '试步')
      : full
        ? '琴台 · ' + (pass ? '得遇知音' : '江上余音')
        : '听江 · ' + (pass ? '曲成' : '试奏'),
    '<div class="readout">' +
      score +
      ' / ' +
      total +
      '　·　最佳 ' +
      db[field] +
      '　·　最长连中 ' +
      m.best +
      '</div><p class="info">' +
      (ink
        ? '白瓦 ' + m.wrong + ' 次'
        : '弹中 ' + m.hits + '　绝妙 ' + m.perfect + '　错弦 ' + m.wrong + ' 次（每次扣一分）') +
      '</p><p class="gold">' +
      desc +
      '</p>' +
      (first && full
        ? '<p class="info">老许等最后一声散进湖里，才轻轻击节。“我没告诉过你最后那一拍要留白。上一次，也是你教我的。”</p>'
        : '') +
      '<div class="row bar">' +
      btn('再来一次', 'playMini:' + k, 'primary') +
      btn(ink ? '看规则' : '回琴桌', ink ? 'tiles' : 'strings') +
      btn('离开', 'back') +
      '</div>'
  );
}

function miniDraw() {
  if (isWorkshop()) return workshopDraw(mini);
  const m = mini,
    k = m.kind,
    ink = k === 'tiles',
    full = k === 'full',
    free = k === 'free',
    t = m.elapsed;
  rect(0, 0, 960, 540, '#04101985');
  rect(221, 13, 518, 514, '#061822e3');
  line(221, 13, 739, 13, gold, 2);
  line(221, 527, 739, 527, gold, 2);
  for (let edge of [227, 726]) {
    rect(edge, 22, 6, 496, '#705537');
    for (let y of [26, 512]) {
      rect(edge - 2, y, 10, 5, '#f0cc86');
      rect(edge - 2, y + 8, 10, 2, '#f0cc86');
    }
  }
  if (full) {
    const seg = m.elapsed < m.notes[8].time - 0.2 ? 0 : m.elapsed < m.notes[17].time - 0.2 ? 1 : 2;
    const xx = 86;
    rect(39, 106, 150, 255, '#0c1a24db');
    line(39, 106, 189, 106, gold, 2);
    word(114, 133, '琴 台 三 折', 15, gold, 'center');
    ['一　高山', '二　流水', '三　知音'].forEach((s, i) => {
      if (i === seg) rect(48, 158 + i * 46, 132, 34, '#204943');
      word(113, 175 + i * 46, s, 16, seg === i ? jade : seg > i ? gold : '#aaa99c', 'center');
    });
    word(114, 327, '合奏目标　16', 13, cream, 'center');
    c.save();
    c.translate(842, 418);
    stamp('neighbors', 3, 0.437, 1);
    c.restore();
    rect(756, 437, 174, 30, '#13232aee');
    word(
      843,
      452,
      t < m.replyT ? '老许　·　' + m.reply.name + '应声' : '老许　·　听琴',
      14,
      t < m.replyT ? gold : cream,
      'center'
    );
  }
  word(480, 43, ink ? '踏 墨 寻 鹤' : full ? '高 山 流 水' : free ? '湖 上 清 音' : '听　江', 25, gold, 'center');
  word(
    480,
    77,
    ink
      ? '第 ' + m.hits + ' / 18 阶　·　' + Math.max(0, 16 - t).toFixed(1) + ' 秒'
      : free
        ? '宫　·　商　·　徵　·　羽'
        : '得分 ' + Math.max(0, m.hits - m.wrong) + ' / ' + m.notes.length + '　·　连中 ' + m.streak,
    16,
    cream,
    'center'
  );
  if (ink) {
    for (let r = 3; r >= 0; r--)
      for (let i = 0; i < 4; i++) {
        const x = 279 + i * 100,
          y = 354 - 83 * r,
          black = m.tiles[m.hits + r] === i;
        rect(x + 3, y + 2, 94, 74, black ? '#162530' : r ? '#d8d3b8' : '#fff5d9');
        if (black) {
          ellipse(x + 50, y + 40, 23, 23, '#5da89770', false, 2);
          word(x + 50, y + 40, '鹤', 24, gold, 'center');
        } else {
          c.fillStyle = '#c8b58e88';
          c.font = '20px KaiTi';
          c.textAlign = 'center';
          c.fillText('·', x + 50, y + 42);
        }
      }
    c.strokeStyle = gold;
    c.lineWidth = 3;
    c.strokeRect(279, 352, 400, 82);
    for (let i = 0; i < 4; i++) word(329 + i * 100, 457, keyLabels[i], 21, gold, 'center');
    word(
      480,
      497,
      m.start ? '只踏金框内的墨瓦　·　白瓦扣 2 秒' : '第一步开始计时　·　按键或点金框内的鹤',
      15,
      cream,
      'center'
    );
  } else {
    const yLine = 399;
    rect(249, 100, 462, 368, '#50281b86');
    line(248, 103, 710, 103, '#b7743e', 5);
    line(248, 420, 710, 420, '#ac6d39', 4);
    for (let i = 0; i < 4; i++) {
      let x = 254 + i * 113;
      let on = m.flash === i && m.flashT >= t;
      rect(x + 3, 104, 106, 353, on ? '#82e5c451' : i % 2 ? '#72b7b314' : '#b7c0a00d');
      line(x + 56, 107, x + 56, 423, '#35291c', 3);
      line(x + 56, 107, x + 56, 423, '#efdca4b0', 1.2);
      word(x + 23, 124, ['宫', '商', '徵', '羽'][i], 12, '#b79871', 'center');
      for (let y of [152, 222, 286, 344]) ellipse(x + 12, y, 2.4, 2.4, '#f9d9a179');
      rect(x + 14, 426, 85, 37, on ? '#eece89' : '#284449');
      word(x + 56, 445, keyLabels[i], 21, on ? cream : gold, 'center');
    }
    rect(260, yLine - 15, 440, 30, '#fff49918');
    line(251, yLine, 707, yLine, gold, 3);
    if (!free)
      for (const n of m.notes) {
        if (n.done) continue;
        let y = yLine - (n.time - t) * 173,
          x = 310 + 113 * n.lane;
        if (y < 102 || y > 436) continue;
        ellipse(x, y, 37, 10, '#0b2b2f');
        ellipse(x, y, 32, 8, jade);
        ellipse(x, y, 30, 5, '#ffffed');
        line(x - 26, y, x + 26, y, '#59c8ab', 1.2);
      }
    word(480, 495, free ? '按键或点弦　·　Esc 离开' : '等音符到达金线时按一下，错按会扣分', 15, cream, 'center');
  }
  if (m.flashT >= t && m.feedback) word(836, full ? 161 : 298, m.feedback, 24, jade, 'center');
}
