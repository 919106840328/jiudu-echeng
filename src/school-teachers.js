// School rank never grants a book. These three hand-offs share the original
// manual IDs. Existing learned books are the receipt, even on older saves.
const schoolTeachers = [
  {
    id: 'gate', place: 'alley', point: 'post', teacher: '铁杆教头',
    need: '查过晒衣巷印铺', route: '晒衣巷查印铺，去右侧木人桩读教头留字',
    ready: () => flag('print'),
    prompt: '桩上新钉了半张印铺废样，背面画着一肘一靠。',
    lines: [
      ['铁杆教头 · 桩前留字', '“脚跟落地，肘尖先到。肩膀跟进去，门就开了。”'],
      ['沈砚', '纸边另添了一行小字。“这招叫开门炮。进印铺还是敲门。”']
    ]
  },
  {
    id: 'swallow', place: 'foodlane', point: 'lantern', teacher: '曲小灯',
    need: '补好走马灯', route: '查印铺，在户部巷戏台对出鼓点，帮曲小灯补灯后再找她',
    ready: () => flag('lanternDone'),
    prompt: '“纸燕子画得像，就差个翻身。看脚下。”',
    lines: [
      ['曲小灯', '“跟着锣点走。头一脚往后蹬，身子转过来，两条腿再一剪。”'],
      ['沈砚', '“燕子翻身剪？”她点了点头，伸手把灯架往远处挪了三尺。']
    ]
  },
  {
    id: 'returning', place: 'qin', point: 'xu', teacher: '老许',
    need: '拿到《流水》散谱', route: '在汉阳桥埠对出船号，到古琴台听完原带再问老许',
    ready: () => db.scores.includes('boat') && flag('record'),
    prompt: '“船开过去了，桥洞里还留着一声。你听见没有？”',
    lines: [
      ['老许', '“一长，两短。手往外送，等那两声回音，再把掌心翻过来。”'],
      ['沈砚', '一圈灯火擦着湖面兜回来，停在我手里。老许笑了。“回雁灯，接住就省一口气。”']
    ]
  }
];
function schoolTeacherKnown(i) {
  const t = schoolTeachers[i];
  const s = manuals.find(m => m[1] === t.id)[0];
  return known(s, moveKeys[s].indexOf(t.id));
}
function schoolSource(id) {
  if (native94.source(id)) return native94.source(id);
  const t = schoolTeachers.find(t => t.id === id);
  if (t) return t.route;
  const s = moveKeys.findIndex(row => row.includes(id));
  if (s < 0) return '';
  const j = moveKeys[s].indexOf(id), price = books[s][2][j][1];
  if (price === 0) return id === 'grab' ? '初始常驻，地面轻按 L' : '初始武学';
  if (price > 0) return '过早街右侧翻页漫画屋，找阿梨买书，' + price + ' 元宝';
  if (price === -1) {
    const tape = tapes.find(t => t[3] === s && t[4] === j);
    return '漫画屋二楼找阿南借《' + tape[0] + '》，上街' + tape[1];
  }
  return ({
    blink: '周记送面一次甲等，或两条不同路线达到乙等',
    twin: '在周记接送面单，首次准时送到',
    staff: '去汉阳桥埠左边的货仓找石师傅',
    wheelFire: '查印铺，在户部巷戏台对出鼓点，再找曲小灯',
    chord: '找齐三折散谱，到古琴台合奏，命中十六音',
    sixRay: '核对工友名字，在江汉关完成第二回的录音',
    still: '江汉关找陶二响，听出钟声里的空拍',
    mirror: '归还铜铃，完成琴台合奏，在琴桌前多听一拍',
    craneKick: '在户部巷戏台帮助街坊备齐三场戏，完成复演'
  })[id] || manuals.find(m => m[1] === id)?.[5] || '';
}
function schoolIsTrial() {
  return !!dojo || (typeof schoolPracticing === 'function' && schoolPracticing());
}
function schoolTeacherPoint(i, title, text, buttons) {
  const t = schoolTeachers[i];
  const available = zone === t.place && t.ready() && !schoolTeacherKnown(i) && !schoolIsTrial();
  if (!available) return simple(title, text, buttons);
  const name = manuals.find(m => m[1] === t.id)[2].replace('八极 · ', '');
  simple(title, text + '<br>' + t.prompt, btn('请教 · ' + name, 'mentor:' + i, 'primary') + buttons);
  panel = 'mentor' + i;
  // A second E confirms the lesson, even when an older quest also has a primary button.
  ov.querySelector(`[data-do="mentor:${i}"]`)?.focus?.({ preventScroll: true });
}
function schoolAcceptTeacher(i) {
  const t = schoolTeachers[i];
  if (!t || mode !== 'menu' || panel !== 'mentor' + i || zone !== t.place ||
      schoolIsTrial() || !t.ready() || schoolTeacherKnown(i)) return false;
  const s = manuals.find(m => m[1] === t.id)[0];
  db.known.push(priceKey(s, moveKeys[s].indexOf(t.id)));
  // Do not equip a new technique or overwrite the current volume.
  write();
  chime();
  const sceneName = 'teacher-' + t.id;
  story[sceneName] = t.lines;
  talk(sceneName, resume);
  return true;
}
function schoolTapeCost(i) {
  // Whichever tape is chosen first is free. An old rental remains valid.
  return flag('t' + i) || !tapes.some((_, j) => flag('t' + j)) ? 0 : 10;
}
function schoolRental(i) {
  const t = tapes[i];
  if (!t || schoolIsTrial() || !['vhs', 'tape'].includes(panel) || mode !== 'menu') return '';
  if (known(t[3], t[4])) return '这盘已经练成了。';
  if (zone !== 'video' && !flag('t' + i)) return '初借请到漫画屋二楼找阿南。';
  if (db.lesson === i) return '正在修习　·　' + t[1];
  const cost = schoolTapeCost(i);
  if (cost && !charge('借带 · ' + t[0], cost)) return shortfall(cost);
  mark('t' + i);
  schoolClearLesson();
  db.lesson = i;
  return t[6];
}

