const branchSteps=[0,...grindSteps],branchRanks=['入门','小成','大成'];
const branchBook=[
 [
  ['沉肩','冲肩接擒 · 近身重摔','轻点 L → 松开方向按 K','抓牢后松开方向，直接按腿砸在脚下。急跑出拳撞开架势，也能顺势接擒。'],
  ['抵山','拖撞嵌墙 · 延长破绽','轻点 L → 连按两次 D 并按住 → J','抓住后朝右墙急跑，嵌墙再按 J。冲肩破势时，对手露出的破绽更久。'],
  ['崩壁','重摔震地 · 破墙震敌','轻点 L → J J J → 原地 K','抓打满三下再重摔，震倒近旁敌人。破墙补击也能震开围攻。']
 ],
 [
  ['逐燕','飞踹挑空 · 四段追击','J J K → J J → S + K','两拳一腿挑起对手，再按拳跃起追打。空中按下和腿，可向地面劈落。'],
  ['掠影','五段追击 · 空中换侧','J J K → J → 反方向 + K','追空上限增至五段。人在空中时，朝身后按腿可以越过对手换边。'],
  ['摘燕','空中擒摔 · 落地追拳','J J K → J → 贴近按 S + L','贴近浮空对手，按下和擒拿一起摔落。也能下劈命中后，落地立刻按 J 追拳。']
 ],
 [
  ['引浪','气功命中 · 踏步追掌','按住 L 松手 → 波中按 J','用气功波打中对手，三秒内按 J 追到身前出掌。'],
  ['叠浪','蓄力双波 · 追掌回气','按住 L 半秒 → 松手 → J','气功波或三叠浪蓄足半秒再发，追加一波。追掌命中额外回 12 气。'],
  ['潮生','掌风折返 · 前后夹击','按住 L 松手 → 波中按 J','追掌引浪时，分出一道掌风打向背后。被人夹击时，瞄准前方就能解围。']
 ]
];
// All nine demonstrations and free trials use the adventure engine and the
// same six slots. The selected rank never changes the adventure save.
let schoolTrial = null, schoolHall = null;
function schoolPracticing() {
  return !!schoolTrial;
}
function openSchools(first = false) {
  schoolHall = { first, origin: panel, form: Math.max(0, db.inner), rank: Math.max(0, schoolRank()),
    teacher: false, slow: false, paused: false, demo: null, time: 0 };
  schoolSheet();
}
function schoolRoute(i) {
  const teacher = schoolTeachers[i], [s, id, name, , desc] = manuals.find(m => m[1] === teacher.id);
  const j = moveKeys[s].indexOf(id);
  return {
    s, j, name, desc, key: ['L + J　·　100 气', 'L + K　·　100 气', '按住 L 后松手　·　42 气'][i],
    route: teacher.route, place: world[teacher.place].name,
    ready: teacher.ready(), learned: known(s, j), equipped: displayedArt(s) === j
  };
}
function schoolNode(i, r) {
  const b = branchBook[i][r];
  if (schoolHall.teacher) {
    const t = schoolRoute(i);
    return [t.name, '师承武学', t.key, t.desc];
  }
  return b;
}
function schoolLedger() {
  const { current, last } = schoolStatus();
  const w = current || last;
  if (!w) return '街斗胜三人结一阵　·　每阵 1 至 3 点';
  return (current ? '本阵 ' + w.defeated + '/' + w.goal : '上阵') + '　' + talentNames[w.owner] +
    (current ? ' 预计 +' : ' +') + w.earned + (w.skills.length ? '　' + w.skills.join(' · ') : '');
}
function schoolSheet(redraw = true) {
  const h = schoolHall, { form: i, rank: r, first, teacher } = h;
  if (redraw) { h.demo = null; h.time = 0; h.paused = false; }
  if (h.art != null) return artSheet(h);
  const [name, title, keys, desc] = schoolNode(i, r);
  const rank = schoolRank(i), on = db.inner === i, t = schoolRoute(i);
  const tint = ['#a43720', '#106b5f', '#265b84'];
  const teachers = !teacher ? '' : '<div class="schRoutes">' + schoolTeachers.map((v, k) => {
    const u = schoolRoute(k);
    return btn('<i>' + '壹贰叁'[k] + '</i><span>' + u.name + '<small>' + u.place + '　·　' + v.teacher +
      '</small></span><b>' + (u.learned ? u.equipped ? '已装' : '已学' : u.ready ? '可请教' : '待访') +
      '</b>', 'schoolForm:' + k, k === i ? 'chosen' : '');
  }).join('') + '</div>';
  const detail = first ? (r ? branchSteps[r] + ' 点修为自动领悟，' : '') +
      '另两门可在漫画屋二楼找阿南免费学。' :
    rank < 0 ? '过早街漫画屋二楼，找阿南免费试一式。' :
    rank < 2 ? '再得 ' + (branchSteps[rank+1] - db.master[i]) + ' 点自动领悟「' + branchBook[i][rank+1][0] + '」。' + (r === 2 ? '大成时' + attrs[perks[i]][0] + ' +1。' : '') :
    '已修至大成，永久' + attrs[perks[i]][0] + ' +1。';
  const action = teacher ? t.learned ? t.equipped ? '已装' : '装上' : '试招' :
    first ? '选' + talentNames[i] : on ? '已运起' : rank < 0 ? '试招' : '运起';
  const command = (key, text, what, cls = '') => btn('<kbd>' + key + '</kbd>' + text, 'school' + what, cls);
  panel = 'school';
  show('menu', 'schoolMenu',
    '<div class="schYard">琴台演武　·　' + (teacher ? '师承' : first ? branchRanks[r] : schoolLedger()) + '</div>' +
    '<article class="schPaper" style="--dye:' + tint[i] + '"><header><h1>' + (teacher ? '寻师问艺' : '三门心诀') +
      '</h1><i>' + (teacher ? '武学' : '心法') + '</i><aside>' +
      (teacher ? '拳过九渡<br>鄂 城 篇' : first ? '择一门心法<br>打完一阵，自动修习' :
        '运功　·　' + (talentNames[db.inner] || '静息') + '<br>' +
          (schoolRank() < 0 ? '尚未运功' : branchRanks[schoolRank()] + '　' + db.master[db.inner] + ' / 24')) + '</aside></header>' +
    (teacher ? '<div class="schSub"><strong>师傅传招，三门通用</strong><span>学会后自行装入武学槽</span></div>' + teachers :
      schoolScrollTabs(i, first) + schoolChart(i, rank, r)) +
    '<div class="schGoal"><strong>' + (teacher ? t.place + ' · ' + schoolTeachers[i].teacher : title) +
      '</strong><em>' + (teacher ? (t.learned ? '已习得' : t.ready ? '可请教' : '待访') :
      first ? '任选一门' : rank >= r ? '已领悟' : rank < 0 ? '未入门' : branchSteps[r] + ' 点领悟') +
      '</em><p>' + (teacher ? t.route + '。' : detail) + '</p></div>' +
    '<nav>' + command('K', '返回', 'Back') + command('J', teacher ? '心法' : '寻师', 'Tab') +
      command('R', teacher ? '试此招' : '试此境', 'Try') + command('E', action, 'OK', 'schOk') + '</nav>' +
    '<footer><span>' + (teacher ? 'A D 换师傅　·　心法升境不送招' : 'Tab 或 A D 换心法　 W S 选穴位') +
    '</span>' + command('V','绝学','Arts') + (first ? '选定入城' : btn('配装 ›', 'outfits')) + '</footer></article>' +
    '<section class="schLesson"><h2><i>' + (teacher ? '师承' : branchRanks[r]) + '</i>' +
      (teacher ? '' : talentNames[i] + ' · ') + name +
      '</h2><strong>' + keys + '</strong><p>' + desc + '</p><footer>' +
      command('空格', h.paused ? '继续' : '暂停', 'Pause') + command('F', h.slow ? '常速' : '慢放', 'Slow') +
      command('U', '重演', 'Replay') + '<span>' + (teacher ? schoolTeachers[i].teacher : first ? '每阵 1 至 3 点' : '琴台 · 演武') +
      '</span></footer></section>');
}
function schoolBack() {
  if (schoolHall.art != null) { schoolHall.art=null; return schoolSheet(); }
  const { first, origin, teacher } = schoolHall;
  if (teacher) { schoolHall.teacher = false; return schoolSheet(); }
  schoolHall = null;
  if (first) return title();
  if (origin === 'folio') return journalUI.restore();
  if (['stats','load','vhs','till','outfits','bag','charm','quest'].includes(origin)) return inventory(origin);
  resume();
}
function schoolConfirm() {
  if (schoolHall.art != null) return artConfirm(schoolHall);
  const { first, form: i, teacher } = schoolHall;
  if (teacher) {
    const t = schoolRoute(i);
    if (!t.learned || dojo) return startSchoolTrial();
    db.slots[t.s] = t.j;
    write(); chime(); schoolSheet(false);
    return;
  }
  if (first) {
    if (!schoolLearn(i)) return;
    schoolHall = null;
    panel = '';
    chime();
    return handle('begin');
  }
  if (!schoolEquip(i)) return startSchoolTrial();
  write(); chime(); schoolSheet(false);
}
function schoolMenuKey(k) {
  const h = schoolHall;
  if (['Escape','KeyK','KeyH','KeyM','KeyB'].includes(k)) return schoolBack();
  if (['Enter','KeyE'].includes(k)) return schoolConfirm();
  if (k === 'KeyR') return startSchoolTrial();
  if (k === 'KeyV') { h.art=h.art==null?1:null; h.teacher=false; }
  else if (k === 'KeyJ') { h.teacher=!h.teacher; h.art=null; }
  else if (['KeyW','KeyA','KeyS','KeyD'].includes(k)) {
    const d = ['KeyS','KeyD'].includes(k) ? 1 : 2;
    if (h.teacher || ['KeyA','KeyD'].includes(k)) h.form = (h.form + d) % 3;
    else if (h.art != null) h.art=1-h.art;
    else h.rank = (h.rank + d) % 3;
  } else if (k === 'Space' || k === 'KeyF') {
    if (k === 'Space') h.paused = !h.paused;
    else h.slow = !h.slow;
    return schoolSheet(false);
  } else if (k !== 'KeyU') return;
  schoolSheet();
}
function schoolActionInput(action) {
  if (schoolPracticing()) {
    if (action === 'schoolAgain') restartSchoolTrial();
    if (action === 'schoolExit') finishSchoolTrial(true);
    if (action === 'schoolCancel') finishSchoolTrial(false);
    return true;
  }
  if (mode !== 'menu' || panel !== 'school') return false;
  const [v, s] = action.split(':'), i = Number(s);
  const hot = {schoolArts:'KeyV',schoolBack:'KeyK',schoolTab:'KeyJ',schoolTry:'KeyR',schoolOK:'KeyE',schoolPause:'Space',
    schoolSlow:'KeyF',schoolReplay:'KeyU',back:'KeyK'};
  if (hot[v]) schoolMenuKey(hot[v]);
  else if (v==='schoolArt' && (i===0 || i===1)) { schoolHall.art=i; schoolSheet(); }
  else if (v === 'schoolForm' || v === 'schoolNode') {
    schoolHall.form = v === 'schoolForm' ? i : Math.floor(i / 3);
    if (v === 'schoolNode') schoolHall.rank = i % 3;
    schoolSheet();
  } else if (v === 'outfits' && !schoolHall.first) {
    schoolHall = null;
    inventory('outfits');
  }
  return true;
}

