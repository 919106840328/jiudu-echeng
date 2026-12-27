// The painted facades are static. Foreground depth, scale, floor motion and the camera are independent.
function background() {
  let room = isRoom(),
    im = room ? images.rooms : images[zone],
    w = scene.width,
    pw = room ? 831 : im.width,
    ph = room ? 465 : im.height;
  let sx = room ? (scene.room % 2 ? 839 : 2) : 0,
    sy = room ? (scene.room > 1 ? 474 : 2) : 0;
  const cut = room
    ? 0
    : zone === 'pier' || zone === 'market' || zone === 'tower' || zone === 'qin' || zone === 'red'
      ? 0
      : 26;
  let yy = room ? -7 : -cut - 6,
    hh = room ? 555 : 554 + cut;
  const imageY = (y) => sy + ((y - yy) * ph) / hh;
  c.save();
  c.translate(0, -camY);
  c.imageSmoothingEnabled = true;
  if (!room) {
    const top = 316;
    c.drawImage(im, sx, sy, pw, imageY(top + 2) - sy, -cam, yy, w, top - yy + 2);
    // Progressive near-ground scroll. Thin strips share their sample boundaries.
    for (let y = top; y < 546; y += 12) {
      let x = proj(0, y + 6),
        width = proj(w, y + 6) - x;
      c.drawImage(im, sx, imageY(y), pw, (ph * 13) / hh, x, y, width, 13);
    }
  } else c.drawImage(im, sx, sy, pw, ph, 0, yy, w, hh);
  c.restore();
  if (scene.road && zone === 'street') {
    let y = sightY(430);
    for (let i = 0; i < 11; i++) {
      let x = proj(i * 136, y);
      line(x, y, x + 54, y, '#edc27a4d', 3);
      line(x + 18, y, x + 27, y, '#5a483851', 3);
    }
  }
  const pots = {
    street: [0.128, 213],
    market: [0.156, 237],
    noodle: [0.696, 220],
    soup: [0.166, 173],
    qin: [0.667, 213],
    foodlane: [0.136, 231]
  };
  if (pots[zone]) {
    const [frac, bottom] = pots[zone];
    for (let i = 0; i < 10; i++) {
      const t = (ambient * 0.46 + i * 0.1) % 1,
        x = frac * w - cam + Math.sin(t * 8.4 + Math.floor(i % 2) * 2.1) * 8;
      ellipse(
        x,
        sightY(bottom - t * 58),
        2 + t * 9,
        4 + t * 5,
        'rgba(255,250,225,' + Math.sin(Math.PI * t) * 0.091 + ')'
      );
    }
  }
  if (zone === 'pier' || zone === 'qin' || zone === 'tower' || zone === 'wharf') {
    let [l, r, y] = {
      pier: [0.48, 0.74, 231],
      qin: [0.18, 0.45, 221],
      tower: [0.18, 0.45, 243],
      wharf: [0.63, 0.79, 246]
    }[zone];
    for (let i = 0; i < 24; i++) {
      let x = w * mix(l, r, (i * 1.472) % 1) - cam + Math.sin(i + ambient) * 3,
        yy = sightY(y + ((i * 13) % 35));
      let a = Math.sin(ambient * 2.4 + i * 7) + 1;
      line(x - 3 - a, yy, x + 3 + a * 2, yy, 'rgba(255,232,169,' + a * 0.25 + ')', 1);
    }
  }
  if (zone === 'wharf' || zone === 'market') {
    for (let i = 0; i < 53; i++) {
      let x = ((i * 253.9 + ambient * 44 + cam * 0.21) % 1070) - 28,
        y = (i * 127 + ambient * (305 + (i % 4) * 31)) % 550;
      line(x, y, x - 1, y - 8, zone === 'market' ? '#c2cdee3a' : '#dbe7f53f', 0.85);
    }
  }
  if (!room) {
    const evening = ['tower', 'foodlane', 'market'].includes(zone);
    for (let i = 0; i < 22; i++) {
      let x = ((i * 139.76 + ambient * ((i % 3) + 1) * 6 - cam * ((i % 4) * 0.22 + 0.3) + 2000) % 1150) - 100;
      let y = evening
        ? (i * 173 - ambient * (3 + (i % 8)) + 200000) % 557
        : (i * 173 + ambient * ((i % 7) + 9)) % 557;
      let col = evening ? '#ffed98a4' : zone === 'qin' ? '#f9c0beb8' : zone === 'wharf' ? '#f8feff81' : '#ffe590ab';
      if (!evening && i % 4 === 0) {
        c.save();
        c.translate(x + Math.sin(i + ambient) * 24, y);
        c.rotate(i + ambient * 1.38);
        rect(-3, -1, 6, 2, col);
        rect(-2, -2, 2, 4, col);
        c.restore();
      } else ellipse(x, y, (i % 3) * 0.43 + 0.76, 1.4, col);
    }
  }
}
function approaching(r) {
  const d = (player.x - r.x) * r.d - r.w / 2 - 9,
    eta =
      Math.max(0, -r.t) +
      d / r.v +
      (r.brake === 'slow'
        ? 1.4
        : r.brake === 'wait'
          ? r.pause + 0.12
          : r.brake === 'go'
            ? 0.12 * (1 - r.speed / r.v)
            : 0);
  return {
    d,
    eta,
    jump: eta > 0.001 && eta <= (r.type === 1 ? 0.53 : 0.47) && !r.hit.has(player.id) && abs(player.y - r.y) <= r.lane
  };
}
function roadWarning(r) {
  if (!r || r.service) return;
  if (!db.guidance) {
    paintLight(r);
    return;
  }
  const y = sightY(r.y),
    { d, eta, jump } = approaching(r);
  if (r.t >= 0 && d < -r.w) return;
  const on = abs(player.y - r.y) <= r.lane,
    col = on ? '#ffc287' : '#ffe7ad';
  if (r.t < 0 || d > 0) {
    let q = (Math.sin(ambient * (jump ? 34 : 13)) + 1) / 2;
    rect(0, y - r.lane, 960, 2 * r.lane, (on ? 'rgba(216,72,38,' : 'rgba(245,176,64,') + (0.09 + 0.09 * q) + ')');
    line(0, y - r.lane, 960, y - r.lane, on ? '#ffad798b' : '#eac4785c', 1.5);
    line(0, y + r.lane, 960, y + r.lane, on ? '#ffad798b' : '#eac4785c', 1.5);
    for (let i = -2; i < 14; i++) {
      let x = i * 106 + r.d * ((ambient * 100) % 106);
      line(x, y - 6, x + 8 * r.d, y, col + '7a', 2);
      line(x, y + 6, x + 8 * r.d, y, col + '7a', 2);
    }
  }
}
function trafficLabel() {
  let r = vehicle;
  if (!r || !db.guidance || r.stop?.phase==='doors') return;
  const { d, eta, jump } = approaching(r);
  if (d < 0 || r.hit.has(player.id)) return;
  let y = sightY(r.y) - 10,
    x = r.d > 0 ? 80 : 880;
  let arrow = r.d > 0 ? '  》' : '《  ';
  let l =
    r.name +
    '　' +
    (r.brake === 'wait'
      ? '让行'
      : r.brake === 'slow'
        ? '减速'
        : eta < 0.6 || !Number.isFinite(eta)
          ? '接近'
          : eta.toFixed(1) + ' 秒');
  rect(x - 74, y - 15, 148, 30, '#281911e6');
  rect(x - 74, y + 13, 148, 2, '#ed844c');
  word(x, y, (r.d < 0 ? arrow : '') + l + (r.d > 0 ? arrow : ''), 13, '#ffda99', 'center');
  if (jump && player.z < r.clear) {
    let px = clamp(proj(player.x, player.y), 66, 894),
      py = sightY(player.y) - 148;
    rect(px - 44, py - 14, 88, 28, '#9e3621ef');
    word(px, py, '空格　跳！', 14, '#fff5b1', 'center');
  }
}
function drawCar(v) {
  if (v.t < 0) return;
  let x = proj(v.x, v.y),
    y = sightY(v.y),
    s = depth(v.y);
  if (x < -255 || x > 1215) return;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  let [x1, y1, x2, y2] = rects.traffic[v.type],
    scale = v.w / (x2 - x1),
    ht = (y2 - y1) * scale;
  shadow(0, -2, v.w * 0.47, v.w > 300 ? 13 : 9, 0.39);
  if (!v.service && v.speed > 180) {
    for (let i = 0; i < 3; i++) {
      let z = -13 - i * 17;
      line(-v.d * (v.w * 0.5 + 22 + i * 6), z, -v.d * (v.w * 0.45), z, '#fff5e5a1', 1.8);
    }
  }
  if (zone === 'market') {
    c.save();
    c.globalAlpha = 0.14;
    c.scale(1, -0.41);
    stamp('traffic', v.type, scale, v.d, 5);
    c.restore();
  }
  stamp('traffic', v.type, scale, v.d, 5);
  if (v.type === 0 && ['wait', 'slow'].includes(v.brake)) {
    const tx = -v.d * (v.w / 2 - 6);
    ellipse(tx, -30, 17, 9, '#ff452561');
    rect(tx - 4, -33, 9, 5, '#ffd990');
  }
  if (v.stop) trafficStop.doors(v,v.stop);
  if (v.type === 2 && v.warning && (!v.warning.pulse || live-v.warning.pulse<.72)) {
    let blue = softMotion || Math.sin(ambient * 9) > 0;
    let col = blue ? '54b8ff' : 'ff493c';
    for (let i = 0; i < 3; i++) ellipse(-6 * v.d, -ht + 11, 12 + i * 8, 6 + i * 8, '#' + col + (i ? '38' : '9a'));
  }
  if (v.service) trafficCourier.box(v);
  else if (v.type===3) trafficRider.box(v);
  c.restore();
}
function meter(x, y, w, h, t, col) {
  rect(x - 1, y - 1, w + 2, h + 2, '#050f19');
  rect(x, y, w, h, '#34434a');
  rect(x, y, w * clamp(t, 0, 1), h, col);
  rect(x, y, w * clamp(t, 0, 1), 1.5, '#fffbce55');
}
function hud() {
  if (schoolPracticing()) return schoolTrialHUD();
  const menu = $('tools').querySelector('[data-do="journal"]');
  const entering = streetBattle.entrance();
  if (menu) menu.style.visibility = entering ? 'hidden' : '';
  if (entering) return;
  let p = player;
  const {foe, second} = streetHud.draw();
  adventureGrip?.arts?.flourish();
  // The menu is HTML over the 960-unit canvas. Move only this button so the
  // title, school trials and other scenes keep their own layout.
  if (menu) menu.style.translate = foe ? '0 8.4cqw' : '';
  if (dojo) drawDojo();
  if (db.order) {
    const status = parcel ? '接餐！' : courier?.route === 'detour' ? '绕行送达' :
      Math.max(0, Math.ceil(db.order.remain)) + ' 秒送到';
    const l = menuFood[db.order.item][0] + '　' + status;
    const x = second ? 387 : 657, y = foe ? 95 : dojo || lake ? 48 : 15;
    rect(x, y, 146, 25, '#0a2728e5');
    word(x + 73, y + 13, l, 12, jade, 'center');
  }
  if (race && !dojo) {
    c.save();
    if (second) c.translate(-144, db.order ? 50 : 0);
    let j = jobs[race.id],
      t = Math.max(0, j.limit - race.t);
    rect(308, 75, 344, 53, '#0b1724e9');
    meter(308, 124, 344, 3, t / j.limit, t < 6 ? '#e45f49' : '#f5bb60');
    word(
      480,
      90,
      '送面 · ' + j.where + '  ' + t.toFixed(1) + ' 秒  ' + gradeRun(j, race.t) + '等',
      14,
      gold,
      'center'
    );
    word(480, 111, runHint(), 13, cream, 'center');
    c.restore();
  }
  if (db.guidance && !p.a && p.skill > 0)
    word(proj(p.x, p.y), sightY(p.y) + 20, '气 ' + p.skill.toFixed(1), 12, jade, 'center');
  if (second) {
    c.save();
    c.translate(-407, race && db.order ? 47 : 0);
    drawSeal();
    c.restore();
  } else drawSeal();
  if (vehicle?.brake !== 'disabled') trafficLabel();
  if (lake) drawLake();
  let h = near(),
    front = p.y > 469 ? downExit() : null,
    txt = lake
      ? ''
      : clock < tipUntil
        ? tip
        : walkTo
          ? '前往 ' + walkTo.name + '　·　移动可取消'
          : h && !world[h.target]
            ? 'E　' + (race && h.target === jobs[race.id].target ? '交面给 ' : '') + h.name
            : dojo
              ? touchHints
                ? '点行囊选武学，右上角换课'
                : 'R 换位　·　M 试武学　·　T 练' + (dojo.lesson === 'wind' ? '六连' : '闪身')
              : !db.guidance
                ? ''
                : h && world[h.target]
                  ? '向上走　·　' + world[h.target].name
                  : front && world[front]
                    ? '向下走　·　' + world[front].name
                    : p.x < 86 && world[scene.edges?.[0]]
                      ? '向左　·　' + world[scene.edges[0]].name
                      : p.x > scene.width - 86 && world[scene.edges?.[1]]
                        ? '向右　·　' + world[scene.edges[1]].name
                        : '';
  const el = $('hint'), cue = gripCue();
  if (cue) txt = cue[0];
  const ratio = cue?.[1];
  el.classList.toggle('timed', ratio != null);
  if (ratio != null) el.style.setProperty?.('--remaining', (100 * clamp(ratio,0,1)).toFixed(1)+'%');
  if (el.textContent !== txt) el.textContent = txt;
  placeLabels();
}
function draw() {
  c.setTransform(cv.width / 960, 0, 0, cv.height / 540, 0, 0);
  if (!journey93.active && typeof streetCinema !== 'undefined' && streetCinema.draw()) return;
  if (mode === 'start') {
    drawCover();
    return;
  }
  if (mode === 'filmstrip') {
    projectFilm();
    return;
  }
  c.save();
  if (mode === 'play' && !schoolTrial?.auto) camImpulse();
  background();
  if (schoolTrial?.auto) {
    // Follow the pair inside the right-hand opening of the paper scroll.
    const x = proj(schoolTrial.art!=null ? player.x+(schoolTrial.form===1?52:107) : (player.x + foes[0].x) / 2, player.y);
    c.translate(schoolTrial.inset ? 480 : 714, 316);
    const zoom=schoolTrial.art!=null ? 1.04 : 1.38;
    c.scale(zoom, zoom);
    c.translate(-x, -408);
  }
  if (mode === 'mini') {
    miniDraw();
    c.restore();
    return;
  }
  if (!schoolPracticing() && (mode === 'play' || mode === 'dialog' || mode === 'menu')) {
    if (journey93.active) alleyView.air();
    else {
    signs();
    stageScenery();
    passingNeighbors();
    }
  }
  if (lake) lakeLight();
  streetScenery.ground();
  if (streetStall.active && vehicle?.brake === 'disabled') wreck71.ground(vehicle);
  else if (vehicle && (vehicle.speed > 0 || vehicle.type === 0)) roadWarning(vehicle);
  trafficLife.ground();
  if (!schoolPracticing() && typeof streetBattle !== 'undefined') streetBattle.ground();
  if(native94.enemy()) alley09.fx(false); else flow94.fx(false);
  let people = [...foes, player];
  for (let f of people) {
    let x = proj(f.x, f.y),
      s = depth(f.y);
    shadow(x, sightY(f.y), s * (f.boss ? 44 : 31), s * 8, Math.max(0.19, 0.46 - f.z * 0.0017));
  }
  let stack = people.map((f) => [f.y, () => fighter(f)]);
  // Washes sit just above the stall sign and under the nearest fighter.
  if (adventureGrip?.arts) stack.push([scene.min-.5,()=>adventureGrip.arts.layer(false)]);
  streetScenery.layer(stack);
  for (let h of doors) if (h.npc != null && !lake) stack.push([h.y - 2, () => neighbor(h)]);
  if (streetStall.active) streetStall.scenery(stack);
  if (streetStall.active && vehicle?.type === 0) stack.push([vehicle.y - 32, () => cab71.draw(vehicle)]);
  else if (vehicle) stack.push([vehicle.y + 7, () => trafficLife.paintVehicle(vehicle)]);
  trafficLife.people(stack);
  if (courier) stack.push([courier.y, () => drawCar(courier)]);
  for (let sh of shots) stack.push([sh.y + 2, () => projectile(sh)]);
  for (let d of drops) stack.push([d.y + 1, () => drawDrop(d)]);
  for (let fx of effects) stack.push([fx.y + (fx.type === 'ghost' ? -1 : 4), () => drawFx(fx)]);
  addReflection(stack);
  stack.sort((a, b) => a[0] - b[0]);
  for (let [, cb] of stack) cb();
  adventureGrip?.arts?.layer(true);
  if(native94.enemy()) alley09.fx(true); else flow94.fx(true);
  if(!journey93.active) drawParcel();
  if (streetStall.active) stallArt71.effects();
  if (mode === 'play' && !schoolTrial?.auto) adventureGrip?.overlay();
  for (let b of bits) {
    c.globalAlpha = clamp(b.t * 6, 0, 1);
    rect(proj(b.x, b.y + 40), sightY(b.y), b.size, b.size * 0.71, b.color);
  }
  if (!schoolTrial?.auto) for (let l of labels) {
    c.globalAlpha = clamp(l.t * 3.3, 0, 1);
    word(clamp(proj(l.x, l.y + 95), 35, 924), sightY(l.y), l.s, l.size, l.color, 'center');
  }
  c.restore();
  if (mode === 'play') {
    if (fade > 0) rect(0, 0, 960, 540, 'rgba(6,19,26,' + fade * 1.97 + ')');
    hud();
  }
}
