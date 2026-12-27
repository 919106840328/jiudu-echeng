// Save exchange deliberately carries no page scripts, account IDs, local paths or art.
// New keys default from blank(). Unknown keys are ignored, unsafe strings rejected.
const saveTag = 'jiudu.echeng',
  saveRevision = 8;
const oldMoveKeys = [
  ['drive', 'wave', 'elbow', 'shoulder', 'staff', 'forge', 'point', 'gate'],
  ['spin', 'twist', 'storm', 'swallow', 'craneKick'],
  ['slam', 'meteor', 'thunder'],
  ['fly', 'wheel', 'rider', 'twin', 'wheelFire'],
  ['dodge', 'parry', 'grab', 'blink', 'still', 'mirror'],
  ['orb', 'beam', 'triple', 'chord', 'sun', 'sixRay', 'returning'],
  ['jab', 'round', 'hammer'],
  ['kick', 'backheel', 'sweepkick']
];
const oldFree = [
  [0, 5],
  [0],
  [0],
  [0],
  [0],
  [0],
  [0],
  [0]
];
function locateMove(key) {
  for (let s = 0; s < moveKeys.length; s++) {
    const i = moveKeys[s].indexOf(key);
    if (i >= 0) return [s, i];
  }
  return [0, 0];
}
function migrateLegacy(raw) {
  if (!Array.isArray(raw.slots) || raw.slots.length !== 8) return raw;
  const knownKeys = new Set();
  for (let s = 0; s < 8; s++)
    for (const i of oldFree[s]) knownKeys.add(oldMoveKeys[s][i]);
  for (const token of raw.known || []) {
    const [s, i] = String(token).split('-').map(Number);
    if (oldMoveKeys[s]?.[i]) knownKeys.add(oldMoveKeys[s][i]);
  }
  const pick = (s, fallback) => oldMoveKeys[s][raw.slots[s]] || fallback;
  const punch = pick(6, 'jab'),
    kick = pick(7, 'kick'),
    hold = pick(4, 'dodge'),
    shot = pick(5, 'orb');
  const nextSlots = [
    locateMove(punch === 'hammer' ? 'hammer' : 'jab')[1],
    locateMove(kick === 'backheel' ? 'backheel' : 'kick')[1],
    locateMove(punch === 'round' ? 'round' : pick(0, 'round'))[1],
    locateMove(kick === 'sweepkick' ? 'sweepkick' : pick(1, 'sweepkick'))[1],
    locateMove(pick(2, 'slam') !== 'slam' ? pick(2, 'slam') : pick(3, 'fly') !== 'fly' ? pick(3, 'fly') : 'slam')[1],
    locateMove(hold !== 'dodge' ? hold : shot !== 'orb' ? shot : 'parry')[1]
  ];
  if (pick(6, 'jab') === 'round') knownKeys.add('round');
  if (pick(7, 'kick') === 'sweepkick') knownKeys.add('sweepkick');
  knownKeys.add('parry');
  knownKeys.add('round');
  knownKeys.add('sweepkick');
  const known = [...knownKeys]
    .map((key) => {
      const [s, i] = locateMove(key);
      return books[s][2][i][1] === 0 ? null : priceKey(s, i);
    })
    .filter(Boolean);
  let coverArt = raw.coverArt;
  if (Number.isInteger(coverArt)) {
    const os = Math.floor(coverArt / 16),
      oi = coverArt % 16,
      key = oldMoveKeys[os]?.[oi];
    if (key) {
      const [s, i] = locateMove(key);
      coverArt = s * 16 + i;
    }
  }
  const builds = Array.isArray(raw.builds)
    ? raw.builds.map((b) => {
        if (!b || !Array.isArray(b.s) || b.s.length !== 8) return b;
        return { ...b, s: migrateLegacy({ ...raw, slots: b.s, known: raw.known, builds: [] }).slots };
      })
    : raw.builds;
  // Some revision 6 files predate magazine covers and saved outfits.
  const mapped = { ...raw, slots: nextSlots, known, schema: 8 };
  if (Object.hasOwn(raw, 'coverArt')) mapped.coverArt = coverArt;
  if (Object.hasOwn(raw, 'builds')) mapped.builds = builds;
  return mapped;
}
// Save key and revision stay unchanged. A missing school list identifies
// legacy hit counters (entry at 6, technique at 18, permanent stat at 42).
// Translate milestones, never replay rewards or infer techniques from rank.
function migrateSchoolHits(out) {
  const hits = out.master;
  out.schools = hits.map(n => n >= 6);
  const best = hits.indexOf(Math.max(...hits));
  if (!out.schools.some(Boolean)) out.schools[best] = true;
  if (!out.schools[out.inner]) out.inner = best;
  out.master = hits.map(n => n < 6 ? 0 : n < 18 ? Math.floor((n - 6) / 2) : 6 + Math.floor((n - 18) * 3 / 4));
}
function normalizeSave(raw) {
  const fail = () => {
    throw new Error('存档内容不完整，或版本暂不支持。');
  };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) fail();
  if (raw.game != null) {
    if (raw.game !== saveTag || ![5, 6, 7, 8].includes(raw.revision) || !raw.state) fail();
    raw = raw.state;
  }
  raw = migrateLegacy(raw);
  const oldSchools = !Object.hasOwn(raw, 'schools');
  if (
    !Array.isArray(raw.stat) ||
    raw.stat.length !== 6 ||
    !Array.isArray(raw.slots) ||
    raw.slots.length !== 6 ||
    !Array.isArray(raw.food) ||
    raw.food.length < 3 ||
    raw.food.length > 6
  )
    fail();
  const out = blank();
  function num(x, lo = 0, hi = 99999999, f = false) {
    if (!Number.isFinite(x) || (!f && !Number.isInteger(x)) || x < lo || x > hi) fail();
    return x;
  }
  const arr = (a, n) => {
    if (!Array.isArray(a) || a.length > n) fail();
    return a;
  };
  const allow = (v, set) => {
    if (!set.includes(v)) fail();
    return v;
  };
  for (const k of Object.keys(out)) {
    if (!Object.hasOwn(raw, k)) continue;
    let v = raw[k];
    if (typeof out[k] === 'boolean') {
      if (typeof v !== 'boolean') fail();
      out[k] = v;
      continue;
    }
    if (typeof out[k] === 'number') {
      const bound = {
        alleyWins: [0, 3],
        issue: [-1, 3],
        coverArt: [0, 127],
        repeatMask: [0, 6],
        dayChoice: [0, itineraries.length - 1],
        schema: [7, 8],
        carry: [0, 159],
        inner: [-1, 2],
        challenge: [0, 2],
        bento: [0, 10],
        showLevel: [0, 3],
        lesson: [-1, 2],
        level: [1, 12],
        hung: [0, 3],
        pages: [0, 3],
        inkBest: [0, 18],
        qinBest: [0, 20],
        fullBest: [0, 26]
      };
      out[k] = num(v, ...(bound[k] || []));
      continue;
    }
    if (k === 'alleyStudy') {
      if (arr(v, 3).length !== 3) fail();
      out[k] = v.map(n => num(n, 0, 3));
      continue;
    }
    if (k === 'traces') {
      out.traces = arr(v, 3).map((n) => allow(n, normals));
      continue;
    }
    if (k === 'originalArts') {
      if (arr(v, 6).length !== 6) fail();
      out.originalArts = v.map(b => allow(b, [false, true]));
      continue;
    }
    if (k === 'schools') {
      if (arr(v, 3).length !== 3) fail();
      out.schools = v.map(b => allow(b, [false, true]));
      continue;
    }
    if (k === 'schoolCleared') {
      out.schoolCleared = [...new Set(arr(v, districts.length).map(place => allow(place, districts)))];
      continue;
    }
    if (k === 'master' || k === 'trainingWins' || k === 'styleTrials') {
      if (arr(v, 3).length !== 3) fail();
      const max = k === 'master' ? (oldSchools ? 42 : 24) : 9999999;
      out[k] = v.map((n) => num(n, 0, max));
      continue;
    }
    if (k === 'ranks') {
      if (!v || typeof v !== 'object' || Array.isArray(v)) fail();
      for (const [key, value] of Object.entries(v)) {
        if (!charmUps.some((row) => String(row[0]) === key)) fail();
        out.ranks[key] = num(value, 0, 2);
      }
      continue;
    }
    if (k === 'lifetime') {
      if (!v || typeof v !== 'object' || Array.isArray(v)) fail();
      for (const id of Object.keys(out.lifetime)) out.lifetime[id] = num(v[id] ?? 0);
      continue;
    }
    if (k === 'playhouse') {
      if (!v || arr(v.film, 4).length !== 4) fail();
      out.playhouse = { wok: num(v.wok, 0, 10), film: v.film.map((a) => num(a)), sessions: num(v.sessions) };
      continue;
    }
    if (k === 'stamps') {
      out.stamps = [
        ...new Set(
          arr(v, 128).map((t) => {
            if (typeof t !== 'string' || !/^[a-zA-Z0-9_]{1,40}$/.test(t)) fail();
            return t;
          })
        )
      ];
      continue;
    }
    if (k === 'builds') {
      if (arr(v, 3).length !== 3) fail();
      out[k] = v.map((t) => {
        if (t === null) return null;
        if (!t || ![6, 8].includes(arr(t.s, 8).length)) fail();
        const slots = t.s.length === 8 ? migrateLegacy({ slots: t.s, known: raw.known || [] }).slots : t.s;
        return {
          s: slots.map((n, j) => num(n, 0, books[j][2].length - 1)),
          a: [...new Set(arr(t.a, 2).map((n) => num(n, 0, charms.length - 1)))],
          h: num(t.h, -1, 2)
        };
      });
      continue;
    }
    if (k === 'cashbook') {
      out.cashbook = arr(v, 26).map((line) => {
        if (arr(line, 6).length !== 6 || typeof line[0] !== 'string' || line[0].length > 64) fail();
        return [
          line[0],
          num(line[1], -999999),
          num(line[2]),
          num(line[3], -99999),
          num(line[4]),
          num(line[5], 1, 12)
        ];
      });
      continue;
    }
    if (['stat', 'extra', 'practice', 'food', 'times', 'slots'].includes(k)) {
      const n = out[k].length;
      let vals = arr(v, n).map((t, i) =>
        k === 'times'
          ? t == null
            ? null
            : num(t, 0, 999, true)
          : k === 'slots'
            ? num(t, 0, books[i][2].length - 1)
            : num(t, 0, k === 'stat' ? 10 : k === 'extra' ? 40 : k === 'practice' ? 5 : 9999999)
      );
      if (vals.length !== n && !['slots', 'food'].includes(k)) fail();
      out[k] = vals.concat(Array(n - vals.length).fill(0));
      continue;
    }
    if (['tasted', 'owned', 'jumped', 'acc'].includes(k)) {
      const n = { tasted: 6, owned: charms.length, jumped: 4, acc: 2 }[k];
      out[k] = [...new Set(arr(v, n).map((t) => num(t, 0, k === 'acc' ? charms.length - 1 : n - 1)))];
      continue;
    }
    if (['visits', 'menus', 'scores'].includes(k)) {
      const options =
        k === 'visits' ? Object.keys(world) : k === 'menus' ? Object.keys(shopItems) : fragments.map((f) => f.id);
      out[k] = [...new Set(arr(v, options.length).map((x) => allow(x, options)))];
      continue;
    }
    if (k === 'flags') {
      const names = arr(v, 128);
      for (const name of names) if (typeof name !== 'string' || !/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(name)) fail();
      out[k] = [...new Set(names)];
      continue;
    }
    if (k === 'known') {
      const options = books.flatMap((b, s) => b[2].map((_, i) => priceKey(s, i)));
      out[k] = [...new Set(arr(v, 99).map((x) => allow(x, options)))];
      continue;
    }
    if (k === 'order') out[k] = v === null ? null : { item: num(v.item, 0, 5), remain: num(v.remain, 0, 12, true) };
    if (k === 'place') out[k] = allow(v, Object.keys(world));
    if (k === 'reply') out[k] = v === null ? null : allow(v, Object.keys(replyTitles));
  }
  if (out.feather && !out.owned.includes(4)) out.owned.push(4);
  out.acc = out.acc.filter((i) => out.owned.includes(i));
  out.slots = out.slots.map((i, s) => (books[s][2][i][1] !== 0 && !out.known.includes(priceKey(s, i)) ? 0 : i));
  if (oldSchools) migrateSchoolHits(out);
  if (out.master.some((n, i) => n > 0 && !out.schools[i])) fail();
  if (!out.schools[out.inner]) out.inner = out.schools.indexOf(true);
  for (let t of out.builds)
    if (t) {
      t.a = t.a.filter((n) => out.owned.includes(n));
      t.s = t.s.map((n, j) => (books[j][2][n][1] === 0 || out.known.includes(priceKey(j, n)) ? n : 0));
      if (!out.schools[t.h]) t.h = out.inner;
    }
  const cover = plateMove(out.coverArt)?.[1];
  if (
    !cover ||
    !books[cover.s]?.[2][cover.i] ||
    !out.flags.includes('edition' + out.issue) ||
    (books[cover.s][2][cover.i][1] !== 0 && !out.known.includes(priceKey(cover.s, cover.i)))
  ) {
    out.issue = -1;
    out.coverArt = 33;
  }
  if (out.level === 12) {
    out.xp = 0;
  }
  foldPurse(out);
  return out;
}
const exportState = () => JSON.stringify({ game: saveTag, revision: saveRevision, state: db }, null, 2);
let importDraft = null,
  exportNote = '',
  openedFromTitle = false;