// The small windows below belong to this bout, never to the save.
let schoolFistTarget = null, schoolCatchUntil = -1, schoolWaveUntil = -1;
function schoolClearLesson() {
  schoolFistTarget = null;
  schoolCatchUntil = schoolWaveUntil = -1;
}
function schoolFinishTape(i) {
  const [name, , , s, j, stat] = tapes[i];
  if (db.lesson !== i || !flag('t' + i) || known(s, j) || schoolIsTrial()) return;
  schoolClearLesson();
  db.lesson = -1;
  db.practice[i] = 1;
  db.known.push(priceKey(s, j));
  boost(stat);
  settle('录像 · ' + name, 0, 24, 0, true);
  chime();
  write();
}
function schoolLessonCatch(f) {
  if (db.lesson === 0 && f && !f.spar && !f.schoolDummy && f === schoolFistTarget && live <= schoolCatchUntil)
    schoolFinishTape(0);
}
function schoolLessonHit(a, f) {
  if (db.lesson < 0 || !a || a.indirect || a.demo || !f || f.spar || f.schoolDummy || schoolIsTrial()) return;
  const punch = a.normal && !a.leg && !a.fromAir && !a.rush && !['airJ', 'airK'].includes(a.kind);
  if (db.lesson === 0) {
    if (a.beat || (a.kind === 'grab' && grappleState.grip?.f === f && grappleState.grip.beat > 0))
      schoolFinishTape(0);
    else if (punch) {
      schoolFistTarget = f;
      schoolCatchUntil = live + 1.6;
    }
  } else if (db.lesson === 1) {
    if (a.yan || (a.normal && (a.fromAir || a.kind === 'airJ' || a.kind === 'airK'))) schoolFinishTape(1);
  } else if (db.lesson === 2) {
    if (a.ranged || a.kind === 'wave') schoolWaveUntil = live + 3;
    else if ((punch || a.relay) && live <= schoolWaveUntil) schoolFinishTape(2);
  }
}
