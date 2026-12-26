// Hand-delivered noodles are a timed street run. A phone order is always separate.
const jobs = [
  {
    who: '照相的邱师傅',
    where: '黎黄陂路 · 照相馆',
    target: 'studio',
    zone: 'red',
    s: 7,
    a: 12,
    limit: 23,
    route: '过早街街心按 W 到晒衣巷，松开再按 W 到黎黄陂路，左侧照相馆交面。',
    line: '“照相得等光，面不能等。”　师傅按下快门。洗出来的相片里，你的两只脚都没沾地。'
  },
  {
    who: '守仓的石师傅',
    where: '汉阳桥埠 · 货仓',
    target: 'staff',
    zone: 'wharf',
    s: 13,
    a: 21,
    limit: 34,
    route: '过早街街心按 S 到江汉关，按 D 走到右侧过街，进汉阳桥埠后在左侧货仓交面。',
    line: '“扛包不靠蛮力，脚下要留活口。”　师傅把筷子往碗沿一搭，示范了两步。'
  },
  {
    who: '开锣的小师姐',
    where: '户部巷 · 戏台',
    target: 'stage',
    zone: 'foodlane',
    s: 11,
    a: 18,
    limit: 30,
    route: '过早街按 D 走到最右进入户部巷，右侧戏台交面。',
    line: '“我还没把前奏拉完，你就到了！”　她揭开盖子，芝麻酱还是香的。'
  }
];
const gradeRun = (j, t) => (t <= j.s ? '甲' : t <= j.a ? '乙' : t <= j.limit ? '丙' : '凉了');
const firstPay = [24, 16, 9],
  replayPay = [
    [8, 5, 3],
    [12, 8, 5],
    [11, 7, 4]
  ];
