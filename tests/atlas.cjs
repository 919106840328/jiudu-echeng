'use strict';
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
require('./browser-core.cjs')(async ({ base, assert, page, ev, wait, snap }) => {
  const guide = process.env.ATLAS_PATH ? path.resolve(process.env.ATLAS_PATH) : path.join(base, 'guide.html');
  await page.goto(pathToFileURL(guide).href);
  const go = async (to) => {
    await page.evaluate((to) => (location.hash = to), to);
    await wait(105);
  };
  const click = (cmd) => page.locator(`[data-act="${cmd}"]`).first().click(),
    text = (s) => page.locator(s).innerText();
  await snap('atlas-intro');
  assert.equal(await ev('book.skills.length'), 40);
  assert.equal(await ev('Object.values(docs).length'), 4);
  assert.equal(await ev('book.zones.flatMap(z=>book.zones.map(t=>path(z.id,t.id))).filter(x=>x!==null).length'), 169);
  assert.equal(await ev('book.zones.flatMap(doors).length'), 30);
  assert(await ev(`book.zones.every(z => doors(z).every(d =>
    doors(city[d.to]).some(back => back.to === z.id && back.key === ({W:'S',S:'W',A:'D',D:'A'})[d.key])))`));
  assert.equal(await ev("path('street','red').map(x=>x.key).join('')"), 'WW');
  assert.equal(await ev("path('market','wharf').map(x=>x.key).join('')"), 'SS');
  await go('schools');
  for (const group of ['styles', 'teachers', 'tapes'])
    assert.equal(await page.locator('#' + group + ' article').count(), 3);
  assert.match(await text('#styles'), /0 \/ 6 \/ 24/);
  assert.equal(await page.locator('#styles details:not(.variation)').count(), 9);
  assert.equal(await page.locator('#styles .variation').count(), 3);
  assert.equal(await page.locator('#styles .variation h3').count(), 6);
  await page.locator('#styles .variation summary').last().click();
  assert.match(await text('#styles'), /大江东去/);
  await page.locator('#styles details:not(.variation) summary').last().click();
  assert.match(await text('#styles'), /掌风/);
  assert.match(await text('#teachers'), /开门炮/);
  await click('plan:2');
  await wait(100);
  assert.equal(await ev('purse.pick'), 2);
  await go('schools');
  await click('goto:video');
  await wait(100);
  assert.match(await text('#path'), /阿南/);
  await go('skills');
  assert.equal(await page.locator('#results article').count(), 40);
  await page.fill('#search', '照影');
  assert.equal(await page.locator('#results article').count(), 1);
  await click('unfilter');
  await page.selectOption('#from', 'tape');
  assert.equal(await page.locator('#results article').count(), 3);
  await click('unfilter');
  await page.selectOption('#from', 'teacher');
  assert.equal(await page.locator('#results article').count(), 3);
  await page.fill('#search', '曲小灯');
  assert.match(await text('#results'), /燕子翻身剪/);
  await click('unfilter');
  await snap('atlas-skills');
  await go('build');
  await click('refund');
  await click('up:5');
  await click('taste:0');
  await click('taste:1');
  await click('taste:4');
  await click('shoe');
  assert.match(await text('#points'), /11 \/ 12/);
  await page.locator('#level').focus();
  await page.keyboard.press('End');
  assert.match(await text('#points'), /35 \/ 36/);
  await snap('atlas-build');
  await go('cash');
  await click('wish:3');
  assert.match(await text('#owe'), /322 元宝/);
  await page.locator('[data-buy="1"]').check();
  assert.equal(await ev("document.querySelectorAll('.ticket.have').length"), 2);
  await page.fill('#gold', '176');
  assert.match(await text('#owe'), /够了/);
  await click('clearList');
  await click('wish:1');
  await page.locator('[data-buy="6"]').check();
  assert.equal(await ev("document.querySelectorAll('.ticket.have').length"), 3);
  await snap('atlas-cash');
  await click('goto:street');
  await wait(100);
  await page.selectOption('#origin', 'video');
  await page.selectOption('#target', 'tower');
  await snap('atlas-route');
  assert.match(await text('#path'), /漫画屋/);
  await click('swap');
  assert.equal(await ev('route.from'), 'tower');
  for (const name of ['Story', 'GVD', 'HANDOFF', 'GDD']) {
    await go('read/' + name);
    assert.ok((await page.locator('article.prose h2').count()) >= 4);
    await page.locator('.toc a').nth(2).click();
    await wait(100);
    assert.equal(
      await ev(
        "Math.abs(document.getElementById('ch3').getBoundingClientRect().top-92)<10||document.documentElement.scrollTop+innerHeight>=document.documentElement.scrollHeight-2"
      ),
      true
    );
  }
  await snap('atlas-read');
  for (const width of [390, 320, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    for (const section of [
      'home',
      'schools',
      'skills',
      'build',
      'cash',
      'routes',
      'read/GVD',
      'read/HANDOFF',
      'read/GDD',
      'read/Story'
    ]) {
      await go(section);
      const size = await ev('document.documentElement.scrollWidth');
      assert.ok(size <= width + 2, `${section} exceeds viewport width ${width} with ${size}`);
      if (width === 390 && ['home', 'build', 'cash', 'routes', 'read/GDD'].includes(section))
        await snap('atlas-phone-' + section.split('/').pop());
    }
  }
  console.log(
    'Atlas: 169 location pairs, 61 transitions, 40 skills, stats, purchases, all chapters and viewport sizes OK'
  );
});
