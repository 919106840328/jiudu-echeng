// Optional headless test. First build both node build.cjs and node build.cjs --png.
const path = require('node:path'),
  { pathToFileURL } = require('node:url'),
  fs = require('node:fs');
const browserQA = require('./browser-core.cjs');
browserQA(async ({ page, base, ev, assert, click, snap, wait, freezeFrame, out }) => {
  const results = [];
  await page.exposeFunction('emitSample', (k, s) =>
    fs.writeFileSync(path.join(out, 'diff-' + k + '.png'), Buffer.from(s.split(',')[1], 'base64'))
  );
  for (let [i, name] of [
    'echeng-v08-original.html',
    'echeng-v08.html',
    'echeng-v08-original.html',
    'echeng-v08.html'
  ].entries()) {
    const filepath = path.join(base, 'dist', name),
      t = performance.now();
    await page.goto(pathToFileURL(filepath).href + '?build=' + i);
    await page.locator('[data-do=begin]').waitFor({ timeout: 30000 });
    await ev('Promise.all(artReady).then(()=>true)');
    const ms = Math.round(performance.now() - t);
    await click('begin');
    if (await ev("panel==='school'")) await click('schoolOK');
    if (await ev("mode==='dialog'")) await click('skip');
    await freezeFrame();
    const im = await ev('Object.values(images).map(p=>[p.naturalWidth,p.naturalHeight])');
    assert.equal(im.length, fs.readdirSync(path.join(base,'art')).filter(n=>n.endsWith('.png')).length);
    assert.ok(im.every((pair) => pair[0] && pair[1]));
    if (i < 2)
      await page.evaluate(async (k) => {
        const a = document.createElement('canvas');
        a.width = 825;
        a.height = 334;
        const ctx = a.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        nextCar = nextSpawn = 1e7;
        player.x = 316;
        player.y = 416;
        cam = 0;
        advanceTicks(200);
        player.dir = 1;
        tipUntil = 0;
        draw();
        ctx.drawImage(cv, 220, 142, 456, 334, 0, 0, 456, 334);
        ctx.drawImage(cv, 407, 430, 192, 190, 458, 0, 336, 333);
        await emitSample(k, a.toDataURL());
      }, i);
    const times = await ev(
      '(()=>{let z=performance.now();for(let a=0;a<35;a++){advanceTicks(1);draw()}return Math.round(performance.now()-z)})()'
    );
    results.push({ name, ms, bytes: fs.statSync(filepath).size, draw35: times, im });
  }
  assert.deepEqual(results[0].im, results[1].im);
  for (const v of results) delete v.im;
  console.log(JSON.stringify(results));
  fs.writeFileSync(path.join(out, 'perf.json'), JSON.stringify(results, null, 2));
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
