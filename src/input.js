function handle(a) {
  wake();
  if(wards08.action(a.split(':')[0]))return;
  if (schoolActionInput(a)) return;
  const [v, s] = a.split(':'),
    i = Number(s),
    p = player;
  if (typeof streetCinema !== 'undefined' && streetCinema.action(v)) return;
  if (typeof journalUI !== 'undefined' && journalUI.action(v, i)) return;
  if (pressAction(v, i) || leafAction(v, i)) return;
  if (lakeAction(v) || theatreAction(v, s)) return;
  if (v === 'lesson' && dojo) {
    switchLesson();
    return;
  }
  if (v === 'full') {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
    return;
  }
  if (v === 'sound') {
    sound = !sound;
    if (sound) wake();
    else quiet23();
    volume23();
    if (sound) tone(630);
    if (panel === 'pause' && mode === 'menu') pause();
    else setupTools();
    return;
  }
  if (v === 'motion') {
    softMotion = !softMotion;
    db.toneDown = softMotion;
    return pause();
  }
  if (v === 'title') {
    write();
    title();
    return;
  }
  if (v === 'guide') return guide();
  if (v === 'begin' || v === 'opener') {
    if (!db.seen && !db.schools.some(Boolean)) return openSchools(true);
    let intro = !db.seen || v === 'opener';
    db.seen = true;
    travel(intro ? 'street' : db.place, 0, true);
    if (intro) talk('opening', resume);
    return;
  }
  if (v === 'next' && dialog) {
    dialog.i++;
    say();
    return;
  }
  if (v === 'skip' && dialog) {
    let cb = dialog.cb;
    dialog = null;
    cb();
    return;
  }
  if (v === 'pause') return pause();
  if (v === 'music') {
    music = !music;
    if (music) sound = true;
    return pause();
  }
  if (v === 'erase') {
    panel = 'erase';
    return modal(
      '是否重置本机进度',
      '<p class="info">清除本版的武学、元宝、成长、任务、订单和挑战记录。旧版进度不变。</p>' +
        btn('保留进度', 'pause', 'primary') +
        ' ' +
        btn('确认重置', 'clear'),
      'pause',
      '取消'
    );
  }
  if (v === 'clear' && panel === 'erase') {
    db = blank();
    write();
    title();
    return;
  }
  if (v === 'resumeJourney') return resume();
  if (v === 'back') {
    if (panel === 'confirmSave') return transferPage();
    if (panel === 'transfer') return openedFromTitle ? title() : pause();
    if (panel === 'lost' || (panel === 'guide' && guideStart)) return title();
    if (panel === 'erase') return pause();
    if (journalUI.returnHere()) return;
    return resume();
  }
  if (v === 'retry' || v === 'restart') {
    travel(v === 'retry' ? zone : 'street', 0, true);
    return;
  }
  if (v === 'door') return walkDoor(i);
  if (v === 'edge') {
    const target = scene.edges[i],
      edge = i ? 1 : -1;
    if (!target) return;
    walkTo = { edge, target, x: i ? scene.width - 24 : 24, y: player.y - 2, name: world[target].name };
    tipUntil = 0;
    return;
  }
  if (v === 'map') return mapPage();
  if (v === 'phone') return phone();
  if (v === 'order') return orderFood(i);
  if (v === 'strings' || v === 'tiles') return miniGuide(v);
  if (v === 'playMini') return miniStart(s);
  if (v === 'continueMini' && mini) {
    mini.last = performance.now();
    show('mini', '', '');
    return;
  }
  if (v === 'quitMini') return resume();
  if (
    planningAction(v, i) ||
    festivalAction(v, i) ||
    workshopAction(v, i, s) ||
    growthAction(v, i, s) ||
    chapterAction(v, i, s) ||
    transferAction(v) ||
    plotAction(v) ||
    streetAction(v, i, s)
  )
    return;
  inventoryAction(v, i, p);
}
document.addEventListener('click', (e) => {
  if(journey93.active)return;
  const b = e.target.closest('[data-do]');
  if (panel === 'folio' && b && e.target.dataset?.adjust)
    return journalUI.adjust(Number(b.dataset.do.split(':')[1]), Number(e.target.dataset.adjust));
  if (b && !b.disabled && !/^(door|edge):/.test(b.dataset.do)) {
    b.blur();
    handle(b.dataset.do);
  }
});
function key(k) {
  if (mode !== 'play') return;
  if (typeof streetBattle !== 'undefined' && streetBattle.intercept(k)) return;
  if (schoolPracticing()) {
    if (k === 'KeyR') return restartSchoolTrial();
    if (k === 'KeyE' || k === 'Enter') return finishSchoolTrial(true);
    if (k === 'Escape') return finishSchoolTrial(false);
    if (!['KeyJ', 'KeyK', 'KeyL', 'Space'].includes(k)) return;
  }
  if (k === 'Escape') return pause();
  if (k === 'KeyH') return openSchools();
  if (k === 'KeyP') return phone();
  if (k === 'KeyG') return mapPage();
  if (k === 'KeyN') return inventory('quest');
  if (k === 'KeyB') return inventory('stats');
  if (k === 'KeyM') return journalUI.open();
  if (k === 'KeyT' && dojo) return switchLesson();
  if (k === 'KeyR' && dojo) return setPair();
  if(k==='KeyJ') wards08.invite();
  if (k === 'KeyE') {
    if (lake) {
      handle('leaveMoon');
      return;
    }
    let a = near();
    if (a && !world[a.target]) return interact(a);
    note(a ? '朝招牌方向向上走就能进去。' : '靠近人物或物件可交谈、调查。', 1.6);
    return;
  }
  if (['Space', 'KeyJ', 'KeyK', 'KeyL'].includes(k)) {
    walkTo = null;
    if (adventureGrip.key(k)) return;
    moves.push({ k, t: clock, qi: !!(down.KeyL || heldQi) });
    if(native94.live() && (k==='KeyJ'||k==='KeyK')) alleyBorrow.tag(k,player,moves.at(-1));
  }
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const k = e.code;
  if(!e.repeat && (wards08.input(k)||dualKey08(k))){e.preventDefault();return}
  if (k === 'Tab' && mode === 'menu' && panel === 'school') {
    e.preventDefault();
    if (!e.repeat) schoolMenuKey(e.shiftKey ? 'KeyA' : 'KeyD');
    return;
  }
  if (k === 'Tab' || (k === 'Enter' && document.activeElement?.tagName === 'BUTTON')) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'].includes(k)) e.preventDefault();
  if (e.repeat) return;
  wake();
  if (native94.key(k,true)) { e.preventDefault(); return; }
  if (mode === 'filmstrip') {
    theatreKey(k);
    return;
  }
  if (mode === 'start') {
    if (typeof streetCinema !== 'undefined' && streetCinema.key(k)) return;
    if (['Enter', 'Space', 'KeyE'].includes(k)) handle('begin');
    return;
  }
  if (mode === 'dialog') {
    if (typeof streetCinema !== 'undefined' && streetCinema.key(k)) return;
    if (['KeyJ', 'Enter', 'Space', 'KeyE'].includes(k)) handle('next');
    if (k === 'Escape') handle('skip');
    return;
  }
  if (mode === 'menu') {
    if ((panel === 'food' || panel === 'bag') && journalUI.mealKey(k)) return;
    if (panel === 'map' && mapDirection(k)) return;
    if (panel === 'folio') return journalUI.input(k);
    if (panel === 'school') return schoolMenuKey(k);
    if (k === 'KeyH' && ['load', 'stats', 'vhs', 'outfits', 'charm', 'bag', 'quest'].includes(panel))
      return openSchools();
    if (['Escape', 'KeyB', 'KeyM', 'KeyP', 'KeyG', 'KeyN'].includes(k)) handle('back');
    else if (k === 'KeyK') handle('back');
    else menuKey(k);
    return;
  }
  if (mode === 'mini') {
    if (k === 'Escape') resume();
    else if (isWorkshop()) workshopPress(k);
    else {
      let i = miniKeys.indexOf(k);
      if (i >= 0) miniTap(i);
    }
    return;
  }
  if (k.startsWith('Arrow')) return;
  native94.sync();
  if (flow94.key(k,true) === true) return;
  adventureGrip?.direction?.(k, true);
  down[k] = true;
  key(k);
});
window.addEventListener('keyup', (e) => {
  if(native94.key(e.code,false))return;
  flow94.key(e.code,false);
  releaseStreetKey(e.code);
  adventureGrip?.direction?.(e.code, false);
  down[e.code] = false;
  if (e.code === 'KeyL' && mode === 'play') tickQiHold(player, 0);
});
function blurPause() {
  if(journey93.active){native94.blur();return}
  clearKeys();
  if (schoolPracticing()) finishSchoolTrial(false);
  else if (mode === 'play') pause();
  else if (mode === 'mini') pauseMini();
}
window.addEventListener('blur', blurPause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) blurPause();
});
window.addEventListener('pagehide', write);
cv.addEventListener('pointerdown', (e) => {
  if(journey93.active)return;
  let r = cv.getBoundingClientRect(),
    x = ((e.clientX - r.left) / r.width) * 960,
    y = ((e.clientY - r.top) / r.height) * 540;
  if (mode === 'mini') {
    if (isWorkshop()) workshopPress('touch', x, y);
    else if (mini.kind === 'tiles') {
      if (x >= 279 && x <= 679 && y >= 352 && y < 434) miniTap(Math.floor((x - 279) / 100));
    } else if (x >= 254 && x < 706) miniTap(Math.floor((x - 254) / 113));

  }
});
for (let [k, label, x, y] of [
  ['KeyJ', '拳', 23, 4],
  ['KeyK', '腿', 12, 3],
  ['Space', '跳', 2, 10],
  ['KeyL', '气', 22, 20]
]) {
  let b = document.createElement('button');
  b.innerText = label;
  b.style.right = x + '%';
  b.style.bottom = y + '%';
  b.id = k === 'KeyL' ? 'tL' : 't' + k;
  $('touch').append(b);
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    wake();
    down[k] = true;
    b.classList.add('active');
    if (k === 'KeyL') heldQi = true;
    key(k);
  };
  b.onpointermove = (e) => {
    if (k !== 'KeyL' || !down.KeyL || !grappleState.input || grappleState.input.used) return;
    const over = document.elementFromPoint(e.clientX, e.clientY);
    for (const next of ['KeyJ', 'KeyK', 'Space']) if (over === $('t' + next)) key(next);
  };
  b.onpointerup = b.onpointercancel = (e) => {
    down[k] = false;
    b.classList.remove('active');
    if (k === 'KeyL') {
      heldQi = false;
      if (e?.type === 'pointercancel') adventureGrip.cancel();
      else if (mode === 'play') tickQiHold(player, 0);
    }
  };
}