// Keep references to the suspended fight, including a held opponent, flying
// projectiles, food deliveries and pending rewards. No JSON round-trip of actors.
function schoolCapture() {
  const { stride, lastPress, hint } = schoolBattle.state;
  return { db, player, foes, drops, bits, labels, shots, vehicle, mode, zone, phase,
    clock, live, nextSpawn, shake, freeze, chain, chainTime, uid, down, moves, ax, ay,
    tip, tipUntil, heldQi, lastSpecial, panel, pending, boxes, scene, doors, cam, camY,
    walkTo, lock, fade, courier, race, dojo, effects, parcel, lake, statement, pulse,
    sealText, sound, lastGround, schoolTrial, grip: { ...grappleState }, stride, lastPress, hint };
}
function schoolRestore(w) {
  ({ db, player, foes, drops, bits, labels, shots, vehicle, mode, zone, phase,
    clock, live, nextSpawn, shake, freeze, chain, chainTime, uid, down, moves, ax, ay,
    tip, tipUntil, heldQi, lastSpecial, panel, pending, boxes, scene, doors, cam, camY,
    walkTo, lock, fade, courier, race, dojo, effects, parcel, lake, statement, pulse,
    sealText, sound, lastGround, schoolTrial } = w);
  Object.assign(grappleState, w.grip);
  Object.assign(schoolBattle.state, {stride:w.stride, lastPress:w.lastPress, hint:w.hint});
}
function schoolSetup(trial) {
  if (trial.teacher) trial.rank = 0;
  const { form: i, rank: r, teacher, auto } = schoolTrial = trial;
  trial.frame = 0;
  trial.passed = false;
  db = blank();
  db.schools[i] = true;
  db.inner = i;
  db.master[i] = branchSteps[r];
  db.slots = [0,0,1,1,0,moveKeys[5].indexOf('beam')];
  db.acc = [];
  if (teacher) {
    const t = schoolRoute(i);
    db.known.push(priceKey(t.s, t.j));
    db.slots[t.s] = t.j;
  }
  if (auto) sound = false;
  Object.assign(grappleState, { grip:null, input:null, pops:[], scars:[], debris:[] });
  schoolBattle.reset();
  down = {};
  heldQi = false;
  mode = 'play';
  panel = '';
  phase = 'practice';
  zone = 'qin';
  scene = { ...world.qin, fight:false, doors:[], arrivedAt:0 };
  race = dojo = lake = pending = courier = parcel = vehicle = walkTo = pulse = sealText = statement = null;
  tipUntil = fade = chain = chainTime = freeze = shake = clock = live = lastGround = ax = ay = lock = 0;
  boxes = []; doors = []; shots = []; drops = []; labels = []; effects = []; bits = []; moves = [];
  const pos = trial.art==null && !teacher && i === 0 && r === 1 ? scene.width - 184 : 505;
  player = actor(pos,408);
  player.qi = 200;
  const dummy = (dx, off = 0) => Object.assign(actor(pos+dx,408+off,'paper'),
    { schoolDummy:true, hp:99999, max:99999, dir:dx<0 ? 1 : -1 });
  foes = [dummy(i === 2 ? 120 : 60)];
  if (teacher && i === 1) foes.push(dummy(-68,6));
  if (!teacher && r === 2 && i !== 1) foes.push(dummy(i ? -82 : 220,7));
  if (trial.art != null) { trial.rush=null; prepareArtPractice(trial,dummy); }
  cam = clamp(pos - 410,0,scene.width - 960);
  camY = 0;
}
function openSchoolLesson(form) {
  startSchoolTrial({ form, rank:0, teacher:false, lesson:true });
}
function startSchoolTrial(choice = schoolHall) {
  const { form, rank, teacher, lesson } = choice;
  const home = schoolCapture();
  schoolSetup({ form, rank:choice.art==null?rank:2, teacher, lesson, art:choice.art, home, auto:false });
  show('play','','');
}
function restartSchoolTrial() {
  const t = schoolTrial;
  adventureGrip.reset();
  schoolSetup(t);
  clearKeys();
}
function finishSchoolTrial(confirm) {
  const { home, lesson, form, passed } = schoolTrial;
  if (lesson && confirm && !passed) {
    note('先试着命中一次。按 Esc 可离开。', 1.8);
    return;
  }
  adventureGrip.reset();
  schoolRestore(home);
  if (!lesson) return schoolSheet();
  const ok = confirm && passed && zone === 'video' && panel === 'tape' && schoolLearn(form);
  if (ok) { write(); chime(); }
  inventory('tape',ok ? '已入门并运起「' + talentNames[form] + '」，原有配装不变。' : '');
}
const schoolLessons = ['轻点 L 抓头，按 J 打中一次', 'J J K 挑空，再按 J 追击', '按住 L 片刻松手，气功波命中后按 J 追掌'];
function schoolTrialContact(a, f) {
  const t = schoolTrial;
  if (t && !a.indirect && (t.teacher ? a.kind === schoolTeachers[t.form].id :
      [a.beat || a.diveThrow || a.wallRam || a.wallBreak, a.yan || a.airCatch, a.relay][t.form])) t.passed = true;
}
function schoolTrialTick() {
  if (schoolTrial.art != null) artPracticeStep(schoolTrial);
  if (!schoolTrial.auto) {
    player.qi = 200;
    for (const f of foes) f.hp = f.max;
  }
}
function schoolTrialHUD() {
  const { form:i, rank:r, passed, lesson, teacher, auto } = schoolTrial;
  if (auto) return;
  const art = schoolTrial.art == null ? null : schoolArts.entry(i,schoolTrial.art);
  const info = art ? {name:art.name,key:art.keys} : teacher ? schoolRoute(i) : null;
  if (art) schoolArts.flourish();
  const title = (lesson ? '阿南 · ' : '琴台 · ') + (info ? info.name : talentNames[i] + '　' + branchBook[i][r][0]);
  rect(0,0,960,81,'#071916de');
  word(32,27,title,21,gold);
  word(32,57,lesson ? schoolLessons[i] : info ? info.key : branchBook[i][r][2],16,cream);
  word(485,29,'试招　·　无限气　·　不计修为',14,jade);
  if (chainTime > 0 && chain > 1) word(912,116,chain+' 连击',24,cream,'right');
  $('hint').textContent = lesson && passed ? '已得要领　·　E 入门并运起' :
    art ? (art.part ? schoolArtBook[i].super : ['两人排齐再出肘','命中松前收膝　·　S＋K 直劈','闪过来拳，趁衣带亮起按 J'][i]) + '　·　R 重来　 E 收招' : clock < tipUntil ? tip : 'R 重来　·　' + (lesson ? '命中后按 E 入门　·　Esc 离开' : 'E 收招返回　·　离场恢复原配装');
}