const rankId = (id, t) => ['甲', '乙', '丙'].indexOf(gradeRun(jobs[id], t));
const countRoutes = () => [1, 2, 4].filter((n) => n & db.repeatMask).length;
function noodlePay(id, seconds) {
  const grade = rankId(id, seconds);
  if (grade < 0) return { base: 0, record: 0 };
  if (!db.times[id]) return { base: firstPay[grade], record: 0 };
  const old = rankId(id, db.times[id]);
  return { base: replayPay[id][grade], record: old >= 0 ? Math.max(0, firstPay[grade] - firstPay[old]) : 0 };
}
function jobBoard() {
  panel = 'jobs';
  let s =
    '<p class="info">走出店门开始计时，挨一次打加 1.5 秒。按 G 查路，街心用 W / S，街口用 A / D。换街后松开再按，靠近收面人按 E。</p>';
  s +=
    '<div class="grid one">' +
    jobs
      .map((j, i) =>
        card(
          j.who + '　<span class="smallCap">' + j.where + '</span>',
          j.route +
            '<br>甲 ≤ ' +
            j.s +
            ' 秒　乙 ≤ ' +
            j.a +
            ' 秒　限时 ' +
            j.limit +
            ' 秒　·　' +
            (db.times[i] ? '最佳 ' + db.times[i].toFixed(2) + ' 秒 / ' + gradeRun(j, db.times[i]) : '尚未跑过') +
            '<br>甲 / 乙 / 丙　' +
            (db.times[i] ? '回头单 ' : '首单 ') +
            (db.times[i] ? replayPay[i] : firstPay).join(' / ') +
            ' 元宝' +
            (db.repeatMask & (1 << i) ? '　·　本轮已送' : ''),
          btn('送这碗', 'run:' + i, 'primary'),
          !!db.times[i],
          7
        )
      )
      .join('') +
    '</div>';
  s +=
    '<p class="note">首次准时交付学「过江双飞腿」。任一甲等，或两条路线达到乙等以上，再学「穿巷步」。每次重跑都有工钱，提档补发差价。回头单送齐三个不同地点另奖 12 元宝和 16 元宝（本轮 ' +
    countRoutes() +
    ' / 3）。超时无损失。</p>';
  if (race)
    s = '<p class="info">你手里还有一碗要送给' + jobs[race.id].who + '的面。</p>' + btn('放弃本单', 'abandon');
  modal('周记 · 趁热走', s);
}
function runHint() {
  if (!race) return '';
  const j = jobs[race.id];
  if (j.zone === zone) return '交给 ' + j.who + '　·　靠近按 E';
  const step = streetRoute(zone, j.zone)[0];
  return step ? step.where + ' ' + step.key + '　·　' + world[step.to].name : j.where;
}
let mapSelection = 'street';
function streetOutside(place) {
  while (world[place].host) place = world[place].host;
  return place;
}
function mapDirection(code) {
  const key = { KeyW: 'W', KeyS: 'S', KeyA: 'A', KeyD: 'D',
    ArrowUp: 'W', ArrowDown: 'S', ArrowLeft: 'A', ArrowRight: 'D' }[code];
  if (panel !== 'map' || !key) return false;
  const next = streetPaths[mapSelection].find(step => step.key === key && districts.includes(step.to));
  if (next) mapPage(next.to);
  return true;
}
function startRun(i) {
  if (race || !jobs[i]) return;
  travel('street');
  race = { id: i, t: 0 };
  chime();
  note('周记送面　·　' + jobs[i].where + '　／　' + jobs[i].limit + ' 秒', 2.4);
}
function finishRun() {
  let { id, t } = race,
    j = jobs[id],
    grade = gradeRun(j, t);
  race = null;
  if (t > j.limit) {
    note('面凉了　·　无损失，回周记可以重新接单', 3);
    return;
  }
  let first = !db.times.some(Boolean),
    intro = !db.times[id];
  const { base, record } = noodlePay(id, t);
  let extra = '';
  db.times[id] = Math.min(db.times[id] || 1e5, Math.max(t, 0.01));
  let learn = [];
  if (!intro) db.repeatMask |= 1 << id;
  const round = db.repeatMask === 7;
  if (round) db.repeatMask = 0;
  const receipt = settle(
    '送面 · ' + grade + '等',
    base + record + (round ? 12 : 0),
    intro ? 30 : grade === '甲' ? 10 : 6,
    round ? 1 : 0,
    true
  );
  if (!intro)
    extra =
      '<p class="note">回头单工钱 ' +
      base +
      ' 元宝' +
      (record ? '　／　提档补发 ' + record + ' 元宝' : '') +
      '　／　' +
      (round ? '三家送齐！另奖 28 元宝，已计进本次酬劳。' : '本轮已送 ' + countRoutes() + ' / 3 家。') +
      '</p>';
  if (first) {
    boost(1);
    learn.push(grant('twin'));
  }
  let excellent = db.times.some((v, i) => v && v <= jobs[i].s),
    good = db.times.filter((v, i) => v && v <= jobs[i].a).length;
  if (excellent || good >= 2) {
    let m = grant('blink');
    if (m) {
      boost(5);
      learn.push(m);
    }
  }
  if (db.times.every(Boolean) && !flag('allMeals')) {
    mark('allMeals');
    settle('三路送达', 0, 0, 2, true);
    learn.push('三路全通 · 元宝 +32');
  }
  write();
  chime();
  panel = 'runResult';
  modal(
    '热干面送达　·　' + grade + '等',
    '<div class="readout">' +
      j.where +
      '　／　' +
      t.toFixed(2) +
      ' 秒　／　' +
      receipt +
      '</div>' +
      extra +
      '<p class="info">' +
      j.line +
      '</p>' +
      (learn.length ? '<p class="gold">习得并装备　' + learn.filter(Boolean).join('　·　') + '</p>' : '') +
      '<p class="info">' +
      (first ? '腿力 +1。' : '') +
      (learn.some((v) => v.includes('穿巷步')) ? ' 轻功 +1。' : '') +
      (!known(5, moveKeys[5].indexOf('blink')) ? '跑出一次甲等，或两条路线都至少乙等，能再学穿巷步。' : '你已经掌握周记的两本秘籍。') +
      '</p><div class="row">' +
      btn('回周记再接一单', 'moreRuns') +
      btn('查看武学', 'load') +
      btn('留在这里', 'back', 'primary') +
      '</div>'
  );
}
function tickRun(dt) {
  if (!race) return;
  race.t += dt;
  if (race.t > jobs[race.id].limit) {
    race = null;
    tone(285, 0.45, 'triangle', 0.1, 92);
    note('面凉了　·　不扣钱，随时回周记重试', 3.3);
  }
}
function goTo(k) {
  if (!districts.includes(k)) return;
  if (k === zone && phase !== 'test' && phase !== 'last') return resume();
  if (race)
    return simple(
      '面还热着',
      '快速前往会放弃手里的送面单。步行换街和打开行脚图不受影响。',
      btn('继续送面', 'back', 'primary') + btn('放弃并前往', 'dropGo:' + k)
    );
  travel(k);
}
const fragments = [
  {
    id: 'disc',
    title: '高山',
    where: '黎黄陂路 · 唱片摊',
    prompt: '唱针卡在同一道沟里。摊主说，最沉的一声，就像山门被推开。该从哪枚音开始？',
    options: ['清亮的高音', '低沉的散音', '急促的鼓点'],
    answer: 1,
    reply: '唱针轻轻落下。旧唱片的封套里夹着一张减字谱，背面画着一座山。'
  },
  {
    id: 'boat',
    title: '流水',
    where: '汉阳桥埠 · 驳船',
    prompt: '江面上传来一长两短的船号。船工说，照着应一声，他就把旧谱递过来。',
    options: ['长 · 短 · 短', '短 · 长 · 短', '短 · 短 · 长'],
    answer: 0,
    reply: '船工扔来一个用油纸包好的小卷。“琴弦就跟缆绳一样，绷得太紧可不成。”'
  },
  {
    id: 'stage',
    title: '知音',
    where: '户部巷 · 戏台',
    prompt: '台上鼓点停了一拍。小师姐抬手示意，台下还有一声回音。最后一拍，怎么接？',
    options: ['替她敲满', '从头再来', '等回音落下再接'],
    answer: 2,
    reply: '“对了，先听别人。”　她从鼓皮下抽出最后一行谱。末尾空着两拍。'
  }
];
function scoreCard(i, msg = '') {
  const f = fragments[i],
    got = db.scores.includes(f.id);
  panel = 'score';
  let s =
    '<div class="readout">琴台访谱　' +
    db.scores.length +
    ' / 3　·　' +
    f.where +
    '</div><p class="info">' +
    (got ? f.reply : f.prompt) +
    '</p>';
  if (msg) s += '<p class="gold">' + msg + '</p>';
  s += got
    ? '<div class="row">' + btn('去古琴台', 'go:qin', 'primary') + btn('查看散谱', 'scores') + '</div>'
    : '<div class="row">' + f.options.map((t, j) => btn(t, 'respond:' + j)).join('') + '</div>';
  if (i === 1 && got && !schoolTeacherKnown(2))
    s += '<p class="note">把这声船号带到古琴台。听完原带，再找老许学回雁灯。</p>';
  if (i === 2 && got && !schoolTeacherKnown(1))
    s += '<p class="note">找齐印铺废样和开锣鼓点，帮曲小灯补灯后，可以请她教燕子翻身剪。</p>';
  if (i === 2 && got)
    s +=
      '<div class="spread bar"><span>街坊们正合力翻修巷口的戏台。</span>' +
      btn('九人一台戏　' + db.showLevel + ' / 3', 'house', 'primary') +
      '</div>';
  modal('残谱 · ' + f.title, s);
}
function scoresPage() {
  panel = 'scores';
  modal(
    '伯牙与子期　·　三折琴谱',
    '<p class="info">老许拿一根竹筷敲着栏杆。“谱子是散的，三折都找回来，你弹伯牙的琴，我接子期的下半句。”</p><div class="grid one">' +
      fragments
        .map((f, i) =>
          card(
            '第' + ['一', '二', '三'][i] + '折 · ' + f.title,
            f.where,
            db.scores.includes(f.id)
              ? '<span class="mint">已收好</span>'
              : btn('前往街区', 'go:' + ['red', 'wharf', 'foodlane'][i]),
            db.scores.includes(f.id),
            8
          )
        )
        .join('') +
      '</div><div class="row">' +
      (zone === 'qin' ? btn('回到琴桌', 'strings', 'primary') : btn('去古琴台', 'go:qin', 'primary')) +
      '</div>'
  );
}

