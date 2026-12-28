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
  if (schoolPracticing()) {
    $('tools').innerHTML = (schoolTrial.lesson ? btn('离开', 'schoolCancel') : '') +
      btn('重来 R', 'schoolAgain') + btn(schoolTrial.lesson ? '入门 E' : '收招 E', 'schoolExit');
    $('sceneBtns').innerHTML = '';
    $('touch').hidden = false;
    $('hint').textContent = '';
    return;
  }
  $('tools').innerHTML =
    mode === 'start'
      ? btn('街斗试练 T','drillOpen') + btn('存档', 'transfer') + btn(sound ? '音效 开' : '音效 关', 'sound') + btn('全屏', 'full')
      : mode === 'play'
        ? (lake ? btn('收镜', 'leaveMoon') : '') +
          (dojo ? btn(dojo.lesson === 'wind' ? '练六连' : '练闪身', 'lesson') + btn('退出试招', 'leaveDojo') : '') +
          btn('菜单 M', 'journal', 'frost')
        : mode === 'mini'
          ? btn('退出', 'quitMini')
          : '';
  $('sceneBtns').innerHTML = '';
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
  journalUI.exit();
  mini = null;
  show('play', '', '');
  panel = '';
  write();
}
function title() {
  journalUI.exit();
  schoolReset();
  adventureGrip?.reset();
  panel = '';
  lake = null;
  mini = null;
  zone = 'street';
  scene = world.street;
  // Menus opened over the title can draw the street before the first travel().
  scene.arrivedAt = clock;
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
  drops = [];
  shake = 0;
  fade = 0;
  pending = null;
  streetCinema.title();
}
function talk(name, cb) {
  streetCinema.begin(name, cb);
}
function say() {
  const { name, i, cb } = dialog, seq = story[name];
  if (i >= seq.length) {
    dialog = null;
    cb();
    return;
  }
  streetCinema.line(seq[i][0], seq[i][1], seq.length);
}
function modal(name, body, close = 'back', label = '返回') {
  show('menu', 'codexMenu', '<article class="panel codex"><header class="binding">' +
    '<em class="stamp">鄂</em><strong>' + name + '</strong><small>' + (scene?.name || '鄂城') + '</small>' +
    btn(label, close, 'leave') + '</header><div class="paperText">' + body + '</div></article>');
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
      btn('继续游历', 'resumeJourney', 'primary') +
      '</div>'
  );
  if (msg) ov.querySelector('.readout').insertAdjacentHTML('beforeend', '<b>' + msg + '</b>');
}
function mapPage(destination = race ? jobs[race.id].zone : streetOutside(zone)) {
  panel = 'map';
  const home = streetOutside(zone);
  mapSelection = districts.includes(destination) ? destination : home;
  const route = streetRoute(zone, mapSelection);
  const tags = streetGrid.map((row, y) => row.map((id, x) => {
    if (!id) return '';
    const position = 'grid-row:' + (y * 2 + 1) + ';grid-column:' + (x * 2 + 1);
    const links = (world[id].edges[1] ? ' east' : '') + (foreground[id] ? ' south' : '');
    const classes = 'atlasPlace' + (mapSelection === id ? ' chosen' : '') + (home === id ? ' here' : '');
    return '<div style="' + position + '" class="atlasStop' + links + '">' +
      btn('<canvas width="440" height="147" id="map-' + id + '"></canvas><b>' + world[id].name + '</b>' +
        (home === id ? '<i>在此</i>' : ''), 'mapPick:' + id, classes, 'aria-pressed="' + (mapSelection === id) + '"') +
      '</div>';
  }).join('')).join('');
  const routeText = route.map(s => '<li><kbd>' + s.key + '</kbd>' + s.where + '　' + world[s.to].name + '</li>').join('');
  const doorsHere = streetPaths[mapSelection].filter(s => world[s.to].host === mapSelection)
    .map(s => s.where + ' W · ' + world[s.to].name + (s.to === 'comic' ? '，右侧楼梯再按 W 到录像厅' : '')).join('<br>');
  const status = race ? '送面去' + jobs[race.id].where : 'WASD 选街区　·　G 收图';
  show('menu', 'journeyMap',
    '<article class="panel"><header><h2>鄂城行脚图</h2><span>' + status + '</span>' + btn('返回', 'back') +
    '</header><div class="atlasSpread"><div class="atlasGrid">' +
    '<div class="atlasRose"><b>街心 W</b><span>A　街口　D</span><b>街心 S</b></div>' +
    tags + '</div><aside><small>所在　' + scene.name + '</small><h3>' + world[mapSelection].name + '</h3>' +
    '<p>' + world[mapSelection].desc + '</p>' +
    (routeText ? '<ol>' + routeText + '</ol>' : '<p>已在这条街上。</p>') +
    (doorsHere ? '<div class="atlasShop">' + doorsHere + '</div>' : '') +
    '</aside></div><footer><span>照图步行　·　换街松键，反向原路回　·　店内 S 出门</span>' +
    btn('远行车票', 'routes') + btn('手机外卖', 'phone') + '</footer></article>');
  for (const k of districts) {
    const ct = $('map-' + k).getContext('2d'), im = images[k];
    ct.drawImage(im, 0, k === 'qin' || k === 'tower' ? 0 : 105, im.width, im.width / 3, 0, 0, 440, 147);
  }
}
function lose() {
  if(wards08.training())return wards08.lose();
  schoolReset();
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
  if(wards08.training())return wards08.pause();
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
      btn('继续游历', 'resumeJourney', 'primary') +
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
          '靠近店门或巷口向上走，左右走到头换街。向下走到室内前沿或街前路牌处可离开。E 交谈、调查。G 查看行脚图。'
        ],
        ['手机 P　江城志 N', '到周记和桂嫂店内看菜单，再用手机点外卖。M 开手册，A D 翻页，W S 选择，E 确认，K 返回。H 看心法。'],
        [
          '街头轻功　空格',
          '鸣笛后留意车灯，接近时跃过车头，也可上下避让。沿店门走不怕车撞。轻功加高跳跃，燕子佩再加高。'
        ],
        [
          '街上借势',
          '过早街等出租车刹停，抓人横摔撞车头，回弹接 J。江汉关留意公交车门，警灯扫过先收招。M 打开鄂城志，翻「借景出招」。'
        ],
        ['桌凳与货箱', '正面有敌人时轻点 L 先抓人。想拿物件，就转身面向它。J 近砸，方向加 K 投出，空格放下。'],
        ['纵深走位　WASD', '同方向双按 WASD，第二下按住急跑，接 J 冲肩或 K 飞踹。上下走位对齐脚底影子。'],
        ['拳 J　腿 K　空格跳', 'J、J、K 挑空，空格跟跳接 J、J、K。命中才能继续追击。可长按拳或腿连打。'],
        ['气招　按住气', '气 100 以上按住气再打拳或踢腿。跳起后只按气出空中大招。近战命中、挨打都攒气。'],
        ['擒首摔　常驻', '开局轻按 L 抓头，拖行中 J 连打、K 摔、空格松手。靠近墙时按 A、D 或 W 加 K，嵌住后靠近按 J。长按 L 用气招，L 加空格闪身。'],
        ['按住气　反击', '开局长按 L 后松开可打气功波。在武学页换回听劲，按住 0.2 秒进入防反，持续耗气。'],
        [
          '借风　闪身接反击',
          '普通近身攻击出手前的 0.15 秒，使用闪身或穿巷步可绕到对方身后。衣带发亮时接拳打穿心，接腿可挑空。晒衣巷木人桩按 T 可单练。'
        ],
        ['练招与成长', '食物首尝永久加点。漫画屋买招，二楼借录像练招，司门口买饰品。升一级可再分配 3 点。'],
        ['三门心诀', '开局选一门，另两门找漫画屋二楼的阿南免费试招。街斗每胜三人结一阵，首战和不同派生可加修为。6 点小成，24 点大成。按 H 看心法与师承。'],
        ['店里的小游戏', '向上走进周记，找周姨看菜单可以拌面。黎黄陂路的照相馆可以拼回底片。'],
        ['六连和十二连', '六连至少用两种招，十二连至少用三种招，额外拿元宝和气。一次击倒三人以上还有吃喝与元宝。'],
        [
          '装备与收支',
          '在司门口饰品摊买饰品，精修两次。按 N 领街坊委托，B 进收支簿可按打法算配装预算。Esc 随时改提示或约拳难度。'
        ],
        ['菜单里也能用手柄式按法', 'WASD 或方向键移动焦点，E 确定，K 返回。终章试映可在楼上录像厅或暂停菜单打开。'],
        ['随身手册', '按 M 翻阅人物、武学、行囊、鄂城志与设置。H 看心法经络，Esc 暂停。'],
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