// The preview advances in fixed steps. Recreate held-key times on its own
// clock so slow motion / pause never change a tap into a charged attack.
function schoolScript(t) {
  if (t.art != null) return artScript(t);
  const { form:i, rank:r, teacher, frame:n } = t;
  function press(k, on) {
    k = 'Key' + k;
    adventureGrip.direction(k,on);
    down[k] = on;
    if (on) key(k);
    else if (k === 'KeyL') tickQiHold(player,0);
  }
  function at(f,k,length=1) {
    if (n === f + 13) press(k,true);
    if (n === f + 13 + length) press(k,false);
  }
  if (grappleState.input) {
    grappleState.input.start = performance.now() - (n - 13) * 1000/60;
    if (player.qiHold) player.qiHold.since = grappleState.input.start;
  }
  if (teacher) {
    at(0,'L',i === 2 ? 23 : 5);
    if (i !== 2) at(2,i ? 'K' : 'J');
  } else if (i === 0) {
    at(0,'L');
    if (!r) at(18,'K');
    if (r === 1) { at(16,'D'); at(20,'D',36); at(64,'J'); }
    if (r === 2) { at(12,'J'); at(33,'J'); at(54,'J'); at(78,'K'); }
  } else if (i === 1) {
    at(0,'J'); at(12,'J'); at(24,'K'); at(36,'J');
    if (!r) { at(48,'J'); at(60,'S',4); at(61,'K'); }
    else { at(48,r === 1 ? 'A' : 'S',4); at(49,r === 1 ? 'K' : 'L'); }
  } else {
    const length = r === 1 ? 36 : 17;
    at(0,'L',length); at(length+45,'J');
  }
  tick(1/60);
  t.frame++;
}
function schoolDemoFrame(delta, h = schoolHall, canvas = null) {
  if (!h || h.paused && h.demo) return;
  const home = schoolCapture();
  try {
    if (h.demo) schoolRestore(h.demo);
    else schoolSetup({ form:h.form, rank:h.art==null?h.rank:2, teacher:h.teacher, art:h.art, auto:true, inset:!!canvas });
    h.time += delta * (h.slow ? 24 : 60);
    while (h.time >= 1) { schoolScript(schoolTrial); h.time--; }
    draw();
    if (canvas) {
      const ct=canvas.getContext('2d');
      const hh=cv.width*canvas.height/canvas.width;
      ct.drawImage(cv,0,(cv.height-hh)*0.76,cv.width,hh,0,0,canvas.width,canvas.height);
    }
    h.demo = schoolTrial.frame >= (h.art!=null ? 164 : h.teacher ? 144 : h.form === 0 && !h.rank ? 114 : 168) ?
      null : schoolCapture();
  } finally {
    schoolRestore(home);
    if (canvas) draw();
  }
}
