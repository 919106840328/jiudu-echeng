const gold = '#ffdb90',
  jade = '#7ef3ce',
  cream = '#fff5dd',
  navy = '#0d1924';
function rect(x, y, w, h, t) {
  c.fillStyle = t;
  c.fillRect(x, y, w, h);
}
function line(x, y, x1, y1, t, w = 2) {
  c.strokeStyle = t;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x1, y1);
  c.stroke();
}
function ellipse(x, y, rx, ry, col, fill = true, w = 2) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = col;
    c.fill();
  } else {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  }
}
function word(x, y, s, size = 14, color = cream, align = 'left', bold = true) {
  c.font = (bold ? 'bold ' : '') + size + 'px "Microsoft YaHei",sans-serif';
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = 3;
  c.strokeStyle = '#101622bc';
  c.strokeText(s, x, y);
  c.fillStyle = color;
  c.fillText(s, x, y);
}
const TAU = Math.PI * 2,
  mix = (a, b, t) => a + (b - a) * t;
const proj = (x, y) => 480 + (x - cam - 480) * (1 + 0.00031 * Math.max(0, y - 318));
const depth = (y) => clamp(1 + (y - 405) * 0.00176, 0.797, 1.193);
const sightY = (y) => y - camY;
const rects = {
  charms: Array.from({ length: 16 }, (_, i) => {
    const xx = [4, 315, 618, 934, 1252],
      yy = [8, 320, 622, 932, 1253];
    return [xx[i % 4], yy[i >> 2], xx[(i % 4) + 1], yy[(i >> 2) + 1]];
  }),
  boxing: [
    [39, 16, 261, 312, 163],
    [353, 19, 605, 313, 462],
    [649, 44, 876, 313, 777],
    [953, 32, 1254, 313, 1100],
    [32, 367, 252, 616, 148],
    [334, 334, 593, 619, 462],
    [655, 365, 914, 620, 796],
    [963, 363, 1227, 615, 1107],
    [33, 635, 241, 936, 131],
    [311, 640, 618, 933, 438],
    [662, 643, 924, 932, 789],
    [956, 634, 1249, 895, 1108],
    [35, 967, 283, 1213, 150],
    [343, 953, 546, 1246, 449],
    [626, 974, 922, 1224, 766],
    [968, 1004, 1232, 1246, 1100]
  ],
  cast: [
    [36, 6, 411, 873],
    [432, 47, 841, 868],
    [924, 36, 1276, 878],
    [1311, 28, 1760, 873]
  ],
  motion: [
    [47, 8, 247, 303, 156],
    [347, 48, 575, 303, 458],
    [629, 70, 964, 303, 774],
    [996, 7, 1246, 303, 1090],
    [51, 414, 263, 625, 152],
    [342, 366, 584, 623, 462],
    [678, 318, 887, 625, 781],
    [1014, 333, 1190, 587, 1094],
    [48, 667, 247, 934, 153],
    [345, 653, 586, 937, 462],
    [639, 636, 917, 871, 737],
    [978, 665, 1233, 937, 1084],
    [41, 954, 268, 1244, 162],
    [331, 974, 571, 1243, 446],
    [628, 972, 893, 1244, 749],
    [973, 1013, 1229, 1245, 1100]
  ],
  duel: [
    [39, 85, 261, 299],
    [347, 41, 567, 302],
    [637, 43, 908, 262],
    [948, 203, 1239, 299],
    [26, 371, 278, 614],
    [339, 338, 577, 614],
    [626, 337, 912, 573],
    [940, 475, 1247, 614],
    [15, 692, 267, 915],
    [339, 635, 594, 920],
    [629, 638, 923, 891],
    [943, 781, 1246, 920],
    [26, 935, 251, 1239, 156],
    [316, 950, 589, 1239, 463],
    [627, 937, 909, 1239, 748],
    [947, 965, 1242, 1239, 1110]
  ],
  items: Array.from({ length: 12 }, (_, i) => [
    (i % 4) * 362,
    Math.floor(i / 4) * 362,
    ((i % 4) + 1) * 362,
    (Math.floor(i / 4) + 1) * 362
  ]),
  hero: [
    [51, 10, 244, 301, 151],
    [369, 9, 562, 298, 476],
    [690, 10, 850, 300, 786],
    [990, 20, 1230, 294, 1117],
    [32, 347, 261, 614, 150],
    [341, 334, 609, 613, 463],
    [685, 336, 892, 614, 770],
    [980, 352, 1237, 614, 1108],
    [46, 633, 237, 928, 145],
    [336, 641, 612, 927, 439],
    [656, 637, 902, 930, 762],
    [981, 646, 1235, 904, 1073],
    [45, 942, 238, 1184, 134],
    [322, 968, 570, 1244, 436],
    [629, 964, 910, 1245, 763],
    [981, 1010, 1211, 1246, 1087]
  ],
  tech: [
    [81, 16, 296, 327, 186],
    [425, 5, 692, 325, 542],
    [759, 41, 1148, 324, 913],
    [1208, 74, 1500, 321, 1321],
    [73, 337, 296, 685, 199],
    [418, 381, 720, 590, 538],
    [821, 337, 1039, 665, 948],
    [1168, 427, 1506, 669, 1273],
    [47, 706, 306, 1008, 174],
    [465, 706, 661, 1010, 562],
    [774, 714, 1102, 993, 950],
    [1153, 696, 1491, 1006, 1293]
  ],
  masks: [
    [62, 32, 242, 305, 158],
    [338, 43, 565, 300, 453],
    [641, 43, 904, 305, 761],
    [943, 45, 1168, 304, 1052],
    [50, 337, 242, 626, 154],
    [324, 358, 576, 628, 452],
    [613, 359, 914, 625, 742],
    [931, 357, 1182, 626, 1068],
    [42, 649, 241, 942, 156],
    [319, 662, 587, 941, 459],
    [628, 659, 883, 942, 750],
    [922, 673, 1195, 940, 1059],
    [32, 954, 258, 1267, 148],
    [320, 967, 581, 1266, 463],
    [615, 963, 900, 1267, 742],
    [923, 970, 1208, 1266, 1053]
  ],
  neighbors: [
    [100, 9, 364, 443],
    [533, 1, 792, 446],
    [972, 1, 1216, 446],
    [1439, 4, 1703, 443],
    [96, 449, 325, 887],
    [525, 452, 777, 887],
    [965, 445, 1214, 887],
    [1452, 563, 1717, 881]
  ],
  traffic: [
    [18, 202, 569, 479],
    [587, 216, 1247, 476],
    [10, 792, 641, 1122],
    [700, 719, 1185, 1156]
  ]
};
const actorHeight = { hero: 113, paper: 99, shade: 111, stick: 109, cutter: 149, crane: 144 };
function drawPortrait(el, index) {
  const which = index === -1 ? 'hero' : index === -2 ? 'duel' : index >= 8 ? 'cast' : 'neighbors',
    r = rects[which][index === -1 ? 0 : index === -2 ? 12 : index >= 8 ? index - 8 : index];
  const ct = el.getContext('2d'),
    [x, y, b, t] = r,
    side = Math.min(t - y, (b - x) * 1.04);
  let center = index === -1 ? 152 : index === 9 ? 689 : index === 11 ? 1550 : (x + b) / 2;
  if (index < 0) {
    ct.translate(200, 0);
    ct.scale(-1, 1);
  }
  ct.drawImage(images[which], center - side / 2, y, side, side, 0, 0, 200, 200);
}
function stamp(sheet, i, scale = 1, mirror = 1, base = 0, actor10 = null) {
const garment10=outfit10.render(actor10||outfit10.actor,sheet,i);
    const [x, y, b, t, anchor = (x + b) / 2] = rects[sheet][i];
  c.save();
  c.scale(mirror, 1);
  c.drawImage(
    garment10||images[sheet],
    garment10?0:x,
    garment10?0:y,
    b - x,
    t - y,
    Math.round((x - anchor) * scale),
    Math.round((y - t + base) * scale),
    Math.round((b - x) * scale),
    Math.round((t - y) * scale)
  );
  c.restore();
}
// Return a sprite pose and offsets. The frame pivots are at the planted foot / centre of balance.
function pose(f) {
  if (f === player && !f.a && adventureGrip?.grip) return ['boxing', adventureGrip.grip.beat > 0.042 ? 7 : 13, 0.421, 0, 1];
  if (f === player && !f.a && f.toss > 0) return ['boxing', f.toss > 0.08 ? 7 : 4, 0.421, 0, 1];
  const h = f === player,
    a = f.a,
    k = a?.kind,
    t = a ? a.t / a.dur : 0,
    hit = a && a.t >= a.wind;
  const bob = Math.round(Math.sin(ambient * 4 + f.id) * 1.3);
  if (!h) {
    let row = { paper: 0, stick: 1, shade: 2, cutter: 3, crane: 2 }[f.kind],
      knock = f.stun > 0 || f.knock > 0 || f.dying > 0;
    if (row < 3 && f.kind !== 'crane') {
      const size = actorHeight[f.kind] / [249, 266, 273][row];
      if (f.z > 4 || f.dying > 0.62) return ['duel', row * 4 + 2, size, -7, 1];
      if (f.knock > 0 || f.dying) return ['duel', row * 4 + 3, size, 0, 1];
      if (!knock && a && !hit) return ['duel', row * 4, size, bob, 1];
      if (!knock && !a && f.walking && Math.sin(f.walk) < -0.44) return ['duel', row * 4 + 1, size, -3, 1];
    }
    let i = knock ? 3 : a ? (hit && a.t < a.wind + 0.21 ? 2 : 0) : f.walking && Math.sin(f.walk) > -0.25 ? 1 : 0;
    if (f.kind === 'crane') return ['duel', 12 + i, actorHeight.crane / 292, bob, 1];
    return ['masks', row * 4 + i, actorHeight[f.kind] / [254, 271, 273, 294][row], i === 1 ? -2 + bob : bob, 1];
  }
  let n = 0,
    off = bob,
    flip = 1;
  if (f.stun > 0 || f.hp <= 0) {
    if (f.z > 5 || f.stun > 0.138 || f.hp <= 0) return ['boxing', 14, 0.394, -2, 1];
    n = 14;
  } else if (a) {
    off = 0;
    let recover = t > 0.83;
    const u = a.t * a.rate,
      custom = (i, y = 0, side = 1) => ['motion', i, 0.412, y, side];
    const box = (i, y = 0, side = 1) => ['boxing', i, 0.421, y, side];
    if (k === 'jab') return box(!hit ? 0 : t < 0.592 ? 1 : t < 0.78 ? 2 : 0);
    if (k === 'jab2' || k === 'hammer') return box(!hit ? 2 : t < 0.623 ? 3 : t < 0.825 ? 1 : 0);
    if (k === 'kick') return box(!hit || recover ? 8 : 9);
    if (k === 'craneKick')
      return box(
        u < 0.088 ? 8 : u < 0.225 ? 9 : u < 0.291 ? 10 : u < 0.412 ? 11 : u < 0.488 ? 8 : u < 0.68 ? 9 : 0,
        u >= 0.29 && u < 0.412 ? -6 : 0
      );
    if (k === 'gate') return box(u < 0.064 ? 4 : u < 0.176 ? 5 : u < 0.231 ? 6 : u < 0.366 ? 7 : 4);
    if (k === 'swallow')
      return box(u < 0.071 ? 8 : u < 0.16 ? 9 : u < 0.25 ? 10 : u < 0.432 ? 11 : 8, u > 0.2 && u < 0.42 ? -5 : 0);
    if (k === 'returning') return custom(!hit ? 13 : t < 0.65 ? 14 : 12);
    if (k === 'airJ') return box(hit && !recover ? 12 : 13, -3);
    if (k === 'elbow') return box(!hit ? 4 : recover ? 0 : 5);
    if (k === 'shoulder') return box(!hit ? 6 : recover ? 4 : 7);
    if (k === 'forge') return custom(u < 0.072 ? 4 : u < 0.116 ? 5 : u < 0.318 ? 6 : u < 0.442 ? 7 : 5);
    if (k === 'point' || k === 'still' || k === 'sun' || k === 'sixRay') {
      if (!hit) return custom(u < a.wind * a.rate * 0.55 ? 0 : 1);
      if (k === 'sixRay' && u > 0.21 && u < 0.34) return custom(1);
      return custom(recover ? 0 : k === 'point' || k === 'still' || (k === 'sixRay' && u < 0.21) ? 2 : 3);
    }
    if (k === 'storm' || k === 'wheelFire') {
      if (u < 0.065) return custom(8);
      if ((k === 'storm' && u < 0.196) || (u >= 0.255 && u < 0.408 && k === 'wheelFire'))
        return ['tech', 11, 0.39, -1, 1];
      return u < 0.174 ? custom(10, -6) : u < 0.26 ? custom(9, -2) : u < 0.414 ? custom(10, -5) : custom(7, 0);
    }
    if (k === 'thunder') return custom(f.z > 0 ? (u < 0.085 ? 12 : 11) : 15);
    if (['drive', 'wave', 'beam', 'riposte'].includes(k))
      return custom(!hit ? (u < 0.05 ? 12 : 13) : t < 0.72 ? 14 : 12);
    if (k === 'parry') return custom(12);
    if (k === 'rider') return custom(hit ? 11 : 7);
    if (k === 'spin' || k === 'wheel' || k === 'twist' || k === 'backheel') {
      if (!hit) return custom(8);
      if (t < 0.43 || (t >= 0.58 && t < 0.78)) return ['tech', 11, 0.392, -2, t > 0.5 ? -1 : 1];
      if (t < 0.58) return custom(9, -2);
      return custom(8);
    }
    if (k === 'mirror') return box(t < 0.25 ? 4 : t < 0.62 ? 6 : 0);
    if (k === 'dodge' || k === 'blink') {
      n = t < 0.19 ? 4 : t > 0.8 ? 15 : 7;
      off = -2;
    } else if (k === 'staff') n = t < 0.12 ? 16 : !hit ? 17 : t < 0.43 ? 18 : t < 0.511 ? 17 : t < 0.9 ? 19 : 16;
    else if (k === 'twin') n = t < 0.1 ? 8 : t < 0.36 ? 9 : t < 0.43 ? 12 : t < 0.87 ? 21 : 11;
    else if (['orb', 'chord', 'triple'].includes(k)) n = !hit ? 4 : recover ? 0 : 13;
    else if (k === 'slam' || k === 'meteor') n = f.z > 0 ? 22 : 15;
    else if (k === 'grab') n = t < 0.3 ? 13 : t < 0.62 ? 20 : 15;
    else if (k === 'launch') n = !hit ? 8 : recover ? 8 : 10;
    else if (k === 'sweepkick') n = hit && !recover ? 23 : 15;
    else if (k === 'airK' || k === 'fly') n = hit ? 11 : 12;
    else if (k === 'airJ') n = hit ? 20 : 12;
    else if (k === 'elbow') n = !hit ? 4 : recover ? 0 : 6;
    else if (k === 'shoulder') n = hit ? 7 : 4;
    else if (a.leg) n = !hit ? 8 : recover ? 8 : 9;
    else if (k === 'jab2' || k === 'round') n = hit && !recover ? 6 : 4;
    else if (k === 'hammer') n = hit && !recover ? 7 : 4;
    else n = !hit ? 4 : recover ? 0 : 5;
  } else if (f.z > 1 && !f.stand) {
    n = f.vz < -242 ? 8 : 12;
    off = 0;
  } else if (f.landed > 0) {
    return ['boxing', 15, 0.411, 0, 1];
  } else if (f.walking) {
    if (isRoom()) {
      n = [1, 2, 1, 0][Math.floor(f.walk * 0.81) % 4];
      off = n === 2 ? -3 : 0;
    } else {
      n = [24, 25, 26, 3, 25, 26][Math.floor(f.walk * 0.91) % 6];
      off = n === 26 ? -5 : n === 25 ? -2 : 0;
    }
  }
  return [n >= 16 ? 'tech' : 'hero', n >= 16 ? n - 16 : n, n >= 16 ? 0.392 : 0.417, off, flip];
}
function fighterPose(f, poseInfo) {
  if (forms10.figure(f)) return;
  if(f===player&&streetCargoArt.follow10(f))return;
  if (f.cargo && streetCargoArt.pose(f)) return;
  if (f === player && streetScenery.dock() && streetCarry.follow(f)) return;
  if ((native94.enemy() || (f===player && f.a?.borrow!=null)) && alley09.pose93(f)) return;
  if (adventureGrip?.street?.poseActor(f) || (f.a?.feet09 && alleyFeet.pose(f))) return;
  if (adventureGrip?.pose(f, poseInfo)) return;
  let [atlas, index, size, off, flip] = poseInfo;
  c.save();
  c.translate(0, off - f.z);
  stamp(atlas, index, size, f.dir * flip, 7, f);
  c.restore();
}
function impact(f, a, d, air) {
  if(a?.fist10)return forms10.beat(f,a,d,air);
  strikeFeedback(f, a, d, air);
  let q = a.qi || a.kind === 'staff',
    charged = q || a.kind === 'chord' || a.kind === 'beam';
  let color =
    school(a.kind) === 'fire'
      ? '#ff9842'
      : school(a.kind) === 'bolt'
        ? '#5cdeff'
        : a.kind === 'staff'
          ? '#f4c462'
          : charged
            ? '#68ffd5'
            : a.ranged
              ? '#9bdcff'
              : air
                ? '#ffeaa1'
                : '#ffbe65';
  if (a.yan || a.approach || a.diveThrow) color = ['#ffd092', '#a6f0da', '#abe2ff'][a.style] || color;
  const contact = a.dropKick ? 39 : a.diveThrow ? 17 : 0;
  effects.push({
    type: 'hit',
    t: 0,
    life: charged ? 0.258 : 0.17,
    x: f.x - 9 * d,
    y: f.y,
    z: f.z + (contact || 58),
    d,
    heavy: charged,
    color,
    angle: rand(0, 1.3)
  });
  if (air || charged) effects.push({ type: 'ring', t: 0, life: 0.24, x: f.x, y: f.y, z: f.z + (contact || 52), color });
  if (air || charged) tone(86, 0.18, 'triangle', 0.29, 29);
  if (a.kind === 'staff') {
    tone(1030, 0.067, 'square', 0.075, 330);
    tone(270, 0.115, 'triangle', 0.17, 88);
  }
  if (a.kind === 'chord') {
    tone(765, 0.22, 'sine', 0.16, 764);
  }
  if (air) {
    freeze = Math.max(freeze, 0.057);
    shake = Math.max(3, shake);
  }
}
function drawFx(e) {
  if(e.type==='touch10')return forms10.flecks(e);
  if (e.type === 'loot') return drawLoot(e);
  const t = e.t / e.life;
  c.save();
  c.translate(proj(e.x, e.y), e.y - camY);
  c.scale(depth(e.y), depth(e.y));
  c.globalAlpha = 1 - t;
  if (e.type === 'crest' || e.type === 'eruption' || e.type === 'strike') {
    elementFx(e, t);
  } else if (e.type === 'feather') {
    c.translate(0, -52);
    c.scale(e.d, 1);
    c.rotate(e.slope + Math.sin(e.t * 20) * 0.21);
    c.globalAlpha = Math.min(1, (1 - t) * 5);
    line(-49, 0, 1, 0, '#54fff190', 3);
    c.fillStyle = '#fffadd';
    c.beginPath();
    c.moveTo(19, 0);
    c.lineTo(-18, -8);
    c.lineTo(-9, 0);
    c.lineTo(-17, 8);
    c.closePath();
    c.fill();
    line(-7, 0, 13, 0, '#31bfc1', 1.5);
  } else if (e.type === 'ghost') {
    c.globalAlpha *= 0.41;
    fighterPose({ dir: e.d, z: e.z }, e.pose);
  } else if (e.type === 'hit') {
    c.translate(0, -e.z);
    c.rotate(e.angle);
    c.scale(e.d, 1);
    c.globalCompositeOperation = 'lighter';
    let n = e.heavy ? 15 : 10;
    for (let i = 0; i < n; i++) {
      c.rotate(TAU / n);
      let len = (i % 2 ? 31 : 52) * (e.heavy ? 1.28 : 0.85);
      c.beginPath();
      c.moveTo(t * len * 0.58, -(1 - t) * 5);
      c.lineTo(len * (0.52 + t * 0.84), 0);
      c.lineTo(t * len * 0.58, (1 - t) * 4);
      c.fillStyle = i % 3 ? e.color : cream;
      c.fill();
    }
    ellipse(0, 0, 11 * (1 - t), 12 * (1 - t), '#fff9ca');
  } else {
    ellipse(0, -e.z, 14 + t * 53, 12 + t * 43, e.color, false, 5 * (1 - t) + 0.4);
  }
  c.restore();
}
function shadow(x, y, w, h, alpha = 0.4) {
  ellipse(x, y, w, h, 'rgba(11,15,26,' + alpha + ')');
  ellipse(x, y, w * 0.62, h * 0.63, 'rgba(12,10,22,' + alpha * 0.65 + ')');
}
// Scenery only. A passing silhouette never owns a prompt or blocks a crossing.
function passingNeighbors() {
  if(!images.walkers || schoolPracticing() || dojo || lake || isRoom() ||
      !['street','foodlane','market','red','pier','wharf'].includes(zone)) return;
  if(!rects.walkers) {
    rects.walkers=[];
    for(const [top,bottom,pivots] of [[2,358,[202,550,917,1283]],[367,703,[187,551,907,1276]],[719,1079,[188,552,911,1280]]])
      for(let i=0;i<4;i++)rects.walkers.push([i*362+2,top,i*362+359,bottom,pivots[i]]);
  }
  const t=Math.max(0,clock-scene.arrivedAt), span=scene.width+300;
  const phase=t*53+districts.indexOf(zone)*217, count=Math.floor(phase/span);
  const dir=count%2? -1 : 1, x=dir===1?phase%span-150:scene.width+150-phase%span;
  const y=scene.min+6, n=4*((count+districts.indexOf(zone))%3)+Math.floor(phase/15)%4;
  const [_,top,,bottom]=rects.walkers[n];
  c.save();
  c.globalAlpha*=foes.length ? .33 : .76;
  c.translate(proj(x,y),sightY(y));
  shadow(0,0,23,4);
  stamp('walkers',n,90/(bottom-top),dir,6);
  c.restore();
}
function neighbor(h) {
  const idx = h.npc;
  let p = depth(h.y),
    x = proj(h.x, h.y),
    y = sightY(h.y);
  c.save();
  c.translate(x, y);
  c.scale(p, p);
  const busy = (a) => a && (a.a || a.grabbed || a.held || a.flight || a.stun>0 || a.hit > 0) && abs(a.x - h.x) < 130 && abs(a.y - h.y) < 82;
  const veil = mode === 'play' && (busy(player) || foes.some(busy)) ? 0.24 : 1;
  h.inkOpacity = (h.inkOpacity ?? 1) + (veil - (h.inkOpacity ?? 1)) * 0.24;
  c.globalAlpha *= h.inkOpacity;
  if(h.inkOpacity<.95&&!softMotion&&'filter' in c)c.filter='blur('+((1-h.inkOpacity)*1.9).toFixed(1)+'px)';
  shadow(0, 0, 29, 7);
  const face = h.x < scene.width / 2 ? -1 : 1;
  if (idx >= 8) stamp('cast', idx - 8, 0.131, face, 9);
  else stamp('neighbors', idx, idx === 7 ? 0.139 : 0.256, face, 5);
  c.restore();
}
function itemIcon(n) {
  return '<canvas width="100" height="100" class="ico" data-ico="' + n + '" aria-hidden="true"></canvas>';
}
function paintIcons() {
  ov.querySelectorAll('canvas[data-cover]').forEach((el) => {
    journalUI.cover(el.getContext('2d'),Number(el.dataset.cover),0,0,el.width,el.height);
  });
  ov.querySelectorAll('[data-ico]').forEach((el) => {
    const ct = el.getContext('2d'),
      i = Number(el.dataset.ico),
      [sheet, n] = i >= 20 ? ['charms', i - 20] : ['items', i];
    if (i < 6 && i >= 0 && images.dishes && images.dinner) {
      journalUI.dish(ct,i,0,0,el.width,el.height);
      return;
    }
    const [x, y, x2, y2] = rects[sheet][n];
    ct.imageSmoothingQuality = 'high';
    ct.drawImage(images[sheet], x, y, x2 - x, y2 - y, 0, 0, el.width, el.height);
  });
}
function crate(b) {
  c.save();
  c.translate(proj(b.x, b.y), sightY(b.y));
  c.scale(depth(b.y), depth(b.y));
  // Everyday step-ups belong to the shop behind them. Only dock freight
  // can be carried. Each top surface stays at the cloud clogs' 34-unit step.
  const id=b.prop||'wood', w={steamer:46,books:51,wash:59,wood:60}[id];
  const h=id==='steamer'?43:40;
  laneArt.ground(c,id,0,0,w,h,.24);
  shadow(1,0,w*.56,6,.41);
  laneArt.paint(c,id,-w*.5,-h+1,w,h);

  c.restore();
}
function fighter(f) {
  const old=outfit10.actor;
  try{outfit10.actor=f;return costumed10(f)}finally{outfit10.actor=old}
}
function costumed10(f) {
  if (adventureGrip?.street?.landing(f)) return;
  if (adventureGrip?.figure(f)) return;
  let h = f === player,
    s = depth(f.y),
    x = proj(f.x, f.y),
    y = sightY(f.y);
  if (x < -130 || x > 1090) return;
  let a = f.a,
    height = actorHeight[f.kind],
    d = f.dir;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (f.dying) c.globalAlpha = clamp(f.dying * 4.2, 0, 1);
  if (a && !h && !a.did && !a.form3 && !(adventureGrip?.street && f.kind === 'crane') &&
    (db.guidance || a.ring || a.long)) {
    let r = clamp(a.t / a.wind, 0, 1);
    if (a.long) {
      const length = a.fan ? 453 : 287;
      rect(d < 0 ? -length : 0, -15, length, 30, '#ec603043');
      for (let slope of a.fan ? [-0.24, 0, 0.24] : [0]) {
        line(0, 0, d * length, length * slope, '#ff7c597f', 3);
        line(0, 0, d * length * r, length * slope * r, '#ffe08a', 2.4);
      }
    } else if (a.ring) {
      ellipse(0, 0, 156, 66, '#ff312852');
      ellipse(0, 0, 156 * r, 66 * r, '#ffb87d', false, 2);
    } else {
      let w = f.kind === 'shade' ? 169 : f.kind === 'stick' ? 100 : 68;
      ellipse((d * w) / 2, 0, w * 0.68, 14, '#ff392c60');
      line(0, 0, d * w * r, 0, '#ffb886', 2);
    }
  }
  if (h && a?.kind === 'craneKick') craneAura(f, a);
  if (h && f.wind) windGlow(f);
  // Keep the 34-unit platform and launch physics. Register the shoe on
  // the painted lid when standing atop the taller dock crate.
  if (h && f.stand?.type && streetScenery.dock()) c.translate(0,-25);
  let poseInfo = pose(f);
  if (!h && a && !a.feet09 && !a.form3 && !a.did && (!db.guidance || a.practice)) {
    const q = clamp(a.t / a.wind, 0, 1);
    c.save();
    c.globalAlpha = q * q;
    const bx = d * (f.kind === 'stick' ? 37 : 22),
      by = -height * 0.65;
    if (a.wind - a.t <= windWindow && !a.ring && !a.long) {
      c.globalAlpha = 1;
      line(bx - 14, by, bx + 14, by, '#fff1c8', 2);
      line(bx, by - 11, bx, by + 11, '#ffe1a8', 2);
    }
    pool(bx, by, 16 + q * 12, '#ff8942');
    rect(bx - 3, by - 2, 5, 4, '#fff1b9');
    c.restore();
  }
  if (h && mode !== 'start' && f.qi >= 100) ellipse(0, -4, 27, 5, '#ffd67924');
  if (f.kind === 'crane') {
    ellipse(0, -66, 48, 63, '#42c9eb22');
    ellipse(0, -76, 53, 64, '#ffdd6a69', false, 2);
  }
  if (f.glow > 0) {
    c.globalAlpha *= 0.91;
    c.translate((f.recoil || -f.dir) * f.glow * 38, 0);
  }
  fighterPose(f, poseInfo);
  if (f.glow > 0) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = f.flare10 && live-f.flare10.at<.138 ? .15 : .48;
    fighterPose(f, poseInfo);
    c.restore();
  }
  if (h && f.guard > 0 && mode !== 'start' && (db.guidance || f.stun > 0 || f.a))
    ellipse(0, -4, 34, 10, '#72ffe6b8', false, 2.5);
  if (f.spar && !f.z && f.stun <= 0 && chainTime < 0.7)
    word(0, -height - f.z - 16, '陪练 · 棍手', 12, gold, 'center');
  if (h && race && mode === 'play' && poseInfo[0] !== 'sprint') {
    c.save();
    c.translate(-d * 27, -61 - f.z);
    c.translate(0, 19);
    stamp('items', 7, 0.099, 1, 22);
    c.restore();
  }
  if (a && !a.fist10 && !a.schoolArt && !a.form3 && !a.fan && a.kind !== 'mirror' && !a.yan && !a.approach) actionFx(f, a, h);
  if (h) adventureGrip?.school?.aura(f);
  c.restore();
}
function slash(cx, cy, r, from, to, color, width, stretch = 1) {
  c.save();
  c.translate(cx, cy);
  c.scale(1, stretch);
  c.beginPath();
  c.arc(0, 0, r, from, to);
  c.arc(0, 0, Math.max(2, r - width), to, from, true);
  c.fillStyle = color;
  c.fill();
  c.beginPath();
  c.arc(0, 0, r + 1, from + 0.14, to - 0.1);
  c.lineWidth = 1.8;
  c.strokeStyle = '#fff6bb';
  c.stroke();
  c.restore();
}
function actionFx(f, a, h) {
  let k = a.kind,
    t = a.t - a.wind;
  if (k === 'craneKick' || (h && styleAttack(f, a))) return;
  if (k === 'parry') {
    ellipse(0, -55, 45, 56, '#5affc63a');
    ellipse(0, -55, 46, 56, jade, false, 3);
  }
  if (t < 0 || a.ranged || ['parry', 'dodge', 'blink', 'grab', 'wave'].includes(k)) return;
  if (a.again) t = a.t - (k === 'staff' ? 0.315 : 0.23) / a.rate;
  if (t > 0.245) return;
  let pct = t / 0.245;
  c.save();
  c.translate(0, -f.z);
  c.scale(f.dir, 1);
  c.globalAlpha = 0.88 * (1 - pct);
  let col = h ? (a.qi || k === 'riposte' ? jade : gold) : '#ffa17b';
  if (h && sweep.includes(k) && ((k !== 'slam' && k !== 'meteor') || !f.z)) {
    const w = a.reach * (0.53 + pct * 0.64);
    ellipse(0, -25, w, 25, col + '33');
    slash(0, -28, w, -2.7 + pct * 3, 2.53 + pct * 3, col, 7, 0.247);
    slash(0, -24, w * 0.8, 0.8 + pct * 3, 4.78 + pct * 3, cream, 3, 0.32);
    if (k === 'twist' || k === 'wheel') slash(0, -48 - pct * 54, w * 0.91, -3 + pct * 2, 2 + pct * 2, jade, 6, 0.23);
  } else if (k === 'staff' || (!h && f.kind === 'stick')) {
    if (a.again) {
      slash(1, -57, 132, -1.93 + pct, 0.47 + pct * 0.35, '#f2a740', 10, 0.78);
      slash(1, -57, 119, -1.63, 0.46, gold, 4, 0.78);
      ellipse(101, -5, 48 * pct + 12, 10, '#ffdb75b5', false, 4);
    } else {
      let tip = h ? 143 : 109;
      line(36, -67, tip, -68, '#ffdb8799', 11);
      line(29, -68, tip + 15, -70, '#fff4c6', 3);
      ellipse(tip, -70, 8, 3, cream);
    }
  } else if (k === 'launch' || k === 'airJ') {
    slash(3, -65, 81, -1.99 - 0.55 * pct, 0.52 - pct, '#eec06d', 7);
    line(37, -39, 42, -136, cream, 2);
  } else {
    let y = k === 'sweepkick' ? -13 : k === 'fly' || k === 'rider' || k === 'airK' ? -31 : -59;
    slash(14, y, (a.reach || 77) * 0.78, -1.08 + pct * 0.37, 0.74 + pct * 0.11, col, a.qi ? 10 : 4, 0.85);
    line(29, y, (a.reach || 79) + 4, y - 5, col, 3);
  }
  c.restore();
}
function projectile(sh) {
  if (sh.wait > 0) return;
  let k = sh.a.kind,
    big = k === 'wave' || k === 'beam',
    color = k === 'wave' ? jade : k === 'chord' ? ['#b1fff0', '#c3dcff', gold][sh.echo] : '#87e6ff';
  c.save();
  c.translate(proj(sh.x, sh.y), sightY(sh.y));
  c.scale(depth(sh.y) * sh.d, depth(sh.y));
  c.translate(0, -52 - sh.z);
  if (big && sh.a.style === 2 && adventureGrip?.school) {
    adventureGrip.school.crest(sh);
  } else if (k === 'returning') {
    const phase = ambient * 16;
    pool(0, 0, 42, '#7bd7bc');
    c.rotate(phase);
    for (let i = 0; i < 3; i++) {
      c.rotate(TAU / 3);
      slash(0, 0, 32, -0.97, 0.96, sh.back ? '#ffc856' : jade, 6, 0.9);
    }
    c.rotate(-phase);
    rect(-9, -9, 18, 18, '#18373b');
    rect(-6, -6, 12, 12, gold);
    rect(-3, -3, 6, 6, cream);
  } else if (k === 'sun' || k === 'sixRay') {
    fingerShot(sh);
  } else if (k === 'chord') {
    c.globalAlpha = 0.9;
    slash(-28, 0, 51, -1.31, 1.31, color, 7, 1.13);
    slash(-32, 0, 43, -1.1, 1.1, cream, 2, 1.03);
    for (let l = -2; l <= 2; l++) line(-35, l * 10, 14 - abs(l) * 4, l * 10, color, 1.2);
  } else {
    c.globalCompositeOperation = 'lighter';
    let r = big ? 30 : 14;
    ellipse(-10, 0, r * 1.74, r * 1.23, color + '40');
    for (let i = 0; i < 6; i++) {
      let z = Math.sin(ambient * 20 + i * 1.9) * r * 0.76;
      line(-r * 1.24 - i * 7, z, 4, z * 0.77, color + 'bf', big ? 4 : 2);
    }
    ellipse(0, 0, r * 1.2, r, color + 'cc');
    ellipse(2, 0, r * 0.74, r * 0.65, cream);
    slash(0, 0, r + 4, -1.15, 1.15, cream, 2);
  }
  c.restore();
}
