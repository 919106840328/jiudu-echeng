'use strict';

// v0.8 in-memory build pass. The save schema, item indices and boot stay intact.
module.exports = function noPhone(files) {
  function at(id, key, from = 0) {
    const pos = files[id].indexOf(key, from);
    if (pos < 0) throw Error('no-phone: missing ' + id + ' anchor ' + key);
    return pos;
  }
  function edit(id, key, sub = '') {
    const i = at(id, key);
    if (files[id].indexOf(key, i + key.length) !== -1) throw Error('no-phone: ambiguous ' + id + ' anchor ' + key);
    files[id] = files[id].slice(0, i) + sub + files[id].slice(i + key.length);
  }
  function span(id, begin, end, sub = '') {
    const i = at(id, begin), j = at(id, end, i + begin.length);
    files[id] = files[id].slice(0, i) + sub + files[id].slice(j);
  }

  // Remove both the P shortcut and the menu back action bound to P.
  edit('input', "  if (v === 'phone') return phone();\n");
  edit('input', "  if (v === 'order') return orderFood(i);\n");
  edit('input', "  if (k === 'KeyP') return phone();\n");
  edit('input', "'KeyM', 'KeyP', 'KeyG'", "'KeyM', 'KeyG'");
  edit('input', '成长、任务、订单和挑战记录', '成长、任务和挑战记录');
  span('menus', 'function phone(', 'function mapPage(');
  edit('menus', " + btn('手机外卖', 'phone') + '</footer>", " + '</footer>");
  edit('menus', "      btn('手机外卖', 'phone') +\n");
  edit('menus', '都在，外卖订单也会保留。', '都在。');
  edit('menus', '手机 P　江城志 N', '行囊 B　鄂城志 N');
  edit('menus', '到周记和桂嫂店内看菜单，再用手机点外卖。', '到周记面铺或桂嫂藕汤堂食、打包。带走的吃食可在行囊里吃。');
  edit('progress', '支线、录音与外卖保留', '支线与录音保留');
  edit('base', "\n      .replace(/跑腿费/g, '配送费')");
  if (files.css) files.css = files.css.replace(/^[ \t]*\.eatGrid\s*\{[^{}]*\}\n?/gm, '');

  // Keep the six dishes and both shop counters. The bag has only one action.
  edit('folio', "      ['手机外卖','phone','捎些吃食','到店里看过菜单，赶路时也能叫一份。'],\n");
  edit('folio', ",['手机点餐','phone']");
  edit('folio', 'W S 选菜　A D 选做法　E 确认', "'+(bag?'W S 选吃食　E 吃一份':'W S 选菜　A D 选做法　E 确认')+'");
  span('folio', "    ['foodlane','户部巷','听铃接餐'", '\n  ];',
    "    ['foodlane','户部巷','给车让路','车铃一响，往店檐下收一步。骑手会沿金色的路迹捎起地上的元宝，直接记进你的钱袋。','不用追车。让开车道，留心身后的对手。']");
  span('inventory', "      (which === 'food'\n        ? touchHints", "        : '街斗拾元宝",
    "      (which === 'food'\n        ? '堂食趁热吃，打包放进行囊'\n");
  edit('world', '靠近掌柜按 E 看菜单，可开通外卖', '靠近掌柜按 E 看菜单，可堂食或打包');
  edit('world', "touchHints ? '已存下菜单　·　菜单内选择手机外卖' : '已存下菜单　·　按 P 呼叫这家店的外卖'",
    "'已记下这家食单　·　堂食趁热吃，打包放进行囊'");
  edit('streets', ' A phone order is always separate.');

  // sourceShop still names each dish's shop. The two null slots are used
  // by the built-in scene snapshots and never become live vehicles or bags.
  span('traffic', 'const fee = ', 'const sourceShop = ');
  span('traffic', 'function orderFood(', 'function stepDriver(');
  edit('traffic', "'外卖骑手'", "'骑手'");
  span('traffic', '  burst(r.x, r.y - 54,', 'let parcel = null;',
    "  tone(624, 0.16, 'sine', 0.10, 510);\n  note('骑手绕开了，给他留条路。', 1.5);\n}\n");
  const tail = at('traffic', 'function deliver(dt)');
  const parcelEnd = at('traffic', '\n}', at('traffic', 'function drawParcel()', tail)) + 2;
  files.traffic = files.traffic.slice(0, tail) + files.traffic.slice(parcelEnd);
  files['traffic-courier'] = '// No paid courier in this study.\n';
  edit('traffic-rider', "// Ordinary traffic uses only real, settled drops. The player's paid order never\n// enters this path, and the same drop cannot be banked by two collectors.",
    '// Ordinary riders only collect settled drops, once per item.');
  edit('traffic-life', '    if(courier?.service)trafficCourier.paint(courier);\n');
  edit('loop', '    if (!journey93.active && !wards08.training()) deliver(dt);\n');
  edit('render', '  if (v.service) trafficCourier.box(v);\n  else if (v.type===3)', '  if (v.type===3)');
  edit('render', '  if (courier) stack.push([courier.y, () => drawCar(courier)]);\n');
  edit('render', '  if(!journey93.active) drawParcel();\n');
  span('render', '  if (db.order) {', '  if (race && !dojo) {');
  edit('render', 'race && db.order ? 47 : 0', '0');
  edit('render', 'db.order ? 50 : 0', '0');

  // Equipped bell extends only the ordinary yuanbao pickup radius.
  edit('base', '送餐免跑腿费，送达还快 3 秒。', '地上元宝的拾取范围扩大一倍。');
  edit('economy', 'Math.hypot(player.x - d.x, player.y - d.y) < 28)',
    "Math.hypot(player.x - d.x, player.y - d.y) < (d.kind === 'yuan' && has(8) ? 56 : 28))");
  edit('craft', '铜铃绳交给漫画屋的阿梨领取', '把铜铃还给漫画屋的阿梨可得铜铃绳');
  span('craft', "    '去过两家饭馆拿到菜单", '    12,',
    "    '到周记面铺和桂嫂藕汤，各看一次菜单。',\n    () => Number(db.menus.includes('noodle')) + Number(db.menus.includes('soup')),\n    2,\n");
  edit('story', '佩戴「铜铃绳」点外卖，免跑腿费，提前 3 秒送到。', '戴上「铜铃绳」，远一点的元宝也能拾到。');
  edit('story', '佩戴后外卖免跑腿费、早到 3 秒', '佩戴后拾取元宝的范围扩大一倍');
  edit('story', '铜铃绳能让骑手早到且免跑腿费。', '戴上铜铃绳，拾取元宝的范围扩大一倍。');
  edit('story', '你拿手机叫一份排骨藕汤，送到了给他捎去。', '你打包一份排骨藕汤，顺路给他捎去。');
  edit('story', "let soup = flag('freshSoup') && db.food[5] > 0", 'const soup = db.food[5] > 0');
  edit('story', "db.food[5] && flag('freshSoup')", "db.food[5] > 0");
  edit('story', ": '“要是能喝上司门口桂嫂的排骨藕汤，就好了。”　用手机订一份藕汤，送到后留一份给老许。',",
    ": soup ? '“这香味……桂嫂的排骨藕汤？”　老许把琴桌腾出了一角。'\n" +
    "          : '“要是能喝上司门口桂嫂的排骨藕汤，就好了。”　去她店里打包一份带来。',");
  edit('story', '进司门口桂嫂藕汤看菜单。手机订一份排骨藕汤，留在行囊，听完原带后再找老许。',
    '在司门口桂嫂藕汤打包一份排骨藕汤。听完原带后，把行囊里的汤交给老许。');
  edit('story', "    ' 人　·　外卖已送达 ' +\n    db.delivered +\n    ' 份</p>'", "    ' 人</p>'");

  // A successful timed run counts even before meeting the rider.
  span('chapters', "    ['阿旗', '“别人替你接的订单", '  riderFinish: [',
    "    ['阿旗', '“快凉的热干面。要不你替我跑一趟？去周记问周姨，趁热送到，回来教我两招。”']\n  ],\n");
  edit('chapters', '你送到一碗，我送到一碗。你说头盔底下是什么？', '跑完这一趟，你猜我这头盔底下是什么？');
  edit('chapters', '“听好了。叮叮两声，我就往你手上抛。别用拳接。真别。”',
    '“听好了，车铃一响就往檐下收半步。方才你过街那一脚，我算学会了。”');
  span('chapters', "    if (flag('riderBag')", "      mark('riderFriend');",
    "    if (flag('riderFriend'))\n      simple('阿旗 · 叮叮两声', '“你走你的，路上落的元宝我顺手帮你捎上。”');\n    else if (db.times.some(Boolean)) {\n");
  edit('chapters', '亲自送一碗，手机收一份，再见阿旗。', '去周记面铺接一趟送面，准时送到后回来找阿旗。');
  span('chapters', "        '周记送面　' +", '    return true;',
    "        '“过早街周记面铺，找周姨看菜单。挑一趟送面，准时送到就来找我。”'\n      );\n");
  span('chapters', "      '过早街找骑手。亲自完成一次周记送面", "      tag('跑腿'",
    "      '准时完成任意一次周记送面，再到过早街找阿旗。回报轻功 +1 和 16 元宝。',\n");
  edit('chapters', "    riderMakeup: '摘下头盔',\n");
  edit('chapters', "    (k === 'riderMakeup' && flag('bagPaid')) ||\n");
  span('chapters', "  if (v === 'bagPay'", "  if (zone !== 'pier' || !db.reunited)");

  // Keep the external finale and its gate intact. Only change projected lines.
  edit('theatre', ".map((t) => [t.name, p.id === 'morning' ? t.good : t.bad]);",
    ".map((t) => [t.name, t.key !== 'courier' ? (p.id === 'morning' ? t.good : t.bad) :\n          p.id === 'morning' ? '阿旗摘下头盔，给我腾出半条长凳。“面还热，坐下拌。”' :\n            '车铃在巷口响了两下。周记门前那条长凳，空了半边。']);");
};
