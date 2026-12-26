// A vehicle has a single swept front contact per actor. A successful jump cannot be hit by the same bus's tail.
const vehicles = [
  { name: '出租车', w: 183, v: 461, damage: 14, clear: 46, lane: 26, warn: 1.6, tone: 381 },
  { name: '公交车', w: 326, v: 337, damage: 23, clear: 72, lane: 32, warn: 2.1, tone: 196 },
  { name: '警车', w: 195, v: 575, damage: 17, clear: 51, lane: 26, warn: 1.7, tone: 710 },
  { name: '外卖骑手', w: 106, v: 378, damage: 9, clear: 32, lane: 21, warn: 1.4, tone: 624 }
];
const lanes = [390, 474];
function alertRoad(i) {
  const a = vehicles[i];
  if (i === 2) {
    tone(548, 0.4, 'sine', 0.115, 824);
    tone(824, 0.43, 'sine', 0.11, 548, 0.39);
  } else {
    tone(a.tone, 0.22, i === 3 ? 'sine' : 'triangle', 0.14);
    tone(a.tone * 1.24, 0.22, i === 3 ? 'sine' : 'triangle', 0.11, a.tone * 1.22, 0.19);
  }
}
function arrive(i, y, d) {
  const def = vehicles[i];
  vehicle = {
    ...def,
    type: i,
    d,
    x: d > 0 ? -def.w / 2 - 24 : scene.width + def.w / 2 + 24,
    y,
    t: -def.warn,
    hit: new Set(),
    brake: 'cruise',
    pause: 0,
    speed: def.v
  };
  trafficLife.arriveAt(vehicle);
  if (i===2) tone(381,.27,'triangle',.11,447);
  else if (i===3) tone(624,.25,'sine',.13,599);
  else alertRoad(i);
}
function road(dt) {
  if (!trafficLife.street() || dojo || schoolPracticing()) return;
  if (!vehicle && live >= nextCar) {
    if (zone==='foodlane') player.riderPasses=(player.riderPasses||0)+1;
    const j = zone==='foodlane' ? player.riderPasses-1 : db.streetCount++,
      idx = trafficLife.choose(j);
    let lane = Math.floor(j / 4) % 2;
    // Alternating lanes and direction, with occasional deliberate targeting of a fighter.
    let y = j % 3 === 0 ? (player.y > 433 ? lanes[1] : lanes[0]) : lanes[(j + lane) % 2];
    if (idx===1 && zone==='pier') y=lanes[0];
    arrive(idx, y, y === lanes[0] ? -1 : 1);
    write();
  }
  let r = vehicle;
  if (!r) return;
  r.t += dt;
  if (r.t < 0) {
    if (r.stop) trafficStop.street(r.stop);
    return;
  }
  if (streetStall.active && r.type === 0) {
    if (cab71.drive(r, dt)) return;
  } else stepDriver(r, dt);
  if (r.brake === 'wait') return;
  const before = r.x;
  if (!trafficLife.drive(r,dt)) return;
  for (let f of [player, ...foes]) {
    if (f.dying || f.held || f.flight || f.embed || r.hit.has(f.id) || abs(f.y-r.y)>r.lane) continue;
    if (r.type===0) {
      if (abs(f.x-r.x)>r.w/2+9) continue;
    } else {
      const along=(f.x-before)*r.d-r.w/2;
      if (along < -9 || along > (r.x-before)*r.d+9) continue;
    }
    r.hit.add(f.id);
    if (f.z >= r.clear) {
      if (f === player && !f.stand) {
        flash(f.x, f.y - f.z - 105, '轻功过车', jade, 17);
        tone(786, 0.3, 'triangle', 0.12, 1180);
        if (!db.jumped.includes(r.type)) {
          db.jumped.push(r.type);
          if (db.jumped.length === 4) {
            own(9);
            settle('凌波过街', 0, 32, 1);
            chime();
            note('凌波过街　·　已越过四种来车', 3.7);
          } else note('凌波过街　' + db.jumped.length + ' / 4　·　跃过' + r.name, 1.8);
          write();
        }
      }
      continue;
    }
    if (f === player) {
      if (f.guard <= 0) {
        hurtP(r.damage * (has(9) ? 0.5 : 1), r.x, true);
        if (f.hp > 0) {
          f.vx = r.d * 315;
          f.vz = 149;
          f.z += 0.1;
          note('被' + r.name + '撞到　·　轻功跳过车头，或往店门边退', 2);
        }
      }
    } else {
      hurtF(f, Math.round(r.damage * 1.36), null, 431, 211, true, r.d);
    }
  }
  if (r.d > 0 ? r.x > scene.width + r.w / 2 + 32 : r.x < -r.w / 2 - 32) {
    vehicle = null;
    nextCar = live + rand(3.1, 5.4);
  }
}
const fee = () => (has(8) ? 0 : 2),
  deliveryTime = () => (has(8) ? 7 : 10);
