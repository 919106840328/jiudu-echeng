function card(name, desc, tail, on = false, ico = -1) {
  return (
    '<div class="card ' +
    (on ? 'on' : '') +
    '">' +
    (ico >= 0 ? itemIcon(ico) : '') +
    '<div class="details"><h3>' +
    name +
    '</h3><div class="note">' +
    desc +
    '</div></div>' +
    tail +
    '</div>'
  );
}
function tabset(list, id) {
  return '<div class="tabs">' + list.map(([n, v]) => btn(n, v, id === v ? 'chosen' : '')).join('') + '</div>';
}
function inventory(which, msg = '') {
  if (which === 'path') return openSchools();
  if ((which === 'food' || which === 'bag') && journalUI.meals(which,msg)) return;
  panel = which;
  let s = tabset(
    [
      ['武学', 'load'],
      ['属性', 'stats'],
      ['心法 H', 'path'],
      ['饰品', 'charm'],
      ['食物', 'bag'],
      ['练功', 'vhs'],
      ['收支', 'till'],
      ['鄂城志', 'quest']
    ],
    which
  );
  const money =
    '<span class="coin">' +
    itemIcon(34) +
    '元宝 ' +
    db.coins +
    '</span>';
  if (['book', 'food', 'tape', 'store', 'refine'].includes(which)) {
    s =
      '<div class="shophead">' +
      money +
      '<span class="note">' +
      (which === 'food'
        ? touchHints
          ? '已开通手机外卖'
          : '已存入手机 · P 可点外卖'
        : '街斗拾元宝，走访街坊也有酬劳') +
      '</span></div>';
  }
  if (which === 'load' || which === 'book') {
    let buy = which === 'book',
      row = books[slot],
      equipped = displayedArt(slot);
    s +=
      '<div class="shelf silkSlots">' +
      books
        .map((v, i) => {
          const eq = books[i][2][displayedArt(i)][0];
          return (
            '<button class="slot n' +
            (i + 1) +
            (i === slot ? ' on chosen' : '') +
            '" data-do="slot:' +
            i +
            '"><small>' +
            v[0] +
            ' · ' +
            v[1].replace('跳后 ', '') +
            '</small><b>' +
            eq +
            '</b></button>'
          );
        })
        .join('') +
      '</div><p class="note">' +
      row[1] +
      '　·　' +
      (slot < 2
        ? '普通拳腿可更换，仍可两拳接腿挑空。'
        : slot === 5
          ? '轻按 L 抓头，按住 0.2 秒用当前气招。L + 空格闪身。'
          : slot === 4
            ? '跳起后按气。耗 100 气。'
            : '按住气再按拳或腿。耗 100 气，九渡归鹤耗 200。') +
      '</p><div class="grid one">';
    s +=
      row[2]
        .map(([n, price, d], i) => {
          let bonus = bonusBooks[priceKey(slot, i)],
            desc = d + (bonus !== undefined ? ' 初读' + attrs[bonus][0] + ' +1。' : '');
          const permanent = !dojo && slot === 5 && i === gripBook;
          let tag =
            permanent ? '<span class="mint small">初始常驻 · 轻按 L</span>' :
            equipped === i
              ? '<span class="mint small">已装备</span>'
              : dojo
                ? btn('试用', 'trial:' + i)
                : known(slot, i)
                  ? btn('装备', 'equip:' + i)
                  : price === -2
                    ? '<span class="smallCap">' + schoolSource(moveKeys[slot][i]) + '</span>'
                    : price < 0
                      ? btn('二楼借带', 'vhs', 'small')
                      : buy
                        ? btn('学并装备 · ' + price + ' 元宝', 'buy:' + i, 'primary')
                        : '<span class="note">漫画屋 · ' + price + ' 元宝</span>';
          return (
            '<div class="card ' +
            (equipped === i ? 'on' : '') +
            '"><div class="rack">' +
            btn('<canvas class="bookPrint" width="150" height="200" data-cover="' + ((slot * 3 + i) % 16) + '"></canvas>', 'leaf:' + i, 'bind leaf', 'aria-label="翻看' + n + '"') +
            '<div><h3>' +
            n +
            '　<span class="smallCap">《' +
            bookNames[slot][i] +
            '》</span></h3><div class="note">' +
            desc +
            '</div></div></div>' +
            tag +
            '</div>'
          );
        })
        .join('') + '</div>';
    if (buy)
      s = s.replace(
        '<div class="shelf">',
        '<div class="spread"><div class="rack">' +
          itemIcon(10) +
          '<b>《江城九人图》</b></div>' +
          btn(db.secret ? '第十格 · 入画' : '翻到最后一页', 'page', 'small') +
          '</div><div class="shelf">'
      );
    else if (dojo) s += '<div class="note">试招中可用全部招式。离场自动恢复原来的武学。</div>';
    else s += '<div class="note">学过的招式随时可换。去过早街右侧的漫画屋找新书。</div>';
  }
  if (which === 'vhs' || which === 'tape') {
    if (which === 'tape')
      s +=
        '<div class="spread"><b>录像厅 · 档案带</b>' + btn('终章试映　·　含剧透', 'studioReel', 'small') + '</div>';
    if (which === 'tape') {
      s += '<p class="info">阿南把带子倒回第一帧。“想学心法，跟着画面试一式。带子另借，拿到街上练。”</p>' +
        '<div class="row">' + talentNames.map((name, i) => schoolRank(i) < 0 ?
          btn(name + ' · 免费试一式', 'schoolLesson:' + i, 'primary') :
          '<span class="mint">' + name + (db.inner === i ? ' · 运功中' : ' · 已入门') + '</span>').join('　') + '</div>';
    } else if (db.schools.some(learned => !learned)) {
      s += '<p class="info">过早街右侧漫画屋，沿楼梯上二楼。跟阿南免费试一式，可学其他心法。</p>';
    }
    s += '<p class="note">任选首盘免费，其余每盘初借 10 元宝。续练免费，借带不限心法。</p><div class="grid one">';
    s += tapes.map(([n, task, , slt, j, a], i) => {
      const done = known(slt, j), got = flag('t' + i), rent = schoolTapeCost(i);
      const reward = books[slt][2][j][0] + '、' + attrs[a][0] + ' +1';
      return card(
        n + '　<span class="smallCap">' + (done ? '已习得' : '实战一次') + '</span>',
        task + '。' + (done ? '已得' : '练成后得') + reward + '。',
        done ? '<span class="mint">已练成</span>' :
          db.lesson === i ? '<span class="gold">练习中</span>' :
          !got && zone !== 'video' ? '<span class="note">漫画屋二楼借带</span>' :
          btn(got ? '继续练习' : rent ? '借带 · ' + rent + ' 元宝' : '免费借带', 'learn:' + i, 'primary'),
        db.lesson === i, 11
      );
    }).join('') + '</div><p class="note">一次只练一盘。新招记入武学，原配装不动。木人桩和演武不计进度。 ' +
      money + '</p>';
  }
  if (which === 'store') s += salePage();
  if (which === 'refine') s += forgePage();
  if (which === 'till') s += shoppingTab() + bookRows();
  if (which === 'outfits') s += wardrobePage();
  if (which === 'stamps') s += noticesPage();
  if (which === 'stats') {
    s += growthAtAGlance();
    s +=
      '<div class="spread"><b>Lv.' +
      db.level +
      '　' +
      xpText() +
      '　可用 ' +
      db.points +
      ' 点</b>' +
      btn('免费洗点', 'refund', 'small') +
      '</div><div class="grid">' +
      attrs
        .map(([n, d], i) =>
          card(
            n +
              '　<b>' +
              tune(i) +
              '</b>　<span class="smallCap">' +
              statValue(i) +
              '　修炼 ' +
              db.stat[i] +
              ' · 永久 ' +
              db.extra[i] +
              '</span>',
            d,
            btn('＋', 'add:' + i, '', !db.points || db.stat[i] >= 10 ? 'disabled' : '')
          )
        )
        .join('') +
      '</div><div class="note">每项最多投 10 点。每级得 3 点。洗点只返还修炼，首尝、漫画、小游戏和录像的永久加成不变。</div>';
  }
  if (which === 'charm') {
    s +=
      '<p class="info">佩戴 ' +
      db.acc.length +
      ' / 2　·　先卸下一个饰品，即可换新。' +
      (isTower() ? '楼台无木箱。' : '到司门口可以精修。') +
      '</p><div class="grid">' +
      charms
        .map(([n, d], i) =>
          !db.owned.includes(i) && i !== 4
            ? ''
            : card(
                ...charmInfo(i),
                has(i)
                  ? btn('卸下', 'wear:' + i)
                  : i === 4 && !db.feather
                    ? '<span class="note">未获得</span>'
                    : btn('佩戴', 'wear:' + i),
                has(i),
                20 + i
              )
        )
        .join('') +
      '</div>';
  }
  if (which === 'quest')
    s +=
      '<div class="spread">' +
      btn('街坊委托' + (stampsDue() ? '　可领 ' + stampsDue() : ''), 'stamps', 'primary') +
      btn('九街行脚图', 'map') +
      btn('收支簿', 'till') +
      '</div>' +
      journal();
  if (['till', 'stats'].includes(which))
    s +=
      '<div class="spread"><span class="note">' +
      money +
      '</span>' +
      btn(
        '街坊委托' + (stampsDue() ? '　可领 ' + stampsDue() : ''),
        'stamps',
        stampsDue() ? 'primary small' : 'small'
      ) +
      '</div>';
  s +=
    '<div class="bar ' +
    (msg ? 'gold' : 'note') +
    '">' +
    (msg ? '' : touchHints ? '打开行囊时战斗暂停' : '菜单打开时战斗暂停　·　Esc 返回') +
    '</div>';
  let top = ov.querySelector('.panel')?.scrollTop || 0;
  modal(
    {
      book: '翻页漫画屋',
      food: scene.name,
      tape: '楼上录像厅',
      store: '夜市饰品摊',
      refine: '夜市 · 精修饰品',
      till: '收支簿',
      outfits: '随身配装',
      stamps: '街坊委托'
    }[which] || '随身行囊',
    s
  );
  if (msg) {
    ov.querySelector('.panel').scrollTop = top;
    let el = document.createElement('div');
    el.className = 'snack';
    el.textContent = msg;
    ov.append(el);
    setTimeout(() => el.remove(), 2800);
  }
}
function inventoryAction(v, i, p) {
  if(streetMeal.active())return;
  let receipt=null,markText='';
  const fromCounter=v==='dine';
  if (v === 'mentor') return schoolAcceptTeacher(i);
  if (v === 'schoolLesson') {
    if (mode === 'menu' && panel === 'tape' && zone === 'video' && !schoolIsTrial() &&
        Number.isInteger(i) && tapes[i] && schoolRank(i) < 0) openSchoolLesson(i);
    return;
  }
  if ((v === 'buy' || v === 'learn') && schoolIsTrial()) return;
  if (['load', 'stats', 'charm', 'bag', 'quest', 'vhs'].includes(v)) {
    if (v === 'book') slot = 0;
    return inventory(v);
  }
  if (v === 'slot') {
    slot = i;
    return inventory(panel);
  }
  if (v === 'trial' && dojo && panel === 'load' && books[slot][2][i]) {
    dojo.trial[slot] = i;
    chime();
    return inventory(panel, '临时试用 ' + books[slot][2][i][0] + '　·　' + books[slot][1]);
  }
  let msg = '';
  if (v === 'learn') msg = schoolRental(i);
  if (v === 'share' && zone === 'noodle') {
    if (db.hung >= 3) msg = '第三只碗底写着“能等人说完的，才叫知音。”';
    else if (db.coins < 5) msg = '元宝不足。';
    else {
      db.hung++;
      charge('周记 · 挂面', 5);
      msg = [
        '周姨拿粉笔在墙上画了一只碗。“替谁留的？”',
        '“不晓得名字。”沈砚想了想，“留给今天没领着工钱的人。”',
        '第三只碗下压着16 元宝，旁边写着“还你下车时借的那五毛。”'
      ][db.hung - 1];
      if (db.hung === 3) {
        settle('三只碗', 0, 14, 1);
        chime();
      }
    }
  }
  if (v === 'wear') {
    if (has(i)) db.acc = db.acc.filter((n) => n !== i);
    else if (db.acc.length >= 2) msg = '两个位置都满了，请先卸下一件。';
    else db.acc.push(i);
    if (!msg) msg = '当前佩戴　' + (db.acc.map((n) => charms[n][0]).join(' · ') || '无');
  }
  if (v === 'add' && db.points && db.stat[i] < 10) {
    db.points--;
    db.stat[i]++;
    if (i === 2) p.hp += 10;
    msg = attrs[i][0] + ' +1';
  }
  if (v === 'refund') {
    db.points += db.stat.reduce((a, b) => a + b, 0);
    p.hp = Math.max(1, p.hp - 10 * db.stat[2]);
    db.stat.fill(0);
    msg = '已返还全部属性点。';
  }
  if (v === 'dine' && panel === 'food' && shopItems[zone]?.includes(i)) {
    const [name,cost,h,q] = menuFood[i];
    if (db.tasted.includes(i) && ((h && p.hp >= maxHp()) || (q && p.qi >= 200)))
      return inventory(panel, '已经吃饱，可打包带走。');
    if (db.coins < cost) return inventory(panel, '还差 ' + (cost - db.coins) + ' 元宝。');
    charge(name,cost);
    db.food[i]++;
    v = 'eat';
  }
  if (v === 'get' && panel === 'food' && shopItems[zone]?.includes(i)) {
    let item = menuFood[i];
    if (db.coins >= item[1]) {
      charge(item[0], item[1]);
      db.food[i]++;
      msg = '已放进行囊 · ' + item[0];
      receipt={food:i,how:'pack'};
    } else msg = '元宝不够，击败敌人后再来吧。';
  }
  if (v === 'eat' && db.food[i]) {
    const beforeHp=p.hp,beforeQi=p.qi;
    let [n, , h, q] = menuFood[i],
      first = !db.tasted.includes(i);
    if (!first && ((h && p.hp === maxHp()) || (q && p.qi === 200))) msg = '已经满了，留着下次再用。';
    else {
      if (first) {
        db.tasted.push(i);
        msg = '第一次吃' + n + ' · 永久 ' + boost(foodPoint[i]) + (markText=foodMarks());
        chime();
      }
      p.hp = Math.min(maxHp(), p.hp + effectiveHeal(i));
      gain(q);
      db.food[i]--;
      const recovery=p.hp>beforeHp?'生命 +'+Math.round(p.hp-beforeHp):p.qi>beforeQi?'气 +'+Math.round(p.qi-beforeQi):q?'气已充盈':'生命已满';
      receipt={food:i,how:fromCounter?'here':'bag',fresh:first,bonus:foodPoint[i],recovery,markText};
      if (!first) msg = '吃得好，才有力气赶路。';
    }
  }
  if (v === 'buy' || v === 'equip') {
    if (!books[slot]?.[2][i]) return;
    let [n, cost] = books[slot][2][i];
    let statReward = '';
    if (!known(slot, i) && cost >= 0 && db.coins >= cost && zone === 'comic' && v === 'buy') {
      charge('漫画 · ' + n, cost);
      db.known.push(priceKey(slot, i));
      let a = bonusBooks[priceKey(slot, i)];
      if (a !== undefined) statReward = ' · 永久 ' + boost(a);
      receipt={fresh:true,how:'book',plus:statReward.replace(/^\s*·\s*/,''),move:{
        name:n,title:bookNames[slot][i],cover:(slot*3+i)%16,keys:motionData[motionAt(slot,i)]?.keys||books[slot][1]
      }};
    }
    if (known(slot, i)) {
      if (slot === 5 && i === gripBook) {
        msg = '擒首摔初始常驻 · 轻按 L 抓头，J 连打，K 摔出。' + statReward;
      } else {
        db.slots[slot] = i;
        msg = '已装备 ' + n + '　·　' + books[slot][1] + statReward;
      }
      chime();
    } else msg = cost >= 0 ? shortfall(cost) + '拌面、拼底片或街斗都能赚元宝。' : '这本需要完成相应的练习。';
  }
  write();
  inventory(panel, msg);
  if(receipt)streetMeal.play(receipt);
}
