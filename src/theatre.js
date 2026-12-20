// A preview of the final script. Combat state, player choices and save fields never change here.
let projection = null;
const echoFlags = {
  bowls: () => db.hung === 3,
  tape: () => flag('mend'),
  courier: () => flag('riderFriend'),
  qin: () => flag('fullWin'),
  bell: () => flag('bell'),
  album: () => db.playhouse.film[0] > 0,
  show: () => db.showLevel === 3
};
function futurePage() {
  panel = 'routes';
  modal(
    '远行车票 · 后续城市提案',
    '<p class="note">三张未盖章的车票。以下是后续故事和玩法设想，当前可探索城市为鄂城。</p><div class="towns">' +
      finale.cities
        .map(({ name, episode, entry }, i) =>
          btn(
            '<canvas width="480" height="415" id="city' +
              i +
              '"></canvas><h3>' +
              name +
              '</h3><div class="gold">' +
              episode +
              '</div><p>' +
              entry +
              '</p>',
            'glimpse:' + i
          )
        )
        .join('') +
      '</div><div class="spread bar">' +
      btn('回鄂城地图', 'map') +
      btn('终章试映 · 含剧透', 'studioReel') +
      '</div>'
  );
  for (let i = 0; i < 3; i++) cityPicture($('city' + i), i);
}
function cityPicture(el, i) {
  const im = images.next;
  if (!el || !im) return;
  const ct = el.getContext('2d'),
    w = im.width / 3,
    h = Math.min(im.height, (w * el.height) / el.width);
  ct.drawImage(im, i * w, (im.height - h) / 2, w, h, 0, 0, el.width, el.height);
}
function townPreview(id) {
  const info = finale.cities[id];
  if (!info) return;
  panel = 'town';
  modal(
    info.name + ' · ' + info.episode,
    '<div class="album town"><canvas width="532" height="796" id="townImage"></canvas><div><span class="gold">后续城市提案　／　暂未开放</span><p>' +
      info.people +
      '</p><p class="mint">' +
      info.places +
      '</p><p>' +
      info.rule +
      '</p><p>' +
      info.gift +
      '</p><p class="gold">' +
      info.trace +
      '</p>' +
      btn('下一站', 'glimpse:' + ((id + 1) % 3)) +
      '</div></div>',
    'routes',
    '看车票'
  );
  cityPicture($('townImage'), id);
}
function filmIntro(askAll = false) {
  panel = 'cineIntro';
  const matches = finale.echoes.filter((e) => echoFlags[e.key]()).map((e) => e.name);
  modal(
    '终章试映 · 第十张船票',
    '<p class="gold">阿南的工作样带　／　含全剧剧透</p><p class="info">“这是三站以后才会发生的事。带子在这儿，等你想看的时候再放。”</p>' +
      '<p class="info">可以从头看，也可以直接到分岔口，试两种回答。不会提前结算主线、改动存档或发奖励。按 J、空格或点下一句。按 A 回看，Esc 退带。</p>' +
      '<div class="readout">' +
      (askAll
        ? '试看所有支线的片尾，暂不读取游历进度。'
        : '本次会带入的街坊片尾　' + (matches.join('、') || '还没有，先看主结局也可以。')) +
      '</div>' +
      '<div class="row bar">' +
      btn('从头播放', 'roll:' + (askAll ? 'demo' : 'local'), 'primary') +
      btn('直接到分岔', 'cut:' + (askAll ? 'demo' : 'local')) +
      btn(askAll ? '按存档放映' : '预览全部支线片尾', 'studioReel:' + (askAll ? 'local' : 'demo')) +
      '</div>',
    'back',
    '先不看'
  );
}
function runFilm(start, demo) {
  projection = { id: start, line: 0, history: [], demo, ending: null, endingLines: [], stamp: performance.now() };
  filmPage();
}
function cinemaData(id) {
  if (id === 'after')
    return {
      scene: '片尾 · 街坊的后半句',
      title: projection.ending === 'morning' ? '多留一双筷子' : '没来得及说完',
      image: projection.ending === 'morning' ? 'dawn' : 'loopend',
      pieces: projection.endingLines
    };
  return finale.scenes[id];
}
function filmPage() {
  const p = projection,
    z = cinemaData(p.id),
    last = p.line >= z.pieces.length - 1,
    choice = p.line === z.pieces.length;
  panel = 'film';
  let html =
    '<div class="film-top"><div><small>九渡映画　／　终章试映</small><h2>' +
    z.title +
    '</h2><span>' +
    z.scene +
    '</span></div>' +
    btn('退带', 'stopFilm', 'small') +
    '</div>';
  if (choice && z.choices) {
    html +=
      '<div class="film-fork"><p>那声喇叭之后</p>' +
      z.choices
        .map(([id, label, desc], i) =>
          btn('<b>' + (i + 1) + '　' + label + '</b><small>' + desc + '</small>', 'fork:' + id)
        )
        .join('') +
      btn('倒回一句', 'prevFilm', 'small') +
      '</div>';
  } else if (choice) {
    html +=
      '<div class="film-end"><span>试 映 至 此</span><h2>' +
      z.title +
      '</h2><p>演完了。街上还有人等你。</p><div class="row">' +
      btn('回到分岔', 'rewind', 'primary') +
      btn('换一卷', 'studioReel') +
      btn('回到鄂城', 'stopFilm') +
      '</div></div>';
  } else {
    const [actor, line] = z.pieces[p.line];
    html +=
      '<div class="subtitle"><div class="spread"><b>' +
      actor +
      '</b><small>' +
      (p.line + 1) +
      ' / ' +
      z.pieces.length +
      '</small></div><p>' +
      line +
      '</p><div class="spread">' +
      btn('前一句', 'prevFilm', 'small', p.history.length ? '' : 'disabled') +
      btn(
        !last ? '下一句　›' : z.choices ? '做决定' : z.next ? '下一场　›' : p.id === 'after' ? '落幕' : '片尾',
        'nextFilm',
        'primary small'
      ) +
      '</div></div>';
  }
  show('filmstrip', 'screening', html);
  p.stamp = performance.now();
  draw();
}
function filmForward(choice) {
  const p = projection;
  if (!p || mode !== 'filmstrip') return;
  const z = cinemaData(p.id),
    last = p.line >= z.pieces.length;
  if (last && !z.choices) return;
  if (last && !z.choices.some(([key]) => key === choice)) return;
  p.history.push([p.id, p.line]);
  if (last) {
    p.id = choice;
    p.line = 0;
  } else if (++p.line === z.pieces.length && !z.choices) {
    if (z.next) {
      p.id = z.next;
      p.line = 0;
    } else if (p.id !== 'after') {
      p.ending = p.id;
      p.endingLines = finale.echoes
        .filter((t) => p.demo || echoFlags[t.key]())
        .map((t) => [t.name, p.id === 'morning' ? t.good : t.bad]);
      if (p.endingLines.length) {
        p.id = 'after';
        p.line = 0;
      }
    }
  }
  if (p.line === 0) {
    const bright = ['dawn', 'street'].includes(cinemaData(p.id).image);
    pluck(bright ? 440 : 293.66);
    pluck(bright ? 659 : 277.18, 0.28);
  }
  filmPage();
}
function filmBack() {
  if (!projection?.history.length) return;
  [projection.id, projection.line] = projection.history.pop();
  filmPage();
}
function projectFilm() {
  const still = cinemaData(projection.id);
  c.drawImage(images[still.image], 0, 0, 960, 540);
  if (!softMotion && projection.stamp) {
    const amount = Math.max(0, 1 - (performance.now() - projection.stamp) / 158);
    if (amount > 0) rect(0, 0, 960, 540, 'rgba(12,20,23,' + amount * 0.23 + ')');
  }
}
function theatreAction(v, s) {
  if (v === 'routes') {
    futurePage();
    return true;
  }
  if (v === 'glimpse') {
    townPreview(+s);
    return true;
  }
  if (v === 'studioReel') {
    projection = null;
    filmIntro(s === 'demo');
    return true;
  }
  if (v === 'roll' || v === 'cut') {
    runFilm(v === 'roll' ? 'announce' : 'fork', s === 'demo');
    return true;
  }
  if (mode !== 'filmstrip' || !projection) return false;
  if (v === 'rewind') runFilm('fork', projection.demo);
  if (v === 'stopFilm') {
    projection = null;
    resume();
  }
  if (v === 'fork') filmForward(s);
  if (v === 'nextFilm') filmForward();
  if (v === 'prevFilm') filmBack();
  return true;
}
function theatreKey(k) {
  if (k === 'Escape') return handle('stopFilm');
  if (['KeyA', 'ArrowLeft', 'Backspace'].includes(k)) return filmBack();
  const p = projection,
    z = cinemaData(p.id),
    choice = p.line === z.pieces.length;
  if (choice && z.choices) {
    if (k === 'Digit1' || k === 'Digit2') return filmForward(k === 'Digit1' ? 'chase' : 'listen');
    return menuKey(k);
  }
  if (choice) return menuKey(k);
  if (['KeyJ', 'KeyE', 'KeyD', 'ArrowRight', 'Enter', 'Space'].includes(k)) filmForward();
}
function menuKey(k) {
  // Navigate the same controls by keyboard without extra hotkeys.
  if (
    ![
      'ArrowUp',
      'ArrowLeft',
      'ArrowRight',
      'ArrowDown',
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'KeyJ',
      'KeyE',
      'Space',
      'Enter'
    ].includes(k)
  )
    return;
  const buttons = [...ov.querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetWidth > 0);
  if (!buttons.length) return;
  let cur = document.activeElement;
  const focus = (b) => {
    b.focus({ preventScroll: true });
    b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  if (['Enter', 'KeyJ', 'KeyE', 'Space'].includes(k) && buttons.includes(cur)) {
    cur.click();
    return;
  }
  if (!buttons.includes(cur)) return focus(buttons.find((el) => el.classList.contains('primary')) || buttons[0]);
  const pos = (b) => {
    let a = b.getBoundingClientRect();
    return [a.x + a.width / 2, a.y + a.height / 2];
  };
  const xsign = ['KeyA', 'ArrowLeft'].includes(k) ? -1 : ['KeyD', 'ArrowRight'].includes(k) ? 1 : 0;
  const ysign = ['KeyW', 'ArrowUp'].includes(k) ? -1 : ['KeyS', 'ArrowDown'].includes(k) ? 1 : 0;
  const [x, y] = pos(cur);
  const order = buttons
    .map((b) => {
      let [u, v] = pos(b),
        dx = u - x,
        dy = v - y,
        along = dx * xsign + dy * ysign,
        cross = Math.abs(dy * xsign + dx * ysign);
      return [b, along, cross + along * 0.76 + (cross > along * 1.2 ? cross * 0.25 : 0)];
    })
    .filter((p) => p[1] > 3)
    .sort((a, b) => a[2] - b[2]);
  const j = buttons.indexOf(cur);
  focus(order[0]?.[0] || buttons[(j + xsign + ysign + buttons.length) % buttons.length]);
}
