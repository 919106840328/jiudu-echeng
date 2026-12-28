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
    detail = '开局就会，无需购买或装备。轻按 L 抓头，长按仍可用装备的气招。';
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
      action = btn('学并装备 · ' + cost + ' 元宝', 'leafLearn', 'primary');
    if (from !== 'book') detail += '去过早街翻页漫画屋找阿梨。';
  } else detail = schoolSource(key) + '。';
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
  else if(v==='syncPause'&&p.dual)p.view.toggle();
  else if(v==='syncSpeed'&&p.dual)p.view.rate();
  else if(v==='single08'||(v==='back'&&p.dual))exploreBook(p.i,p.from,p.top);
  else if (v === 'leafCompare'||v==='leafSwap') {
    compareLeaf(p);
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

// Play both previews against the same 30 fps clock. Hold the shorter move at its last pose.
function compareLeaf(p){
  const other=p.other,key=motionAt(slot,p.i),peer=motionAt(slot,other);
  if(!key||!peer||other===p.i)return;
  const models=[motionData[key],motionData[peer]];
  const rows=models.map((m,k)=>'<section><div class="mint">'+(k?'当前装备':'正在翻看')+'　·　'+m.name+'　'+m.keys+'</div><canvas width="672" height="376" id="dual'+k+'"></canvas><div>'+previewLine(m)+'　·　'+m.hits+' 点</div></section>').join('');
  panel='leaf';
  modal('同门对照','<div class="dual08">'+rows+'</div><div class="row dualKeys">'+btn('暂停 · 空格','syncPause')+btn('前一帧 J','leafPrev')+btn('后一帧 L','leafNext')+btn('半速 R','syncSpeed')+btn('回到招式','single08','primary')+'</div><div class="note" id="dualCount"></div>','single08','返回');
  const views=models.map((m,j)=>comicMotion($('dual'+j),j?peer:key,m,images,rects,true));
  const size=Math.max(...models.map(m=>m.frames.length));
  let at=0,slow=false,paused=softMotion,n=-1;
  function seek(i){
    n=(i+size)%size;
    views.forEach((v,k)=>v.seek(Math.min(n,models[k].frames.length-1)));
    $('dualCount').textContent='第 '+(n+1)+' / '+size+' 帧　·　短招在末帧停留，双方共用时间轴';
  }
  function controls(){
    ov.querySelector('[data-do="syncPause"]').textContent=paused?'继续 · 空格':'暂停 · 空格';
    ov.querySelector('[data-do="syncSpeed"]').textContent=slow?'原速 R':'半速 R';
  }
  p.dual=true;
  p.view={tick(ms){
    if(paused)return;
    at=(at+Math.min(90,ms)*.03*(slow?.5:1))%(size+9);
    const next=Math.min(size-1,Math.floor(at));
    if(n!==next)seek(next);
  },step(d){paused=true;seek(n+d);at=n;controls()},
  toggle(){paused=!paused;controls()},rate(){slow=!slow;controls()}};
  controls();seek(0);
}
function dualKey08(k){
  if(panel!=='leaf'||!bookStrip?.dual)return false;
  const cmd={Space:'syncPause',KeyJ:'leafPrev',KeyL:'leafNext',KeyR:'syncSpeed',Escape:'single08',KeyK:'single08'}[k];
  if(!cmd)return false;
  leafAction(cmd);return true;
}

