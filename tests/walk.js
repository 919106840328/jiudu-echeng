// Use only timed WASD input and the same key-up latch as the browser.
// No map travel, direct position edits or synthetic knockouts.
function hold(k, until, limit = 525) {
  const before = zone;
  for (let n = 0; n < limit; n++) {
    if (until()) {
      down[k] = false;
      releaseStreetKey(k);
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
function through(to, align = true) {
  const before = zone, step = streetPaths[before].find(h => h.to === to);
  assert(step, before + ' has a crossing to ' + to);
  if (align && ['W', 'S'].includes(step.key) && step.x != null) center(step.x * scene.width);
  hold('Key' + step.key, () => zone !== before);
  assert.equal(zone, to, before + ' via ' + step.key);
}
function visit(action) {
  const d = doors.find(h => h.target === action);
  assert(d);
  center(d.x);
  hold('KeyW', () => player.y <= d.y + 28);
  assert.equal(near()?.target, action);
  key('KeyE');
}
function runScenario(i, alternate = false) {
  reset();
  through('noodle');
  visit('food');
  assert.equal(panel, 'food');
  handle('jobs');
  handle('run:' + i);
  assert.equal(zone, 'street');
  const route = alternate ? ['foodlane', 'wharf'] : streetRoute(zone, jobs[i].zone).map(step => step.to);
  for (const to of route) {
    assert(runHint().includes(world[streetRoute(zone, jobs[i].zone)[0].to].name));
    through(to);
  }
  visit(jobs[i].target);
  assert.equal(panel, 'runResult');
  assert.ok(db.times[i] && db.times[i] <= jobs[i].a, 'delivery achievable on foot');
  assert(known(4, moveKeys[4].indexOf('twin')));
  return +db.times[i].toFixed(2);
}
const walking = [0, 1, 2].map(i => Array.from({ length: 7 }, () => runScenario(i)));
console.log('Kitchen to door, no fast travel, no combat cheats: ' + JSON.stringify(walking));
assert(Math.max(...walking[1]) <= jobs[1].s, 'direct dock route earns gold rank');
console.log('Alternative dock route via Food Lane', runScenario(1, true));

// Assert against a hand-authored graph, not against the data under test.
const directions = [
  ['W', 'pier', 'street'], ['W', 'street', 'alley'], ['W', 'alley', 'red'],
  ['W', 'wharf', 'foodlane'], ['W', 'foodlane', 'market'], ['W', 'market', 'tower'],
  ['D', 'red', 'tower'], ['D', 'alley', 'market'], ['D', 'qin', 'street'],
  ['D', 'street', 'foodlane'], ['D', 'pier', 'wharf'],
  ['W', 'street', 'noodle'], ['W', 'street', 'comic'], ['W', 'comic', 'video'], ['W', 'market', 'soup']
];
assert.equal(Object.values(streetPaths).flat().length, directions.length * 2);
for (const [key, from, to] of directions) {
  const back = key === 'W' ? 'S' : 'A';
  assert(streetPaths[from].some(step => step.key === key && step.to === to));
  assert(streetPaths[to].some(step => step.key === back && step.to === from));
  reset(from);
  through(to);
  // A reversal never needs an extra horizontal adjustment, including in shops.
  through(from, false);
  through(to, false);
}
for (const id of Object.keys(world)) {
  for (const dest of Object.keys(world)) {
    const route = streetRoute(id, dest);
    assert.equal(route.at(-1)?.to ?? id, dest);
  }
}
reset();
// Keep W physically held before and after travel(). Re-feed it once
// after resume() clears inputs to cover devices with repeating input.
down.KeyW = true;
for (let frame = 0; frame < 100 && zone === 'street'; frame++) sim(1 / 60);
assert.equal(zone, 'alley');
down.KeyW = true;
sim(1.3);
assert.equal(zone, 'alley', 'continuous W cannot pass through a second crossing');
down.KeyW = false;
releaseStreetKey('KeyW');
through('red', false);
through('alley', false);
through('street', false);
through('pier', false);
through('wharf');
through('foodlane');
through('market', false);
through('tower', false);
through('market', false);
through('foodlane', false);
through('wharf', false);

reset();
const stateBeforeMap = exportState();
mapPage();
assert.equal(mapSelection, 'street');
assert(!ov.innerHTML.includes('data-do="go:'));
assert(mapDirection('KeyW'));
assert.equal(mapSelection, 'alley');
assert(mapDirection('ArrowUp'));
assert.equal(mapSelection, 'red');
assert(mapDirection('KeyA'));
assert.equal(mapSelection, 'red', 'no road left of Red Street');
handle('mapPick:wharf');
assert.equal(mapSelection, 'wharf');
assert(ov.innerHTML.includes('街心　江汉关'));
assert.equal(zone, 'street');
assert.equal(exportState(), stateBeforeMap, 'route preview leaves the adventure untouched');
console.log('30 directed crossings, immediate returns, held-key guard, 169 routes and read-only map OK');
