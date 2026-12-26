'use strict';
// Previewing a technique is free and does not invoke combat or advance game timers.
let bookStrip = null;
const motionAt = (s, i) => Object.keys(motionData).find((k) => motionData[k].s === s && motionData[k].i === i);
function previewLine(m) {
  const e = m.energy ? m.energy + ' 气' : '不耗气';
  return `${m.wind} 毫秒起手　·　${e}`;
}
function exploreBook(i, from = panel, top = ov.querySelector('.panel')?.scrollTop || 0) {
  const list = books[slot],
    key = motionAt(slot, i),
    s = motionData[key],
    selected = displayedArt(slot),
    other = motionData[motionAt(slot, selected)];
  if (!s || !['book', 'load'].includes(from)) return;
  const [n, cost, line] = list[2][i];
  const bonus = bonusBooks[priceKey(slot, i)],
    mine = known(slot, i);
  let action = '',
    detail = '';
  if (dojo) {
    action = i !== selected ? btn('换上试招', 'leafLearn', 'primary') : '';
    detail = i === selected ? '试招中已装备。' : '木人桩免费试招，出巷恢复配装。';
  } else if (mine && key === 'grab') {
    detail = '已常驻。轻按 L 抓头，长按仍可用装备的气招。';
  } else if (mine) {
    action = selected !== i ? btn('装备这招', 'leafLearn', 'primary') : '';
    detail = i === selected ? '这招正在使用。' : '已学过，切换免费。';
  } else if (cost > 0) {
    const more = db.coins - cost;
    detail =
      '书价 ' +
      cost +
      ' 元宝，现有 ' +
      db.coins +
      ' 元宝。' +
      (more >= 0 ? '买后余 ' + more + ' 元宝。' : '还差 ' + -more + ' 元宝。') +
      (bonus !== undefined ? '初读 ' + attrs[bonus][0] + ' +1。' : '');
    if (from === 'book' && zone === 'comic' && more >= 0)
      action = btn((key === 'grab' ? '学为常驻 · ' : '学并装备 · ') + cost + ' 元宝', 'leafLearn', 'primary');
    if (from !== 'book') detail += '去过早街翻页漫画屋找阿梨。';
  } else if (cost === -1)
    detail = '借带 · ' + tapes.find((t) => t[3] === slot && t[4] === i)?.[0] + '。去漫画屋楼上找阿南。';
  else detail = '秘传 · ' + manuals.find((m) => m[1] === key)?.[5] + '。';
  const dmg = (m) => (m.hits ? m.hits + ' 点' : '侧身避让');
  const changes = selected === i ? '当前装备' : btn('对照 · ' + other.name, 'leafCompare', 'small');
  panel = 'leaf';
  modal(
    '翻看《' + bookNames[slot][i] + '》',
    `<div class="stripgrid">
    <div><canvas id="strip" width="672" height="376" aria-label="街头招式演示"></canvas>
    <div class="row stripbuttons">${btn('原速', 'leafFast')}${btn('慢放', 'leafSlow')}${btn(s.hits ? '命中' : '借风', 'leafHold')}${btn('前一格', 'leafPrev')}${btn('后一格', 'leafNext')}</div></div>
    <div class="stripinfo"><div class="mint">${key === 'grab' ? '常驻' : list[0]}　·　${s.keys}</div><h3>${n}</h3><div class="note">${line}</div>
    <div class="stripdata">${previewLine(s)}<br>这页合计　<b>${dmg(s)}</b>　${changes}</div>
    <div class="gold">${detail}</div><div class="row">${action}</div></div></div>
    <div class="note stripnote">按初始身手演示，固定距离、单个棍手。普拳连按两次，空招已起跳，防反有来招。加点、贴身、命中段数都会改变实际伤害。</div>`,
    'leafClose',
    '回书架'
  );
  bookStrip = { i, from, top, other: selected, view: comicMotion($('strip'), key, s, images, rects, softMotion) };
}
function leafAction(v, i) {
  if (v === 'leaf' && mode === 'menu' && ['load', 'book'].includes(panel)) {
    exploreBook(i);
    return true;
  }
  if (panel !== 'leaf' || !bookStrip) return false;
  const p = bookStrip;
  if (v === 'leafHold') p.view.freeze();
  else if (v === 'leafFast' || v === 'leafSlow') p.view.setSlow(v === 'leafSlow');
  else if (v === 'leafPrev' || v === 'leafNext') p.view.step(v === 'leafNext' ? 1 : -1);
  else if (v === 'leafCompare' || v === 'leafSwap') {
    const origin = p.i;
    exploreBook(p.other, p.from, p.top);
    bookStrip.other = origin;
    if (!ov.querySelector('[data-do="leafCompare"]')) {
      ov.querySelector('.stripdata').insertAdjacentHTML(
        'beforeend',
        ' ' + btn('翻回 · ' + books[slot][2][origin][0], 'leafSwap', 'small')
      );
    }
  } else if (['leafClose', 'back', 'leafLearn'].includes(v)) {
    bookStrip = null;
    panel = p.from;
    if (v === 'leafLearn') {
      const act = dojo ? 'trial' : known(slot, p.i) ? 'equip' : p.from === 'book' ? 'buy' : '';
      if (act) inventoryAction(act, p.i, player);
      else inventory(p.from);
    } else inventory(p.from);
    ov.querySelector('.panel').scrollTop = p.top;
    ov.querySelector(`[data-do="leaf:${p.i}"]`)?.focus({ preventScroll: true });
  } else return false;
  return true;
}
