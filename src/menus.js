function btn(text, action, style = '', attrs = '') {
  return '<button class="' + style + '" data-do="' + action + '" ' + attrs + '>' + text + '</button>';
}
function clearKeys() {
  adventureGrip?.cancel();
  down = {};
  moves = [];
  ax = ay = 0;
  heldQi = false;
  $('nub').style.transform = '';
  document.querySelectorAll('#touch button').forEach((t) => t.classList.remove('active'));
}
function setupTools() {
  $('tools').innerHTML =
    mode === 'start'
      ? btn('存档', 'transfer') + btn(sound ? '音效 开' : '音效 关', 'sound') + btn('全屏', 'full')
      : mode === 'play'
        ? (lake ? btn('收镜', 'leaveMoon') : '') +
          (dojo ? btn(dojo.lesson === 'wind' ? '练六连' : '练闪身', 'lesson') + btn('退出试招', 'leaveDojo') : '') +
          btn('行囊', 'stats', 'frost') +
          btn('菜单', 'pause', 'frost')
        : mode === 'mini'
          ? btn('退出', 'quitMini')
          : '';
  $('sceneBtns').innerHTML =
    mode === 'play'
      ? doors
          .map((h, i) => btn('', 'door:' + i, world[h.target] ? 'passage' : 'spot', 'aria-label="' + h.name + '"'))
          .join('') +
        btn('', 'edge:0', 'edge edgeL', 'aria-label="左行至' + world[scene.edges[0]].name + '"') +
        btn('', 'edge:1', 'edge edgeR', 'aria-label="右行至' + world[scene.edges[1]].name + '"')
      : '';
  $('touch').hidden = mode !== 'play';
  $('hint').textContent = '';
  if (mode === 'play') placeLabels();
}
function show(m, cls, html) {
  mode = m;
  if (document.body) document.body.dataset.mode = m;
  clearKeys();
  frames = 0;
  walkTo = null;
  ov.className = cls;
  ov.innerHTML = html;
  paintIcons();
  setupTools();
  if (ov.querySelector('.panel')) ov.querySelector('.panel').scrollTop = 0;
}
function resume() {
  mini = null;
  show('play', '', '');
  panel = '';
  write();
}
function title() {
  adventureGrip?.reset();
  panel = '';
  lake = null;
  mini = null;
  zone = 'street';
  scene = world.street;
  buildDoors();
  cam = 155;
  camY = 0;
  player = actor(725, 425);
  foes = [actor(974, 409, 'paper'), actor(1068, 368, 'stick')];
  race = null;
  dojo = null;
  effects = [];
  bits = [];
  labels = [];
  vehicle = null;
  courier = null;
  parcel = null;
  shots = [];
  shake = 0;
  fade = 0;
  pending = null;
  show(
    'start',
    'start',
    '<div class="intro"><div class="slogan">鄂城篇　／　第一回</div><h1>拳过九渡<span class="seal">鄂<br>城</span></h1><p>半句话，一碗面，九张脸。</p><div class="row">' +
      btn(db.seen ? '继续游历' : '踏入鄂城', 'begin', 'primary') +
      btn('玩法与出招', 'guide') +
      (db.seen ? btn('重看序章', 'opener') : '') +
      '</div><div class="coverfoot">' +
      (db.seen
        ? '上次停留 · ' + world[db.place].name
        : touchHints
          ? '轻点开始　·　横屏体验更好'
          : '按 Enter 开始　·　键盘或触屏') +
      '　／　街坊版 0.7</div></div>'
  );
}
function talk(name, cb) {
  dialog = { name, i: 0, cb };
  say();
}
function say() {
  const { name, i, cb } = dialog,
    seq = story[name];
  if (i >= seq.length) {
    dialog = null;
    cb();
    return;
  }
  const [who, txt] = seq[i];
  let portrait = {
    沈砚: -1,
    周姨: 0,
    阿梨: 1,
    小满: 2,
    老许: 3,
    阿南: 4,
    桂嫂: 5,
    '晒衣巷 · 橘子': 7,
    守楼人: -2,
    陶二响: 8,
    曲小灯: 9,
    邱喜鹊: 10,
    阿旗: 11
  }[who];
  show(
    'dialog',
    'talk',
    '<article class="dialog">' +
      (portrait != null ? '<canvas width="200" height="200" id="face"></canvas>' : '') +
      '<div class="dialogBody"><div class="spread"><h2>' +
      who +
      '</h2><span class="note">' +
      (i + 1) +
      ' / ' +
      seq.length +
      '</span></div><p>' +
      txt +
      '</p><div class="spread">' +
      btn('跳过', 'skip', 'small') +
      btn(i + 1 < seq.length ? '下一句　›' : '继续　›', 'next', 'primary') +
      '</div></div></article>'
  );
  if (portrait != null) drawPortrait($('face'), portrait);
}
function modal(name, body, close = 'back', label = '返回') {
  const silk = ['load', 'book', 'leaf', 'stats', 'path', 'charm', 'bag', 'vhs', 'till', 'quest'].includes(panel);
  const paper = ['load', 'book', 'leaf'].includes(panel);
  show(
    'menu',
    silk ? 'silkMenu' : '',
    silk
      ? '<article class="panel silk"><div class="silkTop"><div class="spread"><h2>' +
        name +
        '</h2>' +
        btn(label, close, 'small') +
        '</div></div><div class="silkBody"><aside class="silkHero"><img id="silkFace" alt="沈砚"><div class="who"><h3>沈砚</h3><p>招贴画工　·　Lv.' +
        db.level +
        '</p></div><dl class="vitals"><div><dt>生命</dt><dd>' +
        Math.ceil(player.hp) +
        ' / ' +
        maxHp() +
        '</dd></div><div><dt>气</dt><dd>' +
        Math.floor(player.qi) +
        ' / 200</dd></div><div><dt>元宝</dt><dd>' +
        db.coins +
        '</dd></div></dl></aside><div class="silkSheet">' +
        body +
        '</div></div></article>'
      : '<article class="panel' +
        (paper ? ' paper' : '') +
        '"><div class="spread"><h2>' +
        name +
        '</h2>' +
        btn(label, close, 'small') +
        '</div>' +
        body +
        '</article>'
  );
  const face = $('silkFace');
  if (face && images.cover) face.src = images.cover.src;
}
function phone(msg = '') {
  panel = 'phone';
  let state = db.order
    ? '配送中　' + menuFood[db.order.item][0] + '　·　还需 ' + Math.ceil(db.order.remain) + ' 秒'
    : '收餐处　' + scene.name + '　·　' + (fee() ? '配送 2 元宝' : '铜铃绳免配送费');
  let parts = Object.entries(shopItems)
    .map(([key, list]) => {
      let unlock = db.menus.includes(key),
        dest = key === 'noodle' ? 'street' : 'market';
      return (
        '<div class="eatery ' +
        (unlock ? 'open' : 'closed') +
        '"><div class="spread"><h3>' +
        world[key].name +
        '</h3><span class="smallCap">' +
        (unlock ? '可配送' : world[dest].name) +
        '</span></div>' +
        (unlock
          ? list
              .map((i) => {
                let [n, price, h, q] = menuFood[i];
                return (
                  '<div class="menuitem">' +
                  itemIcon(i) +
                  '<div><strong>' +
                  n +
                  '</strong>　<span class="smallCap">' +
                  (h ? '生命 +' + effectiveHeal(i) : '气 +' + q) +
                  '</span><div class="note">' +
                  (db.tasted.includes(i) ? '尝过了' : '首尝 ' + attrs[foodPoint[i]][0] + ' +1') +
                  '</div></div>' +
                  btn('下单 ' + (price + fee()) + ' 元宝', 'order:' + i, '', db.order ? 'disabled' : '') +
                  '</div>'
                );
              })
              .join('')
          : '<p class="info">进店后，找' +
            (key === 'noodle' ? '周姨' : '桂嫂') +
            '看一次菜单，就能在这里点餐。</p>' +
            btn(zone === key ? '回店内' : '去' + world[dest].name, zone === key ? 'back' : 'go:' + dest)) +
        '</div>'
      );
    })
    .join('');
  modal(
    '掌上鄂城　·　外卖',
    '<div class="readout"><div class="spread"><b>▂▄▆　鄂城通</b><span>余额 ' +
      db.coins +
      ' 元宝</span></div><div>' +
      state +
      '</div></div><div class="eatGrid">' +
      parts +
      '</div><div class="note">' +
      (msg ||
        '标价含配送费。每次一份，正常游玩 ' +
          deliveryTime() +
          ' 秒，骑手经过时抛餐，接住后放进行囊。换街照送，打开菜单暂停计时。') +
      '</div><div class="spread bar">' +
      btn('查看行囊食物', 'bag') +
      btn('继续游历', 'back', 'primary') +
      '</div>'
  );
  if (msg) ov.querySelector('.readout').insertAdjacentHTML('beforeend', '<b>' + msg + '</b>');
}
function mapPage() {
  panel = 'map';
  let s =
    '<div class="spread mapHead"><p class="info">左右走到底换街，向上进门，向下走过街前路牌。点图可速达。</p>' +
    btn('远行车票', 'routes', 'small') +
    '</div><div class="mapgrid">' +
    districts
      .map((k) => {
        let place = world[k];
        return btn(
          '<canvas width="440" height="147" id="map-' +
            k +
            '"></canvas><span class="mapdest"><b>' +
            place.name +
            '</b><small>' +
            (zone === k ? '所在地点' : place.fight ? (place.road ? '街斗 · 车流' : '街斗') : '休憩') +
            '</small></span><span class="mapdetail">' +
            place.desc +
            '</span>',
          'go:' + k,
          zone === k ? 'here' : ''
        );
      })
      .join('') +
    '</div><div class="spread bar"><span class="note">街头敌人保留。快速前往会放弃送面和夜擂。</span>' +
    btn('手机外卖', 'phone', 'small') +
    '</div>';
  modal('鄂城行脚图', s);
  for (let k of districts) {
    const el = $('map-' + k),
      ct = el.getContext('2d'),
      im = images[k];
    ct.drawImage(im, 0, k === 'qin' || k === 'tower' ? 0 : 105, im.width, im.width / 3, 0, 0, 440, 147);
  }
}
function lose() {
  panel = 'lost';
  modal(
    '先歇一口气',
    '<p class="info">小满扶你到街边。吃过的早点、找回的纸页、武功和行囊都在，外卖订单也会保留。</p><div class="row">' +
      btn('原地段再来', 'retry', 'primary') +
      btn('回过早街', 'restart') +
      '</div>',
    'title',
    '回标题'
  );
}
function pause() {
  write();
  panel = 'pause';
  modal(
    '歇一歇',
    '<p class="info">' +
      scene.name +
      '　·　' +
      objective() +
      '　／　' +
      (saved ? '已保存养成与地点' : '浏览器未允许本地存档') +
      '</p><div class="grid buttons">' +
      btn('继续游历', 'back', 'primary') +
      btn('玩法与出招', 'guide') +
      btn('行脚图', 'map') +
      btn('鄂城志', 'quest') +
      btn('手机外卖', 'phone') +
      btn('街坊委托', 'stamps') +
      btn('街头难度', 'difficulty') +
      btn('提示 ' + (db.guidance ? '全' : '简'), 'brief') +
      btn('音效 ' + (sound ? '开' : '关'), 'sound') +
      btn('配乐 ' + (music ? '开' : '关'), 'music') +
      btn('震屏 ' + (softMotion ? '关' : '开'), 'motion') +
      btn('存档迁移', 'transfer') +
      btn('全屏切换', 'full') +
      btn('后续城市', 'routes') +
      btn('终章试映', 'studioReel') +
      btn('回到标题', 'title') +
      '</div><div class="spread bar"><span class="note">重新打开后从上次地点满血出发。街头战斗重开。</span>' +
      btn('重置进度', 'erase', 'small') +
      '</div>'
  );
}
let guideStart = false;
function guide() {
  guideStart = mode === 'start';
  panel = 'guide';
  modal(
    '游历与出招',
    '<div class="grid">' +
      [
        [
          '看招牌走路　W A S D',
          '靠近店门或巷口向上走，左右走到头换街。向下走到室内前沿或街前路牌处可离开。E 交谈、调查。方向键也行。'
        ],
        ['手机 P　江城志 N', '到周记和桂嫂店内看菜单，再用手机点外卖。B 打开属性和行囊，M 换武学。'],
        [
          '街头轻功　空格',
          '鸣笛后留意车灯，接近时跃过车头，也可上下避让。沿店门走不怕车撞。轻功加高跳跃，燕子佩再加高。'
        ],
        [
          '四类路人车',
          '出租车见地面行人会短停一次。公交不停，警车快，可自由避让。击中路过的骑手只掉一次补给。送你订单的骑手会抛餐，经过时安全。'
        ],
        ['纵深走位　WASD / 方向键', '看脚底的影子，上下调到同一排再出招。普通敌人不断回来，无需清场。'],
        ['拳 J　腿 K　空格跳', 'J、J、K 挑空，空格跟跳接 J、J、K。命中才能继续追击。可长按拳或腿连打。'],
        ['气招　按住气', '气 100 以上按住气再打拳或踢腿。跳起后只按气出空中大招。近战命中、挨打都攒气。'],
        ['擒首摔　常驻', '开局轻按 L 抓头，拖行中 J 连打、K 摔、空格松手。靠近墙时按 A、D 或 W 加 K，嵌住后靠近按 J。长按 L 用气招，学会闪身可用 L 加空格。'],
        ['按住气　反击', '开局按住气 0.2 秒进入听劲防反。学会闪身、气功弹后再换到这一档。按住期间持续耗气。'],
        [
          '借风　闪身接反击',
          '普通近身攻击出手前的 0.15 秒，使用闪身或穿巷步可绕到对方身后。衣带发亮时接拳打穿心，接腿可挑空。晒衣巷木人桩按 T 可单练。'
        ],
        ['练招与成长', '食物首尝永久加点。漫画屋买招，二楼借录像练招，司门口买饰品。升一级可再分配 3 点。'],
        ['拳、腿、气劲修行', '命中 6 招可装一门心法，18 招悟出绝招，42 招再加永久属性。按 B 查看修行和收支。'],
        ['店里的小游戏', '向上走进周记，找周姨看菜单可以拌面。黎黄陂路的照相馆可以拼回底片。'],
        ['六连和十二连', '六连至少用两种招，十二连至少用三种招，额外拿元宝和气。一次击倒三人以上还有吃喝与元宝。'],
        [
          '装备与收支',
          '在司门口饰品摊买饰品，精修两次。按 N 领街坊委托，B 进收支簿可按打法算配装预算。Esc 随时改提示或约拳难度。'
        ],
        ['菜单里也能用手柄式按法', 'WASD 或方向键移动焦点，J 确定，K 返回。终章试映可在楼上录像厅或暂停菜单打开。'],
        ['触屏与暂停', '左摇杆移动，右侧点气后再点拳或腿。点招牌或人物会自动走近。按 Esc 或右上角暂停。'],
        ['周记送面与桥埠竹棍', '看周记菜单可接送面单，按时送达学独门腿法。汉阳桥埠货仓教竹棍。'],
        ['琴台与鹤楼', '琴台四弦与楼前墨瓦都用 D F J K，也能点按。首次达标永久加属性，可随时退出。']
      ]
        .map(([n, d]) => card(n, d, ''))
        .join('') +
      '</div>',
    guideStart ? 'title' : 'back',
    '知道了'
  );
}
