const browserQA = require('./browser-core.cjs');
async function play(width, height) {
  return browserQA(
    async ({ page, freezeFrame, ev, assert, snap, wait }) => {
      const tap = async (a) =>
        page
          .locator('[data-do="' + a + '"]')
          .first()
          .tap();
      const tick = async (n) => ev('advanceTicks(' + n + ');draw();true');
      const err = [];
      const fit = async (s) => {
        const st = await ev(
          "(()=>{let a=document.querySelector('.panel,.dialog,.subtitle,.film-fork');if(!a)return 0;let b=a.getBoundingClientRect();return [Math.round(a.scrollWidth-a.clientWidth),Math.round(b.left),Math.round(b.top),Math.round(b.bottom-innerHeight),Math.round(b.right-innerWidth)]})()"
        );
        if (st && (st[0] > 4 || st[1] < -1 || st[2] < -2 || st[3] > 2 || st[4] > 2)) err.push([s, st]);
      };
      const capture = async (n) => snap(width + '-' + n);
      await freezeFrame();
      await capture('cover');
      await tap('begin');
      await fit('dialog');
      await tap('skip');
      await ev('nextCar=nextSpawn=1e6;true');
      await tick(185);
      assert.ok(await page.locator('#touch').isVisible());
      await capture('street');
      const boxes = await ev(
        "Array.from(document.querySelectorAll('#touch button,#stick')).map(el=>{let b=el.getBoundingClientRect();return [el.id,b.x,b.y,b.right,b.bottom]})"
      );
      for (const [name, x, y, r, b] of boxes) {
        assert.ok(x >= 0 && y >= 0 && b <= height && r <= width, name + ' is out of view');
      }
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const [a, x, y, r, b] = boxes[i],
            [u, v, w, h, k] = boxes[j];
          const dx = (x + r - v - h) / 2,
            dy = (y + b - w - k) / 2;
          assert.ok(Math.hypot(dx, dy) > (r - x + h - v) * 0.436, a + ' overlaps ' + u);
        }
      await page.locator('#tL').tap();
      await page.locator('#tKeyJ').tap();
      await tick(1);
      assert.equal(await ev('player.a.kind'), 'forge');
      await tick(80);
      await page.locator('[aria-label="周记热干面"]').tap();
      await tick(178);
      assert.equal(await ev('zone'), 'noodle');
      await page.locator('[aria-label*="周姨"]').tap();
      await tick(180);
      assert.equal(await ev('panel'), 'food');
      await fit('menu');
      await capture('food');
      await tap('wok');
      await fit('wok');
      await tap('kitchen');
      await ev('mini.elapsed=.54;draw();true');
      await capture('wok');
      const rect = await page.locator('#view').boundingBox();
      await page.touchscreen.tap(rect.x + rect.width * 0.24, rect.y + rect.height * 0.58);
      assert.equal(await ev('mini.grades.length'), 1);
      await tap('quitMini');
      await tap('stats');
      await fit('stats');
      await tap('till');
      await fit('account');
      await tap('plans');
      await fit('plan');
      await tap('choosePlan:2');
      await fit('plan-qi');
      await capture('planner');
      await tap('till');
      await tap('path');
      await fit('path');
      await tap('stamps');
      await fit('stamps');
      await tap('back');
      await tap('pause');
      await fit('pause');
      await capture('pause');
      await tap('routes');
      await fit('towns');
      await tap('glimpse:2');
      await fit('ny');
      await tap('routes');
      await tap('studioReel');
      await tap('cut:local');
      await fit('subtitles');
      await capture('subtitles');
      for (let i = 0; i < 3; i++) await tap('nextFilm');
      await fit('choice');
      await tap('fork:listen');
      await tap('stopFilm');
      await tap('pause');
      await tap('map');
      await fit('map');
      await tap('go:red');
      await tick(32);
      await ev('nextCar=nextSpawn=1000;true');
      await page.locator('[aria-label*="邱师傅"]').first().tap();
      await tick(154);
      assert.equal(await ev('panel'), 'workshop');
      await fit('film');
      await tap('develop:0');
      await page.touchscreen.tap(rect.x + rect.width * 0.13, rect.y + rect.height * 0.22);
      await page.touchscreen.tap(rect.x + rect.width * 0.29, rect.y + rect.height * 0.22);
      assert.equal(await ev('mini.turns'), 1);
      await tap('quitMini');
      await tap('pause');
      await tap('map');
      await tap('go:alley');
      await tick(36);
      await ev('nextSpawn=nextCar=1e6;true');
      const pad = await page.locator('#stick').boundingBox(),
        cdp = await page.context().newCDPSession(page);
      const point = { x: Math.round(pad.x + pad.width * 0.89), y: Math.round(pad.y + pad.height * 0.5) };
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await tick(115);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await tick(12);
      await cdp.detach();
      assert(await ev('player.x>630'));
      await page.locator('[aria-label*=木人桩]').first().tap();
      await tick(181);
      await tap('dojo');
      await tap('lesson');
      await tick(87);
      await capture('dodge');
      await page.locator('#tKeyU').tap();
      await tick(13);
      await page.locator('#tKeyJ').tap();
      await tick(14);
      assert.equal(await ev('dojo.passed'), 1);
      await tap('leaveDojo');
      console.log('Touch tests ' + width + ' x ' + height, err);
      assert.deepEqual(err, []);
    },
    { viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }
  );
}
(async () => {
  for (let size of [
    [844, 390],
    [390, 844]
  ])
    await play(...size);
})().catch((e) => {
  console.error(e.stack);
  process.exitCode = 1;
});