function saveAsFile() {
  const blob = new Blob([exportState()], { type: 'application/json' }),
    u = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = u;
  link.download = 'jiudu-07-lv' + db.level + '.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
}
function transferPage(message = '') {
  panel = 'transfer';
  importDraft = null;
  modal(
    '带走这份存档',
    '<p class="info">本机　' +
      world[db.place].name +
      '　·　等级 ' +
      db.level +
      '　·　' +
      db.coins +
      ' 元宝　·　' +
      (db.reunited ? '第一回已交单' : '凭据 ' + db.pages + ' / 3') +
      '</p><p class="info">先导出 JSON，再到新浏览器或新版本导入。预览确认后才会覆盖本机的街坊版进度。武学、行囊、支线、录音与外卖保留。当前战斗和计时挑战不随存档迁移。</p><div class="row">' +
      btn('导出 JSON', 'saveFile', 'primary') +
      btn('选择存档', 'chooseFile') +
      '<input type="file" id="fileIn" accept=".json,application/json" hidden></div><p class="gold">' +
      message +
      '</p><div class="bar note">支持本版、v0.6 导出文件及 v0.5 原始进度。不同离线文件之间可能无法自动共享进度，请留一份备份。</div>',
    openedFromTitle ? 'title' : 'pause'
  );
  const file = $('fileIn');
  if (file)
    file.onchange = async () => {
      const f = file.files[0];
      if (!f) return;
      try {
        if (f.size > 128 * 1024) throw new Error();
        const txt = await f.text();
        if (panel !== 'transfer' || file !== $('fileIn')) return;
        const draft = normalizeSave(JSON.parse(txt));
        importDraft = draft;
        panel = 'confirmSave';
        modal(
          '确认导入',
          '<p class="info">导入后从「' +
            world[draft.place].name +
            '」继续。等级 ' +
            draft.level +
            '，' +
            draft.coins +
            ' 元宝，已到访 ' +
            draft.visits.length +
            ' 处。<br>本机现有的街坊版存档将被覆盖。建议先导出现有进度。</p><div class="row">' +
            btn('导出现有进度', 'saveFile') +
            btn('确认覆盖并继续', 'applyFile', 'primary') +
            '</div>',
          'transfer',
          '取消'
        );
      } catch {
        if (panel === 'transfer') transferPage('未能识别该文件。当前进度保持原样。');
      }
    };
}
function transferAction(v) {
  if (v === 'transfer') {
    if (panel !== 'confirmSave') openedFromTitle = mode === 'start';
    transferPage();
    return true;
  }
  if (v === 'chooseFile' && panel === 'transfer') {
    $('fileIn').click();
    return true;
  }
  if (v === 'saveFile') {
    saveAsFile();
    return true;
  }
  if (v === 'applyFile' && panel === 'confirmSave' && importDraft) {
    db = importDraft;
    importDraft = null;
    db.seen = true;
    dialog = null;
    race = null;
    dojo = null;
    travel(db.place, 0, true);
    note(saved ? '已导入　·　从 ' + scene.name + ' 继续' : '已导入本次游历，请记得导出进度。', 3);
    return true;
  }
  return false;
}