function localEvent(k) {
  let i = fragments.findIndex((v) => v.id === k);
  if (i >= 0) {
    if (i === 1) {
      tone(247, 0.55);
      tone(370, 0.21, 'sine', 0.11, 370, 0.56);
      tone(370, 0.21, 'sine', 0.11, 370, 0.84);
    }
    if (i === 2) {
      [0, 0.32, 0.64, 1.28].forEach((t) => tone(145, 0.3, 'triangle', 0.2, 58, t));
    }
    return scoreCard(i);
  }
  if (k === 'staff') {
    const m = grant('staff');
    return simple(
      '石师傅 · 半篙横江',
      m
        ? '“一篙撑得开船，也拦得住人。先扎，再劈。”<br><br>获得竹棍并装备「桥头拦江棍」，按住 L 再按 J，耗一格气。第一次试棍可先借师傅一格气。'
        : '“先让棍梢探出去，再借腰力横扫回来。”　武学里选地拳，可以随时重新装备竹棍。',
      !flag('tryStaff') ? btn('试棍 · 气 +100', 'tryStaff', 'primary') : btn('换武学', 'load')
    );
  }
  if (k === 'steam') {
    if (!flag('steam')) {
      mark('steam');
      db.food[4]++;
      write();
      return simple(
        '头笼出锅',
        '摊主掀开蒸笼，递来一只糯米鸡。“拿去过早，算我请的。”　行囊里多了一只糯米鸡。',
        btn('去尝尝', 'bag')
      );
    }
    return simple('蒸笼铺', '“小师姐开锣前常点热干面。你替周姨送过一趟，就知道什么叫赶场了。”');
  }
  if (k === 'studio') return workshopGuide('film');
}
function photographer() {
  return studioScene();
}
function streetAction(v, i, s) {
  if (v === 'mapPick' || (panel === 'map' && v === 'go')) {
    if (panel === 'map' && districts.includes(s)) mapPage(s);
    return true;
  }
  if (v === 'go') {
    goTo(s);
    return true;
  }
  if (v === 'dropGo' && districts.includes(s)) {
    race = null;
    travel(s);
    return true;
  }
  if (v === 'jobs') {
    jobBoard();
    return true;
  }
  if (v === 'run') {
    startRun(i);
    return true;
  }
  if (v === 'moreRuns') {
    travel('noodle');
    jobBoard();
    return true;
  }
  if (v === 'abandon') {
    race = null;
    resume();
    note('已撤单，不扣钱。');
    return true;
  }
  if (v === 'tryStaff' && !flag('tryStaff')) {
    mark('tryStaff');
    gain(100);
    resume();
    return true;
  }
  if (v === 'scores') {
    scoresPage();
    return true;
  }
  if (v === 'respond') {
    const index = { red: 0, wharf: 1, foodlane: 2 }[zone],
      f = fragments[index];
    if (f && !db.scores.includes(f.id)) {
      if (i !== f.answer) {
        tone(190, 0.32);
        scoreCard(index, '还没对上。再听一遍？');
      } else {
        db.scores.push(f.id);
        settle('访谱 · ' + f.title, 5, 10);
        write();
        chime();
        scoreCard(
          index,
          '获得「' + f.title + '」与 5 元宝。' + (db.scores.length === 3 ? '三折齐了，回古琴台合奏。' : '')
        );
      }
    }
    return true;
  }
  return false;
}

