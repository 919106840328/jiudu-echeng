// The book and the equipped slot are authoritative. Turning a variation
// off only changes its own preference. The six-slot build stays usable.
function artSheet(h) {
  const i=h.form, v=schoolArts.entry(i,h.art);
  const knownSchool=schoolRank(i)>=0;
  const action=h.first||dojo||!v.ready?'试招':v.active?'用原式':v.selected?'用新式':v.id==='dodge'?'运起':'运起并装备';
  const need=!knownSchool?'到漫画屋二楼找阿南，免费试学'+talentNames[i]+'。':
    !v.ready?schoolSource(v.id)+'。':v.id==='dodge'?'闪身常驻，按住 L 的武学保持不变。':
    '装备「'+v.base+'」后，按 E 可在两种招式间切换。';
  const lines=[0,1].map(n=>{
    const a=schoolArts.entry(i,n);
    return btn('<i>'+['式','绝'][n]+'</i><span>'+a.name+'<small>'+a.base+'　·　'+
      (n?'L＋K':i===2?'借风后 J':'L＋J')+'</small></span><b>'+
      (a.active?'使用中':a.selected?'原式':a.ready?'可装备':knownSchool?'待习得':'未入门')+'</b>',
      'schoolArt:'+n,n===h.art?'chosen':'');
  }).join('');
  const cmd=(key,label,act,cls='')=>btn('<kbd>'+key+'</kbd>'+label,'school'+act,cls);
  panel='school';
  show('menu','schoolMenu',
    '<div class="schYard">琴台演武　·　'+talentNames[i]+'</div>'+
    '<article class="schPaper" style="--dye:'+['#a43720','#106b5f','#265b84'][i]+'">'+
    '<header><h1>三门绝学</h1><i>招谱</i><aside>运功　·　'+(talentNames[db.inner]||'静息')+
    '<br>同招异式　随心法而变</aside></header>'+schoolScrollTabs(i,h.first)+
    '<div class="schRoutes artRoutes">'+lines+'</div>'+
    '<div class="schGoal"><strong>'+v.base+'</strong><em>'+(!knownSchool?'先学心法':v.ready?'已习得':'可试招')+
    '</em><p>'+need+'</p></div><nav>'+cmd('K','心法','Back')+cmd('R','自由试招','Try')+
    cmd('E',action,'OK','schOk')+'</nav><footer><span>A D 换门　·　W S 选招　·　试招不计修为</span></footer></article>'+
    '<section class="schLesson"><h2><i>'+(v.part?'绝学':'派生')+'</i>'+talentNames[i]+' · '+v.name+
    '</h2><strong>'+v.keys+'</strong><p>'+v.desc+'</p><footer>'+
    cmd('空格',h.paused?'继续':'暂停','Pause')+cmd('F',h.slow?'常速':'慢放','Slow')+
    cmd('U','重演','Replay')+'<span>琴台 · 演武</span></footer></section>');
}
function artConfirm(h) {
  const v=schoolArts.entry(h.form,h.art);
  if (h.first || dojo || !v.ready || !schoolEquip(h.form)) return startSchoolTrial();
  if (v.id!=='dodge') db.slots[v.slot]=v.j;
  db.originalArts[v.index]=v.active;
  write(); chime(); schoolSheet(false);
}
function prepareArtPractice(t, dummy) {
  const i=t.form, v=schoolArts.entry(i,t.art);
  if (!known(v.slot,v.j)) db.known.push(priceKey(v.slot,v.j));
  if (v.id!=='dodge') db.slots[v.slot]=v.j;
  foes = (i===0 ? [67,149,264] : i===1 ? (t.art?[74,182]:[74,-94]) : [54,171,308]).map(dx=>dummy(dx));
  if (i===2 && !t.art) {
    // One sparring partner throws real punches. Remain a dummy for rewards.
    foes[0].artSpar=true;
    foes[0].cd=.81;
  }
}
function artPracticeStep(t) {
  if (!t.auto) player.hp=maxHp();
  if (t.form!==1 || t.art || !foes[1]) return;
  const f=foes[1], a=player.a;
  if (a?.kind==='forge' && a.rise && a.connected && !t.rush) {
    t.rush={x:player.x+player.dir*26,d:player.dir};
  }
  if (!t.rush || f.stun>0 || f.held || f.flight || f.embed || f.z || f.knock>0) return;
  const r=t.rush;
  f.dir=r.d;
  f.x+=r.d*clamp((r.x-f.x)*r.d,0,295/60);
  f.walk+=16/60; f.walking=true;
  if (abs(f.x-r.x)<1) t.rush=null;
}
function artScript(t) {
  const n=t.frame, a=player.a;
  function press(k,on=true) {
    const code=k==='Space'?k:'Key'+k;
    adventureGrip.direction(code,on);
    down[code]=on;
    if (on) key(code);
    else if (k==='L') tickQiHold(player,0);
  }
  function at(start,k,len=1) {
    if(n===start) press(k);
    if(n===start+len) press(k,false);
  }
  if (t.art || t.form!==2) {
    at(22,'L',4); at(23,t.art?'K':'J',2);
    if (!t.art && t.form===1) {
      at(34,'D',15);
      if (!t.beat && a?.kind==='forge' && a.hit.size && a.t>.22) {
        press('J'); press('J',false); t.beat=1;
      }
      if (t.beat===1 && a?.yan && a.connected) {
        press('D',false); t.beat=2; t.dropAt=n+7;
      }
      if (t.beat===2) {at(t.dropAt,'S',9);at(t.dropAt+1,'K',2)}
    }
  } else {
    if (t.beat==null && foes.some(f=>imminentHit(player,f))) {
      press('L'); press('Space'); press('Space',false); press('L',false); t.beat=n;
    }
    if(t.beat!=null) at(t.beat+11,'J',2);
  }
  tick(1/60);
  t.frame++;
}