const sourceShop = (i) => (i < 3 ? 'noodle' : 'soup');
function orderFood(i) {
  if (db.order || !menuFood[i] || !db.menus.includes(sourceShop(i))) return phone('请先到店看菜单，或等上一单送达。');
  const cost = fee() + menuFood[i][1];
  if (db.coins < cost) return phone('还差 ' + (cost - db.coins) + ' 元宝。');
  charge('外卖 · ' + menuFood[i][0], cost);
  db.order = { item: i, remain: deliveryTime() };
  courier = null;
  write();
  chime();
  resume();
  note(world[sourceShop(i)].name + ' 已接单　·　' + menuFood[i][0] + ' 将送到你所在的地点', 2.7);
}
// The ordinary street vehicle and the prepaid courier are distinct entities.
// Hit status is permanent in the save while the physical encounter can be repeated.
function stepDriver(r, dt) {
  if (r.type !== 0) return;
  if (r.brake === 'cruise') {
    const ahead = [player, ...foes]
      .filter((f) => !f.dying && f.z < 2 && f.vz <= 0 && abs(f.y - r.y) <= r.lane)
      .map((f) => (f.x - r.x) * r.d - r.w * 0.5 - 9)
      .filter((d) => d >= 69 && d < 196);
    if (ahead.length) {
      r.brake = 'slow';
      r.distance = Math.max(18, Math.min(...ahead) - 52);
      r.left = r.distance;
      tone(510, 0.21, 'triangle', 0.08, 140);
    }
  }
  if (r.brake === 'slow') {
    r.speed = r.v * Math.sqrt(Math.max(0, r.left / r.distance));
    r.left -= r.speed * dt;
    if (r.left <= 2) {
      r.brake = 'wait';
      r.pause = 1.14;
      r.speed = 0;
      tone(393, 0.21, 'triangle', 0.13);
      tone(495, 0.2, 'triangle', 0.095, 496, 0.12);
    }
  } else if (r.brake === 'wait') {
    r.pause -= dt;
    r.speed = 0;
    if (r.pause <= 0) r.brake = 'go';
  } else if (r.brake === 'go') r.speed = Math.min(r.v, r.speed + r.v * dt * 4);
}
function checkRider(x, y, z, d, reach, width, both, a) {
  const r = vehicle;
  if (!r || r.type !== 3 || r.t < 0 || r.service || !a || !a.base || r.flustered) return;
  const u = (r.x - x) * d;
  if (abs(u) > reach + 24 || (!both && u < -19) || abs(r.y - y) > width + 6 || z > 93) return;
  r.flustered = true;
  r.speed *= 1.41;
  r.hit.add(player.id);
  burst(r.x, r.y - 54, '#f2d068', 14, 176);
  tone(476, 0.16, 'triangle', 0.12, 103);
  freeze = Math.max(0.04, freeze);
  if (!flag('riderBag')) {
    mark('riderBag');
    settle('街上补给', 5);
    db.food[2]++;
    write();
    flash(r.x, r.y - 129, '补给袋', gold, 17);
    note('骑手落下一份补给', 3.1);
  } else note('骑手绕开了，车筐里没有多余的补给。', 1.5);
}
let parcel = null;
function deliver(dt) {
  if (dojo || schoolPracticing()) return;
  const order = db.order;
  if (courier && (!order || parcel)) {
    courier.x += dt * 426 * courier.d;
    courier.exiting=true;
    if (courier.x<cam-110 || courier.x>cam+1070) courier = null;
  }
  if (!order) {
    parcel = null;
    return;
  }
  let before = Math.ceil(order.remain);
  order.remain = Math.max(0, order.remain - dt);
  if (before !== Math.ceil(order.remain) && order.remain > 0) write();
  const flight = 0.62;
  const handoff = trafficCourier.step(order);
  if (!handoff && order.remain <= flight && !parcel) {
    // After changing zone or reloading we throw the same order from the closest doorway.
    let entry = doors.find((d) => world[d.target]) || { x: player.x - 86, y: scene.min };
    parcel = {
      x: courier?.x ?? clamp(entry.x, cam + 40, cam + 920),
      y: courier?.y ?? entry.y,
      z: 67,
      t: 0,
      fromX: 0,
      fromY: 0
    };
    parcel.fromX = parcel.x;
    parcel.fromY = parcel.y;
    if (abs(parcel.x - player.x) < 50) parcel.fromX -= player.dir * 60;
    tone(553, 0.22, 'triangle', 0.12, 1250);
    burst(parcel.x, parcel.y - 65, '#ffdf9e', 5, 63);
  }
  if (parcel) {
    const t = (parcel.t = clamp(1 - order.remain / flight, 0, 1));
    parcel.x = mix(parcel.fromX, player.x, t);
    parcel.y = mix(parcel.fromY, player.y, t);
    parcel.z = mix(67, 52 + player.z, t) + 4 * t * (1 - t) * 83;
  }
  if (order.remain > 0) return;
  const i = order.item;
  db.food[i]++;
  db.delivered++;
  db.order = null;
  parcel = null;
  if (i === 5) mark('freshSoup');
  if (!handoff && !dojo && player.z > 35 && !player.stand) {
    settle('凌空接餐', 2, 4);
    flash(clamp(player.x,100,scene.width-100), player.y - player.z - 97, '凌空接餐　+2 元宝　+4 经验', gold, 15);
  }
  chime();

  write();
}
function drawParcel() {
  const q = parcel;
  if (!q) return;
  c.save();
  c.translate(proj(q.x, q.y), sightY(q.y));
  shadow(0, 0, 14, 4, 0.27);
  c.translate(0, -q.z);
  c.rotate(Math.sin(q.t * TAU) * 0.39);
  ellipse(0, 0, 18, 18, '#ffdf9440');
  ellipse(0, -8, 5, 7, '#482923', false, 3);
  ellipse(0, -8, 5, 7, '#f8ce8a', false, 1.5);
  rect(-12, -8, 24, 18, '#422620');
  rect(-11, -7, 22, 15, '#dda35b');
  rect(-9, -6, 15, 12, '#ffe1a0');
  rect(-10, -4, 21, 3, '#a3331d');
  rect(-3, -7, 4, 15, '#c14829');
  c.restore();
}
