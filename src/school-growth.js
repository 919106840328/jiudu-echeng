// Per-save, in-memory combat journal. Only fully settled points and the
// first-clear list go into a save. Reading a save starts a fresh encounter.
const schoolJournals = new WeakMap();
function schoolJournal() {
  if (!schoolJournals.has(db)) schoolJournals.set(db, { current: null, last: null });
  return schoolJournals.get(db);
}
function schoolReset() {
  schoolJournal().current = null;
  schoolClearLesson();
}
function schoolRecordHit(a, f, dealt) {
  const owner = a.style ?? db.inner;
  if (schoolRank(owner) < 0 || !player?.hp || (!scene?.fight && !isTower())) return;
  const journal = schoolJournal();
  // The tower's authored waves have three and four enemies. In a boss
  // encounter helpers may contribute to the combo, but cannot end the fight.
  const boss = f.boss || phase === 'boss' || phase === 'last';
  const goal = boss ? 1 : phase === 'test' ? 2 + tSpawn : 3;
  let w = journal.current;
  if (!w || w.place !== zone || w.goal !== goal) {
    journal.current = w = {
      place: zone, goal, defeated: 0, first: !db.schoolCleared.includes(zone),
      damage: new Map(), skills: [[], [], []], contacts: new WeakSet()
    };
  }
  w.contacts.add(f);
  w.damage.set(owner, (w.damage.get(owner) || 0) + dealt);
  if (a.practised || (a.indirect && !a.schoolArt)) return;
  const label = schoolTechnique(owner, a), moves = w.skills[owner];
  if (label && moves.length < 2 && !moves.includes(label)) moves.push(label);
}
function schoolReport(w) {
  // First contact breaks damage ties. If a mastered school led, the most
  // effective unfinished school that used a real signature may take credit.
  let owner, best = 0;
  for (const [i, n] of w.damage) {
    if (n > best) { owner = i; best = n; }
  }
  if (schoolRank(owner) === 2) {
    best = 0;
    for (const [i, n] of w.damage) {
      if (schoolRank(i) < 2 && w.skills[i].length && n > best) { owner = i; best = n; }
    }
  }
  const skills = w.skills[owner].slice();
  if (w.first && skills.length < 2) skills.push('初战');
  const earned = Math.min(1 + skills.length, grindSteps[1] - db.master[owner]);
  return {
    place: w.place, goal: w.goal, defeated: w.defeated, first: w.first,
    owner, skills, earned, settled: w.defeated >= w.goal
  };
}
function schoolStatus() {
  const { current, last } = schoolJournal();
  return {
    current: current ? schoolReport(current) : null,
    last: last ? { ...last, skills: last.skills.slice() } : null
  };
}
function schoolDefeat(f) {
  const w = schoolJournal().current;
  if (!w || w.place !== zone || f.hp > 0 || !w.contacts.delete(f)) return;
  if (w.goal === 1 && !f.boss) return;
  w.defeated++;
  if (w.defeated >= w.goal) schoolSettle();
}
function schoolSettle() {
  const journal = schoolJournal(), w = journal.current;
  if (!w || w.place !== zone || w.defeated < w.goal || !player?.hp || schoolIsTrial()) return null;
  journal.current = null;
  const report = schoolReport(w), i = report.owner, before = schoolRank(i);
  journal.last = report;
  if (w.first) db.schoolCleared.push(w.place);
  db.master[i] += report.earned;
  if (schoolRank(i) > before) {
    if (schoolRank(i) === 2) boost(perks[i]);
    chime();
  }
  // kill() writes the whole reward (including the original loot/XP) once.
  return schoolStatus().last;
}
