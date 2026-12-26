'use strict';
const fs = require('node:fs'),
  path = require('node:path');
require('./browser-core.cjs')(async ({ ev, click, snap, wait, assert, out, page, press }) => {
  await click('begin');
  await press('e');
  await click('skip');
  await ev(`travel("red",0,true);player.x=335;player.y=390;cam=0;workshopGuide('film');true`);
  await click('pressShop');
  assert.equal(await ev('panel'), 'press');
  await snap('print-locked');
  await ev(
    `Object.assign(db,{coins:973,medals:19,level:9,record:4,topChain:16,tasted:[0,1,2,3,4,5],showLevel:3});db.playhouse.film[0]=9;mark('fullWin');for(const m of Object.values(motionData))if(!known(m.s,m.i))db.known.push(priceKey(m.s,m.i));openPress(0);true`
  );
  for (const [id, code] of [
    [0, 5],
    [1, 50],
    [2, 69],
    [3, 20]
  ]) {
    await ev(`openPress(${id},${code});true`);
    if (id) {
      await click('pressAsk');
      if (id === 2) {
        await snap('print-confirm');
        await press('k');
        await click('pressAsk');
      }
    }
    await click('pressPay');
    assert(await ev(`plateOwned(${id})`));
    await snap('print-' + id);
    const [download] = await Promise.all([page.waitForEvent('download'), click('pressSave')]);
    let fn = path.join(out, 'edition' + id + '.png');
    await download.saveAs(fn);
    const bytes = fs.readFileSync(fn);
    assert.equal(bytes.readUInt32BE(16), 1080);
    assert.equal(bytes.readUInt32BE(20), 1500);
  }
  assert.deepEqual(await ev('[db.coins,db.medals,db.issue]'), [633, 12, 3]);
  await click('pressZoom');
  await press('Escape');
  assert.equal(await ev('panel'), 'press');
  await click('pressAfter');
  await click('pressBefore');
  await click('pressClose');
  await press('Escape');
  await ev('foes=[];nextSpawn=Infinity;vehicle=null;nextCar=Infinity;true');
  await wait(350);
  await snap('print-street');
  await page.reload();
  await page.locator('[data-do="begin"]').waitFor();
  await click('begin');
  assert.equal(await ev('db.issue'), 3);
  await ev("workshopGuide('film');true");
  await click('pressShop');
  for (const [w, h] of [
    [844, 390],
    [390, 844],
    [320, 640]
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await snap('press' + w);
    assert.ok(
      await ev("document.querySelector('.panel').scrollWidth<=document.querySelector('.panel').clientWidth+3")
    );
  }
  console.log('4 print editions exported at 1080x1500. Charges, cancel, easel, reload and phone layout OK');
});
