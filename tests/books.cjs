'use strict';
require('./browser-core.cjs')(async ({ page, assert, ev, wait, click, press, snap, base }) => {
  await click('begin');
  await press('e');
  await click('skip');
  await ev("travel('comic',0,true);slot=2;inventory('book');true");
  await snap('shelf');
  let initial = await ev('JSON.stringify(db)');
  await click('leaf:5');
  await click('leafHold');
  await snap('flip');
  assert.ok((await page.locator('.stripinfo').innerText()).includes('买后余 14 元宝'));
  await click('leafCompare');
  assert(await ev('bookStrip.dual'));
  await click('syncPause');
  await snap('versus');
  await press('l');await press('j');await click('syncSpeed');
  await click('single08');
  assert(await ev("panel==='leaf'&&!bookStrip.dual"));
  await click('leafNext');
  await click('leafPrev');
  await press('k');
  assert.equal(await ev('panel'), 'book');
  assert.equal(await ev('Object.keys(motionData).length'),48);
  await ev(`for(const [k,m] of Object.entries(motionData)){
   slot=m.s;inventory("book");handle("leaf:"+m.i);if(panel!=="leaf")throw Error(k);
   for(const a of ["leafFast","leafHold","leafSlow","leafPrev","leafNext"])handle(a);
   for(let t=0;t<50;t++){bookStrip.view.step(1)}
   handle("leafClose");
  }true`);
  assert.equal(await ev('JSON.stringify(db)'), initial);
  for (const [s, i, n] of [
    [3, 5, 'crane'],
    [5, 12, 'mirror'],
    [4, 4, 'rider'],
    [5, 10, 'ray'],
    [2, 0, 'round'],
    [2, 6, 'staff'],
    [5, 1, 'dodge']
  ]) {
    await ev(`slot=${s};inventory("book");handle("leaf:${i}");handle("leafHold");true`);
    await snap('flip-' + n);
    await press('Escape');
  }
  await ev("slot=2;inventory('book');true");
  await click('leaf:5');
  await click('leafLearn');
  assert.deepEqual(await ev('[db.stat[3],db.extra[3],db.coins,db.slots[2],panel]'), [0, 1, 14, 5, 'book']);
  assert(await ev('streetMeal.active()'));await press('k');
  assert(await ev("!streetMeal.active()&&panel==='book'"));
  await click('leaf:3');
  assert.ok((await page.locator('.stripinfo').innerText()).includes('还差 4 元宝'));
  assert.equal(await page.locator('[data-do=leafLearn]').count(), 0);
  await press('Escape');
  await click('leaf:0');
  await click('leafLearn');
  assert.equal(await ev('db.slots[2]'), 0);
  await press('Escape');
  await press('m');
  await press('d');
  await press('e');
  await click('slot:2');
  await click('leaf:6');
  await click('leafHold');
  assert.equal(await ev('panel'), 'leaf');
  for (const [w, h] of [
    [1366, 768],
    [844, 390],
    [390, 844],
    [320, 640]
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await snap('book-view-' + w);
    assert(await ev("document.querySelector('.panel').scrollWidth<=document.querySelector('.panel').clientWidth+3"));
  }
  await press('Escape');
  assert.equal(await ev('panel'), 'load');
  await page.setViewportSize({ width: 1320, height: 820 });
  const file = process.env.ATLAS_PATH || require('node:path').join(base, 'guide.html');
  await page.goto(require('node:url').pathToFileURL(file).href + '#skills');
  await page.locator('[data-act="show:craneKick"]').click();
  await page.waitForFunction('currentStrip!==null');
  await page.locator('[data-act="freeze"]').click();
  await snap('atlas-crane');
  await press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-act="show:forge"]').click();
  await page.waitForFunction('currentStrip!==null');
  await page.locator('[data-act="freeze"]').click();
  await snap('atlas-forge');
  await page.locator('[data-act="shut"]').click();
  assert.equal(await ev('popup.open'), false);
  console.log('48 read-only previews, 2400 frames, hot swap, buying, cost and responsive viewports OK');
});
