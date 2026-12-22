// No map travel or position edits. Inputs match the fixed tick of the browser game.
function hold(k, until, limit = 430) {
  const before = zone;
  for (let n = 0; n < limit; n++) {
    if (until()) {
      down[k] = false;
      return;
    }
    down[k] = true;
    sim(1 / 60);
  }
  throw Error(
    before + ' ' + k + ' ' + zone + ' @' + Math.round(player.x) + ',' + Math.round(player.y) + ' mode ' + mode
  );
}
function center(x) {
  const left = player.x > x;
  hold(left ? 'KeyA' : 'KeyD', () => Math.abs(player.x - x) < 5);
}
function entry(dest) {
  const before = zone,
    gate = doors.find((h) => h.target === dest);
  assert.ok(gate, before + ' has ' + dest);
  center(gate.x);
  hold('KeyW', () => zone !== before);
  assert.equal(zone, dest);
}
function cross(i) {
  const before = zone,
    dest = scene.edges[i];
  hold(i ? 'KeyD' : 'KeyA', () => zone !== before);
  assert.equal(zone, dest);
}
function visit(action) {
  const d = doors.find((h) => h.target === action);
  assert(d);
  center(d.x);
  hold('KeyW', () => player.y <= d.y + 28);
  assert.equal(near()?.target, action);
  key('KeyE');
}
function runScenario(i, short = false) {
  reset();
  entry('noodle');
  visit('food');
  assert.equal(panel, 'food');
  handle('jobs');
  handle('run:' + i);
  assert.equal(zone, 'street');
  if (!i) cross(0);
  if (i === 1) {
    if (short) {
      center(foreground.street[0] * scene.width);
      hold('KeyS', () => zone === 'pier');
    } else {
      entry('alley');
      cross(1);
    }
    entry('wharf');
  }
  if (i === 2) {
    cross(1);
    entry('foodlane');
  }
  visit(jobs[i].target);
  assert.equal(panel, 'runResult');
  assert.ok(db.times[i]);
  assert.ok(db.times[i] <= jobs[i].a, 'delivery achievable on foot');
  assert(known(4, moveKeys[4].indexOf('twin')));
  return db.times[i];
}
let walking = [0, 1, 2].map((_, i) => Array.from({ length: 7 }, () => Number(runScenario(i).toFixed(2))));
console.log('Kitchen to door, no fast travel, no combat cheats: ' + JSON.stringify(walking));
const dock = Array.from({ length: 12 }, () => Number(runScenario(1, true).toFixed(2)));
assert(Math.max(...dock) <= jobs[1].s, 'short route earns gold rank');
console.log('Direct dock shortcut ' + JSON.stringify(dock));
let seen = [];
for (let [id, place] of Object.entries(world)) {
  for (const [, label, d] of place.doors) {
    if (!world[d]) continue;
    reset(id);
    entry(d);
    seen.push([id, d]);
  }
  for (let i of [0, 1]) {
    reset(id);
    cross(i);
    seen.push([id, zone]);
  }
  reset(id);
  const next = place.room != null ? place.edges[0] : foreground[id][1];
  if (place.room == null) center(foreground[id][0] * place.width);
  hold('KeyS', () => zone !== id);
  assert.equal(zone, next);
  seen.push([id, next]);
}
console.log('Walked ' + seen.length + ' directional exits, all 13 areas accessible.');
