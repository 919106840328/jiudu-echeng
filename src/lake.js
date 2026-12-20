// Moon Lake · the last three ordinary attacks become three harmless opponents.
// This small encounter uses the real walking/jump/skill inputs and never spawns XP farming targets.
let lake = null;
const canHearLake = () => flag('bell') && flag('fullWin');
const echoNames = {
  jab: '直拳',
  jab2: '后手拳',
  round: '回环拳',
  hammer: '撑锤',
  kick: '长踢',
  sweepkick: '扫堂腿',
  backheel: '回身踢',
  launch: '挑空腿',
  airJ: '空拳',
  airK: '飞腿'
};
const lastThree = () => ['jab', 'kick', 'launch', ...db.traces].slice(-3);
Object.assign(story, {
  silverFront: [
    ['老许', '琴弦都停了。水上又响了两声。老许摊开两只手。“今儿这两下可没算在我的工钱里。”'],
    ['沈砚', '湖面下有一截红布。我的手动了一下，它隔半拍才动。红布后面那人说：“那次没听清楚。能不能再来一回？”']
  ],
  silverBack: [
    ['沈砚', '我停住。水里的我还往前走了两步，弯腰系好一根散了的鞋带。'],
    ['老许', '“那面镜子是搭台用的。背面有你画的东西，别拿袖口擦。”'],
    ['沈砚', '同一座山，同一趟车，三张速写上的日期相差十来天。每一张，都写着“今天下山第一天”。'],
    ['老许', '“我头一回替你收着，是你自己来求我的。今天，想不想拿回去？”'],
    ['沈砚', '我把镜子裹进布里。“叔，明天咱还来听琴吧。你带那对我教你打的板子。”'],
    ['老许', '“行。板子归我。明早的牛肉，归你。”']
  ]
});
function lakeInvitation() {
  if (!canHearLake())
    return flag('bell') || flag('fullWin')
      ? '<p class="note">' +
          (flag('bell')
            ? '铜铃响了两声。老许把《高山流水》的最后一拍空出来了。'
            : '风一过，琴桌旁传来猫叫。老许想听一声旧铜铃。') +
          '</p>'
      : '';
  return (
    '<div class="spread"><span class="mint">琴声停了，湖上又有一声铃。</span>' +
    btn(flag('mirrorWon') ? '重看镜背' : '再听一拍', 'silver') +
    '</div>'
  );
}
function lakeGuide() {
  panel = 'silver';
  const title = flag('mirrorWon') ? '月湖 · 三个第一天' : '月湖 · 铜铃的回声';
  const list = lastThree()
    .map((k) => echoNames[k])
    .join('　→　');
  modal(
    title,
    '<p class="info">水里的人记得你最近三次普通出手，空缺由老许补上。影子把肩沉下来，地面水圈停住以后再跳，或向上、下让出半步。闪身也行。</p>' +
      '<div class="readout">' +
      list +
      '</div><p class="note">依次躲开三道影子。失手只重来这一拍，不掉生命。每一拍前半段，影子会跟着你。走出琴台或点收镜可随时退出。</p>' +
      '<div class="row">' +
      (flag('mirrorWon') ? btn('翻看速写', 'albumMoon') : '') +
      btn('照一回', 'beginMoon', 'primary') +
      btn('慢一拍 · 同奖励', 'easyMoon') +
      '</div>',
    'strings',
    '回琴桌'
  );
}
function lakeAction(v) {
  if (v === 'leaveMoon' && lake) {
    lake = null;
    tipUntil = 0;
    setupTools();
    return true;
  }
  if (zone !== 'qin' || !canHearLake()) return false;
  if (v === 'silver' && panel === 'gameGuide') {
    lakeGuide();
    return true;
  }
  if (v === 'albumMoon' && panel === 'silver' && flag('mirrorWon')) {
    talk('silverBack', lakeGuide);
    return true;
  }
  if ((v === 'beginMoon' || v === 'easyMoon') && panel === 'silver') {
    if (race) {
      simple('面还热着', '先把这碗面交给街坊吧。湖里的影子可以等你。');
      return true;
    }
    const start = () => openLake(v === 'easyMoon');
    if (flag('mirrorWon')) start();
    else talk('silverFront', start);
    return true;
  }
  return false;
}
function openLake(slow) {
  lake = { steps: lastThree(), i: 0, wait: 0.64, t: 0, slow, result: '', hit: 0 };
  Object.assign(player, {
    x: 455,
    y: 428,
    vx: 0,
    z: 0,
    vz: 0,
    skill: 0,
    dir: 1,
    guard: 0,
    wind: null,
    stun: 0,
    a: null,
    stand: null,
    combo: 0,
    airUsed: false,
    airCount: 0
  });
  cam = 85;
  camY = 0;
  tipUntil = 0;
  scene.arrivedAt = clock - 3;
  shots = [];
  labels = [];
  bits = [];
  effects = [];
  resume();
  pluck(392);
}
function echoPose(k, q) {
  const foot = legSet.includes(k);
  let i =
    q < 0.48
      ? foot
        ? 8
        : 0
      : q < 0.91
        ? foot
          ? 10
          : 2
        : q < 1.14
          ? foot
            ? k === 'launch'
              ? 11
              : 9
            : k === 'jab'
              ? 1
              : 3
          : 0;
  if (k === 'airJ' && q > 0.88 && q < 1.18) i = 12;
  return ['boxing', i, 0.421, 0, 1];
}
function mirrorShape(x, y, d, k, q, intensity = 1) {
  const poseInfo = echoPose(k, q),
    height = k === 'airJ' || k === 'airK' ? Math.max(0, Math.sin(clamp((q - 0.59) * 1.37, 0, 1) * Math.PI)) * 39 : 0;
  c.save();
  c.translate(proj(x, y), sightY(y));
  const sc = depth(y);
  c.scale(sc, sc);
  c.globalAlpha = 0.64 * intensity;
  ellipse(0, 0, 50, 7, '#64ffff77', false, 2);
  c.save();
  c.scale(1, -0.46);
  c.globalAlpha = 0.23 * intensity;
  fighterPose({ dir: d, z: height }, poseInfo);
  c.restore();
  pool(0, -46, 86, '#61cfdf');
  c.globalAlpha = 0.78 * intensity;
  fighterPose({ dir: d, z: height }, poseInfo);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.22 * intensity;
  fighterPose({ dir: d, z: height }, poseInfo);
  c.globalAlpha = 0.85 * intensity;
  for (let n = 0; n < 9; n++) {
    let speed = softMotion ? 0 : ambient * 0.74;
    let i = (n * 0.227 + speed) % 1;
    let offset = Math.sin(n * 5) * 37;
    line(offset - 5, -i * 116, offset + 12, -i * 116, '#81edff94', 2);
  }
  if (q > 0.89 && q < 1.19) {
    c.scale(d, 1);
    ribbon(34, -37, 66, -2 + (q - 0.89) * 12, 2.43, 12, 0.71, '#a2ffef');
  }
  c.restore();
}
function lakeLight() {
  if (!lake) return;
  c.save();
  const veil = c.createLinearGradient(0, 88, 0, 521);
  veil.addColorStop(0, '#07172860');
  veil.addColorStop(1, '#061e34c4');
  c.fillStyle = veil;
  c.fillRect(0, 0, 960, 540);
  for (let i = 0; i < 38; i++) {
    let s = i * 17.881 + ambient * 0.38;
    const x = (i * 380.765) % 960,
      y = 339 + ((i * 3.88) % 180);
    line(x - 11 * Math.sin(s), y, x + 24 * Math.cos(s), y, '#aaeae653', 1.4);
  }
  if (lake.wait <= 0 && lake.q < 1.34) {
    let { x, y, d, reach, q } = lake,
      mid = proj(x + d * reach * 0.48, y),
      r = Math.max(2, reach * 0.54);
    ellipse(mid, sightY(y), r, 26, '#5ddeef3c');
    for (let a = 0; a < 3; a++) {
      const ratio = clamp(q + a * 0.044, 0, 1);
      ellipse(mid, sightY(y), r * ratio, 26 * ratio, q > 0.86 ? '#ffd799' : '#71e8f4', false, 1.4);
    }
  }
  c.restore();
}
function addReflection(stack) {
  const w = lake;
  if (w && w.wait <= 0 && w.q < 1.35)
    stack.push([w.y + 0.2, () => mirrorShape(w.x, w.y, w.d, w.k, w.q, clamp((1.35 - w.q) * 4, 0, 1))]);
  const a = player.a;
  if (a?.kind === 'mirror' && a.origin) {
    let f = a.origin;
    stack.push([f.y - 0.1, () => mirrorShape(f.x, f.y, f.d, f.k, 0.44 + a.t * 2.45, clamp((a.dur - a.t) * 6, 0, 1))]);
  }
}
function reflectTick(dt) {
  const w = lake,
    p = player;
  if (!w) return;
  if (w.wait > 0) {
    w.wait -= dt;
    if (w.wait > 0) return;
    if (w.i === 3) {
      const clean = !w.hit,
        first = !flag('mirrorWon');
      lake = null;
      if (first) {
        mark('mirrorWon');
        const msg = settle('月湖回声', 20, 48, 1, true);
        grant('mirror');
        write();
        chime();
        talk('silverBack', () => {
          resume();
          note('照影回身已装备　·　' + msg, 4);
        });
        return;
      }
      setupTools();
      note(clean ? '镜面没有一丝水纹。三拍全中。' : '湖里的人朝你挥了挥手。');
      return;
    }
    w.k = w.steps[w.i];
    w.d = p.x < scene.width / 2 ? -1 : 1;
    w.t = 0;
    w.done = w.locked = false;
    w.result = '';
    w.reach = legSet.includes(w.k) ? 140 : 114;
    w.duration = (w.slow ? 1.48 : 1.09) - w.i * 0.062;
    pluck([293.66, 392, 493.88][w.i]);
  }
  w.t += dt;
  w.q = w.t / w.duration;
  if (!w.locked) {
    w.x = p.x - w.d * 76;
    w.y = p.y;
    if (w.q >= 0.57) {
      w.locked = true;
      tone(573, 0.37, 'sine', 0.22, 998);
      burst(w.x, w.y - 47, '#a1f5fb', 9, 77);
    }
  }
  if (w.q >= 1 && !w.done) {
    w.done = true;
    const dx = (p.x - w.x) * w.d;
    const safe = p.guard > 0 || dx < -8 || dx > w.reach || abs(p.y - w.y) > 29 || p.z >= 52;
    if (safe) {
      w.i++;
      w.result = w.i === 3 ? '镜背露出一张速写。' : '退开半步，湖面又静了。';
      tone(586, 0.29, 'sine', 0.21, 995);
      burst(w.x, w.y - 49, jade, 16, 143);
    } else {
      w.hit++;
      w.result = '水圈停下时再让开。试试跳过去。';
      burst(p.x, p.y - 42, '#cceff3', 10, 104);
      tone(147, 0.36, 'triangle', 0.16, 83);
      noiseLayer(0.22, 1069, 0.105);
    }
    effects.push({ type: 'ring', x: w.x + w.d * 64, y: w.y, z: 38, t: 0, life: 0.26, color: '#87e2f5' });
  }
  if (w.q >= 1.35) w.wait = 0.55;
}
function drawLake() {
  if (!lake) return;
  const t =
    lake.result ||
    '月湖回声　·　' +
      lake.i +
      ' / 3　　' +
      (lake.wait > 0 ? '听水声' : echoNames[lake.k] + (lake.locked ? '　·　让开' : '　·　听'));
  c.save();
  word(480, 112, t, 17, lake.locked ? gold : cream, 'center');
  c.restore();
}
// The retreat and silhouette use their own positions; damage is decided at the origin.
function castMirror(p, a, dt) {
  const o = a.origin,
    q = clamp(a.t / 0.23, 0, 1);
  p.x = clamp(o.x - o.d * (1 - (1 - q) ** 2) * 114, 27, scene.width - 27);
  if (!a.cue && a.t >= a.wind) {
    a.cue = true;
    pluck(523.25);
    dust(o.x, o.y, o.d, '#89ebf0', 8);
    for (let f of foes) {
      const dx = (f.x - o.x) * o.d;
      if (f.dying || dx < -19 || dx > a.reach || abs(f.y - o.y) > a.width || f.z > 93) continue;
      a.hit.add(f.id);
      hurtF(f, Math.round(a.base * (1 + 0.06 * tune(a.leg ? 1 : 0))), a, 396, 189, true, o.d);
    }
  }
  if (a.t >= a.dur) {
    reward(a);
    p.a = null;
  }
}