// Optional practice at the alley post. Never grow a crowd or spend resources here.
function startDojo() {
  if (dojo || zone !== 'alley') return;
  adventureGrip?.reset();
  dojo = {
    trial: {},
    lesson: 'chain',
    windHits: 0,
    passed: 0,
    oldBars: [player.qi],
    localFoes: foes,
    phase,
    countdown: nextSpawn - live,
    stage: 0,
    best: 0,
    damage: 0,
    time: 0
  };
  phase = 'practice';
  setPair();
  resume();
  note('无限气　·　按 M 免费试用全部武学，离场恢复配装', 3.4);
}
function setPair() {
  if (!dojo) return;
  adventureGrip?.reset();
  Object.assign(player, {
    wind: null,
    x: 526,
    y: 432,
    dir: 1,
    a: null,
    vx: 0,
    vz: 0,
    z: 0,
    stand: null,
    stun: 0,
    airUsed: false,
    airCount: 0,
    airStep: false,
    combo: 0,
    ranged: 0,
    skill: 0,
    glow: 0,
    guard: 0
  });
  let f = actor(576, 432, 'stick');
  f.max = f.hp = 99999;
  f.spar = true;
  foes = [f];
  labels = [];
  bits = [];
  effects = [];
  shots = [];
  moves = [];
  chainTime = chain = shake = freeze = 0;
  cam = 80;
  camY = 0;
  dojo.damage = 0;
  dojo.stage = 0;
  dojo.time = 0;
  dojo.wait = 0.71;
  dojo.result = '听棍风，抢在棍子落下之前闪身。';
  walkTo = null;
}
function stopDojo(traveling = false) {
  if (dojo) adventureGrip?.reset();
  const d = dojo;
  if (!d) return;
  dojo = null;
  foes = d.localFoes;
  phase = d.phase;
  nextSpawn = live + Math.max(0.75, d.countdown);
  player.guard = 1.05;
  player.wind = null;
  player.qi = d.oldBars[0];
  shots = [];
  effects = [];
  bits = [];
  labels = [];
  chainTime = chain = 0;
  player.a = null;
  player.combo = 0;
  if (!traveling) {
    resume();
    note('收招　·　试招最高 ' + d.best + ' 连击', 2);
  }
}
function dojoHit(a, dmg) {
  if (!dojo || !a) return;
  const k = a.kind;
  dojo.time = 1.6;
  if (chainTime <= 0) {
    dojo.stage = 0;
    dojo.damage = 0;
  }
  if (k === 'jab' || k === 'hammer') dojo.stage = 1;
  else if ((k === 'jab2' || k === 'round') && dojo.stage === 1) dojo.stage = 2;
  else if (k === 'launch' && dojo.stage === 2) dojo.stage = 3;
  else if ((k === 'airJ' || k === 'airK') && foes[0]?.z > 0 && dojo.stage >= 4 && dojo.stage < 7) dojo.stage++;
  else if (dojo.stage !== 7) dojo.stage = 0;
  dojo.best = Math.max(dojo.best, chainTime > 0 ? chain + 1 : 1);
  dojo.damage += dmg;
  if (dojo.stage === 7 && !flag('six')) {
    mark('six');
    settle('连云六式', 0, 15, 1);
    write();
    chime();
    note('连云六式　·　首次连成', 3);
  }
}
function dojoTick(dt) {
  if (dojo.lesson === 'wind') {
    windClass(dt);
    return;
  }
  if (dojo.time <= 0) return;
  dojo.time -= dt;
  if (dojo.time <= 0 && foes[0]) {
    const f = foes[0];
    if (abs(f.x - player.x) > 78 || abs(f.y - player.y) > 28) {
      f.x = clamp(player.x + player.dir * 55, 35, scene.width - 35);
      f.y = player.y;
      f.dir = -player.dir;
    }
    dojo.stage = 0;
  }
}
function drawDojo() {
  if (dojo.lesson === 'wind') {
    drawWindClass();
    return;
  }
  let d = dojo;
  rect(278, 80, 404, 77, '#071923e8');
  line(278, 80, 682, 80, '#d8b479');
  word(480, 97, '连云六式　·　伤害 ' + d.damage + '　／　最高 ' + d.best + ' 连击', 14, gold, 'center');
  ['J', 'J', 'K', '跳', 'J', 'J', 'K'].forEach((s, i) => {
    const x = 310 + 56 * i;
    rect(x - 20, 113, 40, 26, i < d.stage ? '#197466' : i === d.stage ? '#a85d26' : '#1f303d');
    word(x, 126, s, 15, i < d.stage ? jade : i === d.stage ? '#fff2c4' : '#c5cfd4', 'center');
  });
}
