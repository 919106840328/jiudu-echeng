'use strict';
// Optional independent acceptance check using a synthetic previous-release save.
const fs = require('node:fs'),
  path = require('node:path');
require('./browser-core.cjs')(async ({ page, assert, ev, click, press, base, out }) => {
  const old = JSON.parse(fs.readFileSync(path.join(base, 'tests/fixture-v06.json'), 'utf8'));
  assert.equal(old.revision, 6);
  await click('transfer');
  await page.locator('#fileIn').setInputFiles(path.join(base, 'tests/fixture-v06.json'));
  await page.locator('[data-do=applyFile]').waitFor();
  assert.equal(await ev('panel'), 'confirmSave');
  await click('applyFile');
  assert.equal(await ev('db.schema'), 8);
  assert.deepEqual(
    await ev('[db.level, db.coins, db.medals, db.extra]'),
    ['level', 'coins', 'medals', 'extra'].map((k) => old.state[k])
  );
  const learned = ['2-2', '4-2', '5-3'];
  assert.deepEqual(await ev('db.known'), learned);
  assert.deepEqual(await ev('db.slots'), [0, 0, 1, 1, 0, 0]);
  assert.deepEqual(await ev('[db.schools,db.master,db.inner]'), [[true,false,false], [0,0,0], 0]);
  assert.deepEqual(await ev('[db.issue,db.coverArt,db.playhouse.film.length,db.master.length]'), [-1, 33, 4, 3]);
  if (await ev("mode==='dialog'")) await press('Escape');
  await press('Escape');
  await click('transfer');
  let next = page.waitForEvent('download');
  await click('saveFile');
  let target = path.join(out, 'roundtrip-v06.json');
  await (await next).saveAs(target);
  const copy = JSON.parse(fs.readFileSync(target, 'utf8'));
  assert.equal(copy.revision, 8);
  assert.equal(copy.state.coins, old.state.coins);
  assert.deepEqual(copy.state.known, learned);
  assert.deepEqual(copy.state.schools, [true, false, false]);
  await page.reload();
  await page.locator('[data-do=begin]').waitFor({ timeout: 25000 });
  assert.equal(await ev('db.coins'), old.state.coins);
  console.log(
    'Synthetic older file accepted through normal chooser. New edition exported and reloaded with old progression intact.'
  );
});
