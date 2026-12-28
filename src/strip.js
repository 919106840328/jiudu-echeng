'use strict';
// Shared read-only motion player. Both the comic shop and the field guide render these dry runs.
// Physics belongs in tests/flipframes.js and the game loop. Only lettering and ink effects live here.
function comicMotion(canvas, move, frames, assets, cuts, still = false) {
  const ct = canvas.getContext('2d'),
    W = canvas.width,
    H = canvas.height,
    series = frames.frames;
  let left = 0,
    right = 0,
    high = 0,
    first = series.findIndex((f) => f[4] > 0),
    current = 0,
    playing = !still,
    slow = true,
    at = 0;
  for (const [p, f] of series) {
    left = Math.min(left, p[3], f[3]);
    right = Math.max(right, p[3], f[3]);
    high = Math.max(high, p[4], f[4]);
  }
  if (first < 0) first = 9;
  const scale = Math.min(W / (right - left + 206), H / (high + 180), 2.06),
    origin = W / 2 - ((left + right) * scale) / 2,
    floor = H - 48;
  const ink = { bolt: '#8ae8ff', fire: '#ff9d4b', water: '#96fbe2', iron: '#ffde94' }[frames.school] || '#ffde94';
  const bounded = (v) => Math.min(1, Math.max(0, v));
  function stamp(sheet, n, x, y, k = 1, side = 1, bottom = 7, alpha = 1) {
    const pic = assets[sheet],
      a = cuts[sheet]?.[n];
    if (!a || !pic?.width) return;
    const [x0, y0, x1, y1, pivot = (x0 + x1) / 2] = a;
    ct.save();
    ct.translate(x, y);
    ct.scale(side, 1);
    ct.globalAlpha *= alpha;
    ct.drawImage(
      pic,
      x0,
      y0,
      x1 - x0,
      y1 - y0,
      (x0 - pivot) * k,
      (y0 - y1 + bottom) * k,
      (x1 - x0) * k,
      (y1 - y0) * k
    );
    ct.restore();
  }
  function person([sheet, n, k, x, z, o, d], alpha = 1, color = null) {
    if (color) ct.filter = color;
    stamp(sheet, n, x, o - z, k / 1000, d, 7, alpha);
    if (color) ct.filter = 'none';
  }
  function line(x, y, x2, y2, c, w) {
    ct.beginPath();
    ct.moveTo(x, y);
    ct.lineTo(x2, y2);
    ct.lineWidth = w;
    ct.strokeStyle = c;
    ct.stroke();
  }
  function inkburst(x, y, n) {
    ct.save();
    ct.translate(x, -y);
    ct.globalAlpha = bounded(1 - n * 0.118);
    let r = 23 + n * 4;
    ct.lineWidth = 3;
    ct.strokeStyle = ink;
    ct.beginPath();
    ct.arc(0, 0, r * 0.64, 0, Math.PI * 2);
    ct.stroke();
    for (let j = 0; j < 13; j++) {
      let th = j * 2.4 + n * 0.05,
        z = r * (j % 2 ? 1.42 : 0.83);
      line(
        Math.cos(th) * n * 2,
        Math.sin(th) * n * 2,
        Math.cos(th) * z,
        Math.sin(th) * z,
        j % 2 ? ink : '#fffde5',
        j % 2 ? 2.4 : 4.2
      );
    }
    ct.fillStyle = '#fffdda';
    ct.beginPath();
    ct.arc(0, 0, 9, 0, 6.3);
    ct.fill();
    ct.restore();
  }
  function draw(n) {
    const [p, f, shots, bursts, hurt, t, riposte] = series[n];
    const street = assets.alley;
    ct.save();
    ct.fillStyle = '#18323a';
    ct.fillRect(0, 0, W, H);
    if (street?.width) {
      const cropH = street.height * 0.54,
        cropW = (cropH * W) / H;
      ct.drawImage(street, street.width * 0.49 - cropW / 2, street.height * 0.32, cropW, cropH, 0, 0, W, H);
    }
    const dark = ct.createLinearGradient(0, 0, 0, H);
    dark.addColorStop(0, '#08131ed8');
    dark.addColorStop(0.6, '#09222a55');
    dark.addColorStop(1, '#07151baf');
    ct.fillStyle = dark;
    ct.fillRect(0, 0, W, H);
    ct.translate(origin, floor);
    ct.scale(scale, scale);
    ct.fillStyle = '#10121aac';
    for (let x of [p, f]) {
      ct.beginPath();
      ct.ellipse(x[3], 1, 31, 6, 0, 0, Math.PI * 2);
      ct.fill();
    }
    if (move === 'craneKick' && t > 32) {
      const q = bounded((t - 30) / 714),
        cel = q < 0.17 ? 0 : q < 0.36 ? 1 : q < 0.6 ? 2 : q < 0.88 ? 3 : 1;
      stamp(
        'wing',
        cel,
        p[3] - 52 + q * 245,
        -85 - 45 * Math.sin(q * Math.PI),
        0.36,
        1,
        [152, 214, 248, 295][cel],
        0.9 * bounded(Math.min(q, 1 - q) * 7)
      );
    }
    if (move === 'mirror' && t > 0)
      person(['boxing', t < 170 ? 0 : 1, 421, 0, 0, 1, 1], 0.75, 'hue-rotate(125deg) brightness(1.5)');
    if (n >= 2 && Math.abs(p[3] - series[n - 2][0][3]) > 24) person(series[n - 2][0], 0.22);
    person(f);
    person(p);
    for (const [x, z, d] of shots) {
      const y = -z - 56;
      let long = ['wave', 'beam', 'sixRay', 'sun'].includes(move);
      line(x - d * (long ? 99 : 38), y, x, y, ink + 'ae', long ? 8 : 13);
      line(x - d * (long ? 81 : 23), y, x, y, '#fff6dc', 3);
      ct.beginPath();
      ct.fillStyle = ink;
      ct.arc(x, y, long ? 7 : 12, 0, 6.3);
      ct.fill();
      ct.beginPath();
      ct.fillStyle = '#fffbdb';
      ct.arc(x + d * 2, y, long ? 4 : 7, 0, 6.3);
      ct.fill();
    }
    for (let hit of bursts) inkburst(...hit);
    ct.restore();
    ct.save();
    ct.fillStyle = '#ffeda9';
    ct.font = 'bold 21px "Microsoft YaHei", sans-serif';
    ct.textBaseline = 'middle';
    const words = riposte
      ? '防反'
      : bursts.length
        ? '命中'
        : move === 'dodge' || move === 'blink'
          ? n < 6
            ? '听风'
            : '借风'
          : p[4] > 16 && t < 0
            ? '腾空'
            : t >= 0
              ? t < frames.wind
                ? '起手'
                : '出招'
              : n < 6
                ? '起式'
                : '收势';
    ct.fillText(words, 20, 26);
    ct.textAlign = 'right';
    ct.fillStyle = '#fff5da';
    ct.fillText(hurt ? '累计 ' + hurt : frames.keys, W - 18, 26);
    ct.fillStyle = '#92efcf';
    ct.fillRect(0, H - 5, ((n + 1) / series.length) * W, 5);
    ct.restore();
    current = n;
  }
  function tick(delta) {
    if (!playing) return;
    at = (at + Math.max(0, Math.min(90, delta)) * (slow ? 0.54 : 1)) % ((series.length * 1000) / 30 + 320);
    const next = Math.min(series.length - 1, Math.floor(at * 0.03));
    if (next !== current) draw(next);
  }
  function seek(n) {
    at = (n * 1000) / 30;
    draw(n);
  }
  draw(still ? first : 0);
  return {
    tick,
    seek,
    freeze() {
      playing = false;
      seek(first);
    },
    play() {
      playing = true;
      seek(0);
    },
    step(by) {
      playing = false;
      seek((current + by + series.length) % series.length);
    },
    setSlow(on) {
      slow = on;
      playing = true;
      seek(0);
    },
    redraw() {
      draw(current);
    }
  };
}
